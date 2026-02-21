/**
 * MNA (Modified Nodal Analysis) stamp functions for all supported components.
 *
 * Each stamp function adds entries to the conductance matrix G and source
 * vector b that represent the component's contribution to the nodal equations.
 *
 * Convention: node index -1 means ground (not stamped).  The caller is
 * responsible for mapping node 0 (ground) to -1 before passing indices here,
 * and for mapping all other nodes to 0-based matrix indices.
 *
 * For AC stamps the admittance matrix Y (ComplexMatrix) and source vector
 * b (Complex[]) are used instead.
 */

import type { Matrix } from '../math/matrix';
import { Complex, type ComplexMatrix } from '../math/complex';
import type { ComponentType } from '../../types';

// ────────────────────────────────────────────────────────
// Helpers — safe stamp wrappers that skip ground (-1)
// ────────────────────────────────────────────────────────

function stampG(G: Matrix, i: number, j: number, v: number): void {
  if (i >= 0 && j >= 0) G.addTo(i, j, v);
}

function stampB(b: number[], i: number, v: number): void {
  if (i >= 0) b[i] += v;
}

function stampCG(G: ComplexMatrix, i: number, j: number, v: Complex): void {
  if (i >= 0 && j >= 0) G.addTo(i, j, v);
}

function stampCGReal(G: ComplexMatrix, i: number, j: number, v: number): void {
  if (i >= 0 && j >= 0) G.addRealTo(i, j, v);
}

function stampCB(b: Complex[], i: number, v: Complex): void {
  if (i >= 0) b[i] = b[i].add(v);
}

// ────────────────────────────────────────────────────────
// Thermal voltage for diode / BJT models
// ────────────────────────────────────────────────────────
const VT_DEFAULT = 0.026; // ~26 mV at room temperature (300 K)

/**
 * Voltage limiting for diode Newton-Raphson to avoid numerical overflow.
 * Limits the new voltage Vnew such that exp(Vnew/Vt) doesn't blow up.
 */
function limitDiodeVoltage(Vnew: number, Vold: number, Vt: number): number {
  const Vcrit = Vt * Math.log(Vt / (Math.SQRT2 * 1e-14));
  if (Vnew > Vcrit && Math.abs(Vnew - Vold) > 2 * Vt) {
    if (Vold > 0) {
      const arg = (Vnew - Vold) / Vt;
      if (arg > 0) {
        return Vold + Vt * (2 + Math.log(arg - 2));
      } else {
        return Vold - Vt * (2 + Math.log(2 - arg));
      }
    } else {
      return Vt * Math.log(Vnew / Vt);
    }
  }
  return Vnew;
}

// ────────────────────────────────────────────────────────
// DC Stamp functions
// ────────────────────────────────────────────────────────

export function stampResistor(
  G: Matrix,
  _b: number[],
  nodes: number[],
  props: Record<string, number>,
): void {
  const n1 = nodes[0];
  const n2 = nodes[1];
  const R = props['resistance'] ?? 1000;
  const g = 1 / R;

  stampG(G, n1, n1, g);
  stampG(G, n1, n2, -g);
  stampG(G, n2, n1, -g);
  stampG(G, n2, n2, g);
}

export function stampVoltageSource(
  G: Matrix,
  b: number[],
  nodes: number[],
  props: Record<string, number>,
  branchIndex: number,
): void {
  const nPos = nodes[0]; // positive terminal
  const nNeg = nodes[1]; // negative terminal
  const V = props['voltage'] ?? 0;
  const Rs = props['internalResistance'] ?? 0;

  // KCL stamps — current variable enters at positive, leaves at negative
  stampG(G, nPos, branchIndex, 1);
  stampG(G, nNeg, branchIndex, -1);

  // KVL: V(n+) - V(n-) - Rs*I = V
  stampG(G, branchIndex, nPos, 1);
  stampG(G, branchIndex, nNeg, -1);

  // Internal resistance: adds -Rs * I to the KVL equation
  if (Rs > 0) {
    stampG(G, branchIndex, branchIndex, -Rs);
  }

  stampB(b, branchIndex, V);
}

export function stampCurrentSource(
  G: Matrix,
  b: number[],
  nodes: number[],
  props: Record<string, number>,
): void {
  const nPos = nodes[0]; // positive terminal (current enters circuit here)
  const nNeg = nodes[1]; // negative terminal
  const I = props['current'] ?? 0;
  const Rs = props['internalResistance'] ?? 0;

  // Current flows from negative into the source and out of the positive terminal.
  // MNA convention: current *leaving* node is positive in KCL.
  // A current source pushing I from nNeg to nPos: current enters nPos externally,
  // so subtract from nPos, add to nNeg.
  stampB(b, nPos, -I);
  stampB(b, nNeg, I);

  // Internal resistance: parallel conductance across terminals
  // An ideal current source with internal resistance Rs is modeled as
  // ideal current source in parallel with resistor Rs.
  if (Rs > 0) {
    const g = 1 / Rs;
    stampG(G, nPos, nPos, g);
    stampG(G, nPos, nNeg, -g);
    stampG(G, nNeg, nPos, -g);
    stampG(G, nNeg, nNeg, g);
  }
}

export function stampCapacitorDC(
  _G: Matrix,
  _b: number[],
  _nodes: number[],
  _props: Record<string, number>,
): void {
  // DC: capacitor is open circuit — no stamps needed.
}

