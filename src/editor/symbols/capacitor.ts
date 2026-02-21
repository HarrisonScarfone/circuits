import type { ComponentTemplate } from '../../types';

/**
 * Capacitor — two parallel plates symbol.
 *
 * Pin layout (horizontal, 6 grid units wide):
 *
 *   p1 (0,2) ——|  |—— p2 (6,2)
 *
 * Plates at x = 2.7 and x = 3.3, each 2 grid units tall.
 */
export const capacitorTemplate: ComponentTemplate = {
  type: 'capacitor',
  displayName: 'Capacitor',
  category: 'passive',
  refDesPrefix: 'C',
  pins: [
    { name: 'p1', offset: { x: 0, y: 2 } },
    { name: 'p2', offset: { x: 6, y: 2 } },
  ],
  defaultProperties: {
    capacitance: 1e-6,
  },
  propertySchema: [
    {
      key: 'capacitance',
      label: 'Capacitance',
      type: 'number',
      unit: 'F',
      min: 0,
    },
  ],
  symbol: {
    width: 6,
    height: 4,
    primitives: [
      // Lead-in line from p1 to left plate
      { kind: 'line', x1: 0, y1: 2, x2: 2.7, y2: 2 },
      // Left plate (vertical line)
      { kind: 'line', x1: 2.7, y1: 0.8, x2: 2.7, y2: 3.2 },
      // Right plate (vertical line)
      { kind: 'line', x1: 3.3, y1: 0.8, x2: 3.3, y2: 3.2 },
      // Lead-out line from right plate to p2
      { kind: 'line', x1: 3.3, y1: 2, x2: 6, y2: 2 },
    ],
  },
};
