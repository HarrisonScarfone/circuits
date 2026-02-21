import type { Point } from '../../types';

export const DEFAULT_GRID_SIZE = 1; // 1 grid unit

/**
 * Snap a point to the nearest grid intersection
 */
export function snapToGrid(point: Point, gridSize: number = DEFAULT_GRID_SIZE): Point {
  return {
    x: Math.round(point.x / gridSize) * gridSize,
    y: Math.round(point.y / gridSize) * gridSize,
  };
}

/**
 * Convert screen coordinates to world coordinates
 */
export function screenToWorld(
  screenX: number,
  screenY: number,
  panOffset: Point,
  zoom: number
): Point {
  return {
    x: (screenX - panOffset.x) / zoom,
    y: (screenY - panOffset.y) / zoom,
  };
}

/**
 * Convert world coordinates to screen coordinates
 */
export function worldToScreen(
  worldX: number,
  worldY: number,
  panOffset: Point,
  zoom: number
): Point {
  return {
    x: worldX * zoom + panOffset.x,
    y: worldY * zoom + panOffset.y,
  };
}

/**
 * Get the pin position in world coordinates, accounting for component position and rotation.
 * The component position is its top-left corner, pin offsets are relative to top-left,
 * and rotation is around the symbol's center.
 */
export function getPinWorldPosition(
  componentPos: Point,
  pinOffset: Point,
  rotation: number,
  symbolWidth: number,
  symbolHeight: number,
  flipped?: boolean
): Point {
  // Center of the symbol
  const cx = symbolWidth / 2;
  const cy = symbolHeight / 2;

  // Pin offset relative to center
  let dx = pinOffset.x - cx;
  let dy = pinOffset.y - cy;

  if (flipped) {
    dy = -dy;
  }

  // Rotate around center
  const rad = (rotation * Math.PI) / 180;
  const cos = Math.round(Math.cos(rad));
  const sin = Math.round(Math.sin(rad));

  const rx = dx * cos - dy * sin;
  const ry = dx * sin + dy * cos;

  return {
    x: componentPos.x + cx + rx,
    y: componentPos.y + cy + ry,
  };
}

/**
 * Distance between two points
 */
export function distance(a: Point, b: Point): number {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
}

/**
 * Check if a point is near another point within a threshold
 */
export function isNearPoint(a: Point, b: Point, threshold: number = 0.5): boolean {
  return distance(a, b) < threshold;
}

/**
 * Check if a point is near a line segment
 */
export function distanceToSegment(p: Point, a: Point, b: Point): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lenSq = dx * dx + dy * dy;

  if (lenSq === 0) return distance(p, a);

  let t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));

  return distance(p, {
    x: a.x + t * dx,
    y: a.y + t * dy,
  });
}

/**
 * Check if a point is inside a rectangle (for marquee selection)
 */
export function isPointInRect(
  point: Point,
  rectStart: Point,
  rectEnd: Point
): boolean {
  const minX = Math.min(rectStart.x, rectEnd.x);
  const maxX = Math.max(rectStart.x, rectEnd.x);
  const minY = Math.min(rectStart.y, rectEnd.y);
  const maxY = Math.max(rectStart.y, rectEnd.y);

  return point.x >= minX && point.x <= maxX && point.y >= minY && point.y <= maxY;
}

/**
 * Get bounding box of a component given its symbol dimensions and position/rotation
 */
export function getComponentBounds(
  position: Point,
  width: number,
  height: number,
  rotation: number
): { minX: number; minY: number; maxX: number; maxY: number } {
  const hw = width / 2;
  const hh = height / 2;
  const corners: Point[] = [
    { x: -hw, y: -hh },
    { x: hw, y: -hh },
    { x: hw, y: hh },
    { x: -hw, y: hh },
  ];

  const rad = (rotation * Math.PI) / 180;
  const cos = Math.round(Math.cos(rad));
  const sin = Math.round(Math.sin(rad));

  const rotated = corners.map(c => ({
    x: position.x + c.x * cos - c.y * sin,
    y: position.y + c.x * sin + c.y * cos,
  }));

  return {
    minX: Math.min(...rotated.map(p => p.x)),
    minY: Math.min(...rotated.map(p => p.y)),
    maxX: Math.max(...rotated.map(p => p.x)),
    maxY: Math.max(...rotated.map(p => p.y)),
  };
}
