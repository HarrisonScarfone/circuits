import type { ComponentTemplate } from '../../types';

/**
 * Ground — standard earth-ground symbol with three decreasing horizontal
 * lines below a vertical stub.
 *
 * Pin layout (single pin at top, on integer grid):
 *
 *   gnd (1, 0)
 *       |
 *     ─────   (width 2)
 *      ───    (width 1.4)
 *       ─     (width 0.8)
 */
export const groundTemplate: ComponentTemplate = {
  type: 'ground',
  displayName: 'Ground',
  category: 'special',
  refDesPrefix: 'GND',
  pins: [
    { name: 'gnd', offset: { x: 1, y: 0 } },
  ],
  defaultProperties: {},
  propertySchema: [],
  symbol: {
    width: 2,
    height: 3,
    primitives: [
      // Vertical stub from pin down to first line
      { kind: 'line', x1: 1, y1: 0, x2: 1, y2: 1 },
      // Top horizontal bar (widest)
      { kind: 'line', x1: 0, y1: 1, x2: 2, y2: 1 },
      // Middle horizontal bar
      { kind: 'line', x1: 0.3, y1: 1.6, x2: 1.7, y2: 1.6 },
      // Bottom horizontal bar (narrowest)
      { kind: 'line', x1: 0.6, y1: 2.2, x2: 1.4, y2: 2.2 },
    ],
  },
};
