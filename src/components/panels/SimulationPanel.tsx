import React, { useCallback, useState } from 'react';
import { useSimulationStore } from '../../editor/stores/simulationStore';
import { useCircuitStore } from '../../editor/stores/circuitStore';
import { useSettingsStore } from '../../editor/stores/settingsStore';
import { extractNetlist } from '../../editor/netlist/extractor';
import { runAnalysis } from '../../engine/analysis';
import { parseEngineering } from '../../utils/engineering';
import type { AnalysisConfig, ComponentInstance } from '../../types';

// Detect which domain the circuit is primarily in
function detectDomain(components: ComponentInstance[]): 'analog' | 'digital' | 'controls' {
  let digital = 0, controls = 0, analog = 0;
  for (const c of components) {
    if (c.type.startsWith('gate_') || c.type.startsWith('digital_') || c.type === 'clock_source' || c.type === 'led' ||
        c.type === 'sr_latch' || c.type === 'd_flipflop' || c.type === 'jk_flipflop' ||
        c.type === 'mux_2to1' || c.type === 'demux_1to2') {
      digital++;
    } else if (c.type.startsWith('ctrl_')) {
      controls++;
    } else if (c.type !== 'ground') {
      analog++;
    }
  }
  if (digital > analog && digital > controls) return 'digital';
  if (controls > analog && controls > digital) return 'controls';
  return 'analog';
}

