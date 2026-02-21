import type { ComponentTemplate } from '../../types';

/**
 * Voltage Source — circle with + and − markers.
 *
 * Pin layout (vertical orientation, 6 grid units tall):
 *
 *   positive (3,0)
 *       |
 *     ( + )
 *     (   )
 *     ( − )
 *       |
 *   negative (3,6)
 *
 * Circle centred at (3,3) with radius 1.5.
 */
export const voltageSourceTemplate: ComponentTemplate = {
  type: 'voltage_source',
  displayName: 'Voltage Source',
  category: 'source',
  refDesPrefix: 'V',
  pins: [
    { name: 'positive', offset: { x: 3, y: 0 } },
    { name: 'negative', offset: { x: 3, y: 6 } },
  ],
  defaultProperties: {
    voltage: 5,
    frequency: 0,
    phase: 0,
    internalResistance: 0,
  },
  propertySchema: [
    {
      key: 'voltage',
      label: 'Voltage',
      type: 'number',
      unit: 'V',
    },
    {
      key: 'frequency',
      label: 'Frequency',
      type: 'number',
      unit: 'Hz',
      min: 0,
    },
    {
      key: 'phase',
      label: 'Phase',
      type: 'number',
      unit: '\u00B0',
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
      // Lead from positive pin down to circle top
      { kind: 'line', x1: 3, y1: 0, x2: 3, y2: 1.5 },
      // Circle body
      { kind: 'circle', cx: 3, cy: 3, r: 1.5, fill: 'none' },
      // Lead from circle bottom to negative pin
      { kind: 'line', x1: 3, y1: 4.5, x2: 3, y2: 6 },
      // Plus sign (upper half of circle)
      { kind: 'text', x: 3, y: 2.4, text: '+', fontSize: 1, anchor: 'middle' },
      // Minus sign (lower half of circle)
      { kind: 'text', x: 3, y: 4, text: '\u2212', fontSize: 1, anchor: 'middle' },
    ],
  },
};
