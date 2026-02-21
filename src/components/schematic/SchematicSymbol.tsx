import React from 'react';
import type { SymbolPrimitive, SymbolDefinition } from '../../types';

interface SchematicSymbolProps {
  symbol: SymbolDefinition;
  x: number;
  y: number;
  rotation: number;
  flipped?: boolean;
  selected?: boolean;
  ghost?: boolean;
  label?: string;
  valueLabel?: string;
  showValues?: boolean;
  labelAboveBlocked?: boolean;
  labelBelowBlocked?: boolean;
  onClick?: (e: React.MouseEvent) => void;
  onMouseDown?: (e: React.MouseEvent) => void;
}

function renderPrimitive(prim: SymbolPrimitive, index: number, strokeColor: string) {
  const stroke = strokeColor;
  const strokeWidth = 0.08;

  switch (prim.kind) {
    case 'line':
      return (
        <line
          key={index}
          x1={prim.x1}
          y1={prim.y1}
          x2={prim.x2}
          y2={prim.y2}
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
      );
    case 'rect':
      return (
        <rect
          key={index}
          x={prim.x}
          y={prim.y}
          width={prim.width}
          height={prim.height}
          fill={prim.fill || 'none'}
          stroke={stroke}
          strokeWidth={strokeWidth}
        />
      );
    case 'circle':
      return (
        <circle
          key={index}
          cx={prim.cx}
          cy={prim.cy}
          r={prim.r}
          fill={prim.fill || 'none'}
          stroke={stroke}
          strokeWidth={strokeWidth}
        />
      );
    case 'path':
      return (
        <path
          key={index}
          d={prim.d}
          fill={prim.fill || 'none'}
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      );
    case 'text':
      return (
        <text
          key={index}
          x={prim.x}
          y={prim.y}
          fontSize={prim.fontSize || 0.5}
          textAnchor={(prim.anchor || 'middle') as 'start' | 'middle' | 'end'}
          fill={stroke}
          dominantBaseline="central"
          style={{ userSelect: 'none' }}
        >
          {prim.text}
        </text>
      );
    case 'polyline':
      return (
        <polyline
          key={index}
          points={prim.points}
          fill={prim.fill || 'none'}
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      );
    case 'arc': {
      const { cx, cy, r, startAngle, endAngle } = prim;
      const startRad = (startAngle * Math.PI) / 180;
      const endRad = (endAngle * Math.PI) / 180;
      const x1 = cx + r * Math.cos(startRad);
      const y1 = cy + r * Math.sin(startRad);
      const x2 = cx + r * Math.cos(endRad);
      const y2 = cy + r * Math.sin(endRad);
      const largeArc = endAngle - startAngle > 180 ? 1 : 0;
      return (
        <path
          key={index}
          d={`M ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2}`}
          fill="none"
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
      );
    }
    default:
      return null;
  }
}

export const SchematicSymbol: React.FC<SchematicSymbolProps> = React.memo(({
  symbol,
  x,
  y,
  rotation,
  flipped,
  selected,
  ghost,
  label,
  valueLabel,
  showValues = true,
  labelAboveBlocked,
  labelBelowBlocked,
  onClick,
  onMouseDown,
}) => {
  const strokeColor = ghost ? '#999' : selected ? '#2196F3' : '#000';
  const opacity = ghost ? 0.5 : 1;
  const flipScale = flipped ? -1 : 1;

  // Symbol primitives use top-left origin (0,0 to width,height).
  // Component position is the top-left corner in world space.
  // Rotation is around the center of the symbol bounding box.
  const cx = symbol.width / 2;
  const cy = symbol.height / 2;

  // Determine label positions: shift if wires block the default spot
  // Default: refDes above (y = -0.4), value below (y = height + 0.6)
  // If above is blocked, move refDes to the right side
  // If below is blocked, move value to the right side (below refDes if it's there too)
  const refDesPos = (!labelAboveBlocked)
    ? { x: cx, y: -0.4, anchor: 'middle', baseline: 'auto' as const }
    : { x: symbol.width + 0.5, y: cy - 0.3, anchor: 'start', baseline: 'auto' as const };

  const valuePos = (!labelBelowBlocked)
    ? { x: cx, y: symbol.height + 0.6, anchor: 'middle', baseline: 'hanging' as const }
    : { x: symbol.width + 0.5, y: cy + 0.4, anchor: 'start', baseline: 'hanging' as const };

  return (
    <g
      transform={`translate(${x + cx},${y + cy}) rotate(${rotation}) scale(1,${flipScale}) translate(${-cx},${-cy})`}
      opacity={opacity}
      onClick={onClick}
      onMouseDown={onMouseDown}
      style={{ cursor: ghost ? 'none' : 'pointer' }}
    >
      {/* Selection highlight */}
      {selected && (
        <rect
          x={-0.2}
          y={-0.2}
          width={symbol.width + 0.4}
          height={symbol.height + 0.4}
          fill="none"
          stroke="#2196F3"
          strokeWidth={0.05}
          strokeDasharray="0.2 0.1"
          rx={0.1}
        />
      )}

      {/* Symbol primitives */}
      {symbol.primitives.map((prim, i) => renderPrimitive(prim, i, strokeColor))}

      {/* Reference designator label */}
      {label && !ghost && (
        <text
          x={refDesPos.x}
          y={refDesPos.y}
          fontSize={0.45}
          textAnchor={refDesPos.anchor as 'start' | 'middle' | 'end'}
          fill={selected ? '#2196F3' : '#333'}
          dominantBaseline={refDesPos.baseline}
          style={{ userSelect: 'none' }}
        >
          {label}
        </text>
      )}

      {/* Value label */}
      {showValues && valueLabel && !ghost && (
        <text
          x={valuePos.x}
          y={valuePos.y}
          fontSize={0.4}
          textAnchor={valuePos.anchor as 'start' | 'middle' | 'end'}
          fill={selected ? '#2196F3' : '#666'}
          dominantBaseline={valuePos.baseline}
          style={{ userSelect: 'none' }}
        >
          {valueLabel}
        </text>
      )}
    </g>
  );
});

SchematicSymbol.displayName = 'SchematicSymbol';
