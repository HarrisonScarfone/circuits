import type { CircuitState } from '../../types';

/**
 * Prebuilt example circuits for tutorials and lessons.
 *
 * Pin positions (rotation 0, from extractor.ts):
 *   Resistor (6x4):       p1(0,2)  p2(6,2)
 *   Capacitor (6x4):      p1(0,2)  p2(6,2)
 *   Inductor (6x4):       p1(0,2)  p2(6,2)
 *   Voltage Source (6x6):  positive(3,0)  negative(3,6)
 *   Current Source (6x6):  positive(3,0)  negative(3,6)
 *   Ground (2x3):          gnd(1,0)
 *   Diode (6x4):           anode(0,2)  cathode(6,2)
 *   Opamp (8x6):           in+(0,2)  in-(0,4)  out(8,3)
 *   BJT NPN (6x6):         base(0,3)  collector(6,0)  emitter(6,6)
 *   BJT PNP (6x6):         base(0,3)  collector(6,0)  emitter(6,6)
 *   NMOS (6x6):            gate(0,3)  drain(6,0)  source(6,6)
 *   PMOS (6x6):            gate(0,3)  drain(6,0)  source(6,6)
 *
 * Rotation 90 (resistor/cap/ind/diode, 6x4):
 *   p1 -> (pos.x+3, pos.y-1), p2 -> (pos.x+3, pos.y+5)
 * Rotation 90 (V/I src, 6x6):
 *   pos -> (pos.x+6, pos.y+3), neg -> (pos.x, pos.y+3)
 * Rotation 90 (opamp, 8x6):
 *   in+ -> (pos.x+5, pos.y-1), in- -> (pos.x+3, pos.y-1), out -> (pos.x+4, pos.y+7)
 * Rotation 90 (BJT/MOSFET, 6x6):
 *   base/gate -> (pos.x+3, pos.y)
 *   collector/drain -> (pos.x+6, pos.y+6)
 *   emitter/source -> (pos.x, pos.y+6)
 *
 * Pins at the same grid position auto-connect (no wire needed).
 * Wire segments connect all intermediate integer grid points (Manhattan routing).
 */

/** Simple voltage divider: V1 -> R1 -> Vout -> R2 -> GND (R2 at bottom) */
export const voltageDivider: CircuitState = {
  components: [
    {
      id: 'v1', type: 'voltage_source', refDes: 'V1',
      position: { x: 2, y: 3 }, rotation: 0,
      properties: { voltage: 10, frequency: 0, phase: 0 },
    },
    {
      // R1 at top, vertical (rotation 90)
      // p1 = (11, 1), p2 = (11, 7)
      id: 'r1', type: 'resistor', refDes: 'R1',
      position: { x: 8, y: 2 }, rotation: 90,
      properties: { resistance: 1000 },
    },
    {
      // R2 at bottom, vertical (rotation 90)
      // p1 = (11, 7), p2 = (11, 13)
      // p1 auto-connects to R1 p2 at (11, 7)
      id: 'r2', type: 'resistor', refDes: 'R2',
      position: { x: 8, y: 8 }, rotation: 90,
      properties: { resistance: 2000 },
    },
    {
      // gnd = (11, 13), auto-connects to R2 p2
      id: 'gnd1', type: 'ground', refDes: 'GND1',
      position: { x: 10, y: 13 }, rotation: 0,
      properties: {},
    },
  ],
  wires: [
    // V1 pos (5,3) -> up -> right to R1 p1 (11,1)
    { id: 'w1', points: [{ x: 5, y: 3 }, { x: 5, y: 1 }, { x: 11, y: 1 }] },
    // V1 neg (5,9) -> down -> right to GND/R2 p2 (11,13)
    { id: 'w2', points: [{ x: 5, y: 9 }, { x: 5, y: 13 }, { x: 11, y: 13 }] },
  ],
};

/** Series-parallel: V1 -> R1 -> (R2 || R3) -> GND */
export const seriesParallel: CircuitState = {
  components: [
    {
      id: 'v1', type: 'voltage_source', refDes: 'V1',
      position: { x: 2, y: 3 }, rotation: 0,
      properties: { voltage: 12, frequency: 0, phase: 0 },
    },
    {
      // R1 horizontal: p1 = (7, 3), p2 = (13, 3)
      id: 'r1', type: 'resistor', refDes: 'R1',
      position: { x: 7, y: 1 }, rotation: 0,
      properties: { resistance: 100 },
    },
    {
      // R2 horizontal: p1 = (15, 3), p2 = (21, 3)
      id: 'r2', type: 'resistor', refDes: 'R2',
      position: { x: 15, y: 1 }, rotation: 0,
      properties: { resistance: 200 },
    },
    {
      // R3 horizontal: p1 = (15, 7), p2 = (21, 7)
      id: 'r3', type: 'resistor', refDes: 'R3',
      position: { x: 15, y: 5 }, rotation: 0,
      properties: { resistance: 300 },
    },
    {
      // gnd = (5, 9), auto-connects to V1 neg (5, 9)
      id: 'gnd1', type: 'ground', refDes: 'GND1',
      position: { x: 4, y: 9 }, rotation: 0,
      properties: {},
    },
  ],
  wires: [
    // V1 pos (5,3) -> R1 p1 (7,3)
    { id: 'w1', points: [{ x: 5, y: 3 }, { x: 7, y: 3 }] },
    // R1 p2 (13,3) -> R2 p1 (15,3)
    { id: 'w2', points: [{ x: 13, y: 3 }, { x: 15, y: 3 }] },
    // Junction (15,3) -> R3 p1 (15,7)
    { id: 'w3', points: [{ x: 15, y: 3 }, { x: 15, y: 7 }] },
    // R2 p2 (21,3) -> R3 p2 (21,7)
    { id: 'w4', points: [{ x: 21, y: 3 }, { x: 21, y: 7 }] },
    // Bottom: (21,7) -> down -> left to V1 neg / GND (5,9)
    { id: 'w5', points: [{ x: 21, y: 7 }, { x: 21, y: 9 }, { x: 5, y: 9 }] },
  ],
};

/** Wheatstone bridge: V1 with four resistors in bridge configuration */
export const wheatstoneBridge: CircuitState = {
  components: [
    {
      id: 'v1', type: 'voltage_source', refDes: 'V1',
      position: { x: 2, y: 3 }, rotation: 0,
      properties: { voltage: 10, frequency: 0, phase: 0 },
    },
    {
      // R1 vertical: p1 = (11, 1), p2 = (11, 7)
      id: 'r1', type: 'resistor', refDes: 'R1',
      position: { x: 8, y: 2 }, rotation: 90,
      properties: { resistance: 1000 },
    },
    {
      // R2 vertical: p1 = (11, 7), p2 = (11, 13)
      // p1 auto-connects to R1 p2 at (11,7)
      id: 'r2', type: 'resistor', refDes: 'R2',
      position: { x: 8, y: 8 }, rotation: 90,
      properties: { resistance: 2000 },
    },
    {
      // R3 vertical: p1 = (19, 1), p2 = (19, 7)
      id: 'r3', type: 'resistor', refDes: 'R3',
      position: { x: 16, y: 2 }, rotation: 90,
      properties: { resistance: 1500 },
    },
    {
      // R4 vertical: p1 = (19, 7), p2 = (19, 13)
      // p1 auto-connects to R3 p2 at (19,7)
      id: 'r4', type: 'resistor', refDes: 'R4',
      position: { x: 16, y: 8 }, rotation: 90,
      properties: { resistance: 3000 },
    },
    {
      // gnd = (11, 13), auto-connects to R2 p2
      id: 'gnd1', type: 'ground', refDes: 'GND1',
      position: { x: 10, y: 13 }, rotation: 0,
      properties: {},
    },
  ],
  wires: [
    // V1 pos (5,3) -> up -> right to R1 p1 (11,1) [top rail]
    { id: 'w1', points: [{ x: 5, y: 3 }, { x: 5, y: 1 }, { x: 11, y: 1 }] },
    // R1 p1 (11,1) -> R3 p1 (19,1) [top rail continues]
    { id: 'w2', points: [{ x: 11, y: 1 }, { x: 19, y: 1 }] },
    // R2 p2 / GND (11,13) -> R4 p2 (19,13) [bottom rail]
    { id: 'w3', points: [{ x: 11, y: 13 }, { x: 19, y: 13 }] },
    // V1 neg (5,9) -> down -> right to bottom rail (11,13)
    { id: 'w4', points: [{ x: 5, y: 9 }, { x: 5, y: 13 }, { x: 11, y: 13 }] },
  ],
};

/** Simple V + R circuit for lesson 1 */
export const simpleVR: CircuitState = {
  components: [
    {
      // V1: pos = (5, 3), neg = (5, 9)
      id: 'v1', type: 'voltage_source', refDes: 'V1',
      position: { x: 2, y: 3 }, rotation: 0,
      properties: { voltage: 5, frequency: 0, phase: 0 },
    },
    {
      // R1 horizontal: p1 = (8, 3), p2 = (14, 3)
      id: 'r1', type: 'resistor', refDes: 'R1',
      position: { x: 8, y: 1 }, rotation: 0,
      properties: { resistance: 1000 },
    },
    {
      // gnd = (5, 9), auto-connects to V1 neg
      id: 'gnd1', type: 'ground', refDes: 'GND1',
      position: { x: 4, y: 9 }, rotation: 0,
      properties: {},
    },
  ],
  wires: [
    // V1 pos (5,3) -> R1 p1 (8,3)
    { id: 'w1', points: [{ x: 5, y: 3 }, { x: 8, y: 3 }] },
    // R1 p2 (14,3) -> down -> left to V1 neg / GND (5,9)
    { id: 'w2', points: [{ x: 14, y: 3 }, { x: 14, y: 9 }, { x: 5, y: 9 }] },
  ],
};

/** Two-node circuit for KCL lesson (V1 + R1 + R2 + I1) */
export const twoNodeCircuit: CircuitState = {
  components: [
    {
      // V1: pos = (5, 2), neg = (5, 8)
      id: 'v1', type: 'voltage_source', refDes: 'V1',
      position: { x: 2, y: 2 }, rotation: 0,
      properties: { voltage: 10, frequency: 0, phase: 0 },
    },
    {
      // R1 horizontal: p1 = (7, 2), p2 = (13, 2)
      id: 'r1', type: 'resistor', refDes: 'R1',
      position: { x: 7, y: 0 }, rotation: 0,
      properties: { resistance: 2000 },
    },
    {
      // R2 vertical: p1 = (14, 3), p2 = (14, 9)
      id: 'r2', type: 'resistor', refDes: 'R2',
      position: { x: 11, y: 4 }, rotation: 90,
      properties: { resistance: 4000 },
    },
    {
      // I1: pos = (21, 2), neg = (21, 8)
      id: 'i1', type: 'current_source', refDes: 'I1',
      position: { x: 18, y: 2 }, rotation: 0,
      properties: { current: 0.002, frequency: 0, phase: 0 },
    },
    {
      // gnd = (5, 8), auto-connects to V1 neg
      id: 'gnd1', type: 'ground', refDes: 'GND1',
      position: { x: 4, y: 8 }, rotation: 0,
      properties: {},
    },
  ],
  wires: [
    // V1 pos (5,2) -> R1 p1 (7,2)
    { id: 'w1', points: [{ x: 5, y: 2 }, { x: 7, y: 2 }] },
    // R1 p2 (13,2) -> R2 p1 (14,3) [L-shaped: right then down]
    { id: 'w2', points: [{ x: 13, y: 2 }, { x: 14, y: 2 }, { x: 14, y: 3 }] },
    // R1 p2 (13,2) -> I1 pos (21,2) [top rail, node A]
    { id: 'w3', points: [{ x: 13, y: 2 }, { x: 21, y: 2 }] },
    // R2 p2 (14,9) -> left -> V1 neg / GND (5,8) [bottom rail]
    { id: 'w4', points: [{ x: 14, y: 9 }, { x: 14, y: 8 }, { x: 5, y: 8 }] },
    // I1 neg (21,8) -> left to bottom rail
    { id: 'w5', points: [{ x: 21, y: 8 }, { x: 14, y: 8 }] },
  ],
};

/** Supernode circuit: voltage source between two non-ground nodes */
export const supernodeCircuit: CircuitState = {
  components: [
    {
      // I1: pos = (5, 2), neg = (5, 8)
      id: 'i1', type: 'current_source', refDes: 'I1',
      position: { x: 2, y: 2 }, rotation: 0,
      properties: { current: 0.01, frequency: 0, phase: 0 },
    },
    {
      // V1 rotation 90: neg = (8, 3), pos = (14, 3)
      id: 'v1', type: 'voltage_source', refDes: 'V1',
      position: { x: 8, y: 0 }, rotation: 90,
      properties: { voltage: 5, frequency: 0, phase: 0 },
    },
    {
      // R1 vertical: p1 = (9, 4), p2 = (9, 10)
      id: 'r1', type: 'resistor', refDes: 'R1',
      position: { x: 6, y: 5 }, rotation: 90,
      properties: { resistance: 1000 },
    },
    {
      // R2 vertical: p1 = (15, 4), p2 = (15, 10)
      id: 'r2', type: 'resistor', refDes: 'R2',
      position: { x: 12, y: 5 }, rotation: 90,
      properties: { resistance: 2000 },
    },
    {
      // gnd = (9, 10), auto-connects to R1 p2
      id: 'gnd1', type: 'ground', refDes: 'GND1',
      position: { x: 8, y: 10 }, rotation: 0,
      properties: {},
    },
  ],
  wires: [
    // I1 pos (5,2) -> right -> down to V1 neg (8,3) [node A]
    { id: 'w1', points: [{ x: 5, y: 2 }, { x: 5, y: 3 }, { x: 8, y: 3 }] },
    // V1 neg (8,3) -> R1 p1 (9,4) [node A continues]
    { id: 'w2', points: [{ x: 8, y: 3 }, { x: 9, y: 3 }, { x: 9, y: 4 }] },
    // V1 pos (14,3) -> R2 p1 (15,4) [node B]
    { id: 'w3', points: [{ x: 14, y: 3 }, { x: 15, y: 3 }, { x: 15, y: 4 }] },
    // R1 p2 / GND (9,10) -> R2 p2 (15,10) [ground rail]
    { id: 'w4', points: [{ x: 9, y: 10 }, { x: 15, y: 10 }] },
    // I1 neg (5,8) -> down -> right to ground rail (9,10)
    { id: 'w5', points: [{ x: 5, y: 8 }, { x: 5, y: 10 }, { x: 9, y: 10 }] },
  ],
};

