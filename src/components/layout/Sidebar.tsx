import React, { useCallback, useState } from 'react';
import { useEditorStore } from '../../editor/stores/editorStore';
import { useSettingsStore } from '../../editor/stores/settingsStore';
import { componentRegistry } from '../../editor/symbols/registry';
import { parseEngineering, formatEngineering } from '../../utils/engineering';
import type { ComponentType, SimulatorDomain } from '../../types';

const ANALOG_CATEGORIES = [
  { key: 'passive', label: 'Passive' },
  { key: 'source', label: 'Sources' },
  { key: 'semiconductor', label: 'Semiconductors' },
  { key: 'special', label: 'Special' },
] as const;

const DIGITAL_CATEGORIES = [
  { key: 'digital_gate', label: 'Logic Gates' },
  { key: 'digital_io', label: 'Input / Output' },
  { key: 'digital_memory', label: 'Memory' },
  { key: 'digital_mux', label: 'Mux / Demux' },
  { key: 'digital_combo', label: 'Decoders / Encoders' },
  { key: 'digital_register', label: 'Registers / Counters' },
] as const;

const CONTROLS_CATEGORIES = [
  { key: 'ctrl_blocks', label: 'System Blocks' },
  { key: 'ctrl_io', label: 'Input / Output' },
  { key: 'ctrl_nonlinear', label: 'Nonlinear' },
] as const;

export const Sidebar: React.FC = () => {
  const startPlacing = useEditorStore(s => s.startPlacing);
  const placingType = useEditorStore(s => s.placingType);
  const mode = useEditorStore(s => s.mode);
  const [domain, setDomain] = useState<SimulatorDomain>('analog');

  const wireResistance = useSettingsStore(s => s.wireResistance);
  const setWireResistance = useSettingsStore(s => s.setWireResistance);

  const templates = Array.from(componentRegistry.values());
  const categories = domain === 'analog'
    ? ANALOG_CATEGORIES
    : domain === 'digital'
    ? DIGITAL_CATEGORIES
    : CONTROLS_CATEGORIES;

  // Cross-domain components: LED shows in analog "Special" category too
  const crossDomainAnalog = ['led'];

  return (
    <div className="sidebar" data-tutorial="sidebar">
      {/* Domain toggle */}
      <div className="domain-toggle">
        <button
          className={`domain-btn ${domain === 'analog' ? 'active' : ''}`}
          onClick={() => setDomain('analog')}
        >
          Analog
        </button>
        <button
          className={`domain-btn ${domain === 'digital' ? 'active' : ''}`}
          onClick={() => setDomain('digital')}
        >
          Digital
        </button>
        <button
          className={`domain-btn ${domain === 'controls' ? 'active' : ''}`}
          onClick={() => setDomain('controls')}
        >
          Controls
        </button>
      </div>

      <div className="sidebar-header">
        {domain === 'analog' ? 'Components' : domain === 'digital' ? 'Digital Components' : 'Control Blocks'}
      </div>
      {categories.map(cat => {
        let catTemplates = templates.filter(t => t.category === cat.key);
        // Add cross-domain components to analog Special category
        if (domain === 'analog' && cat.key === 'special') {
          const extras = templates.filter(t => crossDomainAnalog.includes(t.type));
          catTemplates = [...catTemplates, ...extras];
        }
        if (catTemplates.length === 0) return null;
        return (
          <div key={cat.key} className="sidebar-category">
            <div className="category-label">{cat.label}</div>
            <div className="component-list">
              {catTemplates.map(template => (
                <button
                  key={template.type}
                  className={`component-btn ${mode === 'place' && placingType === template.type ? 'active' : ''}`}
                  onClick={() => startPlacing(template.type as ComponentType)}
                  title={`Place ${template.displayName}`}
                >
                  <ComponentIcon type={template.type as ComponentType} />
                  <span>{template.displayName}</span>
                </button>
              ))}
            </div>
          </div>
        );
      })}

      {domain === 'analog' && (
        <>
          <div className="sidebar-divider" />
          <div className="sidebar-header">Global Values</div>
          <div className="global-values">
            <GlobalValueInput
              label="Wire Resistance"
              unit={'\u03A9'}
              value={wireResistance}
              onChange={setWireResistance}
            />
          </div>
        </>
      )}

      {domain === 'digital' && (
        <>
          <div className="sidebar-divider" />
          <div className="digital-info">
            <p>Build digital circuits with logic gates, flip-flops, and more.</p>
            <p>Toggle inputs by selecting them and changing the Value property.</p>
          </div>
        </>
      )}

      {domain === 'controls' && (
        <>
          <div className="sidebar-divider" />
          <div className="controls-info">
            <p>Build control system block diagrams. Connect blocks left-to-right.</p>
            <p>Use the PID block to design controllers. Add a Scope to observe signals.</p>
          </div>
        </>
      )}
    </div>
  );
};

