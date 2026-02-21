import type { CircuitState } from '../../types';

/**
 * Prebuilt example circuits for digital logic lessons.
 *
 * Digital pin positions (rotation 0, from digital-gates.ts):
 *   gate_and/or/nand/nor/xor/xnor (6x4): A(0,1)  B(0,3)  Y(6,2)
 *   gate_not/buffer (4x4):                A(0,2)  Y(4,2)
 *   digital_input  (4x4):                 Y(4,2)
 *   digital_output (4x4):                 A(0,2)
 *   clock_source   (4x4):                 Y(4,2)
 *   sr_latch       (6x8):  S(0,2)  R(0,6)  Q(6,2)  Qn(6,6)
 *   d_flipflop     (6x8):  D(0,2)  CLK(0,4)  Q(6,2)  Qn(6,6)
 *   jk_flipflop    (6x8):  J(0,2)  CLK(0,4)  K(0,6)  Q(6,2)  Qn(6,6)
 *   mux_2to1       (6x6):  A(0,1)  B(0,3)  S(3,6)  Y(6,2)
 *
 * Absolute pin position = component position + pin offset.
 * Pins at the same grid position auto-connect (no wire needed).
 * Wire segments use Manhattan routing (horizontal and vertical only).
 */

// ─── 1. AND Gate Demo ────────────────────────────────────

/** Two digital inputs -> AND gate -> digital output */
export const andGateDemo: CircuitState = {
  components: [
    {
      // IN_A: Y pin at (4+4, 0+2) = (8, 2)
      id: 'inA', type: 'digital_input', refDes: 'IN1',
      position: { x: 4, y: 0 }, rotation: 0,
      properties: { value: 0 },
    },
    {
      // IN_B: Y pin at (4+4, 4+2) = (8, 6)
      id: 'inB', type: 'digital_input', refDes: 'IN2',
      position: { x: 4, y: 4 }, rotation: 0,
      properties: { value: 0 },
    },
    {
      // AND: A at (14+0, 2+1) = (14, 3), B at (14, 5), Y at (14+6, 2+2) = (20, 4)
      id: 'and1', type: 'gate_and', refDes: 'U1',
      position: { x: 14, y: 2 }, rotation: 0,
      properties: {},
    },
    {
      // OUT: A pin at (26+0, 2+2) = (26, 4)
      id: 'out1', type: 'digital_output', refDes: 'OUT1',
      position: { x: 26, y: 2 }, rotation: 0,
      properties: {},
    },
  ],
  wires: [
    // IN_A Y (8,2) -> right -> down to AND A (14,3)
    { id: 'w1', points: [{ x: 8, y: 2 }, { x: 14, y: 2 }, { x: 14, y: 3 }] },
    // IN_B Y (8,6) -> right -> up to AND B (14,5)
    { id: 'w2', points: [{ x: 8, y: 6 }, { x: 14, y: 6 }, { x: 14, y: 5 }] },
    // AND Y (20,4) -> OUT A (26,4)
    { id: 'w3', points: [{ x: 20, y: 4 }, { x: 26, y: 4 }] },
  ],
};

// ─── 2. OR Gate Demo ─────────────────────────────────────

/** Two digital inputs -> OR gate -> digital output */
export const orGateDemo: CircuitState = {
  components: [
    {
      // IN_A: Y pin at (8, 2)
      id: 'inA', type: 'digital_input', refDes: 'IN1',
      position: { x: 4, y: 0 }, rotation: 0,
      properties: { value: 0 },
    },
    {
      // IN_B: Y pin at (8, 6)
      id: 'inB', type: 'digital_input', refDes: 'IN2',
      position: { x: 4, y: 4 }, rotation: 0,
      properties: { value: 0 },
    },
    {
      // OR: A at (14, 3), B at (14, 5), Y at (20, 4)
      id: 'or1', type: 'gate_or', refDes: 'U1',
      position: { x: 14, y: 2 }, rotation: 0,
      properties: {},
    },
    {
      // OUT: A pin at (26, 4)
      id: 'out1', type: 'digital_output', refDes: 'OUT1',
      position: { x: 26, y: 2 }, rotation: 0,
      properties: {},
    },
  ],
  wires: [
    // IN_A Y (8,2) -> right -> down to OR A (14,3)
    { id: 'w1', points: [{ x: 8, y: 2 }, { x: 14, y: 2 }, { x: 14, y: 3 }] },
    // IN_B Y (8,6) -> right -> up to OR B (14,5)
    { id: 'w2', points: [{ x: 8, y: 6 }, { x: 14, y: 6 }, { x: 14, y: 5 }] },
    // OR Y (20,4) -> OUT A (26,4)
    { id: 'w3', points: [{ x: 20, y: 4 }, { x: 26, y: 4 }] },
  ],
};

// ─── 3. NOT Gate Demo ────────────────────────────────────

/** One digital input -> NOT gate -> digital output */
export const notGateDemo: CircuitState = {
  components: [
    {
      // IN: Y pin at (4+4, 2+2) = (8, 4)
      id: 'inA', type: 'digital_input', refDes: 'IN1',
      position: { x: 4, y: 2 }, rotation: 0,
      properties: { value: 0 },
    },
    {
      // NOT: A at (14+0, 2+2) = (14, 4), Y at (14+4, 2+2) = (18, 4)
      id: 'not1', type: 'gate_not', refDes: 'U1',
      position: { x: 14, y: 2 }, rotation: 0,
      properties: {},
    },
    {
      // OUT: A pin at (24+0, 2+2) = (24, 4)
      id: 'out1', type: 'digital_output', refDes: 'OUT1',
      position: { x: 24, y: 2 }, rotation: 0,
      properties: {},
    },
  ],
  wires: [
    // IN Y (8,4) -> NOT A (14,4)
    { id: 'w1', points: [{ x: 8, y: 4 }, { x: 14, y: 4 }] },
    // NOT Y (18,4) -> OUT A (24,4)
    { id: 'w2', points: [{ x: 18, y: 4 }, { x: 24, y: 4 }] },
  ],
};

