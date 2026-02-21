import type { Wire, Point } from '../../types';

interface Segment {
  wireId: string;
  segIndex: number;
  p1: Point;
  p2: Point;
  orientation: 'H' | 'V' | 'D'; // horizontal, vertical, diagonal
}

export interface WireCrossing {
  x: number;
  y: number;
  /** The horizontal wire hops over the vertical wire (EE convention) */
  horizontalWireId: string;
  verticalWireId: string;
}

/**
 * Find all crossing points between wires where no junction exists.
 * Returns a map of wireId -> array of crossing points on that wire.
 */
export function findWireCrossings(wires: Wire[]): Map<string, Point[]> {
  // Collect all segments
  const hSegments: Segment[] = [];
  const vSegments: Segment[] = [];

  // Also collect all wire vertex positions to detect junctions
  const vertexKeys = new Set<string>();
  for (const wire of wires) {
    for (const p of wire.points) {
      vertexKeys.add(`${Math.round(p.x * 100)},${Math.round(p.y * 100)}`);
    }
  }

  for (const wire of wires) {
    for (let i = 0; i < wire.points.length - 1; i++) {
      const p1 = wire.points[i];
      const p2 = wire.points[i + 1];

      if (Math.abs(p1.y - p2.y) < 0.01) {
        // Horizontal segment
        hSegments.push({
          wireId: wire.id,
          segIndex: i,
          p1: { x: Math.min(p1.x, p2.x), y: p1.y },
          p2: { x: Math.max(p1.x, p2.x), y: p1.y },
          orientation: 'H',
        });
      } else if (Math.abs(p1.x - p2.x) < 0.01) {
        // Vertical segment
        vSegments.push({
          wireId: wire.id,
          segIndex: i,
          p1: { x: p1.x, y: Math.min(p1.y, p2.y) },
          p2: { x: p1.x, y: Math.max(p1.y, p2.y) },
          orientation: 'V',
        });
      }
      // Diagonal segments are ignored (shouldn't exist with Manhattan routing)
    }
  }

  const result = new Map<string, Point[]>();

  // Check every H segment against every V segment
  for (const hSeg of hSegments) {
    for (const vSeg of vSegments) {
      // Skip segments from the same wire
      if (hSeg.wireId === vSeg.wireId) continue;

      const crossX = vSeg.p1.x;
      const crossY = hSeg.p1.y;

      // Strict inequality: crossing must be in the interior of both segments
      if (crossX > hSeg.p1.x && crossX < hSeg.p2.x &&
          crossY > vSeg.p1.y && crossY < vSeg.p2.y) {

        // Skip if any wire has a vertex at this point (that's a junction, not a crossing)
        // If the crossing point IS a vertex of either wire, skip
        const hWire = wires.find(w => w.id === hSeg.wireId);
        const vWire = wires.find(w => w.id === vSeg.wireId);
        const isJunction = (hWire?.points.some(p =>
          Math.abs(p.x - crossX) < 0.01 && Math.abs(p.y - crossY) < 0.01
        )) || (vWire?.points.some(p =>
          Math.abs(p.x - crossX) < 0.01 && Math.abs(p.y - crossY) < 0.01
        ));

        if (isJunction) continue;

        const crossing: Point = { x: crossX, y: crossY };

        // Add to horizontal wire (the one that hops)
        const hCrossings = result.get(hSeg.wireId) || [];
        hCrossings.push(crossing);
        result.set(hSeg.wireId, hCrossings);
      }
    }
  }

  return result;
}