/** Simple BJT common-emitter amplifier for transistor lesson */
export const bjtCommonEmitter: CircuitState = {
  components: [
    {
      // VCC: pos = (5, 1), neg = (5, 7)
      id: 'vcc', type: 'voltage_source', refDes: 'VCC',
      position: { x: 2, y: 1 }, rotation: 0,
      properties: { voltage: 12, frequency: 0, phase: 0 },
    },
    {
      // RB horizontal: p1 = (4, 7), p2 = (10, 7)
      id: 'rb', type: 'resistor', refDes: 'RB',
      position: { x: 4, y: 5 }, rotation: 0,
      properties: { resistance: 100000 },
    },
    {
      // RC horizontal: p1 = (10, 4), p2 = (16, 4)
      id: 'rc', type: 'resistor', refDes: 'RC',
      position: { x: 10, y: 2 }, rotation: 0,
      properties: { resistance: 2000 },
    },
    {
      // Q1: base = (10, 7), collector = (16, 4), emitter = (16, 10)
      // base auto-connects to RB p2 (10,7)
      // collector auto-connects to RC p2 (16,4)
      id: 'q1', type: 'bjt_npn', refDes: 'Q1',
      position: { x: 10, y: 4 }, rotation: 0,
      properties: { beta: 100, is: 1e-14, vt: 0.026 },
    },
    {
      // RE horizontal: p1 = (10, 10), p2 = (16, 10)
      // p2 auto-connects to Q1 emitter (16,10)
      id: 're', type: 'resistor', refDes: 'RE',
      position: { x: 10, y: 8 }, rotation: 0,
      properties: { resistance: 500 },
    },
    {
      // gnd = (10, 10), auto-connects to RE p1
      id: 'gnd1', type: 'ground', refDes: 'GND1',
      position: { x: 9, y: 10 }, rotation: 0,
      properties: {},
    },
  ],
  wires: [
    // VCC pos (5,1) -> right -> down to RC p1 (10,4)
    { id: 'w1', points: [{ x: 5, y: 1 }, { x: 10, y: 1 }, { x: 10, y: 4 }] },
    // VCC pos (5,1) -> left -> down to RB p1 (4,7)
    { id: 'w2', points: [{ x: 5, y: 1 }, { x: 4, y: 1 }, { x: 4, y: 7 }] },
    // VCC neg (5,7) -> down -> right to GND / RE p1 (10,10)
    { id: 'w3', points: [{ x: 5, y: 7 }, { x: 5, y: 10 }, { x: 10, y: 10 }] },
  ],
};

// ════════════════════════════════════════════════════════════════
// NEW CIRCUITS - Comprehensive undergrad circuit examples
// ════════════════════════════════════════════════════════════════

/**
 * RC Low-Pass Filter
 *
 * Classic first-order RC low-pass filter.
 * V1 -> R1 -> node Vout -> C1 -> GND
 * The output voltage is taken across the capacitor.
 * Cutoff frequency: f_c = 1 / (2 * pi * R * C)
 *
 * Layout:
 *   V1 at (2,3): pos=(5,3), neg=(5,9)
 *   R1 horizontal at (7,1): p1=(7,3), p2=(13,3)
 *   C1 vertical (rot 90) at (10,4): p1=(13,3), p2=(13,9)
 *   GND at (12,9): gnd=(13,9) — auto-connects to C1 p2
 */
export const rcLowPass: CircuitState = {
  components: [
    {
      // V1: pos = (5,3), neg = (5,9)
      id: 'v1', type: 'voltage_source', refDes: 'V1',
      position: { x: 2, y: 3 }, rotation: 0,
      properties: { voltage: 5, frequency: 1000, phase: 0 },
    },
    {
      // R1 horizontal: p1 = (7,3), p2 = (13,3)
      id: 'r1', type: 'resistor', refDes: 'R1',
      position: { x: 7, y: 1 }, rotation: 0,
      properties: { resistance: 1000 },
    },
    {
      // C1 vertical (rotation 90): p1 = (13,3), p2 = (13,9)
      id: 'c1', type: 'capacitor', refDes: 'C1',
      position: { x: 10, y: 4 }, rotation: 90,
      properties: { capacitance: 1e-6 },
    },
    {
      // gnd = (13,9), auto-connects to C1 p2
      id: 'gnd1', type: 'ground', refDes: 'GND1',
      position: { x: 12, y: 9 }, rotation: 0,
      properties: {},
    },
  ],
  wires: [
    // V1 pos (5,3) -> R1 p1 (7,3)
    { id: 'w1', points: [{ x: 5, y: 3 }, { x: 7, y: 3 }] },
    // V1 neg (5,9) -> right to GND/C1 p2 (13,9)
    { id: 'w2', points: [{ x: 5, y: 9 }, { x: 13, y: 9 }] },
  ],
};

/**
 * RLC Series Resonant Circuit
 *
 * Series RLC circuit driven by an AC voltage source.
 * V1 -> R1 -> L1 -> C1 -> GND
 * Resonant frequency: f_0 = 1 / (2 * pi * sqrt(L * C))
 *
 * Layout:
 *   V1 at (2,3): pos=(5,3), neg=(5,9)
 *   R1 horizontal at (7,1): p1=(7,3), p2=(13,3)
 *   L1 horizontal at (15,1): p1=(15,3), p2=(21,3)
 *   C1 vertical (rot 90) at (18,4): p1=(21,3), p2=(21,9)
 *   GND at (20,9): gnd=(21,9)
 */
export const rlcSeries: CircuitState = {
  components: [
    {
      // V1: pos = (5,3), neg = (5,9)
      id: 'v1', type: 'voltage_source', refDes: 'V1',
      position: { x: 2, y: 3 }, rotation: 0,
      properties: { voltage: 5, frequency: 1000, phase: 0 },
    },
    {
      // R1 horizontal: p1 = (7,3), p2 = (13,3)
      id: 'r1', type: 'resistor', refDes: 'R1',
      position: { x: 7, y: 1 }, rotation: 0,
      properties: { resistance: 100 },
    },
    {
      // L1 horizontal: p1 = (15,3), p2 = (21,3)
      id: 'l1', type: 'inductor', refDes: 'L1',
      position: { x: 15, y: 1 }, rotation: 0,
      properties: { inductance: 10e-3 },
    },
    {
      // C1 vertical (rotation 90): p1 = (21,3), p2 = (21,9)
      id: 'c1', type: 'capacitor', refDes: 'C1',
      position: { x: 18, y: 4 }, rotation: 90,
      properties: { capacitance: 1e-6 },
    },
    {
      // gnd = (21,9), auto-connects to C1 p2
      id: 'gnd1', type: 'ground', refDes: 'GND1',
      position: { x: 20, y: 9 }, rotation: 0,
      properties: {},
    },
  ],
  wires: [
    // V1 pos (5,3) -> R1 p1 (7,3)
    { id: 'w1', points: [{ x: 5, y: 3 }, { x: 7, y: 3 }] },
    // R1 p2 (13,3) -> L1 p1 (15,3)
    { id: 'w2', points: [{ x: 13, y: 3 }, { x: 15, y: 3 }] },
    // V1 neg (5,9) -> right to GND/C1 p2 (21,9)
    { id: 'w3', points: [{ x: 5, y: 9 }, { x: 21, y: 9 }] },
  ],
};

/**
 * Inverting Op-Amp Amplifier
 *
 * Classic inverting amplifier configuration.
 * Vin -> Rin -> opamp in- -> Rf feedback to output
 * in+ tied to GND.
 * Gain = -Rf / Rin = -10
 *
 * Layout:
 *   V1 at (2,7): pos=(5,7), neg=(5,13)
 *   Rin horizontal at (7,5): p1=(7,7), p2=(13,7)
 *   U1 at (15,3): in+=(15,5), in-=(15,7), out=(23,6)
 *   Rf horizontal at (13,0): p1=(13,2), p2=(19,2)
 *   GND1 at (14,5): gnd=(15,5), auto-connects to opamp in+
 *   GND2 at (4,13): gnd=(5,13), auto-connects to V1 neg
 *
 * Note: Rf starts at x=13 (not x=15) so the feedback wire from in- (15,7)
 * routes left to (13,7) then up to Rf p1 (13,2), avoiding in+ at (15,5).
 */
export const opampInverting: CircuitState = {
  components: [
    {
      // V1: pos=(5,7), neg=(5,13)
      id: 'v1', type: 'voltage_source', refDes: 'Vin',
      position: { x: 2, y: 7 }, rotation: 0,
      properties: { voltage: 1, frequency: 0, phase: 0 },
    },
    {
      // Rin horizontal: p1=(7,7), p2=(13,7)
      id: 'rin', type: 'resistor', refDes: 'Rin',
      position: { x: 7, y: 5 }, rotation: 0,
      properties: { resistance: 1000 },
    },
    {
      // U1 opamp: in+=(15,5), in-=(15,7), out=(23,6)
      id: 'u1', type: 'opamp', refDes: 'U1',
      position: { x: 15, y: 3 }, rotation: 0,
      properties: { gain: 1e6 },
    },
    {
      // Rf horizontal: p1=(13,2), p2=(19,2)
      id: 'rf', type: 'resistor', refDes: 'Rf',
      position: { x: 13, y: 0 }, rotation: 0,
      properties: { resistance: 10000 },
    },
    {
      // GND for opamp in+ at (14,5): gnd=(15,5), auto-connects to in+
      id: 'gnd1', type: 'ground', refDes: 'GND1',
      position: { x: 14, y: 5 }, rotation: 0,
      properties: {},
    },
    {
      // GND for V1 neg at (4,13): gnd=(5,13), auto-connects to V1 neg
      id: 'gnd2', type: 'ground', refDes: 'GND2',
      position: { x: 4, y: 13 }, rotation: 0,
      properties: {},
    },
  ],
  wires: [
    // V1 pos (5,7) -> Rin p1 (7,7)
    { id: 'w1', points: [{ x: 5, y: 7 }, { x: 7, y: 7 }] },
    // Rin p2 (13,7) -> opamp in- (15,7)
    { id: 'w2', points: [{ x: 13, y: 7 }, { x: 15, y: 7 }] },
    // in- node: Rin p2 (13,7) up to Rf p1 (13,2) [avoids in+ at (15,5)]
    { id: 'w3', points: [{ x: 13, y: 7 }, { x: 13, y: 2 }] },
    // opamp out (23,6) -> up to (23,2) -> left to Rf p2 (19,2)
    { id: 'w4', points: [{ x: 23, y: 6 }, { x: 23, y: 2 }, { x: 19, y: 2 }] },
    // GND2 (5,13) already auto-connects to V1 neg; GND1 auto-connects to in+
  ],
};

/**
 * Summing Amplifier (Op-Amp)
 *
 * Two input voltages V1 and V2 summed through R1 and R2 to the inverting input.
 * Rf provides feedback from output to in-.
 * in+ tied to GND.
 * Vout = -(Rf/R1 * V1 + Rf/R2 * V2)
 *
 * Layout:
 *   V1 at (2,5): pos=(5,5), neg=(5,11)
 *   V2 at (2,13): pos=(5,13), neg=(5,19)
 *   R1 horizontal at (7,3): p1=(7,5), p2=(13,5)
 *   R2 horizontal at (7,11): p1=(7,13), p2=(13,13)
 *   U1 opamp at (17,5): in+=(17,7), in-=(17,9), out=(25,8)
 *   Rf horizontal at (15,1): p1=(15,3), p2=(21,3) [offset left to avoid in+ at (17,7)]
 *   GND1 at (16,7): gnd=(17,7), auto-connects to in+
 *   GND2 at (4,19): gnd=(5,19), auto-connects to V2 neg
 *
 * Feedback routes via x=15 (summing junction to Rf p1), avoiding in+ at x=17.
 */
export const opampSumming: CircuitState = {
  components: [
    {
      // V1: pos=(5,5), neg=(5,11)
      id: 'v1', type: 'voltage_source', refDes: 'V1',
      position: { x: 2, y: 5 }, rotation: 0,
      properties: { voltage: 1, frequency: 0, phase: 0 },
    },
    {
      // V2: pos=(5,13), neg=(5,19)
      id: 'v2', type: 'voltage_source', refDes: 'V2',
      position: { x: 2, y: 13 }, rotation: 0,
      properties: { voltage: 2, frequency: 0, phase: 0 },
    },
    {
      // R1 horizontal: p1=(7,5), p2=(13,5)
      id: 'r1', type: 'resistor', refDes: 'R1',
      position: { x: 7, y: 3 }, rotation: 0,
      properties: { resistance: 1000 },
    },
    {
      // R2 horizontal: p1=(7,13), p2=(13,13)
      id: 'r2', type: 'resistor', refDes: 'R2',
      position: { x: 7, y: 11 }, rotation: 0,
      properties: { resistance: 1000 },
    },
    {
      // U1 opamp: in+=(17,7), in-=(17,9), out=(25,8)
      id: 'u1', type: 'opamp', refDes: 'U1',
      position: { x: 17, y: 5 }, rotation: 0,
      properties: { gain: 1e6 },
    },
    {
      // Rf horizontal: p1=(15,3), p2=(21,3) [offset left to avoid routing through in+]
      id: 'rf', type: 'resistor', refDes: 'Rf',
      position: { x: 15, y: 1 }, rotation: 0,
      properties: { resistance: 10000 },
    },
    {
      // GND1 at (16,7): gnd=(17,7), auto-connects to in+
      id: 'gnd1', type: 'ground', refDes: 'GND1',
      position: { x: 16, y: 7 }, rotation: 0,
      properties: {},
    },
    {
      // GND2 at (4,19): gnd=(5,19), auto-connects to V2 neg
      id: 'gnd2', type: 'ground', refDes: 'GND2',
      position: { x: 4, y: 19 }, rotation: 0,
      properties: {},
    },
  ],
  wires: [
    // V1 pos (5,5) -> R1 p1 (7,5)
    { id: 'w1', points: [{ x: 5, y: 5 }, { x: 7, y: 5 }] },
    // V2 pos (5,13) -> R2 p1 (7,13)
    { id: 'w2', points: [{ x: 5, y: 13 }, { x: 7, y: 13 }] },
    // R1 p2 (13,5) -> down to summing junction (13,9)
    { id: 'w3', points: [{ x: 13, y: 5 }, { x: 13, y: 9 }] },
    // R2 p2 (13,13) -> up to summing junction (13,9)
    { id: 'w4', points: [{ x: 13, y: 13 }, { x: 13, y: 9 }] },
    // Summing junction (13,9) -> right to opamp in- (17,9)
    { id: 'w5', points: [{ x: 13, y: 9 }, { x: 17, y: 9 }] },
    // in- node: junction (13,9) -> left to (15,9) -> up to Rf p1 (15,3)
    // Using x=15 avoids in+ (17,7). Route from summing junction up.
    { id: 'w6', points: [{ x: 15, y: 9 }, { x: 15, y: 3 }] },
    // opamp out (25,8) -> up to (25,3) -> left to Rf p2 (21,3)
    { id: 'w7', points: [{ x: 25, y: 8 }, { x: 25, y: 3 }, { x: 21, y: 3 }] },
    // V1 neg (5,11) -> down to V2 neg/GND (5,19)
    { id: 'w8', points: [{ x: 5, y: 11 }, { x: 5, y: 19 }] },
  ],
};