// ─── 4. NAND Gate Demo ───────────────────────────────────

/** Two digital inputs -> NAND gate -> digital output */
export const nandGateDemo: CircuitState = {
  components: [
    {
      id: 'inA', type: 'digital_input', refDes: 'IN1',
      position: { x: 4, y: 0 }, rotation: 0,
      properties: { value: 0 },
    },
    {
      id: 'inB', type: 'digital_input', refDes: 'IN2',
      position: { x: 4, y: 4 }, rotation: 0,
      properties: { value: 0 },
    },
    {
      // NAND: A at (14, 3), B at (14, 5), Y at (20, 4)
      id: 'nand1', type: 'gate_nand', refDes: 'U1',
      position: { x: 14, y: 2 }, rotation: 0,
      properties: {},
    },
    {
      id: 'out1', type: 'digital_output', refDes: 'OUT1',
      position: { x: 26, y: 2 }, rotation: 0,
      properties: {},
    },
  ],
  wires: [
    { id: 'w1', points: [{ x: 8, y: 2 }, { x: 14, y: 2 }, { x: 14, y: 3 }] },
    { id: 'w2', points: [{ x: 8, y: 6 }, { x: 14, y: 6 }, { x: 14, y: 5 }] },
    { id: 'w3', points: [{ x: 20, y: 4 }, { x: 26, y: 4 }] },
  ],
};

// ─── 5. XOR Gate Demo ────────────────────────────────────

/** Two digital inputs -> XOR gate -> digital output */
export const xorGateDemo: CircuitState = {
  components: [
    {
      id: 'inA', type: 'digital_input', refDes: 'IN1',
      position: { x: 4, y: 0 }, rotation: 0,
      properties: { value: 0 },
    },
    {
      id: 'inB', type: 'digital_input', refDes: 'IN2',
      position: { x: 4, y: 4 }, rotation: 0,
      properties: { value: 0 },
    },
    {
      // XOR: A at (14, 3), B at (14, 5), Y at (20, 4)
      id: 'xor1', type: 'gate_xor', refDes: 'U1',
      position: { x: 14, y: 2 }, rotation: 0,
      properties: {},
    },
    {
      id: 'out1', type: 'digital_output', refDes: 'OUT1',
      position: { x: 26, y: 2 }, rotation: 0,
      properties: {},
    },
  ],
  wires: [
    { id: 'w1', points: [{ x: 8, y: 2 }, { x: 14, y: 2 }, { x: 14, y: 3 }] },
    { id: 'w2', points: [{ x: 8, y: 6 }, { x: 14, y: 6 }, { x: 14, y: 5 }] },
    { id: 'w3', points: [{ x: 20, y: 4 }, { x: 26, y: 4 }] },
  ],
};

// ─── 6. XOR from Basic Gates ─────────────────────────────

/**
 * XOR built from AND, OR, NOT gates.
 * XOR = (A OR B) AND NOT(A AND B)
 *
 * Layout:
 *   IN_A ──┬── OR ──────────────┐
 *          │                     AND ── OUT
 *   IN_B ──┼── AND ── NOT ──────┘
 *          │    │
 *          └────┘
 */
export const xorFromBasicGates: CircuitState = {
  components: [
    {
      // IN_A: Y at (8, 4)
      id: 'inA', type: 'digital_input', refDes: 'IN1',
      position: { x: 4, y: 2 }, rotation: 0,
      properties: { value: 0 },
    },
    {
      // IN_B: Y at (8, 12)
      id: 'inB', type: 'digital_input', refDes: 'IN2',
      position: { x: 4, y: 10 }, rotation: 0,
      properties: { value: 0 },
    },
    {
      // OR gate: pos (14, 2), A at (14, 3), B at (14, 5), Y at (20, 4)
      id: 'or1', type: 'gate_or', refDes: 'U1',
      position: { x: 14, y: 2 }, rotation: 0,
      properties: {},
    },
    {
      // AND gate: pos (14, 10), A at (14, 11), B at (14, 13), Y at (20, 12)
      id: 'and1', type: 'gate_and', refDes: 'U2',
      position: { x: 14, y: 10 }, rotation: 0,
      properties: {},
    },
    {
      // NOT gate: pos (24, 10), A at (24, 12), Y at (28, 12)
      id: 'not1', type: 'gate_not', refDes: 'U3',
      position: { x: 24, y: 10 }, rotation: 0,
      properties: {},
    },
    {
      // Final AND: pos (34, 6), A at (34, 7), B at (34, 9), Y at (40, 8)
      id: 'and2', type: 'gate_and', refDes: 'U4',
      position: { x: 34, y: 6 }, rotation: 0,
      properties: {},
    },
    {
      // OUT: A at (46, 8)
      id: 'out1', type: 'digital_output', refDes: 'OUT1',
      position: { x: 46, y: 6 }, rotation: 0,
      properties: {},
    },
  ],
  wires: [
    // IN_A Y (8,4) -> right to branch point (10,4)
    { id: 'w1', points: [{ x: 8, y: 4 }, { x: 10, y: 4 }] },
    // Branch: (10,4) -> down to (10,11) -> right to AND1 A (14,11)
    { id: 'w2', points: [{ x: 10, y: 4 }, { x: 10, y: 11 }, { x: 14, y: 11 }] },
    // Branch: (10,4) -> up to (10,3) -> right to OR A (14,3)
    { id: 'w3', points: [{ x: 10, y: 4 }, { x: 10, y: 3 }, { x: 14, y: 3 }] },
    // IN_B Y (8,12) -> right to branch point (12,12)
    { id: 'w4', points: [{ x: 8, y: 12 }, { x: 12, y: 12 }] },
    // Branch: (12,12) -> up to (12,5) -> right to OR B (14,5)
    { id: 'w5', points: [{ x: 12, y: 12 }, { x: 12, y: 5 }, { x: 14, y: 5 }] },
    // Branch: (12,12) -> right -> down to AND1 B (14,13)
    { id: 'w6', points: [{ x: 12, y: 12 }, { x: 12, y: 13 }, { x: 14, y: 13 }] },
    // AND1 Y (20,12) -> NOT A (24,12)
    { id: 'w7', points: [{ x: 20, y: 12 }, { x: 24, y: 12 }] },
    // OR Y (20,4) -> right -> down to AND2 A (34,7)
    { id: 'w8', points: [{ x: 20, y: 4 }, { x: 32, y: 4 }, { x: 32, y: 7 }, { x: 34, y: 7 }] },
    // NOT Y (28,12) -> right -> up to AND2 B (34,9)
    { id: 'w9', points: [{ x: 28, y: 12 }, { x: 32, y: 12 }, { x: 32, y: 9 }, { x: 34, y: 9 }] },
    // AND2 Y (40,8) -> OUT A (46,8)
    { id: 'w10', points: [{ x: 40, y: 8 }, { x: 46, y: 8 }] },
  ],
};

