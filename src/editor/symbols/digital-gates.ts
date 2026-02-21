import type { ComponentTemplate } from '../../types';

/**
 * Digital gate symbol conventions:
 * - All 2-input gates: 6x4, inputs at (0,1) and (0,3), output at (6,2)
 * - NOT/Buffer: 4x4, input at (0,2), output at (4,2)
 * - Digital I/O: 4x4, pin at (4,2) for input, (0,2) for output
 * - Clock: 4x4, output at (4,2)
 * - Flip-flops: 6x8
 * - Mux/Demux: 6x6
 */

// ─── Basic Gates ─────────────────────────────────────────

export const gateAndTemplate: ComponentTemplate = {
  type: 'gate_and',
  displayName: 'AND Gate',
  category: 'digital_gate',
  domain: 'digital',
  refDesPrefix: 'U',
  pins: [
    { name: 'A', offset: { x: 0, y: 1 } },
    { name: 'B', offset: { x: 0, y: 3 } },
    { name: 'Y', offset: { x: 6, y: 2 } },
  ],
  defaultProperties: {},
  propertySchema: [],
  symbol: {
    width: 6,
    height: 4,
    primitives: [
      // AND gate shape: flat left, curved right
      { kind: 'line', x1: 1, y1: 0.5, x2: 3, y2: 0.5 },
      { kind: 'line', x1: 1, y1: 3.5, x2: 3, y2: 3.5 },
      { kind: 'line', x1: 1, y1: 0.5, x2: 1, y2: 3.5 },
      { kind: 'path', d: 'M 3 0.5 A 1.5 1.5 0 0 1 3 3.5' },
      // Input lines
      { kind: 'line', x1: 0, y1: 1, x2: 1, y2: 1 },
      { kind: 'line', x1: 0, y1: 3, x2: 1, y2: 3 },
      // Output line
      { kind: 'line', x1: 4.5, y1: 2, x2: 6, y2: 2 },
      // Label
      { kind: 'text', x: 2.5, y: 2.3, text: '&', fontSize: 1.2, anchor: 'middle' },
    ],
  },
};

export const gateOrTemplate: ComponentTemplate = {
  type: 'gate_or',
  displayName: 'OR Gate',
  category: 'digital_gate',
  domain: 'digital',
  refDesPrefix: 'U',
  pins: [
    { name: 'A', offset: { x: 0, y: 1 } },
    { name: 'B', offset: { x: 0, y: 3 } },
    { name: 'Y', offset: { x: 6, y: 2 } },
  ],
  defaultProperties: {},
  propertySchema: [],
  symbol: {
    width: 6,
    height: 4,
    primitives: [
      // OR gate shape
      { kind: 'path', d: 'M 1 0.5 Q 2.5 0.5 4.5 2 Q 2.5 3.5 1 3.5 Q 2 2 1 0.5 Z' },
      // Input lines
      { kind: 'line', x1: 0, y1: 1, x2: 1.3, y2: 1 },
      { kind: 'line', x1: 0, y1: 3, x2: 1.3, y2: 3 },
      // Output line
      { kind: 'line', x1: 4.5, y1: 2, x2: 6, y2: 2 },
      // Label
      { kind: 'text', x: 2.5, y: 2.3, text: '\u22651', fontSize: 0.9, anchor: 'middle' },
    ],
  },
};

export const gateNotTemplate: ComponentTemplate = {
  type: 'gate_not',
  displayName: 'NOT Gate',
  category: 'digital_gate',
  domain: 'digital',
  refDesPrefix: 'U',
  pins: [
    { name: 'A', offset: { x: 0, y: 2 } },
    { name: 'Y', offset: { x: 4, y: 2 } },
  ],
  defaultProperties: {},
  propertySchema: [],
  symbol: {
    width: 4,
    height: 4,
    primitives: [
      // Triangle
      { kind: 'line', x1: 0.5, y1: 0.5, x2: 0.5, y2: 3.5 },
      { kind: 'line', x1: 0.5, y1: 0.5, x2: 3, y2: 2 },
      { kind: 'line', x1: 0.5, y1: 3.5, x2: 3, y2: 2 },
      // Bubble
      { kind: 'circle', cx: 3.25, cy: 2, r: 0.25 },
      // Input/output lines
      { kind: 'line', x1: 0, y1: 2, x2: 0.5, y2: 2 },
      { kind: 'line', x1: 3.5, y1: 2, x2: 4, y2: 2 },
    ],
  },
};

export const gateNandTemplate: ComponentTemplate = {
  type: 'gate_nand',
  displayName: 'NAND Gate',
  category: 'digital_gate',
  domain: 'digital',
  refDesPrefix: 'U',
  pins: [
    { name: 'A', offset: { x: 0, y: 1 } },
    { name: 'B', offset: { x: 0, y: 3 } },
    { name: 'Y', offset: { x: 6, y: 2 } },
  ],
  defaultProperties: {},
  propertySchema: [],
  symbol: {
    width: 6,
    height: 4,
    primitives: [
      // AND shape
      { kind: 'line', x1: 1, y1: 0.5, x2: 3, y2: 0.5 },
      { kind: 'line', x1: 1, y1: 3.5, x2: 3, y2: 3.5 },
      { kind: 'line', x1: 1, y1: 0.5, x2: 1, y2: 3.5 },
      { kind: 'path', d: 'M 3 0.5 A 1.5 1.5 0 0 1 3 3.5' },
      // Bubble
      { kind: 'circle', cx: 4.75, cy: 2, r: 0.25 },
      // Input/output lines
      { kind: 'line', x1: 0, y1: 1, x2: 1, y2: 1 },
      { kind: 'line', x1: 0, y1: 3, x2: 1, y2: 3 },
      { kind: 'line', x1: 5, y1: 2, x2: 6, y2: 2 },
      // Label
      { kind: 'text', x: 2.5, y: 2.3, text: '&', fontSize: 1.2, anchor: 'middle' },
    ],
  },
};