/**
 * Voltage Follower (Op-Amp Buffer)
 *
 * Unity-gain buffer: output connected directly to in-, in+ receives signal.
 * Vout = Vin (gain = 1), provides impedance isolation.
 *
 * Layout:
 *   V1 at (2,5): pos=(5,5), neg=(5,11)
 *   U1 opamp at (11,3): in+=(11,5), in-=(11,7), out=(19,6)
 *   GND at (4,11): gnd=(5,11), auto-connects to V1 neg
 *
 * Wires:
 *   V1 pos (5,5) -> opamp in+ (11,5)
 *   opamp out (19,6) -> down to (19,7) -> left to in- (11,7) [feedback]
 */
export const opampFollower: CircuitState = {
  components: [
    {
      // V1: pos=(5,5), neg=(5,11)
      id: 'v1', type: 'voltage_source', refDes: 'Vin',
      position: { x: 2, y: 5 }, rotation: 0,
      properties: { voltage: 3, frequency: 0, phase: 0 },
    },
    {
      // U1 opamp: in+=(11,5), in-=(11,7), out=(19,6)
      id: 'u1', type: 'opamp', refDes: 'U1',
      position: { x: 11, y: 3 }, rotation: 0,
      properties: { gain: 1e6 },
    },
    {
      // GND at (4,11): gnd=(5,11), auto-connects to V1 neg
      id: 'gnd1', type: 'ground', refDes: 'GND1',
      position: { x: 4, y: 11 }, rotation: 0,
      properties: {},
    },
  ],
  wires: [
    // V1 pos (5,5) -> opamp in+ (11,5)
    { id: 'w1', points: [{ x: 5, y: 5 }, { x: 11, y: 5 }] },
    // opamp out (19,6) -> down to (19,7) -> left to opamp in- (11,7) [unity feedback]
    { id: 'w2', points: [{ x: 19, y: 6 }, { x: 19, y: 7 }, { x: 11, y: 7 }] },
    // GND (5,11) connected — no extra wire needed, auto-connects to V1 neg
  ],
};

/**
 * Op-Amp Integrator
 *
 * Integrator circuit: Vin -> R -> opamp in-, C from in- to output.
 * in+ tied to GND.
 * Vout = -(1 / RC) * integral(Vin) dt
 *
 * Layout:
 *   V1 at (2,7): pos=(5,7), neg=(5,13)
 *   R horizontal at (7,5): p1=(7,7), p2=(13,7)
 *   U1 opamp at (15,3): in+=(15,5), in-=(15,7), out=(23,6)
 *   C horizontal at (15,0): p1=(15,2), p2=(21,2) [feedback cap]
 *   GND1 at (14,5): gnd=(15,5), auto-connects to in+
 *   GND2 at (4,13): gnd=(5,13), auto-connects to V1 neg
 *
 * Wires:
 *   V1 pos (5,7) -> R p1 (7,7)
 *   R p2 (13,7) -> opamp in- (15,7)
 *   in- (15,7) -> up to C p1 (15,2) [feedback path]
 *   out (23,6) -> up to (23,2) -> left to C p2 (21,2)
 *   V1 neg/GND1 shared ground
 */
export const opampIntegrator: CircuitState = {
  components: [
    {
      // V1: pos=(5,7), neg=(5,13)
      id: 'v1', type: 'voltage_source', refDes: 'Vin',
      position: { x: 2, y: 7 }, rotation: 0,
      properties: { voltage: 1, frequency: 100, phase: 0 },
    },
    {
      // R horizontal: p1=(7,7), p2=(13,7)
      id: 'r1', type: 'resistor', refDes: 'R1',
      position: { x: 7, y: 5 }, rotation: 0,
      properties: { resistance: 10000 },
    },
    {
      // U1 opamp: in+=(15,5), in-=(15,7), out=(23,6)
      id: 'u1', type: 'opamp', refDes: 'U1',
      position: { x: 15, y: 3 }, rotation: 0,
      properties: { gain: 1e6 },
    },
    {
      // C feedback horizontal: p1=(13,2), p2=(19,2) [offset left to avoid in+ at (15,5)]
      id: 'c1', type: 'capacitor', refDes: 'C1',
      position: { x: 13, y: 0 }, rotation: 0,
      properties: { capacitance: 1e-6 },
    },
    {
      // GND1 at (14,5): gnd=(15,5), auto-connects to opamp in+
      id: 'gnd1', type: 'ground', refDes: 'GND1',
      position: { x: 14, y: 5 }, rotation: 0,
      properties: {},
    },
    {
      // GND2 at (4,13): gnd=(5,13), auto-connects to V1 neg
      id: 'gnd2', type: 'ground', refDes: 'GND2',
      position: { x: 4, y: 13 }, rotation: 0,
      properties: {},
    },
  ],
  wires: [
    // V1 pos (5,7) -> R p1 (7,7)
    { id: 'w1', points: [{ x: 5, y: 7 }, { x: 7, y: 7 }] },
    // R p2 (13,7) -> opamp in- (15,7)
    { id: 'w2', points: [{ x: 13, y: 7 }, { x: 15, y: 7 }] },
    // in- node: R p2 (13,7) up to C p1 (13,2) [avoids in+ at (15,5)]
    { id: 'w3', points: [{ x: 13, y: 7 }, { x: 13, y: 2 }] },
    // opamp out (23,6) -> up to (23,2) -> left to C p2 (19,2)
    { id: 'w4', points: [{ x: 23, y: 6 }, { x: 23, y: 2 }, { x: 19, y: 2 }] },
    // GND1 auto-connects to in+; GND2 auto-connects to V1 neg
  ],
};

/**
 * Emitter Follower (BJT Common-Collector)
 *
 * Common-collector configuration providing voltage buffering with ~unity gain.
 * VCC -> collector (direct), base biased through RB from VCC, emitter through RE to GND.
 * Vout taken at the emitter (across RE).
 * Voltage gain ~1, high input impedance, low output impedance.
 *
 * Layout:
 *   VCC at (2,1): pos=(5,1), neg=(5,7)
 *   RB horizontal at (9,5): p1=(9,7), p2=(15,7)
 *   Q1 at (15,4): base=(15,7), collector=(21,4), emitter=(21,10)
 *   RE vertical (rot 90) at (18,11): p1=(21,10), p2=(21,16)
 *   GND at (20,16): gnd=(21,16), auto-connects to RE p2
 */
export const emitterFollower: CircuitState = {
  components: [
    {
      // VCC: pos=(5,1), neg=(5,7)
      id: 'vcc', type: 'voltage_source', refDes: 'VCC',
      position: { x: 2, y: 1 }, rotation: 0,
      properties: { voltage: 12, frequency: 0, phase: 0 },
    },
    {
      // RB horizontal: p1=(9,7), p2=(15,7)
      id: 'rb', type: 'resistor', refDes: 'RB',
      position: { x: 9, y: 5 }, rotation: 0,
      properties: { resistance: 100000 },
    },
    {
      // Q1 NPN: base=(15,7), collector=(21,4), emitter=(21,10)
      id: 'q1', type: 'bjt_npn', refDes: 'Q1',
      position: { x: 15, y: 4 }, rotation: 0,
      properties: { beta: 100, is: 1e-14, vt: 0.026 },
    },
    {
      // RE vertical (rot 90): p1=(21,10), p2=(21,16)
      id: 're', type: 'resistor', refDes: 'RE',
      position: { x: 18, y: 11 }, rotation: 90,
      properties: { resistance: 1000 },
    },
    {
      // GND at (20,16): gnd=(21,16), auto-connects to RE p2
      id: 'gnd1', type: 'ground', refDes: 'GND1',
      position: { x: 20, y: 16 }, rotation: 0,
      properties: {},
    },
  ],
  wires: [
    // VCC pos (5,1) -> right to (21,1) -> down to collector (21,4)
    { id: 'w1', points: [{ x: 5, y: 1 }, { x: 21, y: 1 }, { x: 21, y: 4 }] },
    // VCC pos (5,1) -> right to (9,1) -> down to RB p1 (9,7) [avoids VCC neg at (5,7)]
    { id: 'w2', points: [{ x: 5, y: 1 }, { x: 9, y: 1 }, { x: 9, y: 7 }] },
    // VCC neg (5,7) -> down to (5,16) -> right to GND (21,16)
    { id: 'w3', points: [{ x: 5, y: 7 }, { x: 5, y: 16 }, { x: 21, y: 16 }] },
  ],
};

/**
 * BJT Current Mirror
 *
 * Two NPN transistors; Q1 is diode-connected (base tied to collector)
 * to set the reference current through Rref. Q2 mirrors that current.
 * Iout ~= Iref = (VCC - Vbe) / Rref
 *
 * Layout:
 *   VCC at (2,1): pos=(5,1), neg=(5,7)
 *   Rref vertical (rot 90) at (6,2): p1=(9,1), p2=(9,7) — auto-connects to Q1 collector
 *   Q1 at (3,7): base=(3,10), collector=(9,7), emitter=(9,13)
 *   Q2 at (15,7): base=(15,10), collector=(21,7), emitter=(21,13)
 *   Rload vertical (rot 90) at (18,2): p1=(21,1), p2=(21,7) — auto-connects to Q2 collector
 *   GND at (8,13): gnd=(9,13), auto-connects to Q1 emitter
 *
 * Diode connection routes via x=10 to avoid Q1 collector/emitter column at x=9.
 */
export const bjtCurrentMirror: CircuitState = {
  components: [
    {
      // VCC: pos=(5,1), neg=(5,7)
      id: 'vcc', type: 'voltage_source', refDes: 'VCC',
      position: { x: 2, y: 1 }, rotation: 0,
      properties: { voltage: 12, frequency: 0, phase: 0 },
    },
    {
      // Rref vertical (rot 90): p1=(9,1), p2=(9,7)
      id: 'rref', type: 'resistor', refDes: 'Rref',
      position: { x: 6, y: 2 }, rotation: 90,
      properties: { resistance: 10000 },
    },
    {
      // Q1 NPN (diode-connected): base=(3,10), collector=(9,7), emitter=(9,13)
      id: 'q1', type: 'bjt_npn', refDes: 'Q1',
      position: { x: 3, y: 7 }, rotation: 0,
      properties: { beta: 100, is: 1e-14, vt: 0.026 },
    },
    {
      // Q2 NPN (mirror): base=(15,10), collector=(21,7), emitter=(21,13)
      id: 'q2', type: 'bjt_npn', refDes: 'Q2',
      position: { x: 15, y: 7 }, rotation: 0,
      properties: { beta: 100, is: 1e-14, vt: 0.026 },
    },
    {
      // Rload vertical (rot 90): p1=(21,1), p2=(21,7) — p2 auto-connects to Q2 collector
      id: 'rload', type: 'resistor', refDes: 'Rload',
      position: { x: 18, y: 2 }, rotation: 90,
      properties: { resistance: 5000 },
    },
    {
      // GND at (8,13): gnd=(9,13), auto-connects to Q1 emitter
      id: 'gnd1', type: 'ground', refDes: 'GND1',
      position: { x: 8, y: 13 }, rotation: 0,
      properties: {},
    },
  ],
  wires: [
    // VCC pos (5,1) -> right to Rref p1 (9,1)
    { id: 'w1', points: [{ x: 5, y: 1 }, { x: 9, y: 1 }] },
    // Rref p1 (9,1) -> right to Rload p1 (21,1) [top rail continues]
    { id: 'w2', points: [{ x: 9, y: 1 }, { x: 21, y: 1 }] },
    // VCC neg (5,7) -> down -> right to GND / Q1 emitter (9,13)
    { id: 'w3', points: [{ x: 5, y: 7 }, { x: 5, y: 13 }, { x: 9, y: 13 }] },
    // Q1 emitter (9,13) -> right to Q2 emitter (21,13) [ground rail]
    { id: 'w4', points: [{ x: 9, y: 13 }, { x: 21, y: 13 }] },
    // Q1 diode connection: collector (9,7) -> right to (10,7) -> down to (10,10) -> left to base (3,10)
    { id: 'w5', points: [{ x: 9, y: 7 }, { x: 10, y: 7 }, { x: 10, y: 10 }, { x: 3, y: 10 }] },
    // Mirror connection: Q1 base (3,10) -> right to Q2 base (15,10)
    { id: 'w6', points: [{ x: 3, y: 10 }, { x: 15, y: 10 }] },
  ],
};

/**
 * BJT Differential Pair
 *
 * Two NPN transistors Q1 and Q2 with shared emitter current source (Iee).
 * Collector loads RC1 and RC2 connect to VCC.
 * Differential inputs applied to the bases.
 * This is the fundamental building block of analog IC design.
 *
 * Layout:
 *   VCC at (12,1): pos=(15,1), neg=(15,7)
 *   RC1 vertical (rot 90) at (4,2): p1=(7,1), p2=(7,7)
 *   RC2 vertical (rot 90) at (20,2): p1=(23,1), p2=(23,7)
 *   Q1 at (1,7): base=(1,10), collector=(7,7), emitter=(7,13)
 *   Q2 at (17,7): base=(17,10), collector=(23,7), emitter=(23,13)
 *   Iee at (12,13): pos=(15,13), neg=(15,19)
 *   GND at (14,19): gnd=(15,19), auto-connects to Iee neg
 *
 * Wires:
 *   VCC pos (15,1) -> left to RC1 p1 (7,1) [top rail left]
 *   VCC pos (15,1) -> right to RC2 p1 (23,1) [top rail right]
 *   Q1 emitter (7,13) -> right to (15,13) Iee pos [shared emitter node]
 *   Q2 emitter (23,13) -> left to (15,13) Iee pos
 *   VCC neg (15,7) -> left (13,7) -> down (13,19) -> right to GND (15,19)
 */