// ─── 7. Half Adder ───────────────────────────────────────

/**
 * Half adder: XOR for sum, AND for carry.
 *
 *   A ──┬── XOR ── Sum
 *       │
 *   B ──┼── AND ── Carry
 */
export const halfAdderCircuit: CircuitState = {
  components: [
    {
      // IN_A: Y at (8, 4)
      id: 'inA', type: 'digital_input', refDes: 'IN_A',
      position: { x: 4, y: 2 }, rotation: 0,
      properties: { value: 0 },
    },
    {
      // IN_B: Y at (8, 12)
      id: 'inB', type: 'digital_input', refDes: 'IN_B',
      position: { x: 4, y: 10 }, rotation: 0,
      properties: { value: 0 },
    },
    {
      // XOR: pos (18, 2), A at (18, 3), B at (18, 5), Y at (24, 4)
      id: 'xor1', type: 'gate_xor', refDes: 'U1',
      position: { x: 18, y: 2 }, rotation: 0,
      properties: {},
    },
    {
      // AND: pos (18, 10), A at (18, 11), B at (18, 13), Y at (24, 12)
      id: 'and1', type: 'gate_and', refDes: 'U2',
      position: { x: 18, y: 10 }, rotation: 0,
      properties: {},
    },
    {
      // OUT_SUM: A at (30, 4)
      id: 'outSum', type: 'digital_output', refDes: 'OUT_S',
      position: { x: 30, y: 2 }, rotation: 0,
      properties: {},
    },
    {
      // OUT_CARRY: A at (30, 12)
      id: 'outCarry', type: 'digital_output', refDes: 'OUT_C',
      position: { x: 30, y: 10 }, rotation: 0,
      properties: {},
    },
  ],
  wires: [
    // IN_A Y (8,4) -> branch point (10,4)
    { id: 'w1', points: [{ x: 8, y: 4 }, { x: 10, y: 4 }] },
    // (10,4) -> up to (10,3) -> right to XOR A (18,3)
    { id: 'w2', points: [{ x: 10, y: 4 }, { x: 10, y: 3 }, { x: 18, y: 3 }] },
    // (10,4) -> down to (10,11) -> right to AND A (18,11)
    { id: 'w3', points: [{ x: 10, y: 4 }, { x: 10, y: 11 }, { x: 18, y: 11 }] },
    // IN_B Y (8,12) -> branch point (12,12)
    { id: 'w4', points: [{ x: 8, y: 12 }, { x: 12, y: 12 }] },
    // (12,12) -> up to (12,5) -> right to XOR B (18,5)
    { id: 'w5', points: [{ x: 12, y: 12 }, { x: 12, y: 5 }, { x: 18, y: 5 }] },
    // (12,12) -> right -> down to AND B (18,13)
    { id: 'w6', points: [{ x: 12, y: 12 }, { x: 12, y: 13 }, { x: 18, y: 13 }] },
    // XOR Y (24,4) -> OUT_SUM A (30,4)
    { id: 'w7', points: [{ x: 24, y: 4 }, { x: 30, y: 4 }] },
    // AND Y (24,12) -> OUT_CARRY A (30,12)
    { id: 'w8', points: [{ x: 24, y: 12 }, { x: 30, y: 12 }] },
  ],
};

// ─── 8. Full Adder ───────────────────────────────────────

/**
 * Full adder from two half adders + OR gate.
 *
 *   A ──┬── XOR1 ──┬── XOR2 ── Sum
 *       │          │
 *   B ──┼── AND1 ──│──────────┐
 *       │          │          OR ── Cout
 *  Cin ─┼──────────┼── AND2 ──┘
 *       │          │
 *       └──────────┘
 *
 * Half-adder 1: XOR1 + AND1 on (A, B)
 * Half-adder 2: XOR2 + AND2 on (XOR1 out, Cin)
 * Cout = AND1 OR AND2
 */