export function stampCapacitorTransient(
  G: Matrix,
  b: number[],
  nodes: number[],
  props: Record<string, number>,
  _branchIndex: number,
  dt: number,
  vPrev: number,
): void {
  const n1 = nodes[0];
  const n2 = nodes[1];
  const C = props['capacitance'] ?? 1e-6;

  // Backward Euler companion model:
  //   i(t) = C/dt * (v(t) - v(t-dt))
  //   Equivalent conductance: Geq = C / dt
  //   Equivalent current source: Ieq = C/dt * v(t-dt)
  const Geq = C / dt;
  const Ieq = Geq * vPrev;

  stampG(G, n1, n1, Geq);
  stampG(G, n1, n2, -Geq);
  stampG(G, n2, n1, -Geq);
  stampG(G, n2, n2, Geq);

  // Current source: Ieq flowing from n2 to n1 (same direction as positive v)
  stampB(b, n1, Ieq);
  stampB(b, n2, -Ieq);
}

export function stampInductorDC(
  G: Matrix,
  _b: number[],
  nodes: number[],
  _props: Record<string, number>,
  branchIndex: number,
): void {
  const n1 = nodes[0];
  const n2 = nodes[1];

  // DC: inductor is short circuit.  Model as V = 0 voltage source.
  stampG(G, n1, branchIndex, 1);
  stampG(G, n2, branchIndex, -1);
  stampG(G, branchIndex, n1, 1);
  stampG(G, branchIndex, n2, -1);
  // b[branchIndex] += 0  (already zero)
}

export function stampInductorTransient(
  G: Matrix,
  b: number[],
  nodes: number[],
  props: Record<string, number>,
  branchIndex: number,
  dt: number,
  iPrev: number,
): void {
  const n1 = nodes[0];
  const n2 = nodes[1];
  const L = props['inductance'] ?? 1e-3;

  // Backward Euler companion model for inductor:
  //   v(t) = L/dt * (i(t) - i(t-dt))
  //   Rewritten: v(t) = Req * i(t) - Veq
  //   where Req = L/dt, Veq = L/dt * i(t-dt)
  //
  // We model it like a voltage source with a series resistance:
  //   V(n1) - V(n2) = Req * I_branch - Veq
  //   => V(n1) - V(n2) - Req * I_branch = -Veq
  const Req = L / dt;
  const Veq = Req * iPrev;

  // Branch current variable
  stampG(G, n1, branchIndex, 1);
  stampG(G, n2, branchIndex, -1);
  stampG(G, branchIndex, n1, 1);
  stampG(G, branchIndex, n2, -1);
  stampG(G, branchIndex, branchIndex, -Req);

  stampB(b, branchIndex, -Veq);
}

export function stampDiode(
  G: Matrix,
  b: number[],
  nodes: number[],
  props: Record<string, number>,
  _branchIndex: number,
  solution: number[] | null,
): void {
  const nA = nodes[0]; // anode
  const nK = nodes[1]; // cathode
  const Is = props['Is'] ?? 1e-14;
  const Vt = props['Vt'] ?? VT_DEFAULT;
  const N = props['N'] ?? 1; // emission coefficient

  const nVt = N * Vt;

  // Get previous operating point voltage
  let Vd0 = 0.6; // initial guess
  if (solution) {
    const vA = nA >= 0 ? solution[nA] : 0;
    const vK = nK >= 0 ? solution[nK] : 0;
    Vd0 = vA - vK;
  }

  // Voltage limiting
  Vd0 = limitDiodeVoltage(Vd0, 0.6, nVt);

  // Shockley equation linearised around Vd0
  const expTerm = Math.exp(Math.min(Vd0 / nVt, 40)); // clamp to avoid overflow
  const Id0 = Is * (expTerm - 1);
  const Geq = (Is / nVt) * expTerm;
  const Ieq = Id0 - Geq * Vd0;

  // Stamp equivalent conductance
  stampG(G, nA, nA, Geq);
  stampG(G, nA, nK, -Geq);
  stampG(G, nK, nA, -Geq);
  stampG(G, nK, nK, Geq);

  // Stamp equivalent current source
  stampB(b, nA, -Ieq);
  stampB(b, nK, Ieq);
}

export function stampOpAmp(
  G: Matrix,
  _b: number[],
  nodes: number[],
  _props: Record<string, number>,
  branchIndex: number,
): void {
  const nInPlus = nodes[0];  // non-inverting input (V+)
  const nInMinus = nodes[1]; // inverting input (V-)
  const nOut = nodes[2];     // output

  // Ideal opamp constraint: V+ = V-
  // Branch variable = output current
  // Constraint row: V+ - V- = 0
  stampG(G, branchIndex, nInPlus, 1);
  stampG(G, branchIndex, nInMinus, -1);

  // Output current enters nOut
  stampG(G, nOut, branchIndex, 1);
}

/**
 * Stamp NPN BJT using simplified Ebers-Moll model.
 * Nodes: [base, collector, emitter]
 */