export const bjtDiffPair: CircuitState = {
  components: [
    {
      // VCC: pos=(15,1), neg=(15,7)
      id: 'vcc', type: 'voltage_source', refDes: 'VCC',
      position: { x: 12, y: 1 }, rotation: 0,
      properties: { voltage: 12, frequency: 0, phase: 0 },
    },
    {
      // RC1 vertical (rot 90): p1=(7,1), p2=(7,7) — p2 auto-connects to Q1 collector
      id: 'rc1', type: 'resistor', refDes: 'RC1',
      position: { x: 4, y: 2 }, rotation: 90,
      properties: { resistance: 5000 },
    },
    {
      // RC2 vertical (rot 90): p1=(23,1), p2=(23,7) — p2 auto-connects to Q2 collector
      id: 'rc2', type: 'resistor', refDes: 'RC2',
      position: { x: 20, y: 2 }, rotation: 90,
      properties: { resistance: 5000 },
    },
    {
      // Q1 NPN: base=(1,10), collector=(7,7), emitter=(7,13)
      id: 'q1', type: 'bjt_npn', refDes: 'Q1',
      position: { x: 1, y: 7 }, rotation: 0,
      properties: { beta: 100, is: 1e-14, vt: 0.026 },
    },
    {
      // Q2 NPN: base=(17,10), collector=(23,7), emitter=(23,13)
      id: 'q2', type: 'bjt_npn', refDes: 'Q2',
      position: { x: 17, y: 7 }, rotation: 0,
      properties: { beta: 100, is: 1e-14, vt: 0.026 },
    },
    {
      // Iee current source: pos=(15,13), neg=(15,19)
      id: 'iee', type: 'current_source', refDes: 'Iee',
      position: { x: 12, y: 13 }, rotation: 0,
      properties: { current: 0.002, frequency: 0, phase: 0 },
    },
    {
      // GND at (14,19): gnd=(15,19), auto-connects to Iee neg
      id: 'gnd1', type: 'ground', refDes: 'GND1',
      position: { x: 14, y: 19 }, rotation: 0,
      properties: {},
    },
  ],
  wires: [
    // VCC pos (15,1) -> left to RC1 p1 (7,1)
    { id: 'w1', points: [{ x: 15, y: 1 }, { x: 7, y: 1 }] },
    // VCC pos (15,1) -> right to RC2 p1 (23,1)
    { id: 'w2', points: [{ x: 15, y: 1 }, { x: 23, y: 1 }] },
    // Q1 emitter (7,13) -> right to Iee pos (15,13)
    { id: 'w3', points: [{ x: 7, y: 13 }, { x: 15, y: 13 }] },
    // Q2 emitter (23,13) -> left to Iee pos (15,13)
    { id: 'w4', points: [{ x: 23, y: 13 }, { x: 15, y: 13 }] },
    // VCC neg (15,7) -> left to (13,7) -> down to (13,19) -> right to GND (15,19) [avoids Iee pos at (15,13)]
    { id: 'w5', points: [{ x: 15, y: 7 }, { x: 13, y: 7 }, { x: 13, y: 19 }, { x: 15, y: 19 }] },
  ],
};

/**
 * NMOS Common-Source Amplifier
 *
 * Basic NMOS common-source amplifier with resistive drain load.
 * VDD -> RD -> drain, gate biased from VDD through RG, source to GND.
 * Gain = -gm * RD
 *
 * Layout:
 *   VDD at (2,1): pos=(5,1), neg=(5,7)
 *   RD vertical (rot 90) at (12,2): p1=(15,1), p2=(15,7) — auto-connects to M1 drain
 *   M1 NMOS at (9,7): gate=(9,10), drain=(15,7), source=(15,13)
 *   RG horizontal at (3,8): p1=(3,10), p2=(9,10) — auto-connects to M1 gate
 *   GND at (14,13): gnd=(15,13), auto-connects to M1 source
 */
export const mosfetCommonSource: CircuitState = {
  components: [
    {
      // VDD: pos=(5,1), neg=(5,7)
      id: 'vdd', type: 'voltage_source', refDes: 'VDD',
      position: { x: 2, y: 1 }, rotation: 0,
      properties: { voltage: 5, frequency: 0, phase: 0 },
    },
    {
      // RD vertical (rot 90): p1=(15,1), p2=(15,7) — p2 auto-connects to M1 drain
      id: 'rd', type: 'resistor', refDes: 'RD',
      position: { x: 12, y: 2 }, rotation: 90,
      properties: { resistance: 2000 },
    },
    {
      // M1 NMOS: gate=(9,10), drain=(15,7), source=(15,13)
      id: 'm1', type: 'nmos', refDes: 'M1',
      position: { x: 9, y: 7 }, rotation: 0,
      properties: { kn: 1e-3, vth: 1.0 },
    },
    {
      // RG horizontal: p1=(3,10), p2=(9,10) — p2 auto-connects to M1 gate
      id: 'rg', type: 'resistor', refDes: 'RG',
      position: { x: 3, y: 8 }, rotation: 0,
      properties: { resistance: 100000 },
    },
    {
      // GND at (14,13): gnd=(15,13), auto-connects to M1 source
      id: 'gnd1', type: 'ground', refDes: 'GND1',
      position: { x: 14, y: 13 }, rotation: 0,
      properties: {},
    },
  ],
  wires: [
    // VDD pos (5,1) -> right to RD p1 (15,1) [VDD rail]
    { id: 'w1', points: [{ x: 5, y: 1 }, { x: 15, y: 1 }] },
    // VDD pos (5,1) -> left to (3,1) -> down to RG p1 (3,10) [gate bias]
    { id: 'w2', points: [{ x: 5, y: 1 }, { x: 3, y: 1 }, { x: 3, y: 10 }] },
    // VDD neg (5,7) -> down to (5,13) -> right to GND (15,13) [ground rail]
    { id: 'w3', points: [{ x: 5, y: 7 }, { x: 5, y: 13 }, { x: 15, y: 13 }] },
  ],
};

/**
 * CMOS Inverter
 *
 * Complementary MOS inverter: PMOS on top, NMOS on bottom, shared gate input.
 * VDD -> PMOS source, PMOS drain connected to NMOS drain (output),
 * NMOS source -> GND. Gates tied together for input.
 *
 * Layout:
 *   Vin at (2,6): pos=(5,6), neg=(5,12)
 *   VDD at (18,2): pos=(21,2), neg=(21,8)
 *   PMOS at (9,2): gate=(9,5), drain=(15,2), source=(15,8)
 *   NMOS at (9,10): gate=(9,13), drain=(15,10), source=(15,16)
 *   GND at (14,16): gnd=(15,16), auto-connects to NMOS source
 *
 * Note: PMOS drain and source share x=15, so the output wire (drain-to-drain)
 * is routed around via x=17 to avoid passing through PMOS source at (15,8).
 * VDD pos is routed via x=23 to avoid passing through VDD neg at (21,8).
 */
export const cmosInverter: CircuitState = {
  components: [
    {
      // Vin: pos=(5,6), neg=(5,12)
      id: 'vin', type: 'voltage_source', refDes: 'Vin',
      position: { x: 2, y: 6 }, rotation: 0,
      properties: { voltage: 2.5, frequency: 0, phase: 0 },
    },
    {
      // VDD: pos=(21,2), neg=(21,8)
      id: 'vdd', type: 'voltage_source', refDes: 'VDD',
      position: { x: 18, y: 2 }, rotation: 0,
      properties: { voltage: 5, frequency: 0, phase: 0 },
    },
    {
      // PMOS: gate=(9,5), drain=(15,2), source=(15,8)
      id: 'mp', type: 'pmos', refDes: 'MP',
      position: { x: 9, y: 2 }, rotation: 0,
      properties: { kp: 1e-3, vth: -1.0 },
    },
    {
      // NMOS: gate=(9,13), drain=(15,10), source=(15,16)
      id: 'mn', type: 'nmos', refDes: 'MN',
      position: { x: 9, y: 10 }, rotation: 0,
      properties: { kn: 1e-3, vth: 1.0 },
    },
    {
      // GND at (14,16): gnd=(15,16), auto-connects to NMOS source
      id: 'gnd1', type: 'ground', refDes: 'GND1',
      position: { x: 14, y: 16 }, rotation: 0,
      properties: {},
    },
  ],
  wires: [
    // Vin pos (5,6) -> up to (5,5) -> right to PMOS gate (9,5) [shared input]
    { id: 'w1', points: [{ x: 5, y: 6 }, { x: 5, y: 5 }, { x: 9, y: 5 }] },
    // PMOS gate (9,5) -> down to NMOS gate (9,13) [shared gate rail]
    { id: 'w2', points: [{ x: 9, y: 5 }, { x: 9, y: 13 }] },
    // VDD pos (21,2) -> right to (23,2) -> down to (23,8) -> left to PMOS source (15,8)
    { id: 'w3', points: [{ x: 21, y: 2 }, { x: 23, y: 2 }, { x: 23, y: 8 }, { x: 15, y: 8 }] },
    // PMOS drain (15,2) -> right to (17,2) -> down to (17,10) -> left to NMOS drain (15,10) [output]
    { id: 'w4', points: [{ x: 15, y: 2 }, { x: 17, y: 2 }, { x: 17, y: 10 }, { x: 15, y: 10 }] },
    // VDD neg (21,8) -> down to (21,16) -> left to GND (15,16)
    { id: 'w5', points: [{ x: 21, y: 8 }, { x: 21, y: 16 }, { x: 15, y: 16 }] },
    // Vin neg (5,12) -> down to (5,16) -> right to GND (15,16)
    { id: 'w6', points: [{ x: 5, y: 12 }, { x: 5, y: 16 }, { x: 15, y: 16 }] },
  ],
};

/**
 * Half-Wave Rectifier
 *
 * Simple diode half-wave rectifier: AC source -> diode -> load resistor -> GND.
 * Only the positive half-cycles pass through the diode.
 *
 * Diode (6x4): anode=(pos.x, pos.y+2), cathode=(pos.x+6, pos.y+2)
 *
 * Layout:
 *   V1 at (2,3): pos=(5,3), neg=(5,9)
 *   D1 horizontal at (7,1): anode=(7,3), cathode=(13,3)
 *   Rload vertical (rot 90) at (10,4): p1=(13,3), p2=(13,9)
 *   GND at (12,9): gnd=(13,9), auto-connects to Rload p2
 *
 * Wires:
 *   V1 pos (5,3) -> D1 anode (7,3)
 *   V1 neg (5,9) -> right to GND/Rload p2 (13,9)
 */
export const halfWaveRectifier: CircuitState = {
  components: [
    {
      // V1: pos=(5,3), neg=(5,9)
      id: 'v1', type: 'voltage_source', refDes: 'V1',
      position: { x: 2, y: 3 }, rotation: 0,
      properties: { voltage: 10, frequency: 60, phase: 0 },
    },
    {
      // D1 horizontal: anode=(7,3), cathode=(13,3)
      id: 'd1', type: 'diode', refDes: 'D1',
      position: { x: 7, y: 1 }, rotation: 0,
      properties: { saturationCurrent: 1e-14, thermalVoltage: 0.026 },
    },
    {
      // Rload vertical (rot 90): p1=(13,3), p2=(13,9)
      id: 'rload', type: 'resistor', refDes: 'Rload',
      position: { x: 10, y: 4 }, rotation: 90,
      properties: { resistance: 1000 },
    },
    {
      // GND at (12,9): gnd=(13,9), auto-connects to Rload p2
      id: 'gnd1', type: 'ground', refDes: 'GND1',
      position: { x: 12, y: 9 }, rotation: 0,
      properties: {},
    },
  ],
  wires: [
    // V1 pos (5,3) -> D1 anode (7,3)
    { id: 'w1', points: [{ x: 5, y: 3 }, { x: 7, y: 3 }] },
    // V1 neg (5,9) -> right to GND/Rload p2 (13,9)
    { id: 'w2', points: [{ x: 5, y: 9 }, { x: 13, y: 9 }] },
  ],
};

/**
 * Diode Voltage Regulator / Reference
 *
 * Simple shunt voltage reference circuit.
 * V1 -> R1 (current-limiting) -> junction node.
 * D1 provides the reference voltage from junction to GND (~0.7V).
 * Rload is connected in parallel with D1 across the output.
 *
 * Layout:
 *   V1 at (2,3): pos=(5,3), neg=(5,9)
 *   R1 horizontal at (7,1): p1=(7,3), p2=(13,3)
 *   D1 vertical (rot 90) at (10,4): anode=(13,3), cathode=(13,9)
 *   Rload vertical (rot 90) at (16,4): p1=(19,3), p2=(19,9)
 *   GND at (12,9): gnd=(13,9), auto-connects to D1 cathode
 */
export const voltageRegulator: CircuitState = {
  components: [
    {
      // V1: pos=(5,3), neg=(5,9)
      id: 'v1', type: 'voltage_source', refDes: 'V1',
      position: { x: 2, y: 3 }, rotation: 0,
      properties: { voltage: 10, frequency: 0, phase: 0 },
    },
    {
      // R1 horizontal (current-limiting): p1=(7,3), p2=(13,3)
      id: 'r1', type: 'resistor', refDes: 'R1',
      position: { x: 7, y: 1 }, rotation: 0,
      properties: { resistance: 1000 },
    },
    {
      // D1 vertical (rot 90, reference diode): anode=(13,3), cathode=(13,9)
      id: 'd1', type: 'diode', refDes: 'D1',
      position: { x: 10, y: 4 }, rotation: 90,
      properties: { saturationCurrent: 1e-14, thermalVoltage: 0.026 },
    },
    {
      // Rload vertical (rot 90): p1=(19,3), p2=(19,9)
      id: 'rload', type: 'resistor', refDes: 'Rload',
      position: { x: 16, y: 4 }, rotation: 90,
      properties: { resistance: 5000 },
    },
    {
      // GND at (12,9): gnd=(13,9), auto-connects to D1 cathode
      id: 'gnd1', type: 'ground', refDes: 'GND1',
      position: { x: 12, y: 9 }, rotation: 0,
      properties: {},
    },
  ],
  wires: [
    // V1 pos (5,3) -> R1 p1 (7,3)
    { id: 'w1', points: [{ x: 5, y: 3 }, { x: 7, y: 3 }] },
    // R1 p2 (13,3) -> right to Rload p1 (19,3) [output/reference node]
    { id: 'w2', points: [{ x: 13, y: 3 }, { x: 19, y: 3 }] },
    // V1 neg (5,9) -> right to GND/D1 cathode (13,9) [ground rail]
    { id: 'w3', points: [{ x: 5, y: 9 }, { x: 13, y: 9 }] },
    // Rload p2 (19,9) -> left to GND node (13,9) [ground rail continues]
    { id: 'w4', points: [{ x: 19, y: 9 }, { x: 13, y: 9 }] },
  ],
};

// ════════════════════════════════════════════════════════════════
// RADIO / MODULATION / POWER CIRCUITS
// ════════════════════════════════════════════════════════════════

