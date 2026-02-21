import type { Netlist, SolutionStep } from '../../types';
import { solveDC } from '../mna/solver';

/**
 * Result of a Thevenin equivalent circuit computation.
 */
export interface TheveninResult {
  /** Thevenin voltage (open-circuit voltage at the port) in volts. */
  vth: number;
  /** Thevenin resistance in ohms (Infinity if Isc is zero). */
  rth: number;
  /** Open-circuit voltage at the port. */
  voc: number;
  /** Short-circuit current through the port in amps. */
  isc: number;
  /** Step-by-step solution for display. */
  steps: SolutionStep[];
  /** Whether the computation succeeded. */
  success: boolean;
  /** Error message if the computation failed. */
  error?: string;
}

/**
 * Compute the Thevenin equivalent circuit seen from a two-node port.
 *
 * Algorithm:
 *  1. Solve the DC operating point with the port open-circuited to find Voc.
 *  2. Add a 0V voltage source across the port and solve to find Isc.
 *  3. Rth = Voc / Isc.
 *  4. The Thevenin equivalent is Vth = Voc in series with Rth.
 *
 * @param netlist  The circuit netlist.
 * @param nodeA    The positive port node ID.
 * @param nodeB    The negative port node ID.
 */
export function solveThevenin(
  netlist: Netlist,
  nodeA: number,
  nodeB: number,
): TheveninResult {
  const steps: SolutionStep[] = [];

  // ── Step 1: Identify the port ──────────────────────────

  const nodeALabel = netlist.nodes.find(n => n.id === nodeA)?.label ?? `${nodeA}`;
  const nodeBLabel = netlist.nodes.find(n => n.id === nodeB)?.label ?? `${nodeB}`;

  steps.push({
    type: 'identify_nodes',
    title: 'Step 1: Identify the Two Port Nodes',
    lines: [
      `We want the Thevenin equivalent as seen from the port between:`,
      `  Node A (positive): Node ${nodeALabel} (id=${nodeA})`,
      `  Node B (negative): Node ${nodeBLabel} (id=${nodeB})`,
      ``,
      `The Thevenin equivalent consists of a voltage source Vth in series`,
      `with a resistance Rth, replacing everything in the original circuit`,
      `as seen from this port.`,
    ],
  });

  // ── Step 2: Open-circuit voltage (Voc) ──────────────────

  const dcOpen = solveDC(netlist);

  if (!dcOpen.converged) {
    return {
      vth: 0,
      rth: 0,
      voc: 0,
      isc: 0,
      steps,
      success: false,
      error: 'DC analysis failed to converge for open-circuit voltage.',
    };
  }

  const vA_open = dcOpen.nodeVoltages.get(nodeA) ?? 0;
  const vB_open = dcOpen.nodeVoltages.get(nodeB) ?? 0;
  const voc = vA_open - vB_open;

  steps.push({
    type: 'solve',
    title: 'Step 2: Find Open-Circuit Voltage (Voc)',
    lines: [
      `Solve the circuit with the port left open (no load connected).`,
      ``,
      `DC solution (open-circuit):`,
      `  V(node ${nodeALabel}) = ${vA_open.toPrecision(6)} V`,
      `  V(node ${nodeBLabel}) = ${vB_open.toPrecision(6)} V`,
      ``,
      `Open-circuit voltage:`,
      `  Voc = V(node ${nodeALabel}) - V(node ${nodeBLabel})`,
      `      = ${vA_open.toPrecision(6)} - ${vB_open.toPrecision(6)}`,
      `      = ${voc.toPrecision(6)} V`,
    ],
    results: {
      [`V${nodeA}`]: vA_open,
      [`V${nodeB}`]: vB_open,
      Voc: voc,
    },
  });

  // ── Step 3: Short-circuit current (Isc) ──────────────────
  //
  // Add a 0V voltage source from nodeA to nodeB. The current through
  // this source is Isc. We construct a modified netlist with this
  // extra source.

  const shortSourceId = '__thevenin_short__';
  const shortNetlist: Netlist = {
    ...netlist,
    entries: [
      ...netlist.entries,
      {
        componentId: shortSourceId,
        type: 'voltage_source',
        refDes: 'V_short',
        properties: { voltage: 0, frequency: 0, phase: 0 },
        nodes: [nodeA, nodeB],
      },
    ],
  };

  const dcShort = solveDC(shortNetlist);

  if (!dcShort.converged) {
    return {
      vth: voc,
      rth: Infinity,
      voc,
      isc: 0,
      steps,
      success: false,
      error: 'DC analysis failed to converge for short-circuit current.',
    };
  }

  // The branch current through the added 0V source is Isc.
  const isc = dcShort.branchCurrents.get(shortSourceId) ?? 0;

  steps.push({
    type: 'solve',
    title: 'Step 3: Find Short-Circuit Current (Isc)',
    lines: [
      `Short the port by placing a 0V voltage source between node ${nodeALabel} and node ${nodeBLabel}.`,
      `Solve the modified circuit to find the current through the short.`,
      ``,
      `Short-circuit current:`,
      `  Isc = ${isc.toPrecision(6)} A`,
      `      = ${(isc * 1000).toPrecision(6)} mA`,
    ],
    results: {
      Isc: isc,
    },
  });

  // ── Step 4: Calculate Rth = Voc / Isc ───────────────────

  let rth: number;
  const rthLines: string[] = [];

  if (Math.abs(isc) < 1e-15) {
    rth = Infinity;
    rthLines.push(
      `Isc is essentially zero, meaning the port sees infinite resistance.`,
      `This can happen when the circuit has no path for current to flow.`,
      ``,
      `Rth = Infinity`,
    );
  } else {
    rth = voc / isc;
    rthLines.push(
      `Rth = Voc / Isc`,
      `    = ${voc.toPrecision(6)} / ${isc.toPrecision(6)}`,
      `    = ${rth.toPrecision(6)} \u03A9`,
    );

    if (rth < 0) {
      rthLines.push(
        ``,
        `Note: Negative Rth indicates the circuit contains dependent sources`,
        `or active elements that can produce negative resistance.`,
      );
    }
  }

  steps.push({
    type: 'solve',
    title: 'Step 4: Calculate Thevenin Resistance (Rth)',
    lines: rthLines,
    results: {
      Rth: rth,
    },
  });

  // ── Step 5: Thevenin equivalent circuit ──────────────────

  const vth = voc;

  steps.push({
    type: 'summary',
    title: 'Step 5: Thevenin Equivalent Circuit',
    lines: [
      `The Thevenin equivalent circuit seen from the port`,
      `(node ${nodeALabel} to node ${nodeBLabel}) is:`,
      ``,
      `  +----[ Rth ]----+`,
      `  |               |`,
      ` (+)             Node A (${nodeALabel})`,
      ` Vth`,
      ` (-)             Node B (${nodeBLabel})`,
      `  |               |`,
      `  +---------------+`,
      ``,
      `  Vth = ${vth.toPrecision(6)} V`,
      isFinite(rth)
        ? `  Rth = ${rth.toPrecision(6)} \u03A9`
        : `  Rth = \u221E (open circuit)`,
      ``,
      `This equivalent circuit will produce the same voltage and current`,
      `at the port as the original circuit for any load connected between`,
      `node ${nodeALabel} and node ${nodeBLabel}.`,
    ],
    results: {
      Vth: vth,
      Rth: rth,
    },
  });

  return {
    vth,
    rth,
    voc,
    isc,
    steps,
    success: true,
  };
}