export const gateNorTemplate: ComponentTemplate = {
  type: 'gate_nor',
  displayName: 'NOR Gate',
  category: 'digital_gate',
  domain: 'digital',
  refDesPrefix: 'U',
  pins: [
    { name: 'A', offset: { x: 0, y: 1 } },
    { name: 'B', offset: { x: 0, y: 3 } },
    { name: 'Y', offset: { x: 6, y: 2 } },
  ],
  defaultProperties: {},
  propertySchema: [],
  symbol: {
    width: 6,
    height: 4,
    primitives: [
      // OR shape
      { kind: 'path', d: 'M 1 0.5 Q 2.5 0.5 4 2 Q 2.5 3.5 1 3.5 Q 2 2 1 0.5 Z' },
      // Bubble
      { kind: 'circle', cx: 4.5, cy: 2, r: 0.25 },
      // Input/output lines
      { kind: 'line', x1: 0, y1: 1, x2: 1.3, y2: 1 },
      { kind: 'line', x1: 0, y1: 3, x2: 1.3, y2: 3 },
      { kind: 'line', x1: 4.75, y1: 2, x2: 6, y2: 2 },
      // Label
      { kind: 'text', x: 2.3, y: 2.3, text: '\u22651', fontSize: 0.9, anchor: 'middle' },
    ],
  },
};

export const gateXorTemplate: ComponentTemplate = {
  type: 'gate_xor',
  displayName: 'XOR Gate',
  category: 'digital_gate',
  domain: 'digital',
  refDesPrefix: 'U',
  pins: [
    { name: 'A', offset: { x: 0, y: 1 } },
    { name: 'B', offset: { x: 0, y: 3 } },
    { name: 'Y', offset: { x: 6, y: 2 } },
  ],
  defaultProperties: {},
  propertySchema: [],
  symbol: {
    width: 6,
    height: 4,
    primitives: [
      // OR body
      { kind: 'path', d: 'M 1.3 0.5 Q 2.8 0.5 4.5 2 Q 2.8 3.5 1.3 3.5 Q 2.3 2 1.3 0.5 Z' },
      // Extra curve for XOR
      { kind: 'path', d: 'M 0.8 0.5 Q 1.8 2 0.8 3.5' },
      // Input/output lines
      { kind: 'line', x1: 0, y1: 1, x2: 1.1, y2: 1 },
      { kind: 'line', x1: 0, y1: 3, x2: 1.1, y2: 3 },
      { kind: 'line', x1: 4.5, y1: 2, x2: 6, y2: 2 },
      // Label
      { kind: 'text', x: 2.7, y: 2.3, text: '=1', fontSize: 0.9, anchor: 'middle' },
    ],
  },
};

export const gateXnorTemplate: ComponentTemplate = {
  type: 'gate_xnor',
  displayName: 'XNOR Gate',
  category: 'digital_gate',
  domain: 'digital',
  refDesPrefix: 'U',
  pins: [
    { name: 'A', offset: { x: 0, y: 1 } },
    { name: 'B', offset: { x: 0, y: 3 } },
    { name: 'Y', offset: { x: 6, y: 2 } },
  ],
  defaultProperties: {},
  propertySchema: [],
  symbol: {
    width: 6,
    height: 4,
    primitives: [
      // OR body
      { kind: 'path', d: 'M 1.3 0.5 Q 2.8 0.5 4 2 Q 2.8 3.5 1.3 3.5 Q 2.3 2 1.3 0.5 Z' },
      // Extra curve for XOR
      { kind: 'path', d: 'M 0.8 0.5 Q 1.8 2 0.8 3.5' },
      // Bubble
      { kind: 'circle', cx: 4.5, cy: 2, r: 0.25 },
      // Input/output lines
      { kind: 'line', x1: 0, y1: 1, x2: 1.1, y2: 1 },
      { kind: 'line', x1: 0, y1: 3, x2: 1.1, y2: 3 },
      { kind: 'line', x1: 4.75, y1: 2, x2: 6, y2: 2 },
      // Label
      { kind: 'text', x: 2.5, y: 2.3, text: '=1', fontSize: 0.9, anchor: 'middle' },
    ],
  },
};

export const gateBufferTemplate: ComponentTemplate = {
  type: 'gate_buffer',
  displayName: 'Buffer',
  category: 'digital_gate',
  domain: 'digital',
  refDesPrefix: 'U',
  pins: [
    { name: 'A', offset: { x: 0, y: 2 } },
    { name: 'Y', offset: { x: 4, y: 2 } },
  ],
  defaultProperties: {},
  propertySchema: [],
  symbol: {
    width: 4,
    height: 4,
    primitives: [
      // Triangle (no bubble)
      { kind: 'line', x1: 0.5, y1: 0.5, x2: 0.5, y2: 3.5 },
      { kind: 'line', x1: 0.5, y1: 0.5, x2: 3.3, y2: 2 },
      { kind: 'line', x1: 0.5, y1: 3.5, x2: 3.3, y2: 2 },
      // Input/output lines
      { kind: 'line', x1: 0, y1: 2, x2: 0.5, y2: 2 },
      { kind: 'line', x1: 3.3, y1: 2, x2: 4, y2: 2 },
    ],
  },
};

