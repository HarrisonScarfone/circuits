import type { ComponentTemplate } from '../../types';

/**
 * NMOS FET — enhancement-mode N-channel MOSFET, standard IEEE symbol.
 *
 * Pin layout (6 wide x 6 tall):
 *
 *                drain (4, 0)
 *                  |
 *   gate (0, 3) ——||——┤   (gate insulated from channel)
 *                  |
 *                source (4, 6)
 *
 * The gate is a vertical line separated from the channel by a gap.
 * The channel is three short horizontal segments (indicating enhancement mode).
 * Arrow on the source line points inward (bulk to channel, indicating N-type).
 */
export const nmosTemplate: ComponentTemplate = {
  type: 'nmos',
  displayName: 'NMOS FET',
  category: 'semiconductor',
  refDesPrefix: 'M',
  pins: [
    { name: 'gate', offset: { x: 0, y: 3 } },
    { name: 'drain', offset: { x: 6, y: 0 } },
    { name: 'source', offset: { x: 6, y: 6 } },
  ],
  defaultProperties: {
    kn: 1e-3,
    vth: 1.0,
  },
  propertySchema: [
    {
      key: 'kn',
      label: 'Transconductance (kn)',
      type: 'number',
      unit: 'A/V\u00B2',
      min: 0,
    },
    {
      key: 'vth',
      label: 'Threshold Voltage (Vth)',
      type: 'number',
      unit: 'V',
    },
  ],
  symbol: {
    width: 7,
    height: 6,
    primitives: [
      // Gate lead
      { kind: 'line', x1: 0, y1: 3, x2: 1.5, y2: 3 },
      // Gate vertical plate
      { kind: 'line', x1: 1.5, y1: 1, x2: 1.5, y2: 5 },
      // Channel vertical bar (separated from gate by insulating gap)
      { kind: 'line', x1: 2, y1: 1, x2: 2, y2: 2.2 },
      { kind: 'line', x1: 2, y1: 2.5, x2: 2, y2: 3.5 },
      { kind: 'line', x1: 2, y1: 3.8, x2: 2, y2: 5 },
      // Drain connection: horizontal from channel top to right, then up
      { kind: 'line', x1: 2, y1: 1.5, x2: 4, y2: 1.5 },
      { kind: 'line', x1: 4, y1: 0, x2: 4, y2: 1.5 },
      // Source connection: horizontal from channel bottom to right, then down
      { kind: 'line', x1: 2, y1: 4.5, x2: 4, y2: 4.5 },
      { kind: 'line', x1: 4, y1: 4.5, x2: 4, y2: 6 },
      // Body connection (center of channel to drain/source column)
      { kind: 'line', x1: 2, y1: 3, x2: 4, y2: 3 },
      // Arrow on body line pointing from source toward channel (NMOS convention)
      { kind: 'line', x1: 2.7, y1: 3, x2: 2.3, y2: 2.7 },
      { kind: 'line', x1: 2.7, y1: 3, x2: 2.3, y2: 3.3 },
      // Drain lead stub (extends to pin at x=6)
      { kind: 'line', x1: 4, y1: 0, x2: 6, y2: 0 },
      // Source lead stub (extends to pin at x=6)
      { kind: 'line', x1: 4, y1: 6, x2: 6, y2: 6 },
    ],
  },
};