/**
 * AM Receiver (Crystal Radio Style)
 *
 * LC tank circuit (L1 || C1) for tuning, D1 for envelope detection,
 * R1 load resistor and C2 filter capacitor for audio output.
 *
 * Layout:
 *   L1 vertical (rot 90) at (2,2): p1=(5,1), p2=(5,7)
 *   C1 vertical (rot 90) at (8,2): p1=(11,1), p2=(11,7)
 *   D1 horizontal at (13,5): anode=(13,7), cathode=(19,7)
 *   R1 vertical (rot 90) at (16,8): p1=(19,7), p2=(19,13)
 *   C2 vertical (rot 90) at (22,8): p1=(25,7), p2=(25,13)
 *   GND at (18,13): gnd=(19,13), auto-connects to R1 p2
 *
 * Wires:
 *   L1 p1 (5,1) -> C1 p1 (11,1) [top rail of LC tank]
 *   L1 p2 (5,7) -> C1 p2 (11,7) [bottom rail of LC tank]
 *   C1 p2 (11,7) -> D1 anode (13,7) [tank to diode]
 *   D1 cathode (19,7) auto-connects to R1 p1 (19,7) [detection node]
 *   R1 p1 (19,7) -> C2 p1 (25,7) [output node]
 *   R1 p2 (19,13) -> C2 p2 (25,13) [ground rail]
 */
export const amReceiver: CircuitState = {
  components: [
    {
      // L1 vertical (rot 90): p1=(5,1), p2=(5,7)
      id: 'l1', type: 'inductor', refDes: 'L1',
      position: { x: 2, y: 2 }, rotation: 90,
      properties: { inductance: 250e-6 },
    },
    {
      // C1 vertical (rot 90): p1=(11,1), p2=(11,7)
      id: 'c1', type: 'capacitor', refDes: 'C1',
      position: { x: 8, y: 2 }, rotation: 90,
      properties: { capacitance: 100e-12 },
    },
    {
      // D1 horizontal: anode=(13,7), cathode=(19,7)
      id: 'd1', type: 'diode', refDes: 'D1',
      position: { x: 13, y: 5 }, rotation: 0,
      properties: { saturationCurrent: 1e-14, thermalVoltage: 0.026 },
    },
    {
      // R1 vertical (rot 90): p1=(19,7), p2=(19,13)
      id: 'r1', type: 'resistor', refDes: 'R1',
      position: { x: 16, y: 8 }, rotation: 90,
      properties: { resistance: 10000 },
    },
    {
      // C2 vertical (rot 90): p1=(25,7), p2=(25,13)
      id: 'c2', type: 'capacitor', refDes: 'C2',
      position: { x: 22, y: 8 }, rotation: 90,
      properties: { capacitance: 10e-9 },
    },
    {
      // GND at (18,13): gnd=(19,13), auto-connects to R1 p2
      id: 'gnd1', type: 'ground', refDes: 'GND1',
      position: { x: 18, y: 13 }, rotation: 0,
      properties: {},
    },
  ],
  wires: [
    // L1 p1 (5,1) -> C1 p1 (11,1) [top of LC tank]
    { id: 'w1', points: [{ x: 5, y: 1 }, { x: 11, y: 1 }] },
    // L1 p2 (5,7) -> C1 p2 (11,7) [bottom of LC tank]
    { id: 'w2', points: [{ x: 5, y: 7 }, { x: 11, y: 7 }] },
    // C1 p2 (11,7) -> D1 anode (13,7) [tank to detector]
    { id: 'w3', points: [{ x: 11, y: 7 }, { x: 13, y: 7 }] },
    // D1 cathode (19,7) auto-connects to R1 p1 (19,7)
    // R1 p1 (19,7) -> right to C2 p1 (25,7) [output node]
    { id: 'w4', points: [{ x: 19, y: 7 }, { x: 25, y: 7 }] },
    // R1 p2 (19,13) -> right to C2 p2 (25,13) [ground rail]
    { id: 'w5', points: [{ x: 19, y: 13 }, { x: 25, y: 13 }] },
  ],
};

/**
 * FM Discriminator Circuit
 *
 * Two LC tank circuits tuned above and below center frequency with
 * diode detectors and output load resistors. A balanced detector
 * (Foster-Seeley style simplified).
 *
 * Layout:
 *   V1 at (2,8): pos=(5,8), neg=(5,14)
 *   L1 vertical (rot 90) at (6,2): p1=(9,1), p2=(9,7)
 *   C1 vertical (rot 90) at (12,2): p1=(15,1), p2=(15,7)
 *   D1 horizontal at (17,5): anode=(17,7), cathode=(23,7)
 *   R1 vertical (rot 90) at (20,8): p1=(23,7), p2=(23,13)
 *   L2 vertical (rot 90) at (6,9): p1=(9,8), p2=(9,14)
 *   C2 vertical (rot 90) at (12,9): p1=(15,8), p2=(15,14)
 *   D2 horizontal at (17,12): anode=(17,14), cathode=(23,14)
 *   R2 vertical (rot 90) at (20,15): p1=(23,14), p2=(23,20)
 *   GND at (22,20): gnd=(23,20), auto-connects to R2 p2
 *
 * Wires:
 *   V1 pos (5,8) -> right to L1 p2 (9,7) via (9,8) -> up
 *   ...see inline comments
 */
export const fmDiscriminator: CircuitState = {
  components: [
    {
      // V1: pos=(5,8), neg=(5,14)
      id: 'v1', type: 'voltage_source', refDes: 'V1',
      position: { x: 2, y: 8 }, rotation: 0,
      properties: { voltage: 1, frequency: 10.7e6, phase: 0 },
    },
    {
      // L1 vertical (rot 90): p1=(9,1), p2=(9,7)
      id: 'l1', type: 'inductor', refDes: 'L1',
      position: { x: 6, y: 2 }, rotation: 90,
      properties: { inductance: 10e-6 },
    },
    {
      // C1 vertical (rot 90): p1=(15,1), p2=(15,7)
      id: 'c1', type: 'capacitor', refDes: 'C1',
      position: { x: 12, y: 2 }, rotation: 90,
      properties: { capacitance: 250e-12 },
    },
    {
      // D1 horizontal: anode=(17,7), cathode=(23,7)
      id: 'd1', type: 'diode', refDes: 'D1',
      position: { x: 17, y: 5 }, rotation: 0,
      properties: { saturationCurrent: 1e-14, thermalVoltage: 0.026 },
    },
    {
      // R1 vertical (rot 90): p1=(23,7), p2=(23,13)
      id: 'r1', type: 'resistor', refDes: 'R1',
      position: { x: 20, y: 8 }, rotation: 90,
      properties: { resistance: 10000 },
    },
    {
      // L2 vertical (rot 90): p1=(9,8), p2=(9,14)
      id: 'l2', type: 'inductor', refDes: 'L2',
      position: { x: 6, y: 9 }, rotation: 90,
      properties: { inductance: 10e-6 },
    },
    {
      // C2 vertical (rot 90): p1=(15,8), p2=(15,14)
      id: 'c2', type: 'capacitor', refDes: 'C2',
      position: { x: 12, y: 9 }, rotation: 90,
      properties: { capacitance: 260e-12 },
    },
    {
      // D2 horizontal: anode=(17,14), cathode=(23,14)
      id: 'd2', type: 'diode', refDes: 'D2',
      position: { x: 17, y: 12 }, rotation: 0,
      properties: { saturationCurrent: 1e-14, thermalVoltage: 0.026 },
    },
    {
      // R2 vertical (rot 90): p1=(23,14), p2=(23,20)
      id: 'r2', type: 'resistor', refDes: 'R2',
      position: { x: 20, y: 15 }, rotation: 90,
      properties: { resistance: 10000 },
    },
    {
      // GND at (22,20): gnd=(23,20), auto-connects to R2 p2
      id: 'gnd1', type: 'ground', refDes: 'GND1',
      position: { x: 22, y: 20 }, rotation: 0,
      properties: {},
    },
  ],
  wires: [
    // L1 p1 (9,1) -> C1 p1 (15,1) [top of upper LC tank]
    { id: 'w1', points: [{ x: 9, y: 1 }, { x: 15, y: 1 }] },
    // L1 p2 (9,7) -> C1 p2 (15,7) [bottom of upper LC tank]
    { id: 'w2', points: [{ x: 9, y: 7 }, { x: 15, y: 7 }] },
    // C1 p2 (15,7) -> D1 anode (17,7) [upper tank to diode]
    { id: 'w3', points: [{ x: 15, y: 7 }, { x: 17, y: 7 }] },
    // D1 cathode (23,7) auto-connects to R1 p1 (23,7)
    // L2 p1 (9,8) -> C2 p1 (15,8) [top of lower LC tank]
    { id: 'w4', points: [{ x: 9, y: 8 }, { x: 15, y: 8 }] },
    // L2 p2 (9,14) -> C2 p2 (15,14) [bottom of lower LC tank]
    { id: 'w5', points: [{ x: 9, y: 14 }, { x: 15, y: 14 }] },
    // C2 p2 (15,14) -> D2 anode (17,14) [lower tank to diode]
    { id: 'w6', points: [{ x: 15, y: 14 }, { x: 17, y: 14 }] },
    // D2 cathode (23,14) auto-connects to R2 p1 (23,14)
    // V1 pos (5,8) -> right to L2 p1 (9,8) [input to lower tank top]
    { id: 'w7', points: [{ x: 5, y: 8 }, { x: 9, y: 8 }] },
    // V1 pos (5,8) -> up to L1 p2 (9,7) [input to upper tank bottom]
    { id: 'w8', points: [{ x: 5, y: 8 }, { x: 5, y: 7 }, { x: 9, y: 7 }] },
    // V1 neg (5,14) -> right to L2 p2 (9,14) [input to lower tank bottom]
    { id: 'w9', points: [{ x: 5, y: 14 }, { x: 9, y: 14 }] },
    // Upper tank top (9,1) -> left -> down to V1 neg (5,14) [return path]
    { id: 'w10', points: [{ x: 9, y: 1 }, { x: 3, y: 1 }, { x: 3, y: 14 }, { x: 5, y: 14 }] },
    // R1 p2 (23,13) -> R2 p2/GND (23,20) [output ground rail]
    { id: 'w11', points: [{ x: 23, y: 13 }, { x: 23, y: 20 }] },
  ],
};

/**
 * Colpitts Oscillator
 *
 * BJT-based Colpitts oscillator with capacitive voltage divider feedback.
 * VCC -> Rc -> collector, base biased by R1/R2 divider, tank circuit
 * (L1, C1, C2) at the collector/base feedback path.
 *
 * Layout:
 *   V1 at (2,1): pos=(5,1), neg=(5,7)
 *   R1 vertical (rot 90) at (8,2): p1=(11,1), p2=(11,7)   [bias top]
 *   R2 vertical (rot 90) at (8,8): p1=(11,7), p2=(11,13)   [bias bottom]
 *   Q1 at (11,7): base=(11,10), collector=(17,7), emitter=(17,13)
 *   Rc horizontal at (19,5): p1=(19,7), p2=(25,7)           [collector resistor]
 *   L1 vertical (rot 90) at (22,8): p1=(25,7), p2=(25,13)   [tank inductor]
 *   C1 vertical (rot 90) at (28,2): p1=(31,1), p2=(31,7)    [feedback cap top]
 *   C2 vertical (rot 90) at (28,8): p1=(31,7), p2=(31,13)   [feedback cap bottom]
 *   GND at (10,13): gnd=(11,13), auto-connects to R2 p2
 *
 * Wires:
 *   VCC pos (5,1) -> R1 p1 (11,1) [VCC rail]
 *   R1 p2 (11,7) auto-connects to R2 p1 (11,7) [bias midpoint]
 *   R2 p1 (11,7) -> Q1 base (11,10) — same x, wire down
 *   Q1 collector (17,7) -> Rc p1 (19,7) [collector node]
 *   Rc p2 (25,7) auto-connects to L1 p1 (25,7)
 *   VCC pos (5,1) -> right to C1 p1 (31,1) [VCC to tank top]
 *   L1 p2 (25,13) -> right -> up to C2 p1 (31,7) — via (31,13) up
 *   C2 p2 (31,13) -> left to Q1 emitter (17,13) -> left to GND (11,13) [ground rail]
 *   C1 p2 (31,7) auto-connects to C2 p1 (31,7) [feedback midpoint -> base]
 */
export const colpittsOscillator: CircuitState = {
  components: [
    {
      // V1: pos=(5,1), neg=(5,7)
      id: 'v1', type: 'voltage_source', refDes: 'V1',
      position: { x: 2, y: 1 }, rotation: 0,
      properties: { voltage: 12, frequency: 0, phase: 0 },
    },
    {
      // R1 vertical (rot 90): p1=(11,1), p2=(11,7) [bias top]
      id: 'r1', type: 'resistor', refDes: 'R1',
      position: { x: 8, y: 2 }, rotation: 90,
      properties: { resistance: 10000 },
    },
    {
      // R2 vertical (rot 90): p1=(11,7), p2=(11,13) [bias bottom]
      // p1 auto-connects to R1 p2 at (11,7)
      id: 'r2', type: 'resistor', refDes: 'R2',
      position: { x: 8, y: 8 }, rotation: 90,
      properties: { resistance: 2200 },
    },
    {
      // Q1 NPN: base=(11,10), collector=(17,7), emitter=(17,13)
      id: 'q1', type: 'bjt_npn', refDes: 'Q1',
      position: { x: 11, y: 7 }, rotation: 0,
      properties: { beta: 100, is: 1e-14, vt: 0.026 },
    },
    {
      // Rc horizontal: p1=(19,7), p2=(25,7) [collector resistor]
      id: 'rc', type: 'resistor', refDes: 'Rc',
      position: { x: 19, y: 5 }, rotation: 0,
      properties: { resistance: 1000 },
    },
    {
      // L1 vertical (rot 90): p1=(25,7), p2=(25,13) [tank inductor]
      id: 'l1', type: 'inductor', refDes: 'L1',
      position: { x: 22, y: 8 }, rotation: 90,
      properties: { inductance: 10e-6 },
    },
    {
      // C1 vertical (rot 90): p1=(31,1), p2=(31,7) [feedback cap top]
      id: 'c1', type: 'capacitor', refDes: 'C1',
      position: { x: 28, y: 2 }, rotation: 90,
      properties: { capacitance: 100e-12 },
    },
    {
      // C2 vertical (rot 90): p1=(31,7), p2=(31,13) [feedback cap bottom]
      // p1 auto-connects to C1 p2 at (31,7)
      id: 'c2', type: 'capacitor', refDes: 'C2',
      position: { x: 28, y: 8 }, rotation: 90,
      properties: { capacitance: 100e-12 },
    },
    {
      // GND at (10,13): gnd=(11,13), auto-connects to R2 p2
      id: 'gnd1', type: 'ground', refDes: 'GND1',
      position: { x: 10, y: 13 }, rotation: 0,
      properties: {},
    },
  ],
  wires: [
    // VCC pos (5,1) -> R1 p1 (11,1) [VCC to bias top]
    { id: 'w1', points: [{ x: 5, y: 1 }, { x: 11, y: 1 }] },
    // R1/R2 junction (11,7) -> down to Q1 base (11,10) [bias to base]
    { id: 'w2', points: [{ x: 11, y: 7 }, { x: 11, y: 10 }] },
    // Q1 collector (17,7) -> Rc p1 (19,7)
    { id: 'w3', points: [{ x: 17, y: 7 }, { x: 19, y: 7 }] },
    // Rc p2 (25,7) auto-connects to L1 p1 (25,7)
    // VCC pos (5,1) -> right to C1 p1 (31,1) [VCC rail to tank top]
    { id: 'w4', points: [{ x: 5, y: 1 }, { x: 31, y: 1 }] },
    // L1 p2 (25,13) -> right to C2 p2 (31,13) [tank bottom to feedback bottom]
    { id: 'w5', points: [{ x: 25, y: 13 }, { x: 31, y: 13 }] },
    // C1/C2 junction (31,7) -> left to Rc p2/L1 p1 (25,7) [feedback midpoint]
    { id: 'w6', points: [{ x: 31, y: 7 }, { x: 25, y: 7 }] },
    // Q1 emitter (17,13) -> left to GND/R2 p2 (11,13) [ground rail]
    { id: 'w7', points: [{ x: 17, y: 13 }, { x: 11, y: 13 }] },
    // VCC neg (5,7) -> down to (5,13) -> right to GND (11,13) [VCC return]
    { id: 'w8', points: [{ x: 5, y: 7 }, { x: 5, y: 13 }, { x: 11, y: 13 }] },
  ],
};

