import type { ComponentTemplate } from '../../types';

/**
 * Current Source — circle with an arrow inside pointing upward (from − to +).
 *
 * Pin layout (vertical, 6 grid units tall):
 *
 *   positive (3,0)
 *       |
 *     ( ↑ )   arrow inside circle points toward positive terminal
 *       |
 *   negative (3,6)
 *
 * Circle centred at (3,3), radius 1.5.
 * Current flows from negative to positive (conventional).
 */
export const currentSourceTemplate: ComponentTemplate = {
  type: 'current_source',
  displayName: 'Current Source',
  category: 'source',
  refDesPrefix: 'I',
  pins: [
    { name: 'positive', offset: { x: 3, y: 0 } },
    { name: 'negative', offset: { x: 3, y: 6 } },
  ],
  defaultProperties: {
    current: 0.001,
    internalResistance: 0,
  },
  propertySchema: [
    {
      key: 'current',
      label: 'Current',
      type: 'number',
      unit: 'A',
    },
    {
      key: 'internalResistance',
      label: 'Internal Resistance',
      type: 'number',
      unit: '\u03A9',
      min: 0,
    },
  ],
  symbol: {
    width: 6,
    height: 6,
    primitives: [
      // Lead from positive pin to circle top
      { kind: 'line', x1: 3, y1: 0, x2: 3, y2: 1.5 },
      // Circle body
      { kind: 'circle', cx: 3, cy: 3, r: 1.5, fill: 'none' },
      // Lead from circle bottom to negative pin
      { kind: 'line', x1: 3, y1: 4.5, x2: 3, y2: 6 },
      // Arrow shaft (vertical, inside circle, pointing upward)
      { kind: 'line', x1: 3, y1: 4, x2: 3, y2: 2 },
      // Arrowhead (two short lines forming a "V" at top of shaft)
      { kind: 'line', x1: 3, y1: 2, x2: 2.6, y2: 2.5 },
      { kind: 'line', x1: 3, y1: 2, x2: 3.4, y2: 2.5 },
    ],
  },
};
