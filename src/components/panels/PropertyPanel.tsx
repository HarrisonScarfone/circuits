import React, { useCallback } from 'react';
import { useCircuitStore } from '../../editor/stores/circuitStore';
import { useEditorStore } from '../../editor/stores/editorStore';
import { getTemplate } from '../../editor/symbols/registry';
import { parseEngineering, formatEngineering } from '../../utils/engineering';

export const PropertyPanel: React.FC = () => {
  const components = useCircuitStore(s => s.components);
  const wires = useCircuitStore(s => s.wires);
  const updateProperty = useCircuitStore(s => s.updateComponentProperty);
  const updateRotation = useCircuitStore(s => s.updateComponentRotation);
  const updateFlip = useCircuitStore(s => s.updateComponentFlip);
  const updateWireProperty = useCircuitStore(s => s.updateWireProperty);
  const selectedIds = useEditorStore(s => s.selectedIds);

  const selectedComp = components.find(c => selectedIds.includes(c.id));
  const selectedWire = wires.find(w => selectedIds.includes(w.id));

  // Wire selected — show wire properties
  if (selectedWire && !selectedComp) {
    const resistance = (selectedWire.properties?.resistance as number) ?? 0;
    const label = (selectedWire.properties?.label as string) ?? '';

    // Compute wire length (sum of Manhattan segment lengths)
    let length = 0;
    for (let i = 0; i < selectedWire.points.length - 1; i++) {
      const a = selectedWire.points[i];
      const b = selectedWire.points[i + 1];
      length += Math.abs(b.x - a.x) + Math.abs(b.y - a.y);
    }

    return (
      <div className="property-panel">
        <div className="panel-header">Properties</div>
        <div className="property-content">
          <div className="property-row">
            <label>Type</label>
            <span className="property-value">Wire</span>
          </div>
          <div className="property-row">
            <label>ID</label>
            <span className="property-value" style={{ fontSize: '10px' }}>{selectedWire.id.slice(0, 8)}</span>
          </div>
          <div className="property-row">
            <label>Segments</label>
            <span className="property-value">{selectedWire.points.length - 1}</span>
          </div>
          <div className="property-row">
            <label>Length</label>
            <span className="property-value">{length} units</span>
          </div>

          <div className="property-divider" />

          <div className="property-row">
            <label>Label</label>
            <input
              type="text"
              value={label}
              onChange={e => updateWireProperty(selectedWire.id, 'label', e.target.value)}
              placeholder="e.g., Vout, Bus1"
            />
          </div>
          <PropertyNumberInput
            label="Resistance"
            unit="\u03A9"
            value={resistance}
            onChange={val => updateWireProperty(selectedWire.id, 'resistance', val)}
          />
          <div className="property-hint">
            Set resistance &gt; 0 to model non-ideal wire.
            The wire will appear as a resistor in the netlist.
          </div>
        </div>
      </div>
    );
  }

  // Component selected
  if (!selectedComp) {
    return (
      <div className="property-panel">
        <div className="panel-header">Properties</div>
        <div className="panel-empty">Select a component or wire to edit its properties</div>
      </div>
    );
  }

  const template = getTemplate(selectedComp.type);
  if (!template) return null;

  return (
    <div className="property-panel">
      <div className="panel-header">Properties</div>
      <div className="property-content">
        <div className="property-row">
          <label>Component</label>
          <span className="property-value">{template.displayName}</span>
        </div>
        <div className="property-row">
          <label>Ref Des</label>
          <span className="property-value">{selectedComp.refDes}</span>
        </div>
        <div className="property-row">
          <label>Position</label>
          <span className="property-value">({selectedComp.position.x}, {selectedComp.position.y})</span>
        </div>
        <div className="property-row">
          <label>Rotation</label>
          <select
            value={selectedComp.rotation}
            onChange={e => updateRotation(selectedComp.id, parseInt(e.target.value))}
          >
            <option value={0}>0°</option>
            <option value={90}>90°</option>
            <option value={180}>180°</option>
            <option value={270}>270°</option>
          </select>
        </div>
        {selectedComp.type !== 'ground' && (
          <div className="property-row">
            <label>Flip</label>
            <input
              type="checkbox"
              checked={selectedComp.flipped || false}
              onChange={e => updateFlip(selectedComp.id, e.target.checked)}
            />
          </div>
        )}

        <div className="property-divider" />

        {template.propertySchema.map(schema => (
          <PropertyInput
            key={schema.key}
            componentId={selectedComp.id}
            schema={schema}
            value={selectedComp.properties[schema.key] ?? template.defaultProperties[schema.key] ?? 0}
            onChange={(val) => updateProperty(selectedComp.id, schema.key, val)}
          />
        ))}
      </div>
    </div>
  );
};

// ── Reusable number input for wire properties ──────────────────

const PropertyNumberInput: React.FC<{
  label: string;
  unit: string;
  value: number;
  onChange: (v: number) => void;
}> = ({ label, unit, value, onChange }) => {
  const [editValue, setEditValue] = React.useState('');
  const [isEditing, setIsEditing] = React.useState(false);

  const displayValue = `${formatEngineering(value)}${unit}`;

  const handleFocus = useCallback(() => {
    setIsEditing(true);
    setEditValue(formatEngineering(value));
  }, [value]);

  const handleBlur = useCallback(() => {
    setIsEditing(false);
    const parsed = parseEngineering(editValue);
    if (parsed !== null && !isNaN(parsed)) {
      onChange(parsed);
    }
  }, [editValue, onChange]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
  }, []);

  return (
    <div className="property-row">
      <label>{label} ({unit})</label>
      <input
        type="text"
        value={isEditing ? editValue : displayValue}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onChange={e => setEditValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="e.g., 10m, 1"
      />
    </div>
  );
};

// ── Component property input ───────────────────────────────────

interface PropertyInputProps {
  componentId: string;
  schema: { key: string; label: string; type: string; unit?: string; options?: string[]; min?: number; max?: number };
  value: number | string;
  onChange: (value: number | string) => void;
}

const PropertyInput: React.FC<PropertyInputProps> = ({ schema, value, onChange }) => {
  const [editValue, setEditValue] = React.useState('');
  const [isEditing, setIsEditing] = React.useState(false);

  const displayValue = schema.type === 'number'
    ? `${formatEngineering(value as number)}${schema.unit ? schema.unit : ''}`
    : String(value);

  const handleFocus = useCallback(() => {
    setIsEditing(true);
    setEditValue(schema.type === 'number' ? formatEngineering(value as number) : String(value));
  }, [value, schema.type]);

  const handleBlur = useCallback(() => {
    setIsEditing(false);
    if (schema.type === 'number') {
      const parsed = parseEngineering(editValue);
      if (parsed !== null && !isNaN(parsed)) {
        onChange(parsed);
      }
    } else {
      onChange(editValue);
    }
  }, [editValue, schema.type, onChange]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      (e.target as HTMLInputElement).blur();
    }
  }, []);

  if (schema.type === 'select' && schema.options) {
    return (
      <div className="property-row">
        <label>{schema.label}</label>
        <select value={String(value)} onChange={e => onChange(e.target.value)}>
          {schema.options.map(opt => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      </div>
    );
  }

  return (
    <div className="property-row">
      <label>{schema.label}{schema.unit ? ` (${schema.unit})` : ''}</label>
      <input
        type="text"
        value={isEditing ? editValue : displayValue}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onChange={e => setEditValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={`e.g., 10k, 4.7u`}
      />
    </div>
  );
};