// ─── Digital I/O ─────────────────────────────────────────

export const digitalInputTemplate: ComponentTemplate = {
  type: 'digital_input',
  displayName: 'Input Pin',
  category: 'digital_io',
  domain: 'digital',
  refDesPrefix: 'IN',
  pins: [
    { name: 'Y', offset: { x: 4, y: 2 } },
  ],
  defaultProperties: { value: 0 },
  propertySchema: [
    { key: 'value', label: 'Value', type: 'select', options: ['0', '1'] },
  ],
  symbol: {
    width: 4,
    height: 4,
    primitives: [
      // Arrow-like input shape pointing right
      { kind: 'path', d: 'M 0.5 0.5 L 3 0.5 L 3.5 2 L 3 3.5 L 0.5 3.5 Z', fill: '#E3F2FD' },
      { kind: 'line', x1: 3.5, y1: 2, x2: 4, y2: 2 },
      { kind: 'text', x: 1.8, y: 2.4, text: 'IN', fontSize: 1, anchor: 'middle' },
    ],
  },
};

export const digitalOutputTemplate: ComponentTemplate = {
  type: 'digital_output',
  displayName: 'Output Pin',
  category: 'digital_io',
  domain: 'digital',
  refDesPrefix: 'OUT',
  pins: [
    { name: 'A', offset: { x: 0, y: 2 } },
  ],
  defaultProperties: {},
  propertySchema: [],
  symbol: {
    width: 4,
    height: 4,
    primitives: [
      // Arrow-like output shape
      { kind: 'path', d: 'M 0.5 2 L 1 0.5 L 3.5 0.5 L 3.5 3.5 L 1 3.5 Z', fill: '#E8F5E9' },
      { kind: 'line', x1: 0, y1: 2, x2: 0.5, y2: 2 },
      { kind: 'text', x: 2.2, y: 2.4, text: 'OUT', fontSize: 0.8, anchor: 'middle' },
    ],
  },
};

export const clockSourceTemplate: ComponentTemplate = {
  type: 'clock_source',
  displayName: 'Clock',
  category: 'digital_io',
  domain: 'digital',
  refDesPrefix: 'CLK',
  pins: [
    { name: 'Y', offset: { x: 4, y: 2 } },
  ],
  defaultProperties: { frequency: 1 },
  propertySchema: [
    { key: 'frequency', label: 'Frequency', type: 'number', unit: 'Hz' },
  ],
  symbol: {
    width: 4,
    height: 4,
    primitives: [
      { kind: 'rect', x: 0.3, y: 0.3, width: 3, height: 3.4, fill: '#FFF3E0' },
      // Clock waveform inside
      { kind: 'polyline', points: '0.8,2.5 0.8,1.5 1.5,1.5 1.5,2.5 2.2,2.5 2.2,1.5 2.9,1.5 2.9,2.5' },
      { kind: 'line', x1: 3.3, y1: 2, x2: 4, y2: 2 },
    ],
  },
};

// ─── Flip-Flops ──────────────────────────────────────────

export const srLatchTemplate: ComponentTemplate = {
  type: 'sr_latch',
  displayName: 'SR Latch',
  category: 'digital_memory',
  domain: 'digital',
  refDesPrefix: 'U',
  pins: [
    { name: 'S', offset: { x: 0, y: 2 } },
    { name: 'R', offset: { x: 0, y: 6 } },
    { name: 'Q', offset: { x: 6, y: 2 } },
    { name: 'Qn', offset: { x: 6, y: 6 } },
  ],
  defaultProperties: {},
  propertySchema: [],
  symbol: {
    width: 6,
    height: 8,
    primitives: [
      { kind: 'rect', x: 1, y: 0.5, width: 4, height: 7, fill: '#fff' },
      // Labels
      { kind: 'text', x: 1.5, y: 2.3, text: 'S', fontSize: 0.9 },
      { kind: 'text', x: 1.5, y: 6.3, text: 'R', fontSize: 0.9 },
      { kind: 'text', x: 4, y: 2.3, text: 'Q', fontSize: 0.9 },
      { kind: 'text', x: 3.5, y: 6.3, text: 'Q\u0305', fontSize: 0.9 },
      // Pins
      { kind: 'line', x1: 0, y1: 2, x2: 1, y2: 2 },
      { kind: 'line', x1: 0, y1: 6, x2: 1, y2: 6 },
      { kind: 'line', x1: 5, y1: 2, x2: 6, y2: 2 },
      { kind: 'line', x1: 5, y1: 6, x2: 6, y2: 6 },
    ],
  },
};