/**
 * Full-Wave Bridge Rectifier with Smoothing
 *
 * AC voltage source -> 4 diodes in bridge configuration -> smoothing cap + load.
 * D1, D2, D3, D4 arranged in a diamond pattern for full-wave rectification.
 *
 * Bridge topology:
 *   AC+ -> (D1 anode->cathode) -> DC+
 *   AC+ -> (D3 cathode<-anode) -> DC-
 *   AC- -> (D2 anode->cathode) -> DC+
 *   AC- -> (D4 cathode<-anode) -> DC-
 *
 * Layout:
 *   V1 (rot 90) at (2,8): pos=(8,11), neg=(2,11)
 *   D1 horizontal at (10,3): anode=(10,5), cathode=(16,5)
 *   D2 horizontal at (10,15): anode=(10,17), cathode=(16,17)
 *   D3 vertical (rot 90) at (4,6): anode=(7,5), cathode=(7,11)
 *   D4 vertical (rot 90) at (4,12): anode=(7,11), cathode=(7,17)
 *   C1 vertical (rot 90) at (16,6): p1=(19,5), p2=(19,11)
 *   R1 vertical (rot 90) at (22,6): p1=(25,5), p2=(25,11)
 *   GND at (18,11): gnd=(19,11)
 *
 * Connections:
 *   V1 pos (8,11) -> right to (10,11) -> up to D1 anode (10,5) [AC+ to D1]
 *   V1 pos (8,11) -> right to (10,11) -> down to D3... etc.
 */
export const fullWaveRectifier: CircuitState = {
  components: [
    {
      // V1 (rot 90): pos=(8,11), neg=(2,11)
      id: 'v1', type: 'voltage_source', refDes: 'V1',
      position: { x: 2, y: 8 }, rotation: 90,
      properties: { voltage: 12, frequency: 60, phase: 0 },
    },
    {
      // D1 horizontal: anode=(10,5), cathode=(16,5)
      id: 'd1', type: 'diode', refDes: 'D1',
      position: { x: 10, y: 3 }, rotation: 0,
      properties: { saturationCurrent: 1e-14, thermalVoltage: 0.026 },
    },
    {
      // D2 horizontal: anode=(10,17), cathode=(16,17)
      id: 'd2', type: 'diode', refDes: 'D2',
      position: { x: 10, y: 15 }, rotation: 0,
      properties: { saturationCurrent: 1e-14, thermalVoltage: 0.026 },
    },
    {
      // D3 vertical (rot 90): anode=(7,5), cathode=(7,11)
      id: 'd3', type: 'diode', refDes: 'D3',
      position: { x: 4, y: 6 }, rotation: 90,
      properties: { saturationCurrent: 1e-14, thermalVoltage: 0.026 },
    },
    {
      // D4 vertical (rot 90): anode=(7,11), cathode=(7,17)
      id: 'd4', type: 'diode', refDes: 'D4',
      position: { x: 4, y: 12 }, rotation: 90,
      properties: { saturationCurrent: 1e-14, thermalVoltage: 0.026 },
    },
    {
      // C1 vertical (rot 90): p1=(19,5), p2=(19,11)
      id: 'c1', type: 'capacitor', refDes: 'C1',
      position: { x: 16, y: 6 }, rotation: 90,
      properties: { capacitance: 1000e-6 },
    },
    {
      // R1 vertical (rot 90): p1=(25,5), p2=(25,11)
      id: 'r1', type: 'resistor', refDes: 'R1',
      position: { x: 22, y: 6 }, rotation: 90,
      properties: { resistance: 1000 },
    },
    {
      // GND at (18,11): gnd=(19,11), auto-connects to C1 p2
      id: 'gnd1', type: 'ground', refDes: 'GND1',
      position: { x: 18, y: 11 }, rotation: 0,
      properties: {},
    },
  ],
  wires: [
    // V1 pos (8,11) -> right to (10,11) -> up to D1 anode (10,5) [AC+ top path]
    { id: 'w1', points: [{ x: 8, y: 11 }, { x: 10, y: 11 }, { x: 10, y: 5 }] },
    // AC+ junction (10,11) -> down to D2 anode (10,17) [AC+ bottom path]
    { id: 'w2', points: [{ x: 10, y: 11 }, { x: 10, y: 17 }] },
    // V1 neg (2,11) -> down to (2,17) -> right to D4 cathode (7,17) [AC- bottom]
    { id: 'w3', points: [{ x: 2, y: 11 }, { x: 2, y: 17 }, { x: 7, y: 17 }] },
    // V1 neg (2,11) -> up to (2,5) -> right to D3 anode (7,5) [AC- top]
    { id: 'w4', points: [{ x: 2, y: 11 }, { x: 2, y: 5 }, { x: 7, y: 5 }] },
    // D1 cathode (16,5) -> right to C1 p1 (19,5) [DC+ rail]
    { id: 'w5', points: [{ x: 16, y: 5 }, { x: 19, y: 5 }] },
    // D2 cathode (16,17) -> right to (19,17) -> up to C1 p2/GND (19,11) [DC- rail]
    { id: 'w6', points: [{ x: 16, y: 17 }, { x: 19, y: 17 }, { x: 19, y: 11 }] },
    // D3 cathode (7,11) -> D4 anode (7,11) [auto-connect at same point, AC- midpoint]
    // D4 cathode (7,17) -> D2 anode (10,17) [bottom rail, already connected via w3 return]
    { id: 'w7', points: [{ x: 7, y: 17 }, { x: 10, y: 17 }] },
    // D3 anode (7,5) -> D1 anode (10,5) — already share top rail
    { id: 'w8', points: [{ x: 7, y: 5 }, { x: 10, y: 5 }] },
    // C1 p1 (19,5) -> R1 p1 (25,5) [DC+ output rail]
    { id: 'w9', points: [{ x: 19, y: 5 }, { x: 25, y: 5 }] },
    // R1 p2 (25,11) -> left to C1 p2/GND (19,11) [DC- output rail]
    { id: 'w10', points: [{ x: 25, y: 11 }, { x: 19, y: 11 }] },
  ],
};

/**
 * PWM H-Bridge Motor Driver (Conceptual)
 *
 * 4 NMOS transistors in H-bridge configuration with a load resistor
 * representing a motor. VCC supplies power.
 *
 * Topology:
 *   VCC -> M1 drain & M3 drain (high-side)
 *   M1 source & M2 drain -> left motor terminal (node A)
 *   M3 source & M4 drain -> right motor terminal (node B)
 *   M2 source & M4 source -> GND (low-side)
 *   Rload connects node A to node B (motor)
 *
 * Layout:
 *   V1 at (14,1): pos=(17,1), neg=(17,7)
 *   M1 NMOS at (1,1): gate=(1,4), drain=(7,1), source=(7,7)
 *   M2 NMOS at (1,11): gate=(1,14), drain=(7,11), source=(7,17)
 *   M3 NMOS at (27,1): gate=(27,4), drain=(33,1), source=(33,7)
 *   M4 NMOS at (27,11): gate=(27,14), drain=(33,11), source=(33,17)
 *   Rload horizontal at (11,7): p1=(11,9), p2=(17,9)
 *   GND at (16,17): gnd=(17,17)
 *
 * Wires:
 *   VCC pos (17,1) left/right to M1/M3 drains [VCC rail]
 *   M1 source (7,7) & M2 drain (7,11) -> node A -> Rload p1 (11,9)
 *   M3 source (33,7) & M4 drain (33,11) -> node B -> Rload p2 (17,9)
 *   M2 source (7,17) & M4 source (33,17) -> GND (17,17) [ground rail]
 */
export const pwmMotorDriver: CircuitState = {
  components: [
    {
      // V1: pos=(17,1), neg=(17,7)
      id: 'v1', type: 'voltage_source', refDes: 'V1',
      position: { x: 14, y: 1 }, rotation: 0,
      properties: { voltage: 12, frequency: 0, phase: 0 },
    },
    {
      // M1 NMOS (high-side left): gate=(1,4), drain=(7,1), source=(7,7)
      id: 'm1', type: 'nmos', refDes: 'M1',
      position: { x: 1, y: 1 }, rotation: 0,
      properties: { kn: 1e-3, vth: 1.0 },
    },
    {
      // M2 NMOS (low-side left): gate=(1,14), drain=(7,11), source=(7,17)
      id: 'm2', type: 'nmos', refDes: 'M2',
      position: { x: 1, y: 11 }, rotation: 0,
      properties: { kn: 1e-3, vth: 1.0 },
    },
    {
      // M3 NMOS (high-side right): gate=(27,4), drain=(33,1), source=(33,7)
      id: 'm3', type: 'nmos', refDes: 'M3',
      position: { x: 27, y: 1 }, rotation: 0,
      properties: { kn: 1e-3, vth: 1.0 },
    },
    {
      // M4 NMOS (low-side right): gate=(27,14), drain=(33,11), source=(33,17)
      id: 'm4', type: 'nmos', refDes: 'M4',
      position: { x: 27, y: 11 }, rotation: 0,
      properties: { kn: 1e-3, vth: 1.0 },
    },
    {
      // Rload horizontal at (11,7): p1=(11,9), p2=(17,9)
      // Represents the motor between node A and node B
      id: 'rload', type: 'resistor', refDes: 'Rload',
      position: { x: 11, y: 7 }, rotation: 0,
      properties: { resistance: 100 },
    },
    {
      // GND at (16,17): gnd=(17,17)
      id: 'gnd1', type: 'ground', refDes: 'GND1',
      position: { x: 16, y: 17 }, rotation: 0,
      properties: {},
    },
  ],
  wires: [
    // VCC pos (17,1) -> left to M1 drain (7,1) [VCC rail left]
    { id: 'w1', points: [{ x: 17, y: 1 }, { x: 7, y: 1 }] },
    // VCC pos (17,1) -> right to M3 drain (33,1) [VCC rail right]
    { id: 'w2', points: [{ x: 17, y: 1 }, { x: 33, y: 1 }] },
    // M1 source (7,7) -> down to (7,9) -> right to Rload p1 (11,9) [node A]
    { id: 'w3', points: [{ x: 7, y: 7 }, { x: 7, y: 9 }, { x: 11, y: 9 }] },
    // M2 drain (7,11) -> up to (7,9) [node A, joins M1 source path]
    { id: 'w4', points: [{ x: 7, y: 11 }, { x: 7, y: 9 }] },
    // Rload p2 (17,9) -> right to (33,9) -> up to M3 source (33,7) [node B]
    { id: 'w5', points: [{ x: 17, y: 9 }, { x: 33, y: 9 }, { x: 33, y: 7 }] },
    // M4 drain (33,11) -> up to (33,9) [node B, joins M3 source path]
    { id: 'w6', points: [{ x: 33, y: 11 }, { x: 33, y: 9 }] },
    // M2 source (7,17) -> right to GND (17,17) [ground rail left]
    { id: 'w7', points: [{ x: 7, y: 17 }, { x: 17, y: 17 }] },
    // M4 source (33,17) -> left to GND (17,17) [ground rail right]
    { id: 'w8', points: [{ x: 33, y: 17 }, { x: 17, y: 17 }] },
    // VCC neg (17,7) -> down to (17,17) [VCC return to GND]
    { id: 'w9', points: [{ x: 17, y: 7 }, { x: 17, y: 17 }] },
  ],
};

/**
 * Dipole antenna equivalent circuit.
 * An antenna's behaviour at its feed point is modeled as a series RLC circuit:
 *   R_rad (radiation resistance, ~73Ω for a half-wave dipole)
 *   R_loss (ohmic losses)
 *   L_ant (antenna inductance)
 *   C_ant (antenna capacitance)
 * Driven by a 50Ω source through a feed line.
 *
 * Layout:
 *   V1(2,3) rot0 -> pos(5,3) neg(5,9)
 *   R_src(8,2) rot90 -> p1(11,1) p2(11,7)
 *   R_rad(14,6) rot90 -> p1(17,5) p2(17,11)
 *   L_ant(14,12) rot90 -> p1(17,11) p2(17,17)
 *   C_ant(14,18) rot90 -> p1(17,17) p2(17,23)
 *   R_loss(14,24) rot90 -> p1(17,23) p2(17,29)
 *   GND(4,30) -> gnd(5,30)
 */
export const dipoleAntennaEquiv: CircuitState = {
  components: [
    {
      id: 'v1', type: 'voltage_source', refDes: 'V1',
      position: { x: 2, y: 3 }, rotation: 0,
      properties: { voltage: 1, frequency: 1e6, phase: 0 },
    },
    {
      id: 'r_src', type: 'resistor', refDes: 'R_src',
      position: { x: 8, y: 2 }, rotation: 90,
      properties: { resistance: 50 },
    },
    {
      id: 'r_rad', type: 'resistor', refDes: 'R_rad',
      position: { x: 14, y: 6 }, rotation: 90,
      properties: { resistance: 73 },
    },
    {
      id: 'l_ant', type: 'inductor', refDes: 'L_ant',
      position: { x: 14, y: 12 }, rotation: 90,
      properties: { inductance: 1e-6 },
    },
    {
      id: 'c_ant', type: 'capacitor', refDes: 'C_ant',
      position: { x: 14, y: 18 }, rotation: 90,
      properties: { capacitance: 25e-12 },
    },
    {
      id: 'r_loss', type: 'resistor', refDes: 'R_loss',
      position: { x: 14, y: 24 }, rotation: 90,
      properties: { resistance: 5 },
    },
    {
      id: 'gnd1', type: 'ground', refDes: 'GND',
      position: { x: 4, y: 30 }, rotation: 0,
      properties: {},
    },
  ],
  wires: [
    // V1 pos(5,3) -> R_src p1(11,1)
    { id: 'w1', points: [{ x: 5, y: 3 }, { x: 11, y: 3 }, { x: 11, y: 1 }] },
    // R_src p2(11,7) -> R_rad p1(17,5)
    { id: 'w2', points: [{ x: 11, y: 7 }, { x: 17, y: 7 }, { x: 17, y: 5 }] },
    // R_rad p2(17,11) connects to L_ant p1(17,11) — same point
    // L_ant p2(17,17) connects to C_ant p1(17,17) — same point
    // C_ant p2(17,23) connects to R_loss p1(17,23) — same point
    // R_loss p2(17,29) -> down to GND level -> left to V1 neg
    { id: 'w3', points: [{ x: 17, y: 29 }, { x: 17, y: 30 }, { x: 5, y: 30 }] },
    // V1 neg(5,9) -> down to GND
    { id: 'w4', points: [{ x: 5, y: 9 }, { x: 5, y: 30 }] },
  ],
};

