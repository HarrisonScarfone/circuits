import type { ComponentTemplate } from '../../types';

/**
 * BJT NPN Transistor — standard IEEE symbol.
 *
 * Pin layout (6 wide x 6 tall):
 *
 *                collector (4, 0)
 *                    |
 *                    ╱  (emitter has arrow pointing outward)
 *   base (0, 3) ——|
 *                    ╲→
 *                    |
 *                emitter (4, 6)
 *
 * The vertical bar (base region) is at x = 2, from y = 1.5 to y = 4.5.
 * Collector line goes from (2, 2) up-right to (4, 0).
 * Emitter line goes from (2, 4) down-right to (4, 6) with an arrow.
 */
export const bjtNpnTemplate: ComponentTemplate = {
  type: 'bjt_npn',
  displayName: 'NPN BJT',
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
      // Collector line: from bar up to collector pin
      { kind: 'line', x1: 2, y1: 2, x2: 4, y2: 0 },
      // Emitter line: from bar down to emitter pin
      { kind: 'line', x1: 2, y1: 4, x2: 4, y2: 6 },
      // Arrow on emitter (pointing outward away from base)
      // Arrowhead at approximately (3.5, 5.5) on emitter line
      { kind: 'line', x1: 3.5, y1: 5.5, x2: 3.0, y2: 5.7 },
      { kind: 'line', x1: 3.5, y1: 5.5, x2: 3.7, y2: 5.0 },
      // Collector lead stub (extends to pin at x=6)
      { kind: 'line', x1: 4, y1: 0, x2: 6, y2: 0 },
      // Emitter lead stub (extends to pin at x=6)
      { kind: 'line', x1: 4, y1: 6, x2: 6, y2: 6 },
      // Small circle around the transistor (optional, for discrete package)
      { kind: 'circle', cx: 2.8, cy: 3, r: 2.2, fill: 'none' },
    ],
  },
};