export function stampBJT_NPN(
  G: Matrix,
  b: number[],
  nodes: number[],
  props: Record<string, number>,
  _branchIndex: number,
  solution: number[] | null,
): void {
  const nB = nodes[0]; // base
  const nC = nodes[1]; // collector
  const nE = nodes[2]; // emitter

  const Is = props['Is'] ?? 1e-14;
  const Bf = props['Bf'] ?? 100;     // forward current gain
  const Br = props['Br'] ?? 1;       // reverse current gain
  const Vt = props['Vt'] ?? VT_DEFAULT;

  // Get operating point voltages
  let Vbe = 0.6;
  let Vbc = 0;
  if (solution) {
    const vB = nB >= 0 ? solution[nB] : 0;
    const vC = nC >= 0 ? solution[nC] : 0;
    const vE = nE >= 0 ? solution[nE] : 0;
    Vbe = vB - vE;
    Vbc = vB - vC;
  }

  Vbe = limitDiodeVoltage(Vbe, 0.6, Vt);
  Vbc = limitDiodeVoltage(Vbc, 0, Vt);

  // Forward diode (B-E junction)
  const expBE = Math.exp(Math.min(Vbe / Vt, 40));
  const If0 = Is * (expBE - 1);
  const gf = (Is / Vt) * expBE;      // dIf/dVbe

  // Reverse diode (B-C junction)
  const expBC = Math.exp(Math.min(Vbc / Vt, 40));
  const Ir0 = Is * (expBC - 1);
  const gr = (Is / Vt) * expBC;      // dIr/dVbc

  // Ebers-Moll currents:
  //   Ibe = If/Bf + Ir/Br    (base current)
  //   Ice = If - Ir           (collector-emitter transport current)
  //
  // Linearised around operating point:
  //   Ibe = gbe * Vbe + gbc * Vbc + Ibe_eq
  //   Ice = gce_be * Vbe + gce_bc * Vbc + Ice_eq
  //
  // where:
  const gbe = gf / Bf;    // dIbe/dVbe
  const gbc = gr / Br;    // dIbe/dVbc (through reverse beta)
  const gce_be = gf;      // dIce/dVbe (transconductance)
  const gce_bc = -gr;     // dIce/dVbc

  const Ibe_eq = (If0 / Bf + Ir0 / Br) - gbe * Vbe - gbc * Vbc;
  const Ice_eq = (If0 - Ir0) - gce_be * Vbe - gce_bc * Vbc;

  // Now stamp.
  // Vbe = V(nB) - V(nE),  Vbc = V(nB) - V(nC)
  //
  // Base current: Ib = gbe * (VB - VE) + gbc * (VB - VC) + Ibe_eq
  //   Ib enters base, leaves emitter+collector

  // KCL at base: +Ib
  stampG(G, nB, nB, gbe + gbc);
  stampG(G, nB, nE, -gbe);
  stampG(G, nB, nC, -gbc);
  stampB(b, nB, -Ibe_eq);

  // KCL at collector: +Ice = gce_be*(VB-VE) + gce_bc*(VB-VC) + Ice_eq
  stampG(G, nC, nB, gce_be + gce_bc);
  stampG(G, nC, nE, -gce_be);
  stampG(G, nC, nC, -gce_bc);
  stampB(b, nC, -Ice_eq);

  // KCL at emitter: -(Ib + Ice)
  stampG(G, nE, nB, -(gbe + gbc) - (gce_be + gce_bc));
  stampG(G, nE, nE, gbe + gce_be);
  stampG(G, nE, nC, gbc + gce_bc);
  stampB(b, nE, Ibe_eq + Ice_eq);
}

/**
 * Stamp PNP BJT — reversed polarities from NPN.
 * Nodes: [base, collector, emitter]
 */
export function stampBJT_PNP(
  G: Matrix,
  b: number[],
  nodes: number[],
  props: Record<string, number>,
  _branchIndex: number,
  solution: number[] | null,
): void {
  const nB = nodes[0];
  const nC = nodes[1];
  const nE = nodes[2];

  const Is = props['Is'] ?? 1e-14;
  const Bf = props['Bf'] ?? 100;
  const Br = props['Br'] ?? 1;
  const Vt = props['Vt'] ?? VT_DEFAULT;

  // For PNP: Veb = V(E) - V(B), Vcb = V(C) - V(B)
  let Veb = 0.6;
  let Vcb = 0;
  if (solution) {
    const vB = nB >= 0 ? solution[nB] : 0;
    const vC = nC >= 0 ? solution[nC] : 0;
    const vE = nE >= 0 ? solution[nE] : 0;
    Veb = vE - vB;
    Vcb = vC - vB;
  }

  Veb = limitDiodeVoltage(Veb, 0.6, Vt);
  Vcb = limitDiodeVoltage(Vcb, 0, Vt);

  const expEB = Math.exp(Math.min(Veb / Vt, 40));
  const If0 = Is * (expEB - 1);
  const gf = (Is / Vt) * expEB;

  const expCB = Math.exp(Math.min(Vcb / Vt, 40));
  const Ir0 = Is * (expCB - 1);
  const gr = (Is / Vt) * expCB;

  const gbe = gf / Bf;
  const gbc = gr / Br;
  const gce_eb = gf;
  const gce_cb = -gr;

  // Ibe (base current, flowing out of base for PNP)
  // Veb = V(E) - V(B), Vcb = V(C) - V(B)
  const Ibe_eq = (If0 / Bf + Ir0 / Br) - gbe * Veb - gbc * Vcb;
  const Ice_eq = (If0 - Ir0) - gce_eb * Veb - gce_cb * Vcb;

  // For PNP, the junction currents are defined with Veb and Vcb.
  // Current into base from external circuit:
  //   Ib_into_base = -(If/Bf + Ir/Br) where If, Ir are functions of Veb, Vcb
  //   Linearized: Ib_into = -gbe*(VE-VB) - gbc*(VC-VB) - Ibe_eq
  //     = (gbe+gbc)*VB - gbe*VE - gbc*VC - Ibe_eq
  //
  // In MNA (G*v = b), G*v represents current leaving the node.
  // Current leaving base = -Ib_into_base, so we stamp the negated form.
  // This simplifies to the same stamp pattern as NPN but with Veb/Vcb conductances.

  // Base: current leaving base through device
  stampG(G, nB, nB, gbe + gbc);
  stampG(G, nB, nE, -gbe);
  stampG(G, nB, nC, -gbc);
  stampB(b, nB, Ibe_eq);

  // Collector: current leaving collector through device
  stampG(G, nC, nB, gce_eb + gce_cb);
  stampG(G, nC, nE, -gce_eb);
  stampG(G, nC, nC, -gce_cb);
  stampB(b, nC, Ice_eq);

  // Emitter: current leaving emitter = -(base + collector)
  stampG(G, nE, nB, -(gbe + gbc + gce_eb + gce_cb));
  stampG(G, nE, nE, gbe + gce_eb);
  stampG(G, nE, nC, gbc + gce_cb);
  stampB(b, nE, -(Ibe_eq + Ice_eq));
}

