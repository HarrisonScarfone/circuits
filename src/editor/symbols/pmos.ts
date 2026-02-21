import type { ComponentTemplate } from '../../types';

/**
 * PMOS FET — enhancement-mode P-channel MOSFET, standard IEEE symbol.
 *
 * Pin layout (6 wide x 6 tall):
 *
 *                drain (4, 6)
 *                  |
 *   gate (0, 3) ——||——┤   (gate insulated, with inversion bubble)
 *                  |
 *                source (4, 0)
 *
 * Same structure as NMOS but the arrow on the body line points outward
 * (away from channel) and source/drain are swapped. A small circle on the
 * gate indicates PMOS (inversion).
 */
export const pmosTemplate: ComponentTemplate = {
  type: 'pmos',
  displayName: 'PMOS FET',
  category: 'semiconductor',
  refDesPrefix: 'M',
  pins: [
    { name: 'gate', offset: { x: 0, y: 3 } },
    { name: 'drain', offset: { x: 6, y: 0 } },
    { name: 'source', offset: { x: 6, y: 6 } },
  ],
  defaultProperties: {
    kp: 1e-3,
    vth: -1.0,
  },
  propertySchema: [
    {
      key: 'kp',
      label: 'Transconductance (kp)',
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
      // Gate lead (stops before inversion bubble)
      { kind: 'line', x1: 0, y1: 3, x2: 1.2, y2: 3 },
      // Inversion bubble on gate
      { kind: 'circle', cx: 1.35, cy: 3, r: 0.15, fill: 'none' },
      // Gate vertical plate
      { kind: 'line', x1: 1.5, y1: 1, x2: 1.5, y2: 5 },
      // Channel vertical bar (three segments — enhancement mode)
      { kind: 'line', x1: 2, y1: 1, x2: 2, y2: 2.2 },
      { kind: 'line', x1: 2, y1: 2.5, x2: 2, y2: 3.5 },
      { kind: 'line', x1: 2, y1: 3.8, x2: 2, y2: 5 },
      // Source connection (top): horizontal from channel top, then up
      { kind: 'line', x1: 2, y1: 1.5, x2: 4, y2: 1.5 },
      { kind: 'line', x1: 4, y1: 0, x2: 4, y2: 1.5 },
      // Drain connection (bottom): horizontal from channel bottom, then down
      { kind: 'line', x1: 2, y1: 4.5, x2: 4, y2: 4.5 },
      { kind: 'line', x1: 4, y1: 4.5, x2: 4, y2: 6 },
      // Body connection (center of channel to drain/source column)
      { kind: 'line', x1: 2, y1: 3, x2: 4, y2: 3 },
      // Arrow on body line pointing outward (away from channel — PMOS convention)
      { kind: 'line', x1: 3.3, y1: 3, x2: 3.7, y2: 2.7 },
      { kind: 'line', x1: 3.3, y1: 3, x2: 3.7, y2: 3.3 },
      // Source lead stub (extends to pin at x=6)
      { kind: 'line', x1: 4, y1: 0, x2: 6, y2: 0 },
      // Drain lead stub (extends to pin at x=6)
      { kind: 'line', x1: 4, y1: 6, x2: 6, y2: 6 },
    ],
  },
};