export const dFlipflopTemplate: ComponentTemplate = {
  type: 'd_flipflop',
  displayName: 'D Flip-Flop',
  category: 'digital_memory',
  domain: 'digital',
  refDesPrefix: 'U',
  pins: [
    { name: 'D', offset: { x: 0, y: 2 } },
    { name: 'CLK', offset: { x: 0, y: 4 } },
    { name: 'Q', offset: { x: 6, y: 2 } },
    { name: 'Qn', offset: { x: 6, y: 6 } },
  ],
  defaultProperties: {},
  propertySchema: [],
  symbol: {
    width: 6,
    height: 8,
    primitives: [
      { kind: 'rect', x: 1, y: 0.5, width: 4, height: 7, fill: '#fff' },
      // Labels
      { kind: 'text', x: 1.5, y: 2.3, text: 'D', fontSize: 0.9 },
      { kind: 'text', x: 4, y: 2.3, text: 'Q', fontSize: 0.9 },
      { kind: 'text', x: 3.5, y: 6.3, text: 'Q\u0305', fontSize: 0.9 },
      // Clock triangle
      { kind: 'path', d: 'M 1 3.5 L 1.6 4 L 1 4.5' },
      // Pins
      { kind: 'line', x1: 0, y1: 2, x2: 1, y2: 2 },
      { kind: 'line', x1: 0, y1: 4, x2: 1, y2: 4 },
      { kind: 'line', x1: 5, y1: 2, x2: 6, y2: 2 },
      { kind: 'line', x1: 5, y1: 6, x2: 6, y2: 6 },
    ],
  },
};

export const jkFlipflopTemplate: ComponentTemplate = {
  type: 'jk_flipflop',
  displayName: 'JK Flip-Flop',
  category: 'digital_memory',
  domain: 'digital',
  refDesPrefix: 'U',
  pins: [
    { name: 'J', offset: { x: 0, y: 2 } },
    { name: 'CLK', offset: { x: 0, y: 4 } },
    { name: 'K', offset: { x: 0, y: 6 } },
    { name: 'Q', offset: { x: 6, y: 2 } },
    { name: 'Qn', offset: { x: 6, y: 6 } },
  ],
  defaultProperties: {},
  propertySchema: [],
  symbol: {
    width: 6,
    height: 8,
    primitives: [
      { kind: 'rect', x: 1, y: 0.5, width: 4, height: 7, fill: '#fff' },
      // Labels
      { kind: 'text', x: 1.5, y: 2.3, text: 'J', fontSize: 0.9 },
      { kind: 'text', x: 1.5, y: 6.3, text: 'K', fontSize: 0.9 },
      { kind: 'text', x: 4, y: 2.3, text: 'Q', fontSize: 0.9 },
      { kind: 'text', x: 3.5, y: 6.3, text: 'Q\u0305', fontSize: 0.9 },
      // Clock triangle
      { kind: 'path', d: 'M 1 3.5 L 1.6 4 L 1 4.5' },
      // Pins
      { kind: 'line', x1: 0, y1: 2, x2: 1, y2: 2 },
      { kind: 'line', x1: 0, y1: 4, x2: 1, y2: 4 },
      { kind: 'line', x1: 0, y1: 6, x2: 1, y2: 6 },
      { kind: 'line', x1: 5, y1: 2, x2: 6, y2: 2 },
      { kind: 'line', x1: 5, y1: 6, x2: 6, y2: 6 },
    ],
  },
};

// ─── Mux / Demux ─────────────────────────────────────────

export const mux2to1Template: ComponentTemplate = {
  type: 'mux_2to1',
  displayName: '2:1 Mux',
  category: 'digital_mux',
  domain: 'digital',
  refDesPrefix: 'U',
  pins: [
    { name: 'A', offset: { x: 0, y: 1 } },
    { name: 'B', offset: { x: 0, y: 3 } },
    { name: 'S', offset: { x: 3, y: 6 } },
    { name: 'Y', offset: { x: 6, y: 2 } },
  ],
  defaultProperties: {},
  propertySchema: [],
  symbol: {
    width: 6,
    height: 6,
    primitives: [
      // Trapezoid shape
      { kind: 'path', d: 'M 1 0.3 L 5 1 L 5 5 L 1 5.7 Z', fill: '#fff' },
      // Labels
      { kind: 'text', x: 1.5, y: 1.4, text: '0', fontSize: 0.8 },
      { kind: 'text', x: 1.5, y: 3.4, text: '1', fontSize: 0.8 },
      { kind: 'text', x: 3, y: 5.2, text: 'S', fontSize: 0.8, anchor: 'middle' },
      // Pins
      { kind: 'line', x1: 0, y1: 1, x2: 1, y2: 1 },
      { kind: 'line', x1: 0, y1: 3, x2: 1, y2: 3 },
      { kind: 'line', x1: 3, y1: 5.7, x2: 3, y2: 6 },
      { kind: 'line', x1: 5, y1: 2, x2: 6, y2: 2 },
    ],
  },
};

export const demux1to2Template: ComponentTemplate = {
  type: 'demux_1to2',
  displayName: '1:2 Demux',
  category: 'digital_mux',
  domain: 'digital',
  refDesPrefix: 'U',
  pins: [
    { name: 'A', offset: { x: 0, y: 2 } },
    { name: 'S', offset: { x: 3, y: 6 } },
    { name: 'Y0', offset: { x: 6, y: 1 } },
    { name: 'Y1', offset: { x: 6, y: 3 } },
  ],
  defaultProperties: {},
  propertySchema: [],
  symbol: {
    width: 6,
    height: 6,
    primitives: [
      // Reverse trapezoid
      { kind: 'path', d: 'M 1 1 L 5 0.3 L 5 5.7 L 1 5 Z', fill: '#fff' },
      // Labels
      { kind: 'text', x: 4.3, y: 1.4, text: '0', fontSize: 0.8 },
      { kind: 'text', x: 4.3, y: 3.4, text: '1', fontSize: 0.8 },
      { kind: 'text', x: 3, y: 5.2, text: 'S', fontSize: 0.8, anchor: 'middle' },
      // Pins
      { kind: 'line', x1: 0, y1: 2, x2: 1, y2: 2 },
      { kind: 'line', x1: 3, y1: 5.7, x2: 3, y2: 6 },
      { kind: 'line', x1: 5, y1: 1, x2: 6, y2: 1 },
      { kind: 'line', x1: 5, y1: 3, x2: 6, y2: 3 },
    ],
  },
};

