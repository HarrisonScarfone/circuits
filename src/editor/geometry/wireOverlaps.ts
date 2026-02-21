import type { Wire } from '../../types';

interface Segment {
  wireId: string;
  segIndex: number;
  orientation: 'H' | 'V';
  fixedCoord: number; // y for H, x for V
  min: number;        // start of range
  max: number;        // end of range
}

/**
 * Find overlapping wire segments from different wires.
 * Returns a Set of "wireId:segIndex" strings for segments that overlap with another wire.
 */
export function findOverlappingSegments(wires: Wire[]): Set<string> {
  const hSegments: Segment[] = [];
  const vSegments: Segment[] = [];

  for (const wire of wires) {
    for (let i = 0; i < wire.points.length - 1; i++) {
      const p1 = wire.points[i];
      const p2 = wire.points[i + 1];

      if (Math.abs(p1.y - p2.y) < 0.01) {
        hSegments.push({
          wireId: wire.id,
          segIndex: i,
          orientation: 'H',
          fixedCoord: Math.round(p1.y * 100) / 100,
          min: Math.min(p1.x, p2.x),
          max: Math.max(p1.x, p2.x),
        });
      } else if (Math.abs(p1.x - p2.x) < 0.01) {
        vSegments.push({
          wireId: wire.id,
          segIndex: i,
          orientation: 'V',
          fixedCoord: Math.round(p1.x * 100) / 100,
          min: Math.min(p1.y, p2.y),
          max: Math.max(p1.y, p2.y),
        });
      }
    }
  }

  const overlaps = new Set<string>();

  // Check horizontal segments against each other
  checkOverlaps(hSegments, overlaps);
  // Check vertical segments against each other
  checkOverlaps(vSegments, overlaps);

  return overlaps;
}

function checkOverlaps(segments: Segment[], overlaps: Set<string>): void {
  // Group by fixed coordinate
  const groups = new Map<number, Segment[]>();
  for (const seg of segments) {
    const key = seg.fixedCoord;
    const group = groups.get(key) || [];
    group.push(seg);
    groups.set(key, group);
  }

  for (const group of groups.values()) {
    for (let i = 0; i < group.length; i++) {
      for (let j = i + 1; j < group.length; j++) {
        const a = group[i];
        const b = group[j];

        // Skip segments from the same wire
        if (a.wireId === b.wireId) continue;

        // Check if ranges overlap (not just touching)
        const overlapStart = Math.max(a.min, b.min);
        const overlapEnd = Math.min(a.max, b.max);

        if (overlapEnd > overlapStart + 0.01) {
          overlaps.add(`${a.wireId}:${a.segIndex}`);
          overlaps.add(`${b.wireId}:${b.segIndex}`);
        }
      }
    }
  }
}
