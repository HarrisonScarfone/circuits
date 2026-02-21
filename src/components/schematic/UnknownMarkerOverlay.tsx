import React, { useState } from 'react';
import { useAnnotationStore } from '../../editor/stores/annotationStore';

/**
 * SVG overlay that renders unknown markers on the schematic.
 * Each marker shows a dashed orange circle with a label (default "?").
 * Hover to see a delete button; click the label to rename.
 */
export const UnknownMarkerOverlay: React.FC = () => {
  const markers = useAnnotationStore(s => s.markers);
  const removeMarker = useAnnotationStore(s => s.removeMarker);
  const updateMarkerLabel = useAnnotationStore(s => s.updateMarkerLabel);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  return (
    <g className="unknown-markers-overlay">
      {markers.map(marker => {
        const isEditing = editingId === marker.id;
        const isHovered = hoveredId === marker.id;

        return (
          <g
            key={marker.id}
            transform={`translate(${marker.position.x}, ${marker.position.y})`}
            onMouseEnter={() => setHoveredId(marker.id)}
            onMouseLeave={() => setHoveredId(null)}
          >
            {/* Dashed orange circle */}
            <circle
              r={0.6}
              fill="rgba(255, 152, 0, 0.15)"
              stroke="#FF9800"
              strokeWidth={0.06}
              strokeDasharray="0.15 0.1"
            />

            {/* Label text */}
            {!isEditing && (
              <text
                x={0}
                y={0.08}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize={0.45}
                fontWeight="700"
                fill="#E65100"
                style={{ cursor: 'pointer', userSelect: 'none' }}
                onClick={(e) => {
                  e.stopPropagation();
                  setEditingId(marker.id);
                  setEditValue(marker.label);
                }}
              >
                {marker.label}
              </text>
            )}

            {/* Inline edit input (rendered as foreignObject) */}
            {isEditing && (
              <foreignObject x={-0.5} y={-0.25} width={1} height={0.5}>
                <input
                  type="text"
                  value={editValue}
                  onChange={e => setEditValue(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter') {
                      updateMarkerLabel(marker.id, editValue || '?');
                      setEditingId(null);
                    }
                    if (e.key === 'Escape') {
                      setEditingId(null);
                    }
                  }}
                  onBlur={() => {
                    updateMarkerLabel(marker.id, editValue || '?');
                    setEditingId(null);
                  }}
                  autoFocus
                  style={{
                    width: '100%',
                    height: '100%',
                    fontSize: '10px',
                    textAlign: 'center',
                    border: '1px solid #FF9800',
                    borderRadius: '2px',
                    outline: 'none',
                    background: '#fff',
                    padding: 0,
                    boxSizing: 'border-box',
                  }}
                />
              </foreignObject>
            )}

            {/* Delete button on hover */}
            {isHovered && !isEditing && (
              <g
                transform="translate(0.45, -0.45)"
                style={{ cursor: 'pointer' }}
                onClick={(e) => {
                  e.stopPropagation();
                  removeMarker(marker.id);
                }}
              >
                <circle r={0.18} fill="#f44336" />
                <text
                  x={0}
                  y={0.03}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize={0.2}
                  fill="#fff"
                  fontWeight="700"
                >
                  ×
                </text>
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
};