interface GlobalValueInputProps {
  label: string;
  unit: string;
  value: number;
  onChange: (value: number) => void;
}

const GlobalValueInput: React.FC<GlobalValueInputProps> = ({ label, unit, value, onChange }) => {
  const [editValue, setEditValue] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  const displayValue = value === 0 ? '0' : formatEngineering(value);

  const handleFocus = useCallback(() => {
    setIsEditing(true);
    setEditValue(value === 0 ? '0' : formatEngineering(value));
  }, [value]);

  const handleBlur = useCallback(() => {
    setIsEditing(false);
    const parsed = parseEngineering(editValue);
    if (parsed !== null && !isNaN(parsed) && parsed >= 0) {
      onChange(parsed);
    }
  }, [editValue, onChange]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      (e.target as HTMLInputElement).blur();
    }
  }, []);

  return (
    <div className="global-value-row">
      <label>{label} ({unit})</label>
      <input
        type="text"
        value={isEditing ? editValue : displayValue}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onChange={e => setEditValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="0"
      />
    </div>
  );
};

const ComponentIcon: React.FC<{ type: ComponentType }> = ({ type }) => {
  const icons: Record<string, string> = {
    resistor: 'R',
    capacitor: 'C',
    inductor: 'L',
    voltage_source: 'V',
    current_source: 'I',
    ground: '\u23DA',
    diode: 'D',
    opamp: '\u25B3',
    bjt_npn: 'Q',
    bjt_pnp: 'Q',
    nmos: 'M',
    pmos: 'M',
    mutual_inductance: 'K',
    oscilloscope: '\u223F',
    multimeter: 'DM',
    waveform_generator: 'FG',
    led: '\u25CF',
    // Digital
    gate_and: '&',
    gate_or: '\u22651',
    gate_not: '\u00AC',
    gate_nand: '\u22BC',
    gate_nor: '\u22BD',
    gate_xor: '\u2295',
    gate_xnor: '\u2299',
    gate_buffer: '\u25B7',
    digital_input: 'IN',
    digital_output: 'O',
    clock_source: '\u25F3',
    sr_latch: 'SR',
    d_flipflop: 'D',
    jk_flipflop: 'JK',
    mux_2to1: 'MX',
    demux_1to2: 'DX',
    decoder_2to4: 'DC',
    encoder_4to2: 'EN',
    register_4bit: 'RG',
    counter_4bit: 'CT',
    shift_register: 'SR',
    rom_16x4: 'RM',
    // Controls
    ctrl_summing: '\u2295',
    ctrl_gain: 'K',
    ctrl_integrator: '\u222B',
    ctrl_differentiator: 'd/dt',
    ctrl_transfer_fn: 'G',
    ctrl_pid: 'PID',
    ctrl_plant: 'P',
    ctrl_sensor: 'H',
    ctrl_step_input: '\u23E9',
    ctrl_scope: '\u223F',
    ctrl_saturation: '\u2587',
    ctrl_delay: '\u03C4',
  };

  return <span className="component-icon">{icons[type] || '?'}</span>;
};
