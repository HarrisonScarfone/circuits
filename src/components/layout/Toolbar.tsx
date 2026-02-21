import React, { useCallback } from 'react';
import { useEditorStore } from '../../editor/stores/editorStore';
import { useCircuitStore } from '../../editor/stores/circuitStore';
import { useSimulationStore } from '../../editor/stores/simulationStore';
import { useSettingsStore } from '../../editor/stores/settingsStore';
import { exportToFile, importFromFile } from '../../editor/persistence/storage';
import { extractNetlist } from '../../editor/netlist/extractor';
import { runAnalysis } from '../../engine/analysis';

interface ToolbarProps {
  onStartTutorial?: () => void;
  onShowShortcuts?: () => void;
  onShowExplain?: () => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({ onStartTutorial, onShowShortcuts, onShowExplain }) => {
  const mode = useEditorStore(s => s.mode);
  const setMode = useEditorStore(s => s.setMode);
  const cancelPlacing = useEditorStore(s => s.cancelPlacing);
  const clearWirePoints = useEditorStore(s => s.clearWirePoints);
  const toggleGrid = useEditorStore(s => s.toggleGrid);
  const showGrid = useEditorStore(s => s.showGrid);
  const toggleValues = useEditorStore(s => s.toggleValues);
  const showValues = useEditorStore(s => s.showValues);
  const markingUnknown = useEditorStore(s => s.markingUnknown);
  const toggleMarkingUnknown = useEditorStore(s => s.toggleMarkingUnknown);
  const zoomIn = useEditorStore(s => s.zoomIn);
  const zoomOut = useEditorStore(s => s.zoomOut);
  const zoom = useEditorStore(s => s.zoom);

  const undo = useCircuitStore(s => s.undo);
  const redo = useCircuitStore(s => s.redo);
  const clear = useCircuitStore(s => s.clear);
  const loadCircuit = useCircuitStore(s => s.loadCircuit);
  const getCircuitState = useCircuitStore(s => s.getCircuitState);

  const handleSetMode = (newMode: 'select' | 'wire' | 'delete') => {
    cancelPlacing();
    clearWirePoints();
    setMode(newMode);
  };

  const handleExport = () => {
    exportToFile(getCircuitState());
  };

  const handleImport = async () => {
    try {
      const circuit = await importFromFile();
      loadCircuit(circuit);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Import failed');
    }
  };

  const handleClear = () => {
    if (confirm('Clear the entire schematic? This cannot be undone.')) {
      clear();
    }
  };

  const isRunning = useSimulationStore(s => s.isRunning);
  const simResult = useSimulationStore(s => s.result);

  const handlePowerOn = useCallback(() => {
    const circuitState = useCircuitStore.getState().getCircuitState();
    const wireResistance = useSettingsStore.getState().wireResistance;
    const { setRunning, setResult, setError, setActiveTab } = useSimulationStore.getState();

    // Detect if there are time-varying sources
    const hasAC = circuitState.components.some(c =>
      (c.type === 'voltage_source' && Number(c.properties.frequency) > 0) ||
      c.type === 'waveform_generator'
    );

    // Detect if digital
    const hasDigital = circuitState.components.some(c =>
      c.type.startsWith('gate_') || c.type.startsWith('digital_') ||
      c.type === 'clock_source' || c.type === 'sr_latch' ||
      c.type === 'd_flipflop' || c.type === 'jk_flipflop'
    );

    setRunning(true);
    setError(null);

    try {
      if (hasDigital) {
        import('../../engine/digital/simulator').then(({ runDigitalSimulation }) => {
          const result = runDigitalSimulation(circuitState.components, circuitState.wires, {
            type: 'digital', clockCycles: 8
          });
          setResult({ digital: result, errors: [], warnings: [] });
          setActiveTab('digital');
        }).catch(err => {
          setError(err instanceof Error ? err.message : 'Digital simulation failed');
          setRunning(false);
        });
      } else if (hasAC) {
        // Run transient with auto-detected frequency
        const freqs = circuitState.components
          .filter(c => c.type === 'voltage_source' || c.type === 'waveform_generator')
          .map(c => Number(c.properties.frequency) || 0)
          .filter(f => f > 0);
        const maxFreq = Math.max(...freqs, 1);
        const stopTime = 5 / maxFreq; // 5 periods
        const timeStep = 1 / (maxFreq * 50); // 50 points per period
        const netlist = extractNetlist(circuitState, 1, wireResistance);
        const result = runAnalysis(netlist, { type: 'transient', stopTime, timeStep });
        setResult(result);
        setActiveTab('scope');
      } else {
        // Just run DC
        const netlist = extractNetlist(circuitState, 1, wireResistance);
        const result = runAnalysis(netlist, { type: 'dc' });
        setResult(result);
        setActiveTab('results');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Simulation failed');
      setRunning(false);
    }
  }, []);

  return (
    <div className="toolbar">
      <div className="toolbar-group">
        <span className="toolbar-title">Circuit Simulator</span>
      </div>

      <div className="toolbar-divider" />

      <div className="toolbar-group">
        <button
          className={`toolbar-btn ${mode === 'select' ? 'active' : ''}`}
          onClick={() => handleSetMode('select')}
          title="Select mode (Esc)"
        >
          ↖ Select
        </button>
        <button
          className={`toolbar-btn ${mode === 'wire' ? 'active' : ''}`}
          onClick={() => handleSetMode('wire')}
          title="Wire mode (W)"
          data-tutorial="toolbar-wire"
        >
          — Wire
        </button>
        <button
          className={`toolbar-btn ${mode === 'delete' ? 'active' : ''}`}
          onClick={() => handleSetMode('delete')}
          title="Delete mode"
        >
          ✕ Delete
        </button>
      </div>

      <div className="toolbar-divider" />

      <div className="toolbar-group">
        <button className="toolbar-btn" onClick={undo} title="Undo (Ctrl+Z)">
          ↩ Undo
        </button>
        <button className="toolbar-btn" onClick={redo} title="Redo (Ctrl+Shift+Z)">
          ↪ Redo
        </button>
      </div>

      <div className="toolbar-divider" />

      <div className="toolbar-group">
        <button className="toolbar-btn" onClick={zoomIn} title="Zoom in">+</button>
        <span className="toolbar-zoom">{Math.round(zoom / 20 * 100)}%</span>
        <button className="toolbar-btn" onClick={zoomOut} title="Zoom out">−</button>
      </div>

      <div className="toolbar-divider" />

      <div className="toolbar-group">
        <button
          className={`toolbar-btn ${showGrid ? 'active' : ''}`}
          onClick={toggleGrid}
          title="Toggle grid"
        >
          Grid
        </button>
        <button
          className={`toolbar-btn ${showValues ? 'active' : ''}`}
          onClick={toggleValues}
          title="Toggle value labels"
        >
          Values
        </button>
        <button
          className={`toolbar-btn marker-btn ${markingUnknown ? 'active' : ''}`}
          onClick={toggleMarkingUnknown}
          title="Add annotation marker to schematic"
        >
          Annotate
        </button>
      </div>

      <div className="toolbar-divider" />

      <div className="toolbar-group">
        <button
          className={`toolbar-btn power-btn ${simResult ? 'powered' : ''}`}
          onClick={handlePowerOn}
          disabled={isRunning}
          title="Power On - Auto-detect and run simulation"
        >
          {isRunning ? 'Running...' : simResult ? '⚡ ON' : '⏻ Power'}
        </button>
      </div>

      <div className="toolbar-spacer" />

      <div className="toolbar-group">
        <button className="toolbar-btn" onClick={handleImport} title="Import circuit">
          Open
        </button>
        <button className="toolbar-btn" onClick={handleExport} title="Export circuit">
          Save
        </button>
        <button className="toolbar-btn danger" onClick={handleClear} title="Clear all">
          Clear
        </button>
      </div>

      <div className="toolbar-divider" />

      <div className="toolbar-group">
        <button className="toolbar-btn" onClick={onShowExplain} title="Explain the selected component">
          Explain
        </button>
        <button className="toolbar-btn" onClick={onShowShortcuts} title="Show keyboard shortcuts reference">
          Shortcuts
        </button>
        <button className="toolbar-btn help-btn" onClick={onStartTutorial} title="Show interactive intro tutorial">
          Intro
        </button>
      </div>
    </div>
  );
};