export const SimulationPanel: React.FC = () => {
  const setAnalysisConfig = useSimulationStore(s => s.setAnalysisConfig);
  const setResult = useSimulationStore(s => s.setResult);
  const setRunning = useSimulationStore(s => s.setRunning);
  const setError = useSimulationStore(s => s.setError);
  const isRunning = useSimulationStore(s => s.isRunning);
  const error = useSimulationStore(s => s.error);
  const showNodeLabels = useSimulationStore(s => s.showNodeLabels);
  const setShowNodeLabels = useSimulationStore(s => s.setShowNodeLabels);

  const setActiveTab = useSimulationStore(s => s.setActiveTab);

  const components = useCircuitStore(s => s.components);
  const domain = detectDomain(components);

  const [analysisType, setAnalysisType] = useState<'dc' | 'ac' | 'transient' | 'digital' | 'controls'>('dc');
  const [startFreq, setStartFreq] = useState('1');
  const [stopFreq, setStopFreq] = useState('1M');
  const [pointsPerDecade, setPointsPerDecade] = useState('20');
  const [stopTime, setStopTime] = useState('10m');
  const [timeStep, setTimeStep] = useState('10u');

  // Digital analysis params
  const [clockCycles, setClockCycles] = useState('8');

  // Controls analysis params
  const [ctrlStopTime, setCtrlStopTime] = useState('10');
  const [ctrlTimeStep, setCtrlTimeStep] = useState('0.01');
  const [ctrlInputType, setCtrlInputType] = useState<'step' | 'impulse' | 'ramp'>('step');
  const [ctrlAmplitude, setCtrlAmplitude] = useState('1');

  // Get digital inputs for override UI
  const digitalInputs = components.filter(c => c.type === 'digital_input');

  const runSim = useCallback(() => {
    const circuitState = useCircuitStore.getState().getCircuitState();
    const wireResistance = useSettingsStore.getState().wireResistance;

    try {
      setRunning(true);
      setError(null);

      if (analysisType === 'digital') {
        // Dynamic import for digital simulation
        import('../../engine/digital/simulator').then(({ runDigitalSimulation }) => {
          const config = {
            type: 'digital' as const,
            clockCycles: parseInt(clockCycles) || 8,
          };
          setAnalysisConfig(config);
          try {
            const digitalResult = runDigitalSimulation(
              circuitState.components,
              circuitState.wires,
              config
            );
            setResult({
              digital: digitalResult,
              errors: [],
              warnings: [],
            });
            setActiveTab('digital');
          } catch (err) {
            setError(err instanceof Error ? err.message : 'Digital simulation failed');
            setRunning(false);
          }
        }).catch(_err => {
          setError('Failed to load digital simulation engine');
          setRunning(false);
        });
        return;
      }

      if (analysisType === 'controls') {
        import('../../engine/controls/simulator').then(({ runControlsSimulation }) => {
          const config = {
            type: 'controls' as const,
            stopTime: parseFloat(ctrlStopTime) || 10,
            timeStep: parseFloat(ctrlTimeStep) || 0.01,
            inputType: ctrlInputType,
            inputAmplitude: parseFloat(ctrlAmplitude) || 1,
          };
          setAnalysisConfig(config);
          try {
            const controlsResult = runControlsSimulation(
              circuitState.components,
              circuitState.wires,
              config
            );
            setResult({
              controls: controlsResult,
              errors: [],
              warnings: [],
            });
            setActiveTab('controls');
          } catch (err) {
            setError(err instanceof Error ? err.message : 'Controls simulation failed');
            setRunning(false);
          }
        }).catch(_err => {
          setError('Failed to load controls simulation engine');
          setRunning(false);
        });
        return;
      }

      const netlist = extractNetlist(circuitState, 1, wireResistance);

      let config: AnalysisConfig;
      switch (analysisType) {
        case 'dc':
          config = { type: 'dc' };
          break;
        case 'ac':
          config = {
            type: 'ac',
            startFreq: parseEngineering(startFreq) ?? 1,
            stopFreq: parseEngineering(stopFreq) ?? 1e6,
            pointsPerDecade: parseInt(pointsPerDecade) || 20,
          };
          break;
        case 'transient':
          config = {
            type: 'transient',
            stopTime: parseEngineering(stopTime) ?? 0.01,
            timeStep: parseEngineering(timeStep) ?? 1e-5,
          };
          break;
        default:
          config = { type: 'dc' };
      }

      setAnalysisConfig(config);

      const result = runAnalysis(netlist, config);
      setResult(result);

      if (result.errors.length > 0) {
        setError(result.errors.join('\n'));
      } else if (result.warnings.length > 0) {
        setError('Warning: ' + result.warnings.join('\n'));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Simulation failed');
      setRunning(false);
    }
  }, [analysisType, startFreq, stopFreq, pointsPerDecade, stopTime, timeStep,
      clockCycles, ctrlStopTime, ctrlTimeStep, ctrlInputType, ctrlAmplitude,
      setAnalysisConfig, setResult, setRunning, setError, setActiveTab]);

  return (
    <div className="simulation-panel">
      <div className="panel-header">Simulation</div>
      <div className="sim-content">
        <div className="sim-row">
          <label>Analysis Type</label>
          <select value={analysisType} onChange={e => setAnalysisType(e.target.value as typeof analysisType)}>
            {(domain === 'analog' || domain === 'digital') && (
              <>
                <option value="dc">DC Operating Point</option>
                <option value="ac">AC Frequency Sweep</option>
                <option value="transient">Transient</option>
              </>
            )}
            {domain === 'digital' && (
              <option value="digital">Digital Logic</option>
            )}
            {domain === 'controls' && (
              <option value="controls">Control System</option>
            )}
            {/* Always show all options but suggest the right ones */}
            {domain !== 'digital' && <option value="digital">Digital Logic</option>}
            {domain !== 'controls' && <option value="controls">Control System</option>}
            {domain === 'controls' && (
              <>
                <option value="dc">DC Operating Point</option>
                <option value="transient">Transient</option>
              </>
            )}
          </select>
        </div>

        {analysisType === 'ac' && (
          <>
            <div className="sim-row">
              <label>Start Frequency (Hz)</label>
              <input type="text" value={startFreq} onChange={e => setStartFreq(e.target.value)} />
            </div>
            <div className="sim-row">
              <label>Stop Frequency (Hz)</label>
              <input type="text" value={stopFreq} onChange={e => setStopFreq(e.target.value)} />
            </div>
            <div className="sim-row">
              <label>Points per Decade</label>
              <input type="text" value={pointsPerDecade} onChange={e => setPointsPerDecade(e.target.value)} />
            </div>
          </>
        )}

        {analysisType === 'transient' && (
          <>
            <div className="sim-row">
              <label>Stop Time (s)</label>
              <input type="text" value={stopTime} onChange={e => setStopTime(e.target.value)} />
            </div>
            <div className="sim-row">
              <label>Time Step (s)</label>
              <input type="text" value={timeStep} onChange={e => setTimeStep(e.target.value)} />
            </div>
          </>
        )}

        {analysisType === 'digital' && (
          <>
            <div className="sim-row">
              <label>Clock Cycles</label>
              <input type="text" value={clockCycles} onChange={e => setClockCycles(e.target.value)} />
            </div>
            {digitalInputs.length > 0 && (
              <div className="sim-section">
                <div className="sim-section-header">Input Values</div>
                {digitalInputs.map(inp => (
                  <div key={inp.id} className="sim-row sim-input-row">
                    <label>{inp.refDes}</label>
                    <button
                      className={`digital-toggle ${inp.properties.value === 1 || inp.properties.value === '1' ? 'high' : 'low'}`}
                      onClick={() => {
                        const newVal = (inp.properties.value === 1 || inp.properties.value === '1') ? 0 : 1;
                        useCircuitStore.getState().updateComponentProperty(inp.id, 'value', newVal);
                      }}
                    >
                      {(inp.properties.value === 1 || inp.properties.value === '1') ? 'HIGH (1)' : 'LOW (0)'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {analysisType === 'controls' && (
          <>
            <div className="sim-row">
              <label>Input Type</label>
              <select value={ctrlInputType} onChange={e => setCtrlInputType(e.target.value as 'step' | 'impulse' | 'ramp')}>
                <option value="step">Step</option>
                <option value="impulse">Impulse</option>
                <option value="ramp">Ramp</option>
              </select>
            </div>
            <div className="sim-row">
              <label>Amplitude</label>
              <input type="text" value={ctrlAmplitude} onChange={e => setCtrlAmplitude(e.target.value)} />
            </div>
            <div className="sim-row">
              <label>Stop Time (s)</label>
              <input type="text" value={ctrlStopTime} onChange={e => setCtrlStopTime(e.target.value)} />
            </div>
            <div className="sim-row">
              <label>Time Step (s)</label>
              <input type="text" value={ctrlTimeStep} onChange={e => setCtrlTimeStep(e.target.value)} />
            </div>
          </>
        )}

        {/* Node label toggle for analog */}
        {(analysisType === 'dc' || analysisType === 'ac' || analysisType === 'transient') && (
          <div className="sim-row">
            <label>
              <input
                type="checkbox"
                checked={showNodeLabels}
                onChange={e => setShowNodeLabels(e.target.checked)}
                style={{ marginRight: 6 }}
              />
              Show Node Labels
            </label>
          </div>
        )}

        <button
          className="sim-run-btn"
          onClick={runSim}
          disabled={isRunning}
        >
          {isRunning ? 'Running...' : 'Run Simulation'}
        </button>

        {analysisType === 'dc' && (
          <button
            className="sim-run-btn sim-step-btn"
            onClick={() => {
              runSim();
              setTimeout(() => setActiveTab('steps'), 50);
            }}
            disabled={isRunning}
          >
            Solve Step-by-Step
          </button>
        )}

        {error && (
          <div className="sim-error">{error}</div>
        )}
      </div>
    </div>
  );
};