export const fullAdderCircuit: CircuitState = {
  components: [
    {
      // IN_A: Y at (8, 4)
      id: 'inA', type: 'digital_input', refDes: 'IN_A',
      position: { x: 4, y: 2 }, rotation: 0,
      properties: { value: 0 },
    },
    {
      // IN_B: Y at (8, 12)
      id: 'inB', type: 'digital_input', refDes: 'IN_B',
      position: { x: 4, y: 10 }, rotation: 0,
      properties: { value: 0 },
    },
    {
      // IN_Cin: Y at (8, 20)
      id: 'inCin', type: 'digital_input', refDes: 'IN_Cin',
      position: { x: 4, y: 18 }, rotation: 0,
      properties: { value: 0 },
    },
    {
      // XOR1: pos (18, 2), A at (18,3), B at (18,5), Y at (24,4)
      id: 'xor1', type: 'gate_xor', refDes: 'U1',
      position: { x: 18, y: 2 }, rotation: 0,
      properties: {},
    },
    {
      // AND1: pos (18, 10), A at (18,11), B at (18,13), Y at (24,12)
      id: 'and1', type: 'gate_and', refDes: 'U2',
      position: { x: 18, y: 10 }, rotation: 0,
      properties: {},
    },
    {
      // XOR2: pos (34, 4), A at (34,5), B at (34,7), Y at (40,6)
      id: 'xor2', type: 'gate_xor', refDes: 'U3',
      position: { x: 34, y: 4 }, rotation: 0,
      properties: {},
    },
    {
      // AND2: pos (34, 16), A at (34,17), B at (34,19), Y at (40,18)
      id: 'and2', type: 'gate_and', refDes: 'U4',
      position: { x: 34, y: 16 }, rotation: 0,
      properties: {},
    },
    {
      // OR: pos (48, 12), A at (48,13), B at (48,15), Y at (54,14)
      id: 'or1', type: 'gate_or', refDes: 'U5',
      position: { x: 48, y: 12 }, rotation: 0,
      properties: {},
    },
    {
      // OUT_Sum: A at (48, 6)
      id: 'outSum', type: 'digital_output', refDes: 'OUT_S',
      position: { x: 48, y: 4 }, rotation: 0,
      properties: {},
    },
    {
      // OUT_Cout: A at (60, 14)
      id: 'outCout', type: 'digital_output', refDes: 'OUT_C',
      position: { x: 60, y: 12 }, rotation: 0,
      properties: {},
    },
  ],
  wires: [
    // IN_A Y (8,4) -> branch (10,4)
    { id: 'w1', points: [{ x: 8, y: 4 }, { x: 10, y: 4 }] },
    // (10,4) -> up -> right to XOR1 A (18,3)
    { id: 'w2', points: [{ x: 10, y: 4 }, { x: 10, y: 3 }, { x: 18, y: 3 }] },
    // (10,4) -> down -> right to AND1 A (18,11)
    { id: 'w3', points: [{ x: 10, y: 4 }, { x: 10, y: 11 }, { x: 18, y: 11 }] },
    // IN_B Y (8,12) -> branch (12,12)
    { id: 'w4', points: [{ x: 8, y: 12 }, { x: 12, y: 12 }] },
    // (12,12) -> up to XOR1 B (18,5)
    { id: 'w5', points: [{ x: 12, y: 12 }, { x: 12, y: 5 }, { x: 18, y: 5 }] },
    // (12,12) -> right -> down to AND1 B (18,13)
    { id: 'w6', points: [{ x: 12, y: 12 }, { x: 12, y: 13 }, { x: 18, y: 13 }] },
    // XOR1 Y (24,4) -> branch (28,4)
    { id: 'w7', points: [{ x: 24, y: 4 }, { x: 28, y: 4 }] },
    // (28,4) -> right -> down to XOR2 A (34,5)
    { id: 'w8', points: [{ x: 28, y: 4 }, { x: 28, y: 5 }, { x: 34, y: 5 }] },
    // (28,4) -> down to (28,17) -> right to AND2 A (34,17)
    { id: 'w9', points: [{ x: 28, y: 4 }, { x: 28, y: 17 }, { x: 34, y: 17 }] },
    // IN_Cin Y (8,20) -> branch (14,20)
    { id: 'w10', points: [{ x: 8, y: 20 }, { x: 14, y: 20 }] },
    // (14,20) -> up to (14,7) -> right to XOR2 B (34,7)
    { id: 'w11', points: [{ x: 14, y: 20 }, { x: 14, y: 7 }, { x: 34, y: 7 }] },
    // (14,20) -> right -> down to (14,19) -> right to AND2 B (34,19)
    { id: 'w12', points: [{ x: 14, y: 20 }, { x: 14, y: 19 }, { x: 34, y: 19 }] },
    // XOR2 Y (40,6) -> OUT_Sum A (48,6)
    { id: 'w13', points: [{ x: 40, y: 6 }, { x: 48, y: 6 }] },
    // AND1 Y (24,12) -> right -> down to OR A (48,13)
    { id: 'w14', points: [{ x: 24, y: 12 }, { x: 44, y: 12 }, { x: 44, y: 13 }, { x: 48, y: 13 }] },
    // AND2 Y (40,18) -> right -> up to OR B (48,15)
    { id: 'w15', points: [{ x: 40, y: 18 }, { x: 44, y: 18 }, { x: 44, y: 15 }, { x: 48, y: 15 }] },
    // OR Y (54,14) -> OUT_Cout A (60,14)
    { id: 'w16', points: [{ x: 54, y: 14 }, { x: 60, y: 14 }] },
  ],
};

// ─── 9. 2:1 Mux Demo ────────────────────────────────────

