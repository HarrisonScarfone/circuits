import type { ComponentTemplate } from '../../types';

/**
 * Inductor — series of four bump/coil arcs.
 *
 * Pin layout (horizontal, 6 grid units wide):
 *
 *   p1 (0,2) ——∿∿∿∿—— p2 (6,2)
 *
 * Four arcs (semi-circles) span from x = 1 to x = 5, each 1 grid unit wide,
 * bulging upward.
 */
export const inductorTemplate: ComponentTemplate = {
  type: 'inductor',
  displayName: 'Inductor',
  category: 'passive',
  refDesPrefix: 'L',
  pins: [
    { name: 'p1', offset: { x: 0, y: 2 } },
    { name: 'p2', offset: { x: 6, y: 2 } },
  ],
  defaultProperties: {
    inductance: 1e-3,
  },
  propertySchema: [
    {
      key: 'inductance',
      label: 'Inductance',
      type: 'number',
      unit: 'H',
      min: 0,
    },
  ],
  symbol: {
    width: 6,
    height: 4,
    primitives: [
      // Lead-in line
      { kind: 'line', x1: 0, y1: 2, x2: 1, y2: 2 },
      // Four coil bumps (semicircular arcs bulging upward)
      { kind: 'arc', cx: 1.5, cy: 2, r: 0.5, startAngle: 180, endAngle: 0 },
      { kind: 'arc', cx: 2.5, cy: 2, r: 0.5, startAngle: 180, endAngle: 0 },
      { kind: 'arc', cx: 3.5, cy: 2, r: 0.5, startAngle: 180, endAngle: 0 },
      { kind: 'arc', cx: 4.5, cy: 2, r: 0.5, startAngle: 180, endAngle: 0 },
      // Lead-out line
      { kind: 'line', x1: 5, y1: 2, x2: 6, y2: 2 },
    ],
  },
};