/**
 * Stamp NMOS using level-1 MOSFET model.
 * Nodes: [gate, drain, source]
 */
export function stampNMOS(
  G: Matrix,
  b: number[],
  nodes: number[],
  props: Record<string, number>,
  _branchIndex: number,
  solution: number[] | null,
): void {
  const nG = nodes[0]; // gate
  const nD = nodes[1]; // drain
  const nS = nodes[2]; // source

  const Vth = props['Vth'] ?? 0.7;
  const Kn = props['Kn'] ?? 1e-3;   // kn = mu_n * Cox * W/L
  const lambda = props['lambda'] ?? 0; // channel-length modulation (optional)

  let Vgs = 0;
  let Vds = 0;
  if (solution) {
    const vG = nG >= 0 ? solution[nG] : 0;
    const vD = nD >= 0 ? solution[nD] : 0;
    const vS = nS >= 0 ? solution[nS] : 0;
    Vgs = vG - vS;
    Vds = vD - vS;
  }

  // Handle drain-source swap if Vds < 0 (internal swap for symmetric model)
  let swapped = false;
  if (Vds < 0) {
    Vds = -Vds;
    Vgs = (nG >= 0 ? (solution ? solution[nG] : 0) : 0) -
          (nD >= 0 ? (solution ? solution[nD] : 0) : 0);
    swapped = true;
  }

  let Id: number;
  let gm: number;   // dId/dVgs
  let gds: number;  // dId/dVds

  if (Vgs <= Vth) {
    // Cutoff
    Id = 0;
    gm = 0;
    gds = 0;
  } else if (Vds < Vgs - Vth) {
    // Linear (triode) region
    Id = Kn * ((Vgs - Vth) * Vds - Vds * Vds / 2) * (1 + lambda * Vds);
    gm = Kn * Vds * (1 + lambda * Vds);
    gds = Kn * ((Vgs - Vth) - Vds) * (1 + lambda * Vds) + Kn * ((Vgs - Vth) * Vds - Vds * Vds / 2) * lambda;
  } else {
    // Saturation
    const Vov = Vgs - Vth;
    Id = (Kn / 2) * Vov * Vov * (1 + lambda * Vds);
    gm = Kn * Vov * (1 + lambda * Vds);
    gds = (Kn / 2) * Vov * Vov * lambda;
  }

  // Linearized: Id_linear = gm * vgs + gds * vds + Ieq
  // where Ieq = Id - gm*Vgs - gds*Vds (Norton equivalent current)
  const Ieq = Id - gm * Vgs - gds * Vds;

  // Map drain/source if swapped
  const nd = swapped ? nS : nD;
  const ns = swapped ? nD : nS;

  // Stamp drain current as function of Vgs and Vds:
  // Id = gm*(VG-VS) + gds*(VD-VS) + Ieq

  // Drain (current leaves drain): row nD
  stampG(G, nd, nG, gm);
  stampG(G, nd, nd, gds);
  stampG(G, nd, ns, -(gm + gds));
  stampB(b, nd, -Ieq);

  // Source (current enters source = -Id): row nS
  stampG(G, ns, nG, -gm);
  stampG(G, ns, nd, -gds);
  stampG(G, ns, ns, gm + gds);
  stampB(b, ns, Ieq);

  // Gate: no DC current into gate (insulated)
}

/**
 * Stamp PMOS — same as NMOS with reversed polarities and |Vth|.
 * Nodes: [gate, drain, source]
 */
export function stampPMOS(
  G: Matrix,
  b: number[],
  nodes: number[],
  props: Record<string, number>,
  _branchIndex: number,
  solution: number[] | null,
): void {
  const nG = nodes[0];
  const nD = nodes[1];
  const nS = nodes[2];

  const Vth = -(Math.abs(props['Vth'] ?? 0.7)); // PMOS threshold is negative
  const Kp = props['Kp'] ?? props['Kn'] ?? 1e-3;
  const lambda = props['lambda'] ?? 0;

  let Vsg = 0;
  let Vsd = 0;
  if (solution) {
    const vG = nG >= 0 ? solution[nG] : 0;
    const vD = nD >= 0 ? solution[nD] : 0;
    const vS = nS >= 0 ? solution[nS] : 0;
    Vsg = vS - vG;
    Vsd = vS - vD;
  }

  // Handle source-drain swap
  let swapped = false;
  if (Vsd < 0) {
    Vsd = -Vsd;
    Vsg = (nD >= 0 ? (solution ? solution[nD] : 0) : 0) -
          (nG >= 0 ? (solution ? solution[nG] : 0) : 0);
    swapped = true;
  }

  const Vthp = Math.abs(Vth);

  let Id: number;
  let gm: number;
  let gds: number;

  if (Vsg <= Vthp) {
    // Cutoff
    Id = 0;
    gm = 0;
    gds = 0;
  } else if (Vsd < Vsg - Vthp) {
    // Linear
    Id = Kp * ((Vsg - Vthp) * Vsd - Vsd * Vsd / 2) * (1 + lambda * Vsd);
    gm = Kp * Vsd * (1 + lambda * Vsd);
    gds = Kp * ((Vsg - Vthp) - Vsd) * (1 + lambda * Vsd) + Kp * ((Vsg - Vthp) * Vsd - Vsd * Vsd / 2) * lambda;
  } else {
    // Saturation
    const Vov = Vsg - Vthp;
    Id = (Kp / 2) * Vov * Vov * (1 + lambda * Vsd);
    gm = Kp * Vov * (1 + lambda * Vsd);
    gds = (Kp / 2) * Vov * Vov * lambda;
  }

  // For PMOS, Id flows from source to drain (opposite to NMOS).
  // Linearized: Id = gm*Vsg + gds*Vsd + Ieq
  const Ieq = Id - gm * Vsg - gds * Vsd;

  const ns = swapped ? nD : nS;
  const nd = swapped ? nS : nD;

  // Current Id flows from source to drain in PMOS.
  // At source node: current leaves source = +Id
  // At drain node: current enters drain = -Id... wait no.
  // PMOS: conventional current flows from Source to Drain through channel.
  // Source current (leaving source): +Id
  // Drain current (entering drain): +Id
  // Id = gm*(VS-VG) + gds*(VS-VD) + Ieq

  // Source row (current leaving source)
  stampG(G, ns, ns, gm + gds);
  stampG(G, ns, nG, -gm);
  stampG(G, ns, nd, -gds);
  stampB(b, ns, -Ieq);

  // Drain row (current entering drain = current leaving drain is -Id)
  stampG(G, nd, ns, -(gm + gds));
  stampG(G, nd, nG, gm);
  stampG(G, nd, nd, gds);
  stampB(b, nd, Ieq);
}