/** 2:1 multiplexer with two data inputs, select input, and one output */
export const muxDemo: CircuitState = {
  components: [
    {
      // IN_A: Y at (8, 2)
      id: 'inA', type: 'digital_input', refDes: 'IN_A',
      position: { x: 4, y: 0 }, rotation: 0,
      properties: { value: 0 },
    },
    {
      // IN_B: Y at (8, 6)
      id: 'inB', type: 'digital_input', refDes: 'IN_B',
      position: { x: 4, y: 4 }, rotation: 0,
      properties: { value: 0 },
    },
    {
      // IN_S: Y at (8, 16)
      id: 'inS', type: 'digital_input', refDes: 'IN_S',
      position: { x: 4, y: 14 }, rotation: 0,
      properties: { value: 0 },
    },
    {
      // MUX: pos (16, 0), A at (16,1), B at (16,3), S at (19,6), Y at (22,2)
      id: 'mux1', type: 'mux_2to1', refDes: 'U1',
      position: { x: 16, y: 0 }, rotation: 0,
      properties: {},
    },
    {
      // OUT: A at (28, 2)
      id: 'out1', type: 'digital_output', refDes: 'OUT1',
      position: { x: 28, y: 0 }, rotation: 0,
      properties: {},
    },
  ],
  wires: [
    // IN_A Y (8,2) -> right -> down to MUX A (16,1)
    { id: 'w1', points: [{ x: 8, y: 2 }, { x: 12, y: 2 }, { x: 12, y: 1 }, { x: 16, y: 1 }] },
    // IN_B Y (8,6) -> right -> up to MUX B (16,3)
    { id: 'w2', points: [{ x: 8, y: 6 }, { x: 12, y: 6 }, { x: 12, y: 3 }, { x: 16, y: 3 }] },
    // IN_S Y (8,16) -> right -> up to MUX S (19,6)
    { id: 'w3', points: [{ x: 8, y: 16 }, { x: 19, y: 16 }, { x: 19, y: 6 }] },
    // MUX Y (22,2) -> OUT A (28,2)
    { id: 'w4', points: [{ x: 22, y: 2 }, { x: 28, y: 2 }] },
  ],
};

// ─── 10. SR Latch Demo ───────────────────────────────────

/** SR latch with digital inputs for S and R, outputs for Q and Q' */
export const srLatchDemo: CircuitState = {
  components: [
    {
      // IN_S: Y at (8, 2)
      id: 'inS', type: 'digital_input', refDes: 'IN_S',
      position: { x: 4, y: 0 }, rotation: 0,
      properties: { value: 0 },
    },
    {
      // IN_R: Y at (8, 8)
      id: 'inR', type: 'digital_input', refDes: 'IN_R',
      position: { x: 4, y: 6 }, rotation: 0,
      properties: { value: 0 },
    },
    {
      // SR Latch: pos (16, 0), S at (16,2), R at (16,6), Q at (22,2), Qn at (22,6)
      id: 'sr1', type: 'sr_latch', refDes: 'U1',
      position: { x: 16, y: 0 }, rotation: 0,
      properties: {},
    },
    {
      // OUT_Q: A at (28, 2)
      id: 'outQ', type: 'digital_output', refDes: 'OUT_Q',
      position: { x: 28, y: 0 }, rotation: 0,
      properties: {},
    },
    {
      // OUT_Qn: A at (28, 6)
      id: 'outQn', type: 'digital_output', refDes: 'OUT_Qn',
      position: { x: 28, y: 4 }, rotation: 0,
      properties: {},
    },
  ],
  wires: [
    // IN_S Y (8,2) -> SR S (16,2)
    { id: 'w1', points: [{ x: 8, y: 2 }, { x: 16, y: 2 }] },
    // IN_R Y (8,8) -> right -> up to SR R (16,6)
    { id: 'w2', points: [{ x: 8, y: 8 }, { x: 12, y: 8 }, { x: 12, y: 6 }, { x: 16, y: 6 }] },
    // SR Q (22,2) -> OUT_Q A (28,2)
    { id: 'w3', points: [{ x: 22, y: 2 }, { x: 28, y: 2 }] },
    // SR Qn (22,6) -> OUT_Qn A (28,6)
    { id: 'w4', points: [{ x: 22, y: 6 }, { x: 28, y: 6 }] },
  ],
};

// ─── 11. D Flip-Flop Demo ────────────────────────────────

/** D flip-flop with clock source and digital input, outputs Q and Q' */
export const dFlipflopDemo: CircuitState = {
  components: [
    {
      // IN_D: Y at (8, 2)
      id: 'inD', type: 'digital_input', refDes: 'IN_D',
      position: { x: 4, y: 0 }, rotation: 0,
      properties: { value: 0 },
    },
    {
      // CLK: Y at (8, 8)
      id: 'clk1', type: 'clock_source', refDes: 'CLK1',
      position: { x: 4, y: 6 }, rotation: 0,
      properties: { frequency: 1 },
    },
    {
      // D FF: pos (16, 0), D at (16,2), CLK at (16,4), Q at (22,2), Qn at (22,6)
      id: 'dff1', type: 'd_flipflop', refDes: 'U1',
      position: { x: 16, y: 0 }, rotation: 0,
      properties: {},
    },
    {
      // OUT_Q: A at (28, 2)
      id: 'outQ', type: 'digital_output', refDes: 'OUT_Q',
      position: { x: 28, y: 0 }, rotation: 0,
      properties: {},
    },
    {
      // OUT_Qn: A at (28, 6)
      id: 'outQn', type: 'digital_output', refDes: 'OUT_Qn',
      position: { x: 28, y: 4 }, rotation: 0,
      properties: {},
    },
  ],
  wires: [
    // IN_D Y (8,2) -> D FF D (16,2)
    { id: 'w1', points: [{ x: 8, y: 2 }, { x: 16, y: 2 }] },
    // CLK Y (8,8) -> right -> up to D FF CLK (16,4)
    { id: 'w2', points: [{ x: 8, y: 8 }, { x: 12, y: 8 }, { x: 12, y: 4 }, { x: 16, y: 4 }] },
    // D FF Q (22,2) -> OUT_Q A (28,2)
    { id: 'w3', points: [{ x: 22, y: 2 }, { x: 28, y: 2 }] },
    // D FF Qn (22,6) -> OUT_Qn A (28,6)
    { id: 'w4', points: [{ x: 22, y: 6 }, { x: 28, y: 6 }] },
  ],
};