// ─── LED ─────────────────────────────────────────────────

export const ledTemplate: ComponentTemplate = {
  type: 'led',
  displayName: 'LED',
  category: 'digital_io',
  domain: 'digital',
  refDesPrefix: 'LED',
  pins: [
    { name: 'anode', offset: { x: 0, y: 2 } },
    { name: 'cathode', offset: { x: 4, y: 2 } },
  ],
  defaultProperties: { color: 'red' },
  propertySchema: [
    { key: 'color', label: 'Color', type: 'select', options: ['red', 'green', 'blue', 'yellow', 'white'] },
  ],
  symbol: {
    width: 4,
    height: 4,
    primitives: [
      // Triangle body (diode pointing right), filled
      { kind: 'path', d: 'M 0.5 0.5 L 3 2 L 0.5 3.5 Z', fill: '#ff0000' },
      // Vertical bar (cathode bar)
      { kind: 'line', x1: 3, y1: 0.5, x2: 3, y2: 3.5 },
      // Input line (anode)
      { kind: 'line', x1: 0, y1: 2, x2: 0.5, y2: 2 },
      // Output line (cathode)
      { kind: 'line', x1: 3, y1: 2, x2: 4, y2: 2 },
      // Light emission arrows (two small arrows at ~45 degrees, pointing up-right)
      { kind: 'line', x1: 2.2, y1: 1.2, x2: 2.8, y2: 0.3 },
      { kind: 'line', x1: 2.6, y1: 0.3, x2: 2.8, y2: 0.3 },
      { kind: 'line', x1: 2.8, y1: 0.5, x2: 2.8, y2: 0.3 },
      { kind: 'line', x1: 2.6, y1: 1.5, x2: 3.2, y2: 0.6 },
      { kind: 'line', x1: 3.0, y1: 0.6, x2: 3.2, y2: 0.6 },
      { kind: 'line', x1: 3.2, y1: 0.8, x2: 3.2, y2: 0.6 },
    ],
  },
};

// ─── Decoders / Encoders ────────────────────────────────

export const decoder2to4Template: ComponentTemplate = {
  type: 'decoder_2to4',
  displayName: '2-to-4 Decoder',
  category: 'digital_combo',
  domain: 'digital',
  refDesPrefix: 'U',
  pins: [
    { name: 'A0', offset: { x: 0, y: 2 } },
    { name: 'A1', offset: { x: 0, y: 4 } },
    { name: 'EN', offset: { x: 0, y: 6 } },
    { name: 'Y0', offset: { x: 8, y: 1 } },
    { name: 'Y1', offset: { x: 8, y: 3 } },
    { name: 'Y2', offset: { x: 8, y: 5 } },
    { name: 'Y3', offset: { x: 8, y: 7 } },
  ],
  defaultProperties: {},
  propertySchema: [],
  symbol: {
    width: 8,
    height: 8,
    primitives: [
      { kind: 'rect', x: 1.5, y: 0.5, width: 5, height: 7 },
      { kind: 'text', x: 4, y: 3.2, text: 'DEC', fontSize: 1, anchor: 'middle' },
      { kind: 'text', x: 4, y: 4.6, text: '2:4', fontSize: 0.8, anchor: 'middle' },
      // Input lines
      { kind: 'line', x1: 0, y1: 2, x2: 1.5, y2: 2 },
      { kind: 'line', x1: 0, y1: 4, x2: 1.5, y2: 4 },
      { kind: 'line', x1: 0, y1: 6, x2: 1.5, y2: 6 },
      // Output lines
      { kind: 'line', x1: 6.5, y1: 1, x2: 8, y2: 1 },
      { kind: 'line', x1: 6.5, y1: 3, x2: 8, y2: 3 },
      { kind: 'line', x1: 6.5, y1: 5, x2: 8, y2: 5 },
      { kind: 'line', x1: 6.5, y1: 7, x2: 8, y2: 7 },
      // Pin labels
      { kind: 'text', x: 2, y: 2.3, text: 'A0', fontSize: 0.6, anchor: 'start' },
      { kind: 'text', x: 2, y: 4.3, text: 'A1', fontSize: 0.6, anchor: 'start' },
      { kind: 'text', x: 2, y: 6.3, text: 'EN', fontSize: 0.6, anchor: 'start' },
      { kind: 'text', x: 6, y: 1.3, text: 'Y0', fontSize: 0.6, anchor: 'end' },
      { kind: 'text', x: 6, y: 3.3, text: 'Y1', fontSize: 0.6, anchor: 'end' },
      { kind: 'text', x: 6, y: 5.3, text: 'Y2', fontSize: 0.6, anchor: 'end' },
      { kind: 'text', x: 6, y: 7.3, text: 'Y3', fontSize: 0.6, anchor: 'end' },
    ],
  },
};

