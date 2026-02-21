import React from 'react';
import type { Point, Wire } from '../../types';

interface WireRendererProps {
  wire: Wire;
  selected?: boolean;
  connected?: boolean;
  crossings?: Point[];
  overlappingSegments?: Set<string>;
  logicLevel?: 0 | 1 | -1 | null; // digital: 0=LOW, 1=HIGH, -1=unknown
  onClick?: (e: React.MouseEvent) => void;
  onMouseDown?: (e: React.MouseEvent) => void;
}

const HOP_RADIUS = 0.2;

/**
 * Build an SVG path string that inserts semicircular arc hops at crossing points.
 * Convention: horizontal wire hops over vertical.
 */
function buildPathWithCrossings(points: Point[], crossings: Point[]): string {
  if (crossings.length === 0 || points.length < 2) {
    return points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  }

  const parts: string[] = [];
  parts.push(`M ${points[0].x} ${points[0].y}`);

  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];

    // Check if this is a horizontal segment
    const isHorizontal = Math.abs(a.y - b.y) < 0.01;
    if (!isHorizontal) {
      parts.push(`L ${b.x} ${b.y}`);
      continue;
    }

    // Find crossings on this segment, sorted by x
    const segCrossings = crossings.filter(c =>
      Math.abs(c.y - a.y) < 0.01 &&
      c.x > Math.min(a.x, b.x) + 0.01 &&
      c.x < Math.max(a.x, b.x) - 0.01
    );

    if (segCrossings.length === 0) {
      parts.push(`L ${b.x} ${b.y}`);
      continue;
    }

    // Sort by direction of travel
    const dir = b.x > a.x ? 1 : -1;
    segCrossings.sort((p, q) => (p.x - q.x) * dir);

    for (const c of segCrossings) {
      // Line to just before the crossing
      parts.push(`L ${c.x - dir * HOP_RADIUS} ${a.y}`);
      // Semicircular arc hop (sweep upward)
      parts.push(`A ${HOP_RADIUS} ${HOP_RADIUS} 0 0 ${dir > 0 ? 1 : 0} ${c.x + dir * HOP_RADIUS} ${a.y}`);
    }
    parts.push(`L ${b.x} ${b.y}`);
  }

  return parts.join(' ');
}

export const WireRenderer: React.FC<WireRendererProps> = React.memo(({
  wire,
  selected,
  connected = true,
  crossings = [],
  overlappingSegments,
  logicLevel,
  onClick,
  onMouseDown,
}) => {
  if (wire.points.length < 2) return null;

  const pathData = buildPathWithCrossings(wire.points, crossings);
  const simplePathData = wire.points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`)
    .join(' ');

  // Digital coloring: HIGH = bright blue, LOW = dark gray, UNKNOWN = orange
  let color: string;
  if (selected) {
    color = '#2196F3';
  } else if (logicLevel === 1) {
    color = '#2979FF'; // bright blue for HIGH
  } else if (logicLevel === 0) {
    color = '#455A64'; // dark blue-gray for LOW
  } else if (logicLevel === -1) {
    color = '#FF9800'; // orange for unknown
  } else {
    color = connected ? '#000' : '#e53935';
  }

  return (
    <g onClick={onClick} onMouseDown={onMouseDown}>
      {/* Overlap warning indicators */}
      {overlappingSegments && wire.points.length >= 2 && wire.points.map((p, i) => {
        if (i >= wire.points.length - 1) return null;
        const key = `${wire.id}:${i}`;
        if (!overlappingSegments.has(key)) return null;
        const next = wire.points[i + 1];
        return (
          <line
            key={`overlap-${i}`}
            x1={p.x} y1={p.y} x2={next.x} y2={next.y}
            stroke="#FF9800"
            strokeWidth={0.25}
            strokeLinecap="round"
            opacity={0.5}
          />
        );
      })}
      {/* Invisible wider path for easier click targeting */}
      <path
        d={simplePathData}
        fill="none"
        stroke="transparent"
        strokeWidth={0.4}
        style={{ cursor: 'pointer' }}
      />
      {/* Visible wire with crossing hops */}
      <path
        d={pathData}
        fill="none"
        stroke={color}
        strokeWidth={logicLevel !== undefined && logicLevel !== null ? 0.12 : 0.08}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Junction dots at wire endpoints */}
      {wire.points.map((p, i) => (
        <circle
          key={i}
          cx={p.x}
          cy={p.y}
          r={0.12}
          fill={color}
        />
      ))}
    </g>
  );
});

WireRenderer.displayName = 'WireRenderer';

interface WirePreviewProps {
  points: Point[];
  currentPoint: Point | null;
}

export const WirePreview: React.FC<WirePreviewProps> = ({ points, currentPoint }) => {
  const allPoints = currentPoint ? [...points, currentPoint] : points;
  if (allPoints.length < 1) return null;

  // Manhattan routing: convert to segments with right angles
  const routedPoints: Point[] = [allPoints[0]];
  for (let i = 1; i < allPoints.length; i++) {
    const prev = allPoints[i - 1];
    const curr = allPoints[i];
    // Add intermediate point for Manhattan routing
    if (prev.x !== curr.x && prev.y !== curr.y) {
      routedPoints.push({ x: curr.x, y: prev.y });
    }
    routedPoints.push(curr);
  }

  if (routedPoints.length < 2) return null;

  const pathData = routedPoints
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`)
    .join(' ');

  return (
    <g>
      <path
        d={pathData}
        fill="none"
        stroke="#4CAF50"
        strokeWidth={0.08}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="0.2 0.1"
      />
      {routedPoints.map((p, i) => (
        <circle
          key={i}
          cx={p.x}
          cy={p.y}
          r={0.12}
          fill="#4CAF50"
          opacity={0.7}
        />
      ))}
    </g>
  );
};