// ─── 12. JK Flip-Flop Demo ──────────────────────────────

/** JK flip-flop with clock source and digital inputs J, K, outputs Q and Q' */
export const jkFlipflopDemo: CircuitState = {
  components: [
    {
      // IN_J: Y at (8, 2)
      id: 'inJ', type: 'digital_input', refDes: 'IN_J',
      position: { x: 4, y: 0 }, rotation: 0,
      properties: { value: 0 },
    },
    {
      // IN_K: Y at (8, 10)
      id: 'inK', type: 'digital_input', refDes: 'IN_K',
      position: { x: 4, y: 8 }, rotation: 0,
      properties: { value: 0 },
    },
    {
      // CLK: Y at (8, 16)
      id: 'clk1', type: 'clock_source', refDes: 'CLK1',
      position: { x: 4, y: 14 }, rotation: 0,
      properties: { frequency: 1 },
    },
    {
      // JK FF: pos (18, 0), J at (18,2), CLK at (18,4), K at (18,6), Q at (24,2), Qn at (24,6)
      id: 'jkff1', type: 'jk_flipflop', refDes: 'U1',
      position: { x: 18, y: 0 }, rotation: 0,
      properties: {},
    },
    {
      // OUT_Q: A at (30, 2)
      id: 'outQ', type: 'digital_output', refDes: 'OUT_Q',
      position: { x: 30, y: 0 }, rotation: 0,
      properties: {},
    },
    {
      // OUT_Qn: A at (30, 6)
      id: 'outQn', type: 'digital_output', refDes: 'OUT_Qn',
      position: { x: 30, y: 4 }, rotation: 0,
      properties: {},
    },
  ],
  wires: [
    // IN_J Y (8,2) -> JK J (18,2)
    { id: 'w1', points: [{ x: 8, y: 2 }, { x: 18, y: 2 }] },
    // IN_K Y (8,10) -> right -> up to JK K (18,6)
    { id: 'w2', points: [{ x: 8, y: 10 }, { x: 14, y: 10 }, { x: 14, y: 6 }, { x: 18, y: 6 }] },
    // CLK Y (8,16) -> right -> up to JK CLK (18,4)
    { id: 'w3', points: [{ x: 8, y: 16 }, { x: 12, y: 16 }, { x: 12, y: 4 }, { x: 18, y: 4 }] },
    // JK Q (24,2) -> OUT_Q A (30,2)
    { id: 'w4', points: [{ x: 24, y: 2 }, { x: 30, y: 2 }] },
    // JK Qn (24,6) -> OUT_Qn A (30,6)
    { id: 'w5', points: [{ x: 24, y: 6 }, { x: 30, y: 6 }] },
  ],
};

// ─── 13. NAND Universal: NOT ─────────────────────────────

/**
 * NOT gate from a single NAND gate: tie both inputs together.
 * NAND(A, A) = NOT(A)
 */
export const nandUniversalNot: CircuitState = {
  components: [
    {
      // IN: Y at (8, 4)
      id: 'inA', type: 'digital_input', refDes: 'IN1',
      position: { x: 4, y: 2 }, rotation: 0,
      properties: { value: 0 },
    },
    {
      // NAND: pos (16, 2), A at (16,3), B at (16,5), Y at (22,4)
      id: 'nand1', type: 'gate_nand', refDes: 'U1',
      position: { x: 16, y: 2 }, rotation: 0,
      properties: {},
    },
    {
      // OUT: A at (28, 4)
      id: 'out1', type: 'digital_output', refDes: 'OUT1',
      position: { x: 28, y: 2 }, rotation: 0,
      properties: {},
    },
  ],
  wires: [
    // IN Y (8,4) -> branch point (12,4)
    { id: 'w1', points: [{ x: 8, y: 4 }, { x: 12, y: 4 }] },
    // (12,4) -> up to (12,3) -> right to NAND A (16,3)
    { id: 'w2', points: [{ x: 12, y: 4 }, { x: 12, y: 3 }, { x: 16, y: 3 }] },
    // (12,4) -> down to (12,5) -> right to NAND B (16,5)
    { id: 'w3', points: [{ x: 12, y: 4 }, { x: 12, y: 5 }, { x: 16, y: 5 }] },
    // NAND Y (22,4) -> OUT A (28,4)
    { id: 'w4', points: [{ x: 22, y: 4 }, { x: 28, y: 4 }] },
  ],
};

// ─── 14. NAND Universal: AND ─────────────────────────────

/**
 * AND gate from two NAND gates: NAND then invert with another NAND.
 * NAND(NAND(A,B), NAND(A,B)) = AND(A,B)
 *
 *   A ── NAND1 ──┬── NAND2 ── OUT
 *   B ──┘        └──┘
 */