export const encoder4to2Template: ComponentTemplate = {
  type: 'encoder_4to2',
  displayName: '4-to-2 Encoder',
  category: 'digital_combo',
  domain: 'digital',
  refDesPrefix: 'U',
  pins: [
    { name: 'D0', offset: { x: 0, y: 1 } },
    { name: 'D1', offset: { x: 0, y: 3 } },
    { name: 'D2', offset: { x: 0, y: 5 } },
    { name: 'D3', offset: { x: 0, y: 7 } },
    { name: 'Y0', offset: { x: 8, y: 2 } },
    { name: 'Y1', offset: { x: 8, y: 4 } },
    { name: 'V', offset: { x: 8, y: 6 } },
  ],
  defaultProperties: {},
  propertySchema: [],
  symbol: {
    width: 8,
    height: 8,
    primitives: [
      { kind: 'rect', x: 1.5, y: 0.5, width: 5, height: 7 },
      { kind: 'text', x: 4, y: 3.2, text: 'ENC', fontSize: 1, anchor: 'middle' },
      { kind: 'text', x: 4, y: 4.6, text: '4:2', fontSize: 0.8, anchor: 'middle' },
      // Input lines
      { kind: 'line', x1: 0, y1: 1, x2: 1.5, y2: 1 },
      { kind: 'line', x1: 0, y1: 3, x2: 1.5, y2: 3 },
      { kind: 'line', x1: 0, y1: 5, x2: 1.5, y2: 5 },
      { kind: 'line', x1: 0, y1: 7, x2: 1.5, y2: 7 },
      // Output lines
      { kind: 'line', x1: 6.5, y1: 2, x2: 8, y2: 2 },
      { kind: 'line', x1: 6.5, y1: 4, x2: 8, y2: 4 },
      { kind: 'line', x1: 6.5, y1: 6, x2: 8, y2: 6 },
      // Pin labels
      { kind: 'text', x: 2, y: 1.3, text: 'D0', fontSize: 0.6, anchor: 'start' },
      { kind: 'text', x: 2, y: 3.3, text: 'D1', fontSize: 0.6, anchor: 'start' },
      { kind: 'text', x: 2, y: 5.3, text: 'D2', fontSize: 0.6, anchor: 'start' },
      { kind: 'text', x: 2, y: 7.3, text: 'D3', fontSize: 0.6, anchor: 'start' },
      { kind: 'text', x: 6, y: 2.3, text: 'Y0', fontSize: 0.6, anchor: 'end' },
      { kind: 'text', x: 6, y: 4.3, text: 'Y1', fontSize: 0.6, anchor: 'end' },
      { kind: 'text', x: 6, y: 6.3, text: 'V', fontSize: 0.6, anchor: 'end' },
    ],
  },
};

// ─── Registers / Counters / Shift Registers ─────────────

export const register4bitTemplate: ComponentTemplate = {
  type: 'register_4bit',
  displayName: '4-Bit Register',
  category: 'digital_register',
  domain: 'digital',
  refDesPrefix: 'REG',
  pins: [
    { name: 'D0', offset: { x: 0, y: 1 } },
    { name: 'D1', offset: { x: 0, y: 3 } },
    { name: 'D2', offset: { x: 0, y: 5 } },
    { name: 'D3', offset: { x: 0, y: 7 } },
    { name: 'CLK', offset: { x: 0, y: 9 } },
    { name: 'CLR', offset: { x: 4, y: 11 } },
    { name: 'Q0', offset: { x: 8, y: 1 } },
    { name: 'Q1', offset: { x: 8, y: 3 } },
    { name: 'Q2', offset: { x: 8, y: 5 } },
    { name: 'Q3', offset: { x: 8, y: 7 } },
  ],
  defaultProperties: {},
  propertySchema: [],
  symbol: {
    width: 8,
    height: 12,
    primitives: [
      { kind: 'rect', x: 1.5, y: 0.5, width: 5, height: 10 },
      { kind: 'text', x: 4, y: 4.6, text: 'REG', fontSize: 1.2, anchor: 'middle' },
      { kind: 'text', x: 4, y: 6, text: '4-bit', fontSize: 0.8, anchor: 'middle' },
      // Input lines
      { kind: 'line', x1: 0, y1: 1, x2: 1.5, y2: 1 },
      { kind: 'line', x1: 0, y1: 3, x2: 1.5, y2: 3 },
      { kind: 'line', x1: 0, y1: 5, x2: 1.5, y2: 5 },
      { kind: 'line', x1: 0, y1: 7, x2: 1.5, y2: 7 },
      { kind: 'line', x1: 0, y1: 9, x2: 1.5, y2: 9 },
      { kind: 'line', x1: 4, y1: 10.5, x2: 4, y2: 11 },
      // Clock triangle
      { kind: 'path', d: 'M 1.5 8.5 L 2.3 9 L 1.5 9.5' },
      // Output lines
      { kind: 'line', x1: 6.5, y1: 1, x2: 8, y2: 1 },
      { kind: 'line', x1: 6.5, y1: 3, x2: 8, y2: 3 },
      { kind: 'line', x1: 6.5, y1: 5, x2: 8, y2: 5 },
      { kind: 'line', x1: 6.5, y1: 7, x2: 8, y2: 7 },
      // Pin labels
      { kind: 'text', x: 2, y: 1.3, text: 'D0', fontSize: 0.6, anchor: 'start' },
      { kind: 'text', x: 2, y: 3.3, text: 'D1', fontSize: 0.6, anchor: 'start' },
      { kind: 'text', x: 2, y: 5.3, text: 'D2', fontSize: 0.6, anchor: 'start' },
      { kind: 'text', x: 2, y: 7.3, text: 'D3', fontSize: 0.6, anchor: 'start' },
      { kind: 'text', x: 2, y: 9.3, text: 'CLK', fontSize: 0.6, anchor: 'start' },
      { kind: 'text', x: 4.5, y: 10.2, text: 'CLR', fontSize: 0.6, anchor: 'start' },
      { kind: 'text', x: 6, y: 1.3, text: 'Q0', fontSize: 0.6, anchor: 'end' },
      { kind: 'text', x: 6, y: 3.3, text: 'Q1', fontSize: 0.6, anchor: 'end' },
      { kind: 'text', x: 6, y: 5.3, text: 'Q2', fontSize: 0.6, anchor: 'end' },
      { kind: 'text', x: 6, y: 7.3, text: 'Q3', fontSize: 0.6, anchor: 'end' },
    ],
  },
};