/**
 * Stamp mutual inductance between two inductors.
 * This only has effect in AC analysis; in DC both inductors are shorts anyway.
 * For transient, the coupling is handled separately in the solver.
 *
 * nodes: [L1_p1, L1_p2, L2_p1, L2_p2]
 * props: K (coupling coefficient), L1, L2 (inductance values),
 *        branchIndex1, branchIndex2 (branch indices of the two inductors)
 */
export function stampMutualInductanceDC(
  _G: Matrix,
  _b: number[],
  _nodes: number[],
  _props: Record<string, number>,
): void {
  // In DC, mutual inductance has no effect (both inductors are short circuits).
}

// ────────────────────────────────────────────────────────
// AC Stamp functions (Complex admittance matrix)
// ────────────────────────────────────────────────────────

export function stampResistorAC(
  Y: ComplexMatrix,
  _b: Complex[],
  nodes: number[],
  props: Record<string, number>,
): void {
  const n1 = nodes[0];
  const n2 = nodes[1];
  const R = props['resistance'] ?? 1000;
  const g = 1 / R;

  stampCGReal(Y, n1, n1, g);
  stampCGReal(Y, n1, n2, -g);
  stampCGReal(Y, n2, n1, -g);
  stampCGReal(Y, n2, n2, g);
}

export function stampVoltageSourceAC(
  Y: ComplexMatrix,
  b: Complex[],
  nodes: number[],
  props: Record<string, number>,
  branchIndex: number,
): void {
  const nPos = nodes[0];
  const nNeg = nodes[1];
  // AC voltage magnitude (used as stimulus)
  const Vac = props['ac_mag'] ?? props['voltage'] ?? 0;
  const phaseRad = ((props['ac_phase'] ?? props['phase'] ?? 0) * Math.PI) / 180;
  const Rs = props['internalResistance'] ?? 0;

  stampCGReal(Y, nPos, branchIndex, 1);
  stampCGReal(Y, nNeg, branchIndex, -1);
  stampCGReal(Y, branchIndex, nPos, 1);
  stampCGReal(Y, branchIndex, nNeg, -1);

  // Internal resistance in KVL equation
  if (Rs > 0) {
    stampCGReal(Y, branchIndex, branchIndex, -Rs);
  }

  stampCB(b, branchIndex, Complex.fromPolar(Vac, phaseRad));
}

export function stampCurrentSourceAC(
  Y: ComplexMatrix,
  b: Complex[],
  nodes: number[],
  props: Record<string, number>,
): void {
  const nPos = nodes[0];
  const nNeg = nodes[1];
  const Iac = props['ac_mag'] ?? props['current'] ?? 0;
  const phaseRad = ((props['ac_phase'] ?? props['phase'] ?? 0) * Math.PI) / 180;
  const Rs = props['internalResistance'] ?? 0;
  const phasor = Complex.fromPolar(Iac, phaseRad);

  stampCB(b, nPos, phasor.scale(-1));
  stampCB(b, nNeg, phasor);

  // Internal resistance: parallel conductance across terminals
  if (Rs > 0) {
    const g = 1 / Rs;
    stampCGReal(Y, nPos, nPos, g);
    stampCGReal(Y, nPos, nNeg, -g);
    stampCGReal(Y, nNeg, nPos, -g);
    stampCGReal(Y, nNeg, nNeg, g);
  }
}

export function stampCapacitorAC(
  Y: ComplexMatrix,
  _b: Complex[],
  nodes: number[],
  props: Record<string, number>,
  _branchIndex: number,
  omega: number,
): void {
  const n1 = nodes[0];
  const n2 = nodes[1];
  const C = props['capacitance'] ?? 1e-6;

  // Admittance of capacitor: Y_C = j * omega * C
  const yc = new Complex(0, omega * C);

  stampCG(Y, n1, n1, yc);
  stampCG(Y, n1, n2, yc.scale(-1));
  stampCG(Y, n2, n1, yc.scale(-1));
  stampCG(Y, n2, n2, yc);
}

export function stampInductorAC(
  Y: ComplexMatrix,
  _b: Complex[],
  nodes: number[],
  props: Record<string, number>,
  branchIndex: number,
  omega: number,
): void {
  const n1 = nodes[0];
  const n2 = nodes[1];
  const L = props['inductance'] ?? 1e-3;

  // Inductor impedance: Z_L = j * omega * L
  // Using branch variable approach: V(n1) - V(n2) = j*omega*L * I_branch
  stampCGReal(Y, n1, branchIndex, 1);
  stampCGReal(Y, n2, branchIndex, -1);
  stampCGReal(Y, branchIndex, n1, 1);
  stampCGReal(Y, branchIndex, n2, -1);

  // The impedance equation: V = j*w*L*I => V - j*w*L*I = 0
  // branchIndex row: V(n1) - V(n2) - j*w*L * I_branch = 0
  stampCG(Y, branchIndex, branchIndex, new Complex(0, -omega * L));
}