/**
 * L-network antenna matching circuit.
 * Matches a 50Ω source to a 200Ω antenna load using an L-network
 * (series inductor + shunt capacitor).
 *
 * Layout:
 *   V1(2,3) rot0 -> pos(5,3) neg(5,9)
 *   R_src(8,2) rot0 -> p1(8,4) p2(14,4)
 *   L_match(16,2) rot0 -> p1(16,4) p2(22,4)
 *   C_match(24,4) rot90 -> p1(27,3) p2(27,9)
 *   R_ant(30,2) rot90 -> p1(33,1) p2(33,7)
 *   GND(4,12) -> gnd(5,12)
 */
export const antennaMatchingNetwork: CircuitState = {
  components: [
    {
      id: 'v1', type: 'voltage_source', refDes: 'V1',
      position: { x: 2, y: 3 }, rotation: 0,
      properties: { voltage: 1, frequency: 10e6, phase: 0 },
    },
    {
      id: 'r_src', type: 'resistor', refDes: 'R_src',
      position: { x: 8, y: 2 }, rotation: 0,
      properties: { resistance: 50 },
    },
    {
      id: 'l_match', type: 'inductor', refDes: 'L_match',
      position: { x: 16, y: 2 }, rotation: 0,
      properties: { inductance: 1.38e-6 },
    },
    {
      id: 'c_match', type: 'capacitor', refDes: 'C_match',
      position: { x: 24, y: 4 }, rotation: 90,
      properties: { capacitance: 46e-12 },
    },
    {
      id: 'r_ant', type: 'resistor', refDes: 'R_ant',
      position: { x: 30, y: 2 }, rotation: 90,
      properties: { resistance: 200 },
    },
    {
      id: 'gnd1', type: 'ground', refDes: 'GND',
      position: { x: 4, y: 12 }, rotation: 0,
      properties: {},
    },
  ],
  wires: [
    // V1 pos(5,3) -> R_src p1(8,4)
    { id: 'w1', points: [{ x: 5, y: 3 }, { x: 5, y: 4 }, { x: 8, y: 4 }] },
    // R_src p2(14,4) -> L_match p1(16,4)
    { id: 'w2', points: [{ x: 14, y: 4 }, { x: 16, y: 4 }] },
    // L_match p2(22,4) -> junction -> C_match p1(27,3) and R_ant p1(33,1)
    { id: 'w3', points: [{ x: 22, y: 4 }, { x: 27, y: 4 }, { x: 27, y: 3 }] },
    { id: 'w4', points: [{ x: 27, y: 4 }, { x: 33, y: 4 }, { x: 33, y: 1 }] },
    // C_match p2(27,9) -> ground rail
    { id: 'w5', points: [{ x: 27, y: 9 }, { x: 27, y: 12 }, { x: 5, y: 12 }] },
    // R_ant p2(33,7) -> ground rail
    { id: 'w6', points: [{ x: 33, y: 7 }, { x: 33, y: 12 }, { x: 27, y: 12 }] },
    // V1 neg(5,9) -> GND
    { id: 'w7', points: [{ x: 5, y: 9 }, { x: 5, y: 12 }] },
  ],
};

/**
 * Quarter-wave transmission line matching (equivalent circuit).
 * A quarter-wave transformer matches Z_in to Z_load via a line
 * of impedance Z0 = sqrt(Z_in * Z_load).
 * Modeled as a pi-network equivalent.
 *
 * Layout:
 *   V1(2,3) rot0
 *   R_src(8,2) rot0 (50Ω source)
 *   L_line(16,2) rot0 (series inductance of λ/4 line)
 *   C_in(14,6) rot90 (shunt cap at input)
 *   C_out(24,6) rot90 (shunt cap at output)
 *   R_load(30,2) rot90 (200Ω load)
 *   GND(4,14)
 */
export const quarterWaveMatch: CircuitState = {
  components: [
    {
      id: 'v1', type: 'voltage_source', refDes: 'V1',
      position: { x: 2, y: 3 }, rotation: 0,
      properties: { voltage: 1, frequency: 100e6, phase: 0 },
    },
    {
      id: 'r_src', type: 'resistor', refDes: 'R_src',
      position: { x: 8, y: 2 }, rotation: 0,
      properties: { resistance: 50 },
    },
    {
      id: 'l_line', type: 'inductor', refDes: 'L_line',
      position: { x: 18, y: 2 }, rotation: 0,
      properties: { inductance: 159e-9 },
    },
    {
      id: 'c_in', type: 'capacitor', refDes: 'C_in',
      position: { x: 14, y: 6 }, rotation: 90,
      properties: { capacitance: 15.9e-12 },
    },
    {
      id: 'c_out', type: 'capacitor', refDes: 'C_out',
      position: { x: 26, y: 6 }, rotation: 90,
      properties: { capacitance: 15.9e-12 },
    },
    {
      id: 'r_load', type: 'resistor', refDes: 'R_load',
      position: { x: 32, y: 2 }, rotation: 90,
      properties: { resistance: 200 },
    },
    {
      id: 'gnd1', type: 'ground', refDes: 'GND',
      position: { x: 4, y: 14 }, rotation: 0,
      properties: {},
    },
  ],
  wires: [
    // V1 pos(5,3) -> R_src p1(8,4)
    { id: 'w1', points: [{ x: 5, y: 3 }, { x: 5, y: 4 }, { x: 8, y: 4 }] },
    // R_src p2(14,4) -> junction for C_in and L_line
    { id: 'w2', points: [{ x: 14, y: 4 }, { x: 17, y: 4 }] },
    // C_in p1(17,5) — connect to junction
    { id: 'w3', points: [{ x: 17, y: 4 }, { x: 17, y: 5 }] },
    // L_line p1(18,4) — connect from junction
    { id: 'w4', points: [{ x: 17, y: 4 }, { x: 18, y: 4 }] },
    // L_line p2(24,4) -> junction for C_out and R_load
    { id: 'w5', points: [{ x: 24, y: 4 }, { x: 29, y: 4 }] },
    // C_out p1(29,5) — connect to junction
    { id: 'w6', points: [{ x: 29, y: 4 }, { x: 29, y: 5 }] },
    // R_load p1(35,1) — connect from junction
    { id: 'w7', points: [{ x: 29, y: 4 }, { x: 35, y: 4 }, { x: 35, y: 1 }] },
    // C_in p2(17,11) -> ground rail
    { id: 'w8', points: [{ x: 17, y: 11 }, { x: 17, y: 14 }, { x: 5, y: 14 }] },
    // C_out p2(29,11) -> ground rail
    { id: 'w9', points: [{ x: 29, y: 11 }, { x: 29, y: 14 }, { x: 17, y: 14 }] },
    // R_load p2(35,7) -> ground rail
    { id: 'w10', points: [{ x: 35, y: 7 }, { x: 35, y: 14 }, { x: 29, y: 14 }] },
    // V1 neg(5,9) -> GND
    { id: 'w11', points: [{ x: 5, y: 9 }, { x: 5, y: 14 }] },
  ],
};

// ════════════════════════════════════════════════════════════════
// ADDITIONAL CIRCUITS
// ════════════════════════════════════════════════════════════════

/**
 * Smoothed Rectifier — Full-wave bridge rectifier with smoothing capacitor
 *
 * 4 diodes in bridge configuration with a smoothing capacitor (100µF)
 * and load resistor (1kΩ) across the DC output. AC source: 12V, 60Hz.
 *
 * Bridge topology:
 *   AC+ -> D1 anode->cathode -> DC+
 *   AC+ -> D3 cathode<-anode -> DC-
 *   AC- -> D2 anode->cathode -> DC+
 *   AC- -> D4 cathode<-anode -> DC-
 *
 * Layout:
 *   V1 (rot 90) at (2,8): pos=(8,11), neg=(2,11)
 *   D1 horizontal at (10,3): anode=(10,5), cathode=(16,5)
 *   D2 horizontal at (10,15): anode=(10,17), cathode=(16,17)
 *   D3 vertical (rot 90) at (4,6): anode=(7,5), cathode=(7,11)
 *   D4 vertical (rot 90) at (4,12): anode=(7,11), cathode=(7,17)
 *   C1 vertical (rot 90) at (16,6): p1=(19,5), p2=(19,11)
 *   R_LOAD vertical (rot 90) at (22,6): p1=(25,5), p2=(25,11)
 *   GND at (18,11): gnd=(19,11), auto-connects to C1 p2
 */
export const smoothedRectifier: CircuitState = {
  components: [
    {
      // V1 (rot 90): pos=(8,11), neg=(2,11)
      id: 'v1', type: 'voltage_source', refDes: 'V1',
      position: { x: 2, y: 8 }, rotation: 90,
      properties: { voltage: 12, frequency: 60, phase: 0 },
    },
    {
      // D1 horizontal: anode=(10,5), cathode=(16,5)
      id: 'd1', type: 'diode', refDes: 'D1',
      position: { x: 10, y: 3 }, rotation: 0,
      properties: { saturationCurrent: 1e-14, thermalVoltage: 0.026 },
    },
    {
      // D2 horizontal: anode=(10,17), cathode=(16,17)
      id: 'd2', type: 'diode', refDes: 'D2',
      position: { x: 10, y: 15 }, rotation: 0,
      properties: { saturationCurrent: 1e-14, thermalVoltage: 0.026 },
    },
    {
      // D3 vertical (rot 90): anode=(7,5), cathode=(7,11)
      id: 'd3', type: 'diode', refDes: 'D3',
      position: { x: 4, y: 6 }, rotation: 90,
      properties: { saturationCurrent: 1e-14, thermalVoltage: 0.026 },
    },
    {
      // D4 vertical (rot 90): anode=(7,11), cathode=(7,17)
      id: 'd4', type: 'diode', refDes: 'D4',
      position: { x: 4, y: 12 }, rotation: 90,
      properties: { saturationCurrent: 1e-14, thermalVoltage: 0.026 },
    },
    {
      // C1 vertical (rot 90): p1=(19,5), p2=(19,11)
      id: 'c1', type: 'capacitor', refDes: 'C1',
      position: { x: 16, y: 6 }, rotation: 90,
      properties: { capacitance: 100e-6 },
    },
    {
      // R_LOAD vertical (rot 90): p1=(25,5), p2=(25,11)
      id: 'rload', type: 'resistor', refDes: 'R_LOAD',
      position: { x: 22, y: 6 }, rotation: 90,
      properties: { resistance: 1000 },
    },
    {
      // GND at (18,11): gnd=(19,11), auto-connects to C1 p2
      id: 'gnd1', type: 'ground', refDes: 'GND1',
      position: { x: 18, y: 11 }, rotation: 0,
      properties: {},
    },
  ],
  wires: [
    // V1 pos (8,11) -> right to (10,11) -> up to D1 anode (10,5) [AC+ top path]
    { id: 'w1', points: [{ x: 8, y: 11 }, { x: 10, y: 11 }, { x: 10, y: 5 }] },
    // AC+ junction (10,11) -> down to D2 anode (10,17) [AC+ bottom path]
    { id: 'w2', points: [{ x: 10, y: 11 }, { x: 10, y: 17 }] },
    // V1 neg (2,11) -> down to (2,17) -> right to D4 cathode (7,17) [AC- bottom]
    { id: 'w3', points: [{ x: 2, y: 11 }, { x: 2, y: 17 }, { x: 7, y: 17 }] },
    // V1 neg (2,11) -> up to (2,5) -> right to D3 anode (7,5) [AC- top]
    { id: 'w4', points: [{ x: 2, y: 11 }, { x: 2, y: 5 }, { x: 7, y: 5 }] },
    // D1 cathode (16,5) -> right to C1 p1 (19,5) [DC+ rail]
    { id: 'w5', points: [{ x: 16, y: 5 }, { x: 19, y: 5 }] },
    // D2 cathode (16,17) -> right to (19,17) -> up to C1 p2/GND (19,11) [DC- rail]
    { id: 'w6', points: [{ x: 16, y: 17 }, { x: 19, y: 17 }, { x: 19, y: 11 }] },
    // D4 cathode (7,17) -> right to D2 anode (10,17) [bottom rail]
    { id: 'w7', points: [{ x: 7, y: 17 }, { x: 10, y: 17 }] },
    // D3 anode (7,5) -> right to D1 anode (10,5) [top rail]
    { id: 'w8', points: [{ x: 7, y: 5 }, { x: 10, y: 5 }] },
    // C1 p1 (19,5) -> right to R_LOAD p1 (25,5) [DC+ output rail]
    { id: 'w9', points: [{ x: 19, y: 5 }, { x: 25, y: 5 }] },
    // R_LOAD p2 (25,11) -> left to C1 p2/GND (19,11) [DC- output rail]
    { id: 'w10', points: [{ x: 25, y: 11 }, { x: 19, y: 11 }] },
  ],
};

/**
 * AM Transmitter — Simple AM transmitter model
 *
 * Carrier oscillator (V_carrier: 1MHz, 1V) and modulation source
 * (V_modulation: 1kHz, 0.5V) feed into a mixing junction through R_mix.
 * R_antenna (50Ω) is the antenna load from the junction to ground.
 *
 * Layout:
 *   V_carrier at (2,3) rot 0: pos=(5,3), neg=(5,9)
 *   R_mix horizontal at (7,1): p1=(7,3), p2=(13,3)
 *   V_modulation at (14,1) rot 0: pos=(17,1), neg=(17,7)
 *   R_antenna vertical (rot 90) at (10,10): p1=(13,9), p2=(13,15)
 *   GND at (12,15): gnd=(13,15), auto-connects to R_antenna p2
 *
 * Connections:
 *   V_carrier pos (5,3) -> R_mix p1 (7,3)
 *   R_mix p2 (13,3) -> down to junction (13,9) = R_antenna p1
 *   V_modulation pos (17,1) -> left to (13,1) -> down to (13,3) = R_mix p2
 *   V_carrier neg (5,9) -> right to R_antenna p1 (13,9) [return path]
 *   V_modulation neg (17,7) -> down to (17,15) -> left to GND (13,15)
 */
