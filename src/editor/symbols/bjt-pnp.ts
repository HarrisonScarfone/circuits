import type { ComponentTemplate } from '../../types';

/**
 * BJT PNP Transistor — standard IEEE symbol.
 *
 * Pin layout (6 wide x 6 tall):
 *
 *                collector (4, 6)
 *                    |
 *                    ╲
 *   base (0, 3) ——|       (arrow on emitter pointing INTO base)
 *                  ← ╱
 *                    |
 *                emitter (4, 0)
 *
 * Same geometry as NPN but the arrow on the emitter points inward
 * (toward the base bar) and collector/emitter are swapped vertically.
 */
export const bjtPnpTemplate: ComponentTemplate = {
  type: 'bjt_pnp',
  displayName: 'PNP BJT',
  category: 'semiconductor',
  refDesPrefix: 'Q',
  pins: [
    { name: 'base', offset: { x: 0, y: 3 } },
    { name: 'collector', offset: { x: 6, y: 0 } },
    { name: 'emitter', offset: { x: 6, y: 6 } },
  ],
  defaultProperties: {
    beta: 100,
    saturationCurrent: 1e-14,
  },
  propertySchema: [
    {
      key: 'beta',
      label: 'Current Gain (\u03B2)',
      type: 'number',
      min: 1,
    },
    {
      key: 'saturationCurrent',
      label: 'Saturation Current (Is)',
      type: 'number',
      unit: 'A',
      min: 0,
    },
  ],
  symbol: {
    width: 7,
    height: 6,
    primitives: [
      // Base lead
      { kind: 'line', x1: 0, y1: 3, x2: 2, y2: 3 },
      // Base region vertical bar
      { kind: 'line', x1: 2, y1: 1.5, x2: 2, y2: 4.5 },
      // Emitter line: from bar up to emitter pin (top)
      { kind: 'line', x1: 2, y1: 2, x2: 4, y2: 0 },
      // Collector line: from bar down to collector pin (bottom)
      { kind: 'line', x1: 2, y1: 4, x2: 4, y2: 6 },
      // Arrow on emitter pointing INWARD (toward the base bar)
      // Arrow tip is near the bar at approximately (2.5, 1.5)
      { kind: 'line', x1: 2.5, y1: 1.5, x2: 3.1, y2: 1.3 },
      { kind: 'line', x1: 2.5, y1: 1.5, x2: 2.3, y2: 2.1 },
      // Emitter lead stub (extends to pin at x=6)
      { kind: 'line', x1: 4, y1: 0, x2: 6, y2: 0 },
      // Collector lead stub (extends to pin at x=6)
      { kind: 'line', x1: 4, y1: 6, x2: 6, y2: 6 },
      // Enclosing circle
      { kind: 'circle', cx: 2.8, cy: 3, r: 2.2, fill: 'none' },
    ],
  },
};