export function stampDiodeAC(
  Y: ComplexMatrix,
  _b: Complex[],
  nodes: number[],
  props: Record<string, number>,
  _branchIndex: number,
  _omega: number,
  dcSolution?: number[] | null,
): void {
  const nA = nodes[0];
  const nK = nodes[1];
  const Is = props['Is'] ?? 1e-14;
  const Vt = props['Vt'] ?? VT_DEFAULT;
  const N = props['N'] ?? 1;
  const nVt = N * Vt;

  // Small-signal conductance at DC operating point
  let Vd0 = 0.6;
  if (dcSolution) {
    const vA = nA >= 0 ? dcSolution[nA] : 0;
    const vK = nK >= 0 ? dcSolution[nK] : 0;
    Vd0 = vA - vK;
  }

  const expTerm = Math.exp(Math.min(Vd0 / nVt, 40));
  const gd = (Is / nVt) * expTerm;

  stampCGReal(Y, nA, nA, gd);
  stampCGReal(Y, nA, nK, -gd);
  stampCGReal(Y, nK, nA, -gd);
  stampCGReal(Y, nK, nK, gd);
}

export function stampOpAmpAC(
  Y: ComplexMatrix,
  _b: Complex[],
  nodes: number[],
  _props: Record<string, number>,
  branchIndex: number,
): void {
  const nInPlus = nodes[0];
  const nInMinus = nodes[1];
  const nOut = nodes[2];

  stampCGReal(Y, branchIndex, nInPlus, 1);
  stampCGReal(Y, branchIndex, nInMinus, -1);
  stampCGReal(Y, nOut, branchIndex, 1);
}

export function stampBJT_NPN_AC(
  Y: ComplexMatrix,
  _b: Complex[],
  nodes: number[],
  props: Record<string, number>,
  _branchIndex: number,
  _omega: number,
  dcSolution?: number[] | null,
): void {
  const nB = nodes[0];
  const nC = nodes[1];
  const nE = nodes[2];

  const Is = props['Is'] ?? 1e-14;
  const Bf = props['Bf'] ?? 100;
  const Br = props['Br'] ?? 1;
  const Vt = props['Vt'] ?? VT_DEFAULT;

  let Vbe = 0.6;
  let Vbc = 0;
  if (dcSolution) {
    const vB = nB >= 0 ? dcSolution[nB] : 0;
    const vC = nC >= 0 ? dcSolution[nC] : 0;
    const vE = nE >= 0 ? dcSolution[nE] : 0;
    Vbe = vB - vE;
    Vbc = vB - vC;
  }

  const expBE = Math.exp(Math.min(Vbe / Vt, 40));
  const gf = (Is / Vt) * expBE;
  const expBC = Math.exp(Math.min(Vbc / Vt, 40));
  const gr = (Is / Vt) * expBC;

  const gbe = gf / Bf;
  const gbc = gr / Br;
  const gce_be = gf;
  const gce_bc = -gr;

  // Same stamps as DC (small-signal model), but no Ieq terms (those are DC bias)
  stampCGReal(Y, nB, nB, gbe + gbc);
  stampCGReal(Y, nB, nE, -gbe);
  stampCGReal(Y, nB, nC, -gbc);

  stampCGReal(Y, nC, nB, gce_be + gce_bc);
  stampCGReal(Y, nC, nE, -gce_be);
  stampCGReal(Y, nC, nC, -gce_bc);

  stampCGReal(Y, nE, nB, -(gbe + gbc) - (gce_be + gce_bc));
  stampCGReal(Y, nE, nE, gbe + gce_be);
  stampCGReal(Y, nE, nC, gbc + gce_bc);
}

export function stampBJT_PNP_AC(
  Y: ComplexMatrix,
  _b: Complex[],
  nodes: number[],
  props: Record<string, number>,
  _branchIndex: number,
  _omega: number,
  dcSolution?: number[] | null,
): void {
  const nB = nodes[0];
  const nC = nodes[1];
  const nE = nodes[2];

  const Is = props['Is'] ?? 1e-14;
  const Bf = props['Bf'] ?? 100;
  const Br = props['Br'] ?? 1;
  const Vt = props['Vt'] ?? VT_DEFAULT;

  let Veb = 0.6;
  let Vcb = 0;
  if (dcSolution) {
    const vB = nB >= 0 ? dcSolution[nB] : 0;
    const vC = nC >= 0 ? dcSolution[nC] : 0;
    const vE = nE >= 0 ? dcSolution[nE] : 0;
    Veb = vE - vB;
    Vcb = vC - vB;
  }

  const expEB = Math.exp(Math.min(Veb / Vt, 40));
  const gf = (Is / Vt) * expEB;
  const expCB = Math.exp(Math.min(Vcb / Vt, 40));
  const gr = (Is / Vt) * expCB;

  const gbe = gf / Bf;
  const gbc = gr / Br;
  const gce_eb = gf;
  const gce_cb = -gr;

  // PNP small-signal (same structure as DC stamp without Ieq)
  stampCGReal(Y, nB, nB, gbe + gbc);
  stampCGReal(Y, nB, nE, -gbe);
  stampCGReal(Y, nB, nC, -gbc);

  stampCGReal(Y, nC, nB, gce_eb + gce_cb);
  stampCGReal(Y, nC, nE, -gce_eb);
  stampCGReal(Y, nC, nC, -gce_cb);

  stampCGReal(Y, nE, nB, -(gbe + gbc + gce_eb + gce_cb));
  stampCGReal(Y, nE, nE, gbe + gce_eb);
  stampCGReal(Y, nE, nC, gbc + gce_cb);
}

