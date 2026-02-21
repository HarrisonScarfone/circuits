import type { ComponentTemplate } from '../../types';

/**
 * Operational Amplifier — triangle pointing right with +/− inputs on left
 * and a single output on right.
 *
 * Pin layout (8 wide x 6 tall, pins on integer grid):
 *
 *   in_pos  (0, 2)  ——  + ╲
 *                          ╲
 *                           ╲___  out (8, 3)
 *                           ╱
 *                          ╱
 *   in_neg  (0, 4)  ——  − ╱
 *
 * Triangle vertices: (2,0) top, (2,6) bottom, (6,3) tip.
 */
export const opampTemplate: ComponentTemplate = {
  type: 'opamp',
  displayName: 'Op-Amp',
  category: 'semiconductor',
  refDesPrefix: 'U',
  pins: [
    { name: 'in_pos', offset: { x: 0, y: 2 } },
    { name: 'in_neg', offset: { x: 0, y: 4 } },
    { name: 'out', offset: { x: 8, y: 3 } },
  ],
  defaultProperties: {
    gain: 1e6,
  },
  propertySchema: [
    {
      key: 'gain',
      label: 'Open-Loop Gain',
      type: 'number',
      unit: 'V/V',
      min: 1,
    },
  ],
  symbol: {
    width: 8,
    height: 6,
    primitives: [
      // Triangle body
      {
        kind: 'path',
        d: 'M 2 0 L 6 3 L 2 6 Z',
        fill: 'none',
      },
      // Lead from in_pos pin to triangle left edge at y=2
      { kind: 'line', x1: 0, y1: 2, x2: 2, y2: 2 },
      // Lead from in_neg pin to triangle left edge at y=4
      { kind: 'line', x1: 0, y1: 4, x2: 2, y2: 4 },
      // Lead from triangle tip to out pin
      { kind: 'line', x1: 6, y1: 3, x2: 8, y2: 3 },
      // Plus label near non-inverting input (inside triangle)
      { kind: 'text', x: 2.5, y: 2.3, text: '+', fontSize: 0.8, anchor: 'start' },
      // Minus label near inverting input (inside triangle)
      { kind: 'text', x: 2.5, y: 4.3, text: '\u2212', fontSize: 0.8, anchor: 'start' },
    ],
  },
};
