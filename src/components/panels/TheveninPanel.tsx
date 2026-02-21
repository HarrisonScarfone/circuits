import React, { useState, useCallback } from 'react';
import { useSimulationStore } from '../../editor/stores/simulationStore';
import { useCircuitStore } from '../../editor/stores/circuitStore';
import { useSettingsStore } from '../../editor/stores/settingsStore';
import { extractNetlist } from '../../editor/netlist/extractor';
import { solveThevenin } from '../../engine/solver-steps/thevenin-solver';
import { formatVoltage, formatCurrent } from '../../utils/engineering';

export const TheveninPanel: React.FC = () => {
  const setResult = useSimulationStore(s => s.setResult);
  const setRunning = useSimulationStore(s => s.setRunning);
  const setError = useSimulationStore(s => s.setError);
  const isRunning = useSimulationStore(s => s.isRunning);
  const error = useSimulationStore(s => s.error);
  const setActiveTab = useSimulationStore(s => s.setActiveTab);

  const [thevNodeA, setThevNodeA] = useState('');
  const [thevNodeB, setThevNodeB] = useState('');
  const [thevResult, setThevResult] = useState<{
    vth: number; rth: number; isc: number;
  } | null>(null);

  const runThevenin = useCallback(() => {
    const a = parseInt(thevNodeA);
    const b = parseInt(thevNodeB);
    if (isNaN(a) || isNaN(b)) {
      setError('Enter valid node IDs for Thevenin analysis');
      return;
    }
    try {
      setRunning(true);
      setError(null);
      const circuitState = useCircuitStore.getState().getCircuitState();
      const wireResistance = useSettingsStore.getState().wireResistance;
      const netlist = extractNetlist(circuitState, 1, wireResistance);
      const thev = solveThevenin(netlist, a, b);
      if (thev.success) {
        setResult({ errors: [], warnings: [], steps: thev.steps });
        setActiveTab('steps');
        // Extract Vth, Rth, Isc from the steps if available
        const summaryStep = thev.steps?.find(s => s.type === 'summary');
        if (summaryStep?.results) {
          setThevResult({
            vth: summaryStep.results['Vth'] ?? 0,
            rth: summaryStep.results['Rth'] ?? 0,
            isc: summaryStep.results['Isc'] ?? 0,
          });
        }
      } else {
        setError(thev.error || 'Thevenin analysis failed');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Thevenin analysis failed');
      setRunning(false);
    }
  }, [thevNodeA, thevNodeB, setResult, setRunning, setError, setActiveTab]);

  return (
    <div className="simulation-panel">
      <div className="panel-header">Thevenin / Norton</div>
      <div className="sim-content">
        <div className="thev-info">
          Find the Thevenin equivalent (Vth + Rth) or Norton equivalent (Isc + Rth)
          between any two nodes in your circuit.
        </div>

        <div className="sim-row">
          <label>Port Node A</label>
          <input
            type="text"
            value={thevNodeA}
            onChange={e => setThevNodeA(e.target.value)}
            placeholder="e.g. 1"
          />
        </div>
        <div className="sim-row">
          <label>Port Node B</label>
          <input
            type="text"
            value={thevNodeB}
            onChange={e => setThevNodeB(e.target.value)}
            placeholder="e.g. 0 (ground)"
          />
        </div>

        <button
          className="sim-run-btn sim-thev-btn"
          onClick={runThevenin}
          disabled={isRunning}
        >
          {isRunning ? 'Running...' : 'Run Thevenin Analysis'}
        </button>

        {error && (
          <div className="sim-error">{error}</div>
        )}

        {thevResult && (
          <div className="thev-results">
            <div className="thev-result-header">Equivalent Circuit</div>
            <div className="thev-result-row">
              <span>Thevenin Voltage (Vth)</span>
              <strong>{formatVoltage(thevResult.vth)}</strong>
            </div>
            <div className="thev-result-row">
              <span>Thevenin Resistance (Rth)</span>
              <strong>{thevResult.rth.toPrecision(4)} &Omega;</strong>
            </div>
            <div className="thev-result-row">
              <span>Norton Current (Isc)</span>
              <strong>{formatCurrent(thevResult.isc)}</strong>
            </div>
            <div className="thev-diagram">
              <div className="thev-circuit-ascii">
                {'Vth ──[Rth]──○ A'}
                {'\n'}
                {' |              |'}
                {'\n'}
                {' └──────────○ B'}
              </div>
            </div>
          </div>
        )}

        <div className="sim-divider" />

        <div className="thev-help">
          <strong>How to find node IDs:</strong>
          <p>Run a DC simulation first. Node IDs are shown in the Results tab (N1, N2, etc.). Ground is node 0.</p>
          <p>Choose the two nodes where you want to "look into" the circuit. The Thevenin equivalent replaces everything behind those nodes.</p>
        </div>
      </div>
    </div>
  );
};