export function stampNMOS_AC(
  Y: ComplexMatrix,
  _b: Complex[],
  nodes: number[],
  props: Record<string, number>,
  _branchIndex: number,
  _omega: number,
  dcSolution?: number[] | null,
): void {
  const nG = nodes[0];
  const nD = nodes[1];
  const nS = nodes[2];

  const Vth = props['Vth'] ?? 0.7;
  const Kn = props['Kn'] ?? 1e-3;
  const lambda = props['lambda'] ?? 0;

  let Vgs = 0;
  let Vds = 0;
  if (dcSolution) {
    const vG = nG >= 0 ? dcSolution[nG] : 0;
    const vD = nD >= 0 ? dcSolution[nD] : 0;
    const vS = nS >= 0 ? dcSolution[nS] : 0;
    Vgs = vG - vS;
    Vds = vD - vS;
  }

  let gm: number;
  let gds: number;

  if (Vgs <= Vth || Vds < 0) {
    gm = 0;
    gds = 0;
  } else if (Vds < Vgs - Vth) {
    gm = Kn * Vds * (1 + lambda * Vds);
    gds = Kn * ((Vgs - Vth) - Vds) * (1 + lambda * Vds) + Kn * ((Vgs - Vth) * Vds - Vds * Vds / 2) * lambda;
  } else {
    const Vov = Vgs - Vth;
    gm = Kn * Vov * (1 + lambda * Vds);
    gds = (Kn / 2) * Vov * Vov * lambda;
  }

  // Small-signal: id = gm*vgs + gds*vds
  stampCGReal(Y, nD, nG, gm);
  stampCGReal(Y, nD, nD, gds);
  stampCGReal(Y, nD, nS, -(gm + gds));

  stampCGReal(Y, nS, nG, -gm);
  stampCGReal(Y, nS, nD, -gds);
  stampCGReal(Y, nS, nS, gm + gds);
}

export function stampPMOS_AC(
  Y: ComplexMatrix,
  _b: Complex[],
  nodes: number[],
  props: Record<string, number>,
  _branchIndex: number,
  _omega: number,
  dcSolution?: number[] | null,
): void {
  const nG = nodes[0];
  const nD = nodes[1];
  const nS = nodes[2];

  const Vthp = Math.abs(props['Vth'] ?? 0.7);
  const Kp = props['Kp'] ?? props['Kn'] ?? 1e-3;
  const lambda = props['lambda'] ?? 0;

  let Vsg = 0;
  let Vsd = 0;
  if (dcSolution) {
    const vG = nG >= 0 ? dcSolution[nG] : 0;
    const vD = nD >= 0 ? dcSolution[nD] : 0;
    const vS = nS >= 0 ? dcSolution[nS] : 0;
    Vsg = vS - vG;
    Vsd = vS - vD;
  }

  let gm: number;
  let gds: number;

  if (Vsg <= Vthp || Vsd < 0) {
    gm = 0;
    gds = 0;
  } else if (Vsd < Vsg - Vthp) {
    gm = Kp * Vsd * (1 + lambda * Vsd);
    gds = Kp * ((Vsg - Vthp) - Vsd) * (1 + lambda * Vsd) + Kp * ((Vsg - Vthp) * Vsd - Vsd * Vsd / 2) * lambda;
  } else {
    const Vov = Vsg - Vthp;
    gm = Kp * Vov * (1 + lambda * Vsd);
    gds = (Kp / 2) * Vov * Vov * lambda;
  }

  // PMOS small-signal: id = gm*vsg + gds*vsd (current from S to D)
  // Source row: current leaving source
  stampCGReal(Y, nS, nS, gm + gds);
  stampCGReal(Y, nS, nG, -gm);
  stampCGReal(Y, nS, nD, -gds);

  // Drain row
  stampCGReal(Y, nD, nS, -(gm + gds));
  stampCGReal(Y, nD, nG, gm);
  stampCGReal(Y, nD, nD, gds);
}

export function stampMutualInductanceAC(
  Y: ComplexMatrix,
  _b: Complex[],
  _nodes: number[],
  props: Record<string, number>,
  _branchIndex: number,
  omega: number,
): void {
  // props: K, L1, L2, branchIndex1, branchIndex2
  // _nodes: [L1_p1, L1_p2, L2_p1, L2_p2] — used by the individual inductor stamps
  const K = props['K'] ?? 0;
  const L1 = props['L1'] ?? 1e-3;
  const L2 = props['L2'] ?? 1e-3;
  const br1 = props['branchIndex1'] ?? -1;
  const br2 = props['branchIndex2'] ?? -1;

  if (br1 < 0 || br2 < 0) return;

  const M = K * Math.sqrt(L1 * L2);
  // Mutual impedance: j*omega*M
  // In the branch equations for inductor 1: V1 = j*w*L1*I1 + j*w*M*I2
  // For inductor 2: V2 = j*w*M*I1 + j*w*L2*I2
  // The self-inductance terms are already stamped by stampInductorAC.
  // We only need to add the mutual terms:
  // Branch 1 equation: ... - j*w*M * I2 = 0  (add to br1 row, br2 col)
  // Branch 2 equation: ... - j*w*M * I1 = 0  (add to br2 row, br1 col)
  const jwM = new Complex(0, -omega * M);
  stampCG(Y, br1, br2, jwM);
  stampCG(Y, br2, br1, jwM);
}

// ────────────────────────────────────────────────────────
// Unified stamp dispatcher
// ────────────────────────────────────────────────────────