export const counter4bitTemplate: ComponentTemplate = {
  type: 'counter_4bit',
  displayName: '4-Bit Counter',
  category: 'digital_register',
  domain: 'digital',
  refDesPrefix: 'CTR',
  pins: [
    { name: 'CLK', offset: { x: 0, y: 2 } },
    { name: 'EN', offset: { x: 0, y: 4 } },
    { name: 'CLR', offset: { x: 0, y: 6 } },
    { name: 'Q0', offset: { x: 8, y: 1 } },
    { name: 'Q1', offset: { x: 8, y: 3 } },
    { name: 'Q2', offset: { x: 8, y: 5 } },
    { name: 'Q3', offset: { x: 8, y: 7 } },
  ],
  defaultProperties: {},
  propertySchema: [],
  symbol: {
    width: 8,
    height: 8,
    primitives: [
      { kind: 'rect', x: 1.5, y: 0.5, width: 5, height: 7 },
      { kind: 'text', x: 4, y: 3.2, text: 'CTR', fontSize: 1, anchor: 'middle' },
      { kind: 'text', x: 4, y: 4.6, text: '4-bit', fontSize: 0.8, anchor: 'middle' },
      // Input lines
      { kind: 'line', x1: 0, y1: 2, x2: 1.5, y2: 2 },
      { kind: 'line', x1: 0, y1: 4, x2: 1.5, y2: 4 },
      { kind: 'line', x1: 0, y1: 6, x2: 1.5, y2: 6 },
      // Clock triangle
      { kind: 'path', d: 'M 1.5 1.5 L 2.3 2 L 1.5 2.5' },
      // Output lines
      { kind: 'line', x1: 6.5, y1: 1, x2: 8, y2: 1 },
      { kind: 'line', x1: 6.5, y1: 3, x2: 8, y2: 3 },
      { kind: 'line', x1: 6.5, y1: 5, x2: 8, y2: 5 },
      { kind: 'line', x1: 6.5, y1: 7, x2: 8, y2: 7 },
      // Pin labels
      { kind: 'text', x: 2, y: 2.3, text: 'CLK', fontSize: 0.6, anchor: 'start' },
      { kind: 'text', x: 2, y: 4.3, text: 'EN', fontSize: 0.6, anchor: 'start' },
      { kind: 'text', x: 2, y: 6.3, text: 'CLR', fontSize: 0.6, anchor: 'start' },
      { kind: 'text', x: 6, y: 1.3, text: 'Q0', fontSize: 0.6, anchor: 'end' },
      { kind: 'text', x: 6, y: 3.3, text: 'Q1', fontSize: 0.6, anchor: 'end' },
      { kind: 'text', x: 6, y: 5.3, text: 'Q2', fontSize: 0.6, anchor: 'end' },
      { kind: 'text', x: 6, y: 7.3, text: 'Q3', fontSize: 0.6, anchor: 'end' },
    ],
  },
};