export const amTransmitter: CircuitState = {
  components: [
    {
      // V_carrier: pos=(5,3), neg=(5,9)
      id: 'v_carrier', type: 'voltage_source', refDes: 'V_carrier',
      position: { x: 2, y: 3 }, rotation: 0,
      properties: { voltage: 1, frequency: 1e6, phase: 0 },
    },
    {
      // R_mix horizontal: p1=(7,3), p2=(13,3)
      id: 'r_mix', type: 'resistor', refDes: 'R_mix',
      position: { x: 7, y: 1 }, rotation: 0,
      properties: { resistance: 100 },
    },
    {
      // V_modulation: pos=(17,1), neg=(17,7)
      id: 'v_mod', type: 'voltage_source', refDes: 'V_mod',
      position: { x: 14, y: 1 }, rotation: 0,
      properties: { voltage: 0.5, frequency: 1000, phase: 0 },
    },
    {
      // R_antenna vertical (rot 90): p1=(13,9), p2=(13,15)
      id: 'r_ant', type: 'resistor', refDes: 'R_antenna',
      position: { x: 10, y: 10 }, rotation: 90,
      properties: { resistance: 50 },
    },
    {
      // GND at (12,15): gnd=(13,15), auto-connects to R_antenna p2
      id: 'gnd1', type: 'ground', refDes: 'GND1',
      position: { x: 12, y: 15 }, rotation: 0,
      properties: {},
    },
  ],
  wires: [
    // V_carrier pos (5,3) -> R_mix p1 (7,3)
    { id: 'w1', points: [{ x: 5, y: 3 }, { x: 7, y: 3 }] },
    // R_mix p2 (13,3) -> down to R_antenna p1 (13,9) [mixing junction]
    { id: 'w2', points: [{ x: 13, y: 3 }, { x: 13, y: 9 }] },
    // V_modulation pos (17,1) -> left to (13,1) -> down to R_mix p2 (13,3)
    { id: 'w3', points: [{ x: 17, y: 1 }, { x: 13, y: 1 }, { x: 13, y: 3 }] },
    // V_carrier neg (5,9) -> right to R_antenna p1 (13,9) [return path]
    { id: 'w4', points: [{ x: 5, y: 9 }, { x: 13, y: 9 }] },
    // V_modulation neg (17,7) -> down to (17,15) -> left to GND (13,15)
    { id: 'w5', points: [{ x: 17, y: 7 }, { x: 17, y: 15 }, { x: 13, y: 15 }] },
  ],
};

/**
 * Power Factor Correction — RLC power factor circuit
 *
 * AC source (120V, 60Hz) drives an inductive load (R1 + L1 in series).
 * Correction capacitor C1 is connected in parallel across the load
 * to improve the power factor.
 *
 * Layout:
 *   V1 at (2,5) rot 0: pos=(5,5), neg=(5,11)
 *   R1 horizontal at (7,3): p1=(7,5), p2=(13,5)
 *   L1 horizontal at (15,3): p1=(15,5), p2=(21,5)
 *   C1 vertical (rot 90) at (4,6): p1=(7,5), p2=(7,11)
 *   GND at (4,11): gnd=(5,11), auto-connects to V1 neg
 *
 * Connections:
 *   V1 pos (5,5) -> R1 p1 (7,5) [also C1 p1 auto-connects here]
 *   R1 p2 (13,5) -> L1 p1 (15,5)
 *   L1 p2 (21,5) -> down to (21,11) -> left to GND (5,11) [passes through C1 p2 at (7,11)]
 */
export const powerFactorCorrection: CircuitState = {
  components: [
    {
      // V1: pos=(5,5), neg=(5,11)
      id: 'v1', type: 'voltage_source', refDes: 'V1',
      position: { x: 2, y: 5 }, rotation: 0,
      properties: { voltage: 120, frequency: 60, phase: 0 },
    },
    {
      // R1 horizontal: p1=(7,5), p2=(13,5)
      id: 'r1', type: 'resistor', refDes: 'R1',
      position: { x: 7, y: 3 }, rotation: 0,
      properties: { resistance: 100 },
    },
    {
      // L1 horizontal: p1=(15,5), p2=(21,5)
      id: 'l1', type: 'inductor', refDes: 'L1',
      position: { x: 15, y: 3 }, rotation: 0,
      properties: { inductance: 0.1 },
    },
    {
      // C1 vertical (rot 90): p1=(7,5), p2=(7,11)
      // p1 auto-connects to R1 p1 at (7,5)
      id: 'c1', type: 'capacitor', refDes: 'C1',
      position: { x: 4, y: 6 }, rotation: 90,
      properties: { capacitance: 50e-6 },
    },
    {
      // GND at (4,11): gnd=(5,11), auto-connects to V1 neg
      id: 'gnd1', type: 'ground', refDes: 'GND1',
      position: { x: 4, y: 11 }, rotation: 0,
      properties: {},
    },
  ],
  wires: [
    // V1 pos (5,5) -> R1 p1 / C1 p1 (7,5)
    { id: 'w1', points: [{ x: 5, y: 5 }, { x: 7, y: 5 }] },
    // R1 p2 (13,5) -> L1 p1 (15,5)
    { id: 'w2', points: [{ x: 13, y: 5 }, { x: 15, y: 5 }] },
    // L1 p2 (21,5) -> down to (21,11) -> left to GND (5,11) [passes through C1 p2 at (7,11)]
    { id: 'w3', points: [{ x: 21, y: 5 }, { x: 21, y: 11 }, { x: 5, y: 11 }] },
  ],
};

/**
 * Push-Pull Output Stage — Push-pull emitter follower with BJTs
 *
 * NPN (Q1) and PNP (Q2) transistors in a complementary push-pull
 * emitter follower configuration. Signal V1 drives both bases.
 * Q1 collector to VCC, Q2 collector to VEE, emitters joined at
 * the output driving R_LOAD to ground.
 *
 * Layout:
 *   V1 at (2,12) rot 0: pos=(5,12), neg=(5,18)
 *   Q1 NPN at (12,4): base=(12,7), collector=(18,4), emitter=(18,10)
 *   Q2 PNP at (12,16): base=(12,19), collector=(18,16), emitter=(18,22)
 *   VCC at (24,1) rot 0: pos=(27,1), neg=(27,7)
 *   VEE at (24,19) rot 0: pos=(27,19), neg=(27,25)
 *   R_LOAD vertical (rot 90) at (22,11): p1=(25,10), p2=(25,16)
 *   GND at (24,16): gnd=(25,16), auto-connects to R_LOAD p2
 */
export const opampPushPull: CircuitState = {
  components: [
    {
      // V1 signal: pos=(5,12), neg=(5,18)
      id: 'v1', type: 'voltage_source', refDes: 'V1',
      position: { x: 2, y: 12 }, rotation: 0,
      properties: { voltage: 1, frequency: 1000, phase: 0 },
    },
    {
      // Q1 NPN: base=(12,7), collector=(18,4), emitter=(18,10)
      id: 'q1', type: 'bjt_npn', refDes: 'Q1',
      position: { x: 12, y: 4 }, rotation: 0,
      properties: { beta: 100, is: 1e-14, vt: 0.026 },
    },
    {
      // Q2 PNP: base=(12,19), collector=(18,16), emitter=(18,22)
      id: 'q2', type: 'bjt_pnp', refDes: 'Q2',
      position: { x: 12, y: 16 }, rotation: 0,
      properties: { beta: 100, is: 1e-14, vt: 0.026 },
    },
    {
      // VCC: pos=(27,1), neg=(27,7)
      id: 'vcc', type: 'voltage_source', refDes: 'VCC',
      position: { x: 24, y: 1 }, rotation: 0,
      properties: { voltage: 12, frequency: 0, phase: 0 },
    },
    {
      // VEE: pos=(27,19), neg=(27,25)
      id: 'vee', type: 'voltage_source', refDes: 'VEE',
      position: { x: 24, y: 19 }, rotation: 0,
      properties: { voltage: 12, frequency: 0, phase: 0 },
    },
    {
      // R_LOAD vertical (rot 90): p1=(25,10), p2=(25,16)
      id: 'rload', type: 'resistor', refDes: 'R_LOAD',
      position: { x: 22, y: 11 }, rotation: 90,
      properties: { resistance: 100 },
    },
    {
      // GND at (24,16): gnd=(25,16), auto-connects to R_LOAD p2
      id: 'gnd1', type: 'ground', refDes: 'GND1',
      position: { x: 24, y: 16 }, rotation: 0,
      properties: {},
    },
  ],
  wires: [
    // V1 pos (5,12) -> right to (12,12) -> up to Q1 base (12,7)
    { id: 'w1', points: [{ x: 5, y: 12 }, { x: 12, y: 12 }, { x: 12, y: 7 }] },
    // Junction (12,12) -> down to Q2 base (12,19) [shared input signal]
    { id: 'w2', points: [{ x: 12, y: 12 }, { x: 12, y: 19 }] },
    // VCC pos (27,1) -> left to (18,1) -> down to Q1 collector (18,4)
    { id: 'w3', points: [{ x: 27, y: 1 }, { x: 18, y: 1 }, { x: 18, y: 4 }] },
    // Q1 emitter (18,10) -> right to R_LOAD p1 (25,10) [output rail]
    { id: 'w4', points: [{ x: 18, y: 10 }, { x: 25, y: 10 }] },
    // Q2 emitter (18,22) -> right to (20,22) -> up to (20,10) [joins output rail at w4]
    { id: 'w5', points: [{ x: 18, y: 22 }, { x: 20, y: 22 }, { x: 20, y: 10 }] },
    // VEE neg (27,25) -> left to (15,25) -> up to (15,16) -> right to Q2 collector (18,16)
    { id: 'w6', points: [{ x: 27, y: 25 }, { x: 15, y: 25 }, { x: 15, y: 16 }, { x: 18, y: 16 }] },
    // VCC neg (27,7) -> down to (27,16) -> left to GND (25,16)
    { id: 'w7', points: [{ x: 27, y: 7 }, { x: 27, y: 16 }, { x: 25, y: 16 }] },
    // VEE pos (27,19) -> right to (27,16) [joins VCC neg -> GND path]
    { id: 'w8', points: [{ x: 27, y: 19 }, { x: 27, y: 16 }] },
    // V1 neg (5,18) -> right to (25,18) -> up to GND (25,16)
    { id: 'w9', points: [{ x: 5, y: 18 }, { x: 25, y: 18 }, { x: 25, y: 16 }] },
  ],
};

/**
 * Parallel RLC Tank Circuit
 *
 * AC source (1V, 1kHz) drives through a series resistor R1 (1kΩ) into
 * a parallel LC tank (L1 = 10mH, C1 = 100nF). The tank resonates at
 * f_0 = 1 / (2π√(LC)).
 *
 * Layout:
 *   V1 at (2,3) rot 0: pos=(5,3), neg=(5,9)
 *   R1 horizontal at (7,1): p1=(7,3), p2=(13,3)
 *   L1 vertical (rot 90) at (10,4): p1=(13,3), p2=(13,9)
 *   C1 vertical (rot 90) at (16,4): p1=(19,3), p2=(19,9)
 *   GND at (12,9): gnd=(13,9), auto-connects to L1 p2
 *
 * Connections:
 *   R1 p2 (13,3) auto-connects to L1 p1 (13,3) [tank top node]
 *   L1 p2 (13,9) auto-connects to GND (13,9)
 */
export const rlcParallel: CircuitState = {
  components: [
    {
      // V1: pos=(5,3), neg=(5,9)
      id: 'v1', type: 'voltage_source', refDes: 'V1',
      position: { x: 2, y: 3 }, rotation: 0,
      properties: { voltage: 1, frequency: 1000, phase: 0 },
    },
    {
      // R1 horizontal: p1=(7,3), p2=(13,3)
      id: 'r1', type: 'resistor', refDes: 'R1',
      position: { x: 7, y: 1 }, rotation: 0,
      properties: { resistance: 1000 },
    },
    {
      // L1 vertical (rot 90): p1=(13,3), p2=(13,9)
      // p1 auto-connects to R1 p2 at (13,3)
      id: 'l1', type: 'inductor', refDes: 'L1',
      position: { x: 10, y: 4 }, rotation: 90,
      properties: { inductance: 10e-3 },
    },
    {
      // C1 vertical (rot 90): p1=(19,3), p2=(19,9)
      id: 'c1', type: 'capacitor', refDes: 'C1',
      position: { x: 16, y: 4 }, rotation: 90,
      properties: { capacitance: 100e-9 },
    },
    {
      // GND at (12,9): gnd=(13,9), auto-connects to L1 p2
      id: 'gnd1', type: 'ground', refDes: 'GND1',
      position: { x: 12, y: 9 }, rotation: 0,
      properties: {},
    },
  ],
  wires: [
    // V1 pos (5,3) -> R1 p1 (7,3)
    { id: 'w1', points: [{ x: 5, y: 3 }, { x: 7, y: 3 }] },
    // R1 p2 / L1 p1 (13,3) -> right to C1 p1 (19,3) [tank top rail]
    { id: 'w2', points: [{ x: 13, y: 3 }, { x: 19, y: 3 }] },
    // V1 neg (5,9) -> right to GND / L1 p2 (13,9) [ground rail]
    { id: 'w3', points: [{ x: 5, y: 9 }, { x: 13, y: 9 }] },
    // C1 p2 (19,9) -> left to GND / L1 p2 (13,9) [ground rail continues]
    { id: 'w4', points: [{ x: 19, y: 9 }, { x: 13, y: 9 }] },
  ],
};

/** All prebuilt circuits keyed by name */
export const prebuiltCircuits = {
  voltageDivider,
  seriesParallel,
  wheatstoneBridge,
  simpleVR,
  twoNodeCircuit,
  supernodeCircuit,
  bjtCommonEmitter,
  rcLowPass,
  rlcSeries,
  opampInverting,
  opampSumming,
  opampFollower,
  opampIntegrator,
  emitterFollower,
  bjtCurrentMirror,
  bjtDiffPair,
  mosfetCommonSource,
  cmosInverter,
  halfWaveRectifier,
  voltageRegulator,
  amReceiver,
  fmDiscriminator,
  colpittsOscillator,
  fullWaveRectifier,
  pwmMotorDriver,
  dipoleAntennaEquiv,
  antennaMatchingNetwork,
  quarterWaveMatch,
  smoothedRectifier,
  amTransmitter,
  powerFactorCorrection,
  opampPushPull,
  rlcParallel,
} as const;