/**
 * Stamp a component into the DC/transient MNA system.
 *
 * @param type          Component type
 * @param G             Conductance matrix
 * @param b             Source vector
 * @param nodes         Mapped node indices (-1 for ground)
 * @param props         Component properties (numeric only)
 * @param branchIndex   Branch variable index (for V sources, inductors, opamps)
 * @param solution      Previous solution vector (for Newton-Raphson, null for first iteration)
 * @param transientInfo Optional info for transient stamps: { dt, prevValues }
 */
export function stampComponent(
  type: ComponentType,
  G: Matrix,
  b: number[],
  nodes: number[],
  props: Record<string, number>,
  branchIndex: number,
  solution: number[] | null = null,
  transientInfo?: { dt: number; prevVoltages: Map<string, number>; prevCurrents: Map<string, number>; componentId: string },
): void {
  switch (type) {
    case 'resistor':
      stampResistor(G, b, nodes, props);
      break;

    case 'voltage_source':
    case 'waveform_generator':
      stampVoltageSource(G, b, nodes, props, branchIndex);
      break;

    case 'current_source':
      stampCurrentSource(G, b, nodes, props);
      break;

    case 'led':
      // LED behaves as a diode with ~2V forward voltage
      stampDiode(G, b, nodes, { Is: 1e-14, Vt: 0.026, ...props }, branchIndex, solution);
      break;

    case 'capacitor':
      if (transientInfo) {
        const key = `cap_${transientInfo.componentId}`;
        const vPrev = transientInfo.prevVoltages.get(key) ?? 0;
        stampCapacitorTransient(G, b, nodes, props, branchIndex, transientInfo.dt, vPrev);
      } else {
        stampCapacitorDC(G, b, nodes, props);
      }
      break;

    case 'inductor':
      if (transientInfo) {
        const key = `ind_${transientInfo.componentId}`;
        const iPrev = transientInfo.prevCurrents.get(key) ?? 0;
        stampInductorTransient(G, b, nodes, props, branchIndex, transientInfo.dt, iPrev);
      } else {
        stampInductorDC(G, b, nodes, props, branchIndex);
      }
      break;

    case 'diode':
      stampDiode(G, b, nodes, props, branchIndex, solution);
      break;

    case 'opamp':
      stampOpAmp(G, b, nodes, props, branchIndex);
      break;

    case 'bjt_npn':
      stampBJT_NPN(G, b, nodes, props, branchIndex, solution);
      break;

    case 'bjt_pnp':
      stampBJT_PNP(G, b, nodes, props, branchIndex, solution);
      break;

    case 'nmos':
      stampNMOS(G, b, nodes, props, branchIndex, solution);
      break;

    case 'pmos':
      stampPMOS(G, b, nodes, props, branchIndex, solution);
      break;

    case 'mutual_inductance':
      stampMutualInductanceDC(G, b, nodes, props);
      break;

    case 'multimeter': {
      // _meterMode: 0 = voltage (open circuit), 1 = current (0V source), 2 = resistance
      const meterMode = props['_meterMode'] ?? 0;
      if (meterMode === 1) {
        // Current mode: stamp as 0V voltage source (ammeter — zero impedance)
        stampVoltageSource(G, b, nodes, { voltage: 0 }, branchIndex);
      }
      // Voltage mode: open circuit — no stamp needed, read node voltages after solve
      break;
    }

    case 'ground':
      // Ground component is not stamped — it defines node 0.
      break;
  }
}

/**
 * Stamp a component into the AC (complex) MNA system.
 */
export function stampComponentAC(
  type: ComponentType,
  Y: ComplexMatrix,
  b: Complex[],
  nodes: number[],
  props: Record<string, number>,
  branchIndex: number,
  omega: number,
  dcSolution?: number[] | null,
): void {
  switch (type) {
    case 'resistor':
      stampResistorAC(Y, b, nodes, props);
      break;

    case 'voltage_source':
    case 'waveform_generator':
      stampVoltageSourceAC(Y, b, nodes, props, branchIndex);
      break;

    case 'current_source':
      stampCurrentSourceAC(Y, b, nodes, props);
      break;

    case 'led':
      stampDiodeAC(Y, b, nodes, { Is: 1e-14, Vt: 0.026, ...props }, branchIndex, omega, dcSolution);
      break;

    case 'capacitor':
      stampCapacitorAC(Y, b, nodes, props, branchIndex, omega);
      break;

    case 'inductor':
      stampInductorAC(Y, b, nodes, props, branchIndex, omega);
      break;

    case 'diode':
      stampDiodeAC(Y, b, nodes, props, branchIndex, omega, dcSolution);
      break;

    case 'opamp':
      stampOpAmpAC(Y, b, nodes, props, branchIndex);
      break;

    case 'bjt_npn':
      stampBJT_NPN_AC(Y, b, nodes, props, branchIndex, omega, dcSolution);
      break;

    case 'bjt_pnp':
      stampBJT_PNP_AC(Y, b, nodes, props, branchIndex, omega, dcSolution);
      break;

    case 'nmos':
      stampNMOS_AC(Y, b, nodes, props, branchIndex, omega, dcSolution);
      break;

    case 'pmos':
      stampPMOS_AC(Y, b, nodes, props, branchIndex, omega, dcSolution);
      break;

    case 'mutual_inductance':
      stampMutualInductanceAC(Y, b, nodes, props, branchIndex, omega);
      break;

    case 'multimeter': {
      const meterMode = props['_meterMode'] ?? 0;
      if (meterMode === 1) {
        // Current mode: 0V source in AC
        stampVoltageSourceAC(Y, b, nodes, { voltage: 0 }, branchIndex);
      }
      break;
    }

    case 'ground':
      break;
  }
}
