import type { ComponentTemplate } from '../../types';

/**
 * Resistor — American-style zigzag symbol.
 *
 * Pin layout (horizontal, 6 grid units wide):
 *
 *   p1 (0,2) ——zigzag—— p2 (6,2)
 *
 * The zigzag spans x = 1..5 with 6 peaks (3 full cycles).
 */
export const resistorTemplate: ComponentTemplate = {
  type: 'resistor',
  displayName: 'Resistor',
  category: 'passive',
  refDesPrefix: 'R',
  pins: [
    { name: 'p1', offset: { x: 0, y: 2 } },
    { name: 'p2', offset: { x: 6, y: 2 } },
  ],
  defaultProperties: {
    resistance: 1000,
  },
  propertySchema: [
    {
      key: 'resistance',
      label: 'Resistance',
      type: 'number',
      unit: '\u03A9',
      min: 0,
    },
  ],
  symbol: {
    width: 6,
    height: 4,
    primitives: [
      // Lead-in line from p1 to start of zigzag
      { kind: 'line', x1: 0, y1: 2, x2: 1, y2: 2 },
      // Zigzag body (6 half-cycle peaks across x = 1..5)
      {
        kind: 'polyline',
        points: '1,2 1.333,1 2,3 2.667,1 3.333,3 4,1 4.667,3 5,2',
        fill: 'none',
      },
      // Lead-out line from end of zigzag to p2
      { kind: 'line', x1: 5, y1: 2, x2: 6, y2: 2 },
    ],
  },
};
