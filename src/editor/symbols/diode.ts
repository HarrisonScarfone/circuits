import type { ComponentTemplate } from '../../types';

/**
 * Diode — triangle (anode side) pointing right with a vertical bar (cathode).
 *
 * Pin layout (horizontal, 6 grid units wide):
 *
 *   anode (0,2) ——▷|—— cathode (6,2)
 *
 * Triangle vertices: left-top (2,0.8), left-bottom (2,3.2), right (4,2).
 * Bar at x = 4 from y = 0.8 to y = 3.2.
 * Current flows from anode to cathode (left to right in forward bias).
 */
export const diodeTemplate: ComponentTemplate = {
  type: 'diode',
  displayName: 'Diode',
  category: 'semiconductor',
  refDesPrefix: 'D',
  pins: [
    { name: 'anode', offset: { x: 0, y: 2 } },
    { name: 'cathode', offset: { x: 6, y: 2 } },
  ],
  defaultProperties: {
    saturationCurrent: 1e-14,
    thermalVoltage: 0.026,
  },
  propertySchema: [
    {
      key: 'saturationCurrent',
      label: 'Saturation Current (Is)',
      type: 'number',
      unit: 'A',
      min: 0,
    },
    {
      key: 'thermalVoltage',
      label: 'Thermal Voltage (Vt)',
      type: 'number',
      unit: 'V',
      min: 0,
    },
  ],
  symbol: {
    width: 6,
    height: 4,
    primitives: [
      // Lead from anode to triangle base
      { kind: 'line', x1: 0, y1: 2, x2: 2, y2: 2 },
      // Triangle (filled) pointing right — anode side
      {
        kind: 'path',
        d: 'M 2 0.8 L 4 2 L 2 3.2 Z',
        fill: 'none',
      },
      // Cathode bar
      { kind: 'line', x1: 4, y1: 0.8, x2: 4, y2: 3.2 },
      // Lead from bar to cathode pin
      { kind: 'line', x1: 4, y1: 2, x2: 6, y2: 2 },
    ],
  },
};