export const nandUniversalAnd: CircuitState = {
  components: [
    {
      // IN_A: Y at (8, 2)
      id: 'inA', type: 'digital_input', refDes: 'IN1',
      position: { x: 4, y: 0 }, rotation: 0,
      properties: { value: 0 },
    },
    {
      // IN_B: Y at (8, 6)
      id: 'inB', type: 'digital_input', refDes: 'IN2',
      position: { x: 4, y: 4 }, rotation: 0,
      properties: { value: 0 },
    },
    {
      // NAND1: pos (14, 2), A at (14,3), B at (14,5), Y at (20,4)
      id: 'nand1', type: 'gate_nand', refDes: 'U1',
      position: { x: 14, y: 2 }, rotation: 0,
      properties: {},
    },
    {
      // NAND2 (inverter): pos (28, 2), A at (28,3), B at (28,5), Y at (34,4)
      id: 'nand2', type: 'gate_nand', refDes: 'U2',
      position: { x: 28, y: 2 }, rotation: 0,
      properties: {},
    },
    {
      // OUT: A at (40, 4)
      id: 'out1', type: 'digital_output', refDes: 'OUT1',
      position: { x: 40, y: 2 }, rotation: 0,
      properties: {},
    },
  ],
  wires: [
    // IN_A Y (8,2) -> right -> down to NAND1 A (14,3)
    { id: 'w1', points: [{ x: 8, y: 2 }, { x: 14, y: 2 }, { x: 14, y: 3 }] },
    // IN_B Y (8,6) -> right -> up to NAND1 B (14,5)
    { id: 'w2', points: [{ x: 8, y: 6 }, { x: 14, y: 6 }, { x: 14, y: 5 }] },
    // NAND1 Y (20,4) -> branch point (24,4)
    { id: 'w3', points: [{ x: 20, y: 4 }, { x: 24, y: 4 }] },
    // (24,4) -> up to (24,3) -> right to NAND2 A (28,3)
    { id: 'w4', points: [{ x: 24, y: 4 }, { x: 24, y: 3 }, { x: 28, y: 3 }] },
    // (24,4) -> down to (24,5) -> right to NAND2 B (28,5)
    { id: 'w5', points: [{ x: 24, y: 4 }, { x: 24, y: 5 }, { x: 28, y: 5 }] },
    // NAND2 Y (34,4) -> OUT A (40,4)
    { id: 'w6', points: [{ x: 34, y: 4 }, { x: 40, y: 4 }] },
  ],
};

// ─── 15. 2-to-4 Decoder Demo ──────────────────────────────
/**
 * decoder_2to4 (8x8): A0(0,2)  A1(0,4)  EN(0,6)  Y0(8,1)  Y1(8,3)  Y2(8,5)  Y3(8,7)
 * Two inputs + enable -> decoder -> four outputs
 */
export const decoderDemo: CircuitState = {
  components: [
    { id: 'inA0', type: 'digital_input', refDes: 'A0', position: { x: 4, y: 0 }, rotation: 0, properties: { value: 0 } },
    { id: 'inA1', type: 'digital_input', refDes: 'A1', position: { x: 4, y: 4 }, rotation: 0, properties: { value: 0 } },
    { id: 'inEN', type: 'digital_input', refDes: 'EN', position: { x: 4, y: 8 }, rotation: 0, properties: { value: 1 } },
    { id: 'dec1', type: 'decoder_2to4', refDes: 'U1', position: { x: 14, y: 2 }, rotation: 0, properties: {} },
    { id: 'outY0', type: 'digital_output', refDes: 'Y0', position: { x: 28, y: 1 }, rotation: 0, properties: {} },
    { id: 'outY1', type: 'digital_output', refDes: 'Y1', position: { x: 28, y: 3 }, rotation: 0, properties: {} },
    { id: 'outY2', type: 'digital_output', refDes: 'Y2', position: { x: 28, y: 5 }, rotation: 0, properties: {} },
    { id: 'outY3', type: 'digital_output', refDes: 'Y3', position: { x: 28, y: 7 }, rotation: 0, properties: {} },
  ],
  wires: [
    // inA0 Y(8,2) -> right -> down to DEC A0(14,4)
    { id: 'w1', points: [{ x: 8, y: 2 }, { x: 14, y: 2 }, { x: 14, y: 4 }] },
    // inA1 Y(8,6) -> right to DEC A1(14,6)
    { id: 'w2', points: [{ x: 8, y: 6 }, { x: 14, y: 6 }] },
    // inEN Y(8,10) -> right -> down to DEC EN(14,8)
    { id: 'w3', points: [{ x: 8, y: 10 }, { x: 14, y: 10 }, { x: 14, y: 8 }] },
    // DEC Y0(22,3) -> OUT Y0(28,3)
    { id: 'w4', points: [{ x: 22, y: 3 }, { x: 28, y: 3 }] },
    // DEC Y1(22,5) -> OUT Y1(28,5)
    { id: 'w5', points: [{ x: 22, y: 5 }, { x: 28, y: 5 }] },
    // DEC Y2(22,7) -> OUT Y2(28,7)
    { id: 'w6', points: [{ x: 22, y: 7 }, { x: 28, y: 7 }] },
    // DEC Y3(22,9) -> OUT Y3(28,9)
    { id: 'w7', points: [{ x: 22, y: 9 }, { x: 28, y: 9 }] },
  ],
};

// ─── 16. 4-Bit Counter Demo ───────────────────────────────
/**
 * counter_4bit (8x8): CLK(0,2)  EN(0,4)  CLR(0,6)  Q0(8,1)  Q1(8,3)  Q2(8,5)  Q3(8,7)
 * Clock + enable -> counter -> four bit outputs
 */