export const shiftRegisterTemplate: ComponentTemplate = {
  type: 'shift_register',
  displayName: '4-Bit Shift Register',
  category: 'digital_register',
  domain: 'digital',
  refDesPrefix: 'SR',
  pins: [
    { name: 'DIN', offset: { x: 0, y: 2 } },
    { name: 'CLK', offset: { x: 0, y: 4 } },
    { name: 'CLR', offset: { x: 0, y: 6 } },
    { name: 'Q0', offset: { x: 8, y: 1 } },
    { name: 'Q1', offset: { x: 8, y: 3 } },
    { name: 'Q2', offset: { x: 8, y: 5 } },
    { name: 'Q3', offset: { x: 8, y: 7 } },
  ],
  defaultProperties: {},
  propertySchema: [],
  symbol: {
    width: 8,
    height: 8,
    primitives: [
      { kind: 'rect', x: 1.5, y: 0.5, width: 5, height: 7 },
      { kind: 'text', x: 4, y: 3.2, text: 'SHIFT', fontSize: 0.9, anchor: 'middle' },
      { kind: 'text', x: 4, y: 4.6, text: '4-bit', fontSize: 0.8, anchor: 'middle' },
      // Input lines
      { kind: 'line', x1: 0, y1: 2, x2: 1.5, y2: 2 },
      { kind: 'line', x1: 0, y1: 4, x2: 1.5, y2: 4 },
      { kind: 'line', x1: 0, y1: 6, x2: 1.5, y2: 6 },
      // Clock triangle
      { kind: 'path', d: 'M 1.5 3.5 L 2.3 4 L 1.5 4.5' },
      // Output lines
      { kind: 'line', x1: 6.5, y1: 1, x2: 8, y2: 1 },
      { kind: 'line', x1: 6.5, y1: 3, x2: 8, y2: 3 },
      { kind: 'line', x1: 6.5, y1: 5, x2: 8, y2: 5 },
      { kind: 'line', x1: 6.5, y1: 7, x2: 8, y2: 7 },
      // Pin labels
      { kind: 'text', x: 2, y: 2.3, text: 'DIN', fontSize: 0.6, anchor: 'start' },
      { kind: 'text', x: 2, y: 4.3, text: 'CLK', fontSize: 0.6, anchor: 'start' },
      { kind: 'text', x: 2, y: 6.3, text: 'CLR', fontSize: 0.6, anchor: 'start' },
      { kind: 'text', x: 6, y: 1.3, text: 'Q0', fontSize: 0.6, anchor: 'end' },
      { kind: 'text', x: 6, y: 3.3, text: 'Q1', fontSize: 0.6, anchor: 'end' },
      { kind: 'text', x: 6, y: 5.3, text: 'Q2', fontSize: 0.6, anchor: 'end' },
      { kind: 'text', x: 6, y: 7.3, text: 'Q3', fontSize: 0.6, anchor: 'end' },
    ],
  },
};

// ─── ROM ────────────────────────────────────────────────

export const rom16x4Template: ComponentTemplate = {
  type: 'rom_16x4',
  displayName: '16x4 ROM',
  category: 'digital_memory',
  domain: 'digital',
  refDesPrefix: 'ROM',
  pins: [
    { name: 'A0', offset: { x: 0, y: 1 } },
    { name: 'A1', offset: { x: 0, y: 3 } },
    { name: 'A2', offset: { x: 0, y: 5 } },
    { name: 'A3', offset: { x: 0, y: 7 } },
    { name: 'D0', offset: { x: 8, y: 2 } },
    { name: 'D1', offset: { x: 8, y: 4 } },
    { name: 'D2', offset: { x: 8, y: 6 } },
    { name: 'D3', offset: { x: 8, y: 8 } },
  ],
  defaultProperties: {
    data: '0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15',
  },
  propertySchema: [
    { key: 'data', label: 'ROM Data (16 values, comma-separated)', type: 'string' },
  ],
  symbol: {
    width: 8,
    height: 10,
    primitives: [
      { kind: 'rect', x: 1.5, y: 0.5, width: 5, height: 9 },
      { kind: 'text', x: 4, y: 4.2, text: 'ROM', fontSize: 1.2, anchor: 'middle' },
      { kind: 'text', x: 4, y: 5.6, text: '16\u00D74', fontSize: 0.8, anchor: 'middle' },
      // Input lines
      { kind: 'line', x1: 0, y1: 1, x2: 1.5, y2: 1 },
      { kind: 'line', x1: 0, y1: 3, x2: 1.5, y2: 3 },
      { kind: 'line', x1: 0, y1: 5, x2: 1.5, y2: 5 },
      { kind: 'line', x1: 0, y1: 7, x2: 1.5, y2: 7 },
      // Output lines
      { kind: 'line', x1: 6.5, y1: 2, x2: 8, y2: 2 },
      { kind: 'line', x1: 6.5, y1: 4, x2: 8, y2: 4 },
      { kind: 'line', x1: 6.5, y1: 6, x2: 8, y2: 6 },
      { kind: 'line', x1: 6.5, y1: 8, x2: 8, y2: 8 },
      // Pin labels
      { kind: 'text', x: 2, y: 1.3, text: 'A0', fontSize: 0.6, anchor: 'start' },
      { kind: 'text', x: 2, y: 3.3, text: 'A1', fontSize: 0.6, anchor: 'start' },
      { kind: 'text', x: 2, y: 5.3, text: 'A2', fontSize: 0.6, anchor: 'start' },
      { kind: 'text', x: 2, y: 7.3, text: 'A3', fontSize: 0.6, anchor: 'start' },
      { kind: 'text', x: 6, y: 2.3, text: 'D0', fontSize: 0.6, anchor: 'end' },
      { kind: 'text', x: 6, y: 4.3, text: 'D1', fontSize: 0.6, anchor: 'end' },
      { kind: 'text', x: 6, y: 6.3, text: 'D2', fontSize: 0.6, anchor: 'end' },
      { kind: 'text', x: 6, y: 8.3, text: 'D3', fontSize: 0.6, anchor: 'end' },
    ],
  },
};

/** All digital templates for registration */
export const digitalTemplates: ComponentTemplate[] = [
  gateAndTemplate,
  gateOrTemplate,
  gateNotTemplate,
  gateNandTemplate,
  gateNorTemplate,
  gateXorTemplate,
  gateXnorTemplate,
  gateBufferTemplate,
  digitalInputTemplate,
  digitalOutputTemplate,
  clockSourceTemplate,
  srLatchTemplate,
  dFlipflopTemplate,
  jkFlipflopTemplate,
  mux2to1Template,
  demux1to2Template,
  ledTemplate,
  decoder2to4Template,
  encoder4to2Template,
  register4bitTemplate,
  counter4bitTemplate,
  shiftRegisterTemplate,
  rom16x4Template,
];
