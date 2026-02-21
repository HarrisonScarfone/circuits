import type { ComponentTemplate } from '../../types';

/**
 * Mutual Inductance — two coupled inductors side by side with polarity dots.
 *
 * Pin layout (6 wide x 6 tall):
 *
 *   L1_p1 (1, 0)          L2_p1 (5, 0)
 *       |     dot •    • dot     |
 *     ( coil 1 )    ( coil 2 )
 *       |                        |
 *   L1_p2 (1, 6)          L2_p2 (5, 6)
 *
 * Two vertical inductors (each 4 arcs) at x = 1 and x = 5.
 * Polarity dots near the top of each winding.
 * A dashed arc or double-headed arrow between them indicates coupling.
 */
export const mutualInductanceTemplate: ComponentTemplate = {
  type: 'mutual_inductance',
  displayName: 'Mutual Inductance',
  category: 'passive',
  refDesPrefix: 'K',
  pins: [
    { name: 'L1_p1', offset: { x: 1, y: 0 } },
    { name: 'L1_p2', offset: { x: 1, y: 6 } },
    { name: 'L2_p1', offset: { x: 5, y: 0 } },
    { name: 'L2_p2', offset: { x: 5, y: 6 } },
  ],
  defaultProperties: {
    couplingCoefficient: 0.9,
    inductance1: 1e-3,
    inductance2: 1e-3,
  },
  propertySchema: [
    {
      key: 'couplingCoefficient',
      label: 'Coupling Coefficient (k)',
      type: 'number',
      min: 0,
      max: 1,
    },
    {
      key: 'inductance1',
      label: 'Inductance L1',
      type: 'number',
      unit: 'H',
      min: 0,
    },
    {
      key: 'inductance2',
      label: 'Inductance L2',
      type: 'number',
      unit: 'H',
      min: 0,
    },
  ],
  symbol: {
    width: 6,
    height: 6,
    primitives: [
      // ---- Left inductor (L1) at x = 1, spanning y = 1..5 ----
      // Lead-in from L1_p1 pin
      { kind: 'line', x1: 1, y1: 0, x2: 1, y2: 1 },
      // Four arcs (semi-circles bulging left)
      { kind: 'arc', cx: 1, cy: 1.5, r: 0.5, startAngle: 90, endAngle: 270 },
      { kind: 'arc', cx: 1, cy: 2.5, r: 0.5, startAngle: 90, endAngle: 270 },
      { kind: 'arc', cx: 1, cy: 3.5, r: 0.5, startAngle: 90, endAngle: 270 },
      { kind: 'arc', cx: 1, cy: 4.5, r: 0.5, startAngle: 90, endAngle: 270 },
      // Lead-out to L1_p2 pin
      { kind: 'line', x1: 1, y1: 5, x2: 1, y2: 6 },

      // ---- Right inductor (L2) at x = 5, spanning y = 1..5 ----
      // Lead-in from L2_p1 pin
      { kind: 'line', x1: 5, y1: 0, x2: 5, y2: 1 },
      // Four arcs (semi-circles bulging right)
      { kind: 'arc', cx: 5, cy: 1.5, r: 0.5, startAngle: 270, endAngle: 90 },
      { kind: 'arc', cx: 5, cy: 2.5, r: 0.5, startAngle: 270, endAngle: 90 },
      { kind: 'arc', cx: 5, cy: 3.5, r: 0.5, startAngle: 270, endAngle: 90 },
      { kind: 'arc', cx: 5, cy: 4.5, r: 0.5, startAngle: 270, endAngle: 90 },
      // Lead-out to L2_p2 pin
      { kind: 'line', x1: 5, y1: 5, x2: 5, y2: 6 },

      // ---- Polarity dots ----
      // Dot near top of L1 (left side)
      { kind: 'circle', cx: 0.3, cy: 1.2, r: 0.12, fill: 'currentColor' },
      // Dot near top of L2 (right side)
      { kind: 'circle', cx: 5.7, cy: 1.2, r: 0.12, fill: 'currentColor' },

      // ---- Coupling indicator (two vertical dashed lines between coils) ----
      { kind: 'line', x1: 2.8, y1: 1.2, x2: 2.8, y2: 4.8 },
      { kind: 'line', x1: 3.2, y1: 1.2, x2: 3.2, y2: 4.8 },
    ],
  },
};