export const counterDemo: CircuitState = {
  components: [
    { id: 'clk1', type: 'clock_source', refDes: 'CLK1', position: { x: 2, y: 0 }, rotation: 0, properties: { frequency: 1 } },
    { id: 'inEN', type: 'digital_input', refDes: 'EN', position: { x: 2, y: 4 }, rotation: 0, properties: { value: 1 } },
    { id: 'inCLR', type: 'digital_input', refDes: 'CLR', position: { x: 2, y: 8 }, rotation: 0, properties: { value: 0 } },
    { id: 'ctr1', type: 'counter_4bit', refDes: 'CTR1', position: { x: 14, y: 2 }, rotation: 0, properties: {} },
    { id: 'outQ0', type: 'digital_output', refDes: 'Q0', position: { x: 28, y: 1 }, rotation: 0, properties: {} },
    { id: 'outQ1', type: 'digital_output', refDes: 'Q1', position: { x: 28, y: 3 }, rotation: 0, properties: {} },
    { id: 'outQ2', type: 'digital_output', refDes: 'Q2', position: { x: 28, y: 5 }, rotation: 0, properties: {} },
    { id: 'outQ3', type: 'digital_output', refDes: 'Q3', position: { x: 28, y: 7 }, rotation: 0, properties: {} },
  ],
  wires: [
    // CLK Y(6,2) -> right -> down to CTR CLK(14,4)
    { id: 'w1', points: [{ x: 6, y: 2 }, { x: 14, y: 2 }, { x: 14, y: 4 }] },
    // EN Y(6,6) -> right to CTR EN(14,6)
    { id: 'w2', points: [{ x: 6, y: 6 }, { x: 14, y: 6 }] },
    // CLR Y(6,10) -> right -> down to CTR CLR(14,8)
    { id: 'w3', points: [{ x: 6, y: 10 }, { x: 14, y: 10 }, { x: 14, y: 8 }] },
    // CTR Q0(22,3) -> OUT Q0(28,3)
    { id: 'w4', points: [{ x: 22, y: 3 }, { x: 28, y: 3 }] },
    // CTR Q1(22,5) -> OUT Q1(28,5)
    { id: 'w5', points: [{ x: 22, y: 5 }, { x: 28, y: 5 }] },
    // CTR Q2(22,7) -> OUT Q2(28,7)
    { id: 'w6', points: [{ x: 22, y: 7 }, { x: 28, y: 7 }] },
    // CTR Q3(22,9) -> OUT Q3(28,9)
    { id: 'w7', points: [{ x: 22, y: 9 }, { x: 28, y: 9 }] },
  ],
};

// ─── 17. ROM Lookup Table Demo ────────────────────────────
/**
 * rom_16x4 (8x10): A0(0,1) A1(0,3) A2(0,5) A3(0,7) D0(8,2) D1(8,4) D2(8,6) D3(8,8)
 * 4 address inputs -> ROM -> 4 data outputs
 * Programmed as a simple square function: data[n] = n*n mod 16
 */
export const romDemo: CircuitState = {
  components: [
    { id: 'inA0', type: 'digital_input', refDes: 'A0', position: { x: 2, y: 0 }, rotation: 0, properties: { value: 0 } },
    { id: 'inA1', type: 'digital_input', refDes: 'A1', position: { x: 2, y: 4 }, rotation: 0, properties: { value: 0 } },
    { id: 'inA2', type: 'digital_input', refDes: 'A2', position: { x: 2, y: 8 }, rotation: 0, properties: { value: 0 } },
    { id: 'inA3', type: 'digital_input', refDes: 'A3', position: { x: 2, y: 12 }, rotation: 0, properties: { value: 0 } },
    { id: 'rom1', type: 'rom_16x4', refDes: 'ROM1', position: { x: 14, y: 2 }, rotation: 0,
      properties: { data: '0,1,4,9,0,9,4,1,0,1,4,9,0,9,4,1' } },
    { id: 'outD0', type: 'digital_output', refDes: 'D0', position: { x: 28, y: 2 }, rotation: 0, properties: {} },
    { id: 'outD1', type: 'digital_output', refDes: 'D1', position: { x: 28, y: 4 }, rotation: 0, properties: {} },
    { id: 'outD2', type: 'digital_output', refDes: 'D2', position: { x: 28, y: 6 }, rotation: 0, properties: {} },
    { id: 'outD3', type: 'digital_output', refDes: 'D3', position: { x: 28, y: 8 }, rotation: 0, properties: {} },
  ],
  wires: [
    // inA0 Y(6,2) -> right -> down to ROM A0(14,3)
    { id: 'w1', points: [{ x: 6, y: 2 }, { x: 14, y: 2 }, { x: 14, y: 3 }] },
    // inA1 Y(6,6) -> right -> down to ROM A1(14,5)
    { id: 'w2', points: [{ x: 6, y: 6 }, { x: 14, y: 6 }, { x: 14, y: 5 }] },
    // inA2 Y(6,10) -> right -> down to ROM A2(14,7)
    { id: 'w3', points: [{ x: 6, y: 10 }, { x: 14, y: 10 }, { x: 14, y: 7 }] },
    // inA3 Y(6,14) -> right -> down to ROM A3(14,9)
    { id: 'w4', points: [{ x: 6, y: 14 }, { x: 14, y: 14 }, { x: 14, y: 9 }] },
    // ROM D0(22,4) -> OUT D0(28,4)
    { id: 'w5', points: [{ x: 22, y: 4 }, { x: 28, y: 4 }] },
    // ROM D1(22,6) -> OUT D1(28,6)
    { id: 'w6', points: [{ x: 22, y: 6 }, { x: 28, y: 6 }] },
    // ROM D2(22,8) -> OUT D2(28,8)
    { id: 'w7', points: [{ x: 22, y: 8 }, { x: 28, y: 8 }] },
    // ROM D3(22,10) -> OUT D3(28,10)
    { id: 'w8', points: [{ x: 22, y: 10 }, { x: 28, y: 10 }] },
  ],
};
