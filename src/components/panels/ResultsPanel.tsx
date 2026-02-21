import React, { useEffect, useRef, useState } from 'react';
import { useSimulationStore } from '../../editor/stores/simulationStore';
import { useCircuitStore } from '../../editor/stores/circuitStore';
import { formatVoltage, formatCurrent } from '../../utils/engineering';
import { OscilloscopeDisplay } from './OscilloscopeDisplay';
import type { DigitalResult, ControlsResult } from '../../types';

export const ResultsPanel: React.FC = () => {
  const result = useSimulationStore(s => s.result);
  const activeTab = useSimulationStore(s => s.activeTab);
  const setActiveTab = useSimulationStore(s => s.setActiveTab);

  // Auto-switch to Steps tab when DC analysis produces steps
  const prevResultRef = useRef(result);
  useEffect(() => {
    if (result && result !== prevResultRef.current) {
      if (result.steps && result.steps.length > 0) {
        setActiveTab('steps');
      } else if (result.digital) {
        setActiveTab('digital');
      } else if (result.controls) {
        setActiveTab('controls');
      }
    }
    prevResultRef.current = result;
  }, [result, setActiveTab]);

  return (
    <div className="results-panel">
      <div className="results-tabs">
        <button
          className={`results-tab ${activeTab === 'results' ? 'active' : ''}`}
          onClick={() => setActiveTab('results')}
        >
          Results
        </button>
        <button
          className={`results-tab ${activeTab === 'steps' ? 'active' : ''}`}
          onClick={() => setActiveTab('steps')}
        >
          Steps
        </button>
        <button
          className={`results-tab ${activeTab === 'plots' ? 'active' : ''}`}
          onClick={() => setActiveTab('plots')}
        >
          Plots
        </button>
        <button
          className={`results-tab ${activeTab === 'scope' ? 'active' : ''}`}
          onClick={() => setActiveTab('scope')}
        >
          Scope
        </button>
        {result?.digital && (
          <button
            className={`results-tab ${activeTab === 'digital' ? 'active' : ''}`}
            onClick={() => setActiveTab('digital')}
          >
            Digital
          </button>
        )}
        {result?.controls && (
          <button
            className={`results-tab ${activeTab === 'controls' ? 'active' : ''}`}
            onClick={() => setActiveTab('controls')}
          >
            Controls
          </button>
        )}
      </div>

      <div className="results-content">
        {activeTab === 'results' && <DCResultsView />}
        {activeTab === 'steps' && <StepsView />}
        {activeTab === 'plots' && <PlotsView />}
        {activeTab === 'scope' && <OscilloscopeDisplay />}
        {activeTab === 'digital' && result?.digital && <DigitalResultsView result={result.digital} />}
        {activeTab === 'controls' && result?.controls && <ControlsResultsView result={result.controls} />}
      </div>
    </div>
  );
};

// ────────────────────────────────────────────────────────
// Digital Results View
// ────────────────────────────────────────────────────────

const DigitalResultsView: React.FC<{ result: DigitalResult }> = ({ result }) => {
  const components = useCircuitStore(s => s.components);
  const [viewCycle, setViewCycle] = useState(0);

  const state = result.states[Math.min(viewCycle, result.states.length - 1)];
  if (!state) return <div className="results-empty">No digital results</div>;

  const digitalOutputs = components.filter(c => c.type === 'digital_output');
  const digitalInputs = components.filter(c => c.type === 'digital_input');
  const leds = components.filter(c => c.type === 'led');

  return (
    <div className="digital-results">
      {result.isSequential && result.states.length > 1 && (
        <div className="digital-cycle-control">
          <label>Clock Cycle: </label>
          <input
            type="range"
            min={0}
            max={result.states.length - 1}
            value={viewCycle}
            onChange={e => setViewCycle(parseInt(e.target.value))}
          />
          <span className="cycle-label">{viewCycle} / {result.states.length - 1}</span>
        </div>
      )}

      <div className="results-section">
        <h3>Pin States</h3>
        <table className="results-table">
          <thead>
            <tr>
              <th>Pin</th>
              <th>Type</th>
              <th>Value</th>
            </tr>
          </thead>
          <tbody>
            {digitalInputs.map(inp => {
              const outputs = state.componentOutputs.get(inp.id);
              const val = outputs?.Y ?? -1;
              return (
                <tr key={inp.id}>
                  <td>{inp.refDes}</td>
                  <td>Input</td>
                  <td className={`digital-val ${val === 1 ? 'high' : val === 0 ? 'low' : 'unknown'}`}>
                    {val === 1 ? 'HIGH (1)' : val === 0 ? 'LOW (0)' : 'X'}
                  </td>
                </tr>
              );
            })}
            {digitalOutputs.map(out => {
              const outputs = state.componentOutputs.get(out.id);
              const val = outputs?.A ?? -1;
              return (
                <tr key={out.id}>
                  <td>{out.refDes}</td>
                  <td>Output</td>
                  <td className={`digital-val ${val === 1 ? 'high' : val === 0 ? 'low' : 'unknown'}`}>
                    {val === 1 ? 'HIGH (1)' : val === 0 ? 'LOW (0)' : 'X'}
                  </td>
                </tr>
              );
            })}
            {leds.map(led => {
              const outputs = state.componentOutputs.get(led.id);
              const val = outputs?.anode ?? -1;
              return (
                <tr key={led.id}>
                  <td>{led.refDes}</td>
                  <td>LED</td>
                  <td className={`digital-val ${val === 1 ? 'high' : val === 0 ? 'low' : 'unknown'}`}>
                    {val === 1 ? 'ON' : val === 0 ? 'OFF' : 'X'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="results-section">
        <h3>Node States</h3>
        <table className="results-table">
          <thead>
            <tr>
              <th>Node</th>
              <th>Level</th>
            </tr>
          </thead>
          <tbody>
            {Array.from(state.nodeStates.entries()).sort((a, b) => a[0] - b[0]).map(([nodeId, level]) => (
              <tr key={nodeId}>
                <td>N{nodeId}</td>
                <td className={`digital-val ${level === 1 ? 'high' : level === 0 ? 'low' : 'unknown'}`}>
                  {level === 1 ? 'HIGH (1)' : level === 0 ? 'LOW (0)' : 'X'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {result.isSequential && result.states.length > 1 && (
        <div className="results-section">
          <h3>Timing Diagram</h3>
          <TimingDiagram result={result} components={components} />
        </div>
      )}
    </div>
  );
};

const TimingDiagram: React.FC<{ result: DigitalResult; components: { id: string; refDes: string; type: string }[] }> = ({ result, components }) => {
  const inputs = components.filter(c => c.type === 'digital_input' || c.type === 'clock_source');
  const outputs = components.filter(c => c.type === 'digital_output');
  const signals = [...inputs, ...outputs];
  const W = 500;
  const rowH = 30;
  const labelW = 60;
  const H = signals.length * rowH + 10;
  const plotW = W - labelW - 10;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', maxHeight: 300, background: '#1a1a2e' }}>
      {signals.map((sig, row) => {
        const y = row * rowH + 5;
        const pinName = sig.type === 'digital_output' ? 'A' : 'Y';

        const pathParts: string[] = [];
        for (let c = 0; c < result.states.length; c++) {
          const state = result.states[c];
          const outputs = state.componentOutputs.get(sig.id);
          const val = outputs?.[pinName] ?? 0;
          const x1 = labelW + (c / result.states.length) * plotW;
          const x2 = labelW + ((c + 1) / result.states.length) * plotW;
          const high = y + 4;
          const low = y + rowH - 6;
          const yVal = val === 1 ? high : low;

          if (c === 0) {
            pathParts.push(`M ${x1} ${yVal}`);
          } else {
            pathParts.push(`L ${x1} ${yVal}`);
          }
          pathParts.push(`L ${x2} ${yVal}`);
        }

        return (
          <g key={sig.id}>
            <text x={5} y={y + rowH / 2 + 4} fill="#aaa" fontSize={10}>{sig.refDes}</text>
            <line x1={labelW} y1={y + rowH - 1} x2={W - 5} y2={y + rowH - 1} stroke="#333" strokeWidth={0.5} />
            <path d={pathParts.join(' ')} fill="none"
              stroke={sig.type === 'digital_output' ? '#4CAF50' : '#FFD600'}
              strokeWidth={1.5} />
          </g>
        );
      })}
    </svg>
  );
};

// ────────────────────────────────────────────────────────
// Controls Results View
// ────────────────────────────────────────────────────────

const ControlsResultsView: React.FC<{ result: ControlsResult }> = ({ result }) => {
  const components = useCircuitStore(s => s.components);

  if (result.timePoints.length === 0) {
    return <div className="results-empty">No controls simulation results</div>;
  }

  // Build signal traces for SVG plot
  const scopes = components.filter(c => c.type === 'ctrl_scope');
  const inputs = components.filter(c => c.type === 'ctrl_step_input');
  const signalComponents = [...inputs, ...scopes];

  if (signalComponents.length === 0) {
    // Show all signals
    const allIds = new Set<string>();
    for (const tp of result.timePoints) {
      for (const key of tp.signals.keys()) allIds.add(key);
    }
    for (const id of allIds) {
      const comp = components.find(c => c.id === id);
      if (comp) signalComponents.push(comp);
    }
  }

  const W = 500;
  const H = 250;
  const PAD = 40;
  const plotW = W - PAD * 2;
  const plotH = H - PAD * 2;

  const times = result.times;
  const tMin = times[0];
  const tMax = times[times.length - 1];
  const tRange = tMax - tMin || 1;

  // Find y range across all plotted signals
  let yMin = 0, yMax = 1;
  for (const sig of signalComponents) {
    for (const tp of result.timePoints) {
      const v = tp.signals.get(sig.id);
      if (v !== undefined) {
        if (v < yMin) yMin = v;
        if (v > yMax) yMax = v;
      }
    }
  }
  const yRange = yMax - yMin || 1;
  yMin -= yRange * 0.1;
  yMax += yRange * 0.1;
  const totalYRange = yMax - yMin;

  const colors = ['#FFD600', '#4CAF50', '#2196F3', '#FF5722', '#9C27B0', '#00BCD4'];

  return (
    <div className="controls-results">
      <h3 style={{ margin: '0.5rem 0' }}>Time Response</h3>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', maxHeight: 300, background: '#fafafa', border: '1px solid #ddd' }}>
        {/* Grid */}
        {[0, 0.25, 0.5, 0.75, 1].map(frac => {
          const y = PAD + (1 - frac) * plotH;
          const val = yMin + frac * totalYRange;
          return (
            <g key={frac}>
              <line x1={PAD} y1={y} x2={PAD + plotW} y2={y} stroke="#ddd" strokeWidth={0.5} />
              <text x={PAD - 4} y={y + 3} fill="#666" fontSize={8} textAnchor="end">{val.toFixed(2)}</text>
            </g>
          );
        })}
        {/* Axes */}
        <line x1={PAD} y1={PAD} x2={PAD} y2={PAD + plotH} stroke="#999" strokeWidth={1} />
        <line x1={PAD} y1={PAD + plotH} x2={PAD + plotW} y2={PAD + plotH} stroke="#999" strokeWidth={1} />
        <text x={W / 2} y={H - 5} fill="#666" fontSize={9} textAnchor="middle">Time (s)</text>
        <text x={10} y={H / 2} fill="#666" fontSize={9} textAnchor="middle" transform={`rotate(-90, 10, ${H / 2})`}>Signal</text>

        {/* Signal traces */}
        {signalComponents.map((sig, idx) => {
          const pathParts: string[] = [];
          for (let i = 0; i < result.timePoints.length; i++) {
            const tp = result.timePoints[i];
            const v = tp.signals.get(sig.id) ?? 0;
            const x = PAD + ((tp.time - tMin) / tRange) * plotW;
            const y = PAD + plotH - ((v - yMin) / totalYRange) * plotH;
            pathParts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
          }
          return (
            <path key={sig.id} d={pathParts.join(' ')} fill="none"
              stroke={colors[idx % colors.length]} strokeWidth={1.5} />
          );
        })}
      </svg>
      <div className="controls-legend">
        {signalComponents.map((sig, idx) => (
          <span key={sig.id} style={{ color: colors[idx % colors.length], marginRight: 12, fontSize: 12 }}>
            ■ {sig.refDes}
          </span>
        ))}
      </div>

      {/* Summary stats */}
      <div className="results-section" style={{ marginTop: '0.5rem' }}>
        <h3>Signal Summary</h3>
        <table className="results-table">
          <thead>
            <tr>
              <th>Signal</th>
              <th>Final Value</th>
              <th>Peak</th>
            </tr>
          </thead>
          <tbody>
            {signalComponents.map(sig => {
              const lastTp = result.timePoints[result.timePoints.length - 1];
              const finalVal = lastTp?.signals.get(sig.id) ?? 0;
              let peak = 0;
              for (const tp of result.timePoints) {
                const v = tp.signals.get(sig.id) ?? 0;
                if (Math.abs(v) > Math.abs(peak)) peak = v;
              }
              return (
                <tr key={sig.id}>
                  <td>{sig.refDes}</td>
                  <td>{finalVal.toFixed(4)}</td>
                  <td>{peak.toFixed(4)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ────────────────────────────────────────────────────────
// DC Results View (existing)
// ────────────────────────────────────────────────────────

const DCResultsView: React.FC = () => {
  const result = useSimulationStore(s => s.result);
  const setActiveTab = useSimulationStore(s => s.setActiveTab);
  const components = useCircuitStore(s => s.components);
  const dc = result?.dc;

  if (!dc) {
    return <div className="results-empty">Run a simulation to see results</div>;
  }

  const hasSteps = result?.steps && result.steps.length > 0;

  const idToRefDes = new Map<string, string>();
  for (const comp of components) {
    idToRefDes.set(comp.id, comp.refDes);
  }

  const voltageEntries = Array.from(dc.nodeVoltages.entries()).sort((a, b) => a[0] - b[0]);
  const currentEntries = Array.from(dc.branchCurrents.entries());

  return (
    <div className="dc-results">
      <div className="results-section">
        <h3>Node Voltages</h3>
        <table className="results-table">
          <thead>
            <tr>
              <th>Node</th>
              <th>Voltage</th>
            </tr>
          </thead>
          <tbody>
            {voltageEntries.map(([nodeId, voltage]) => (
              <tr key={nodeId}>
                <td>{nodeId === 0 ? 'V(GND)' : `V(N${nodeId})`}</td>
                <td>{formatVoltage(voltage)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="results-section">
        <h3>Branch Currents</h3>
        <table className="results-table">
          <thead>
            <tr>
              <th>Branch</th>
              <th>Current</th>
            </tr>
          </thead>
          <tbody>
            {currentEntries.map(([compId, current]) => {
              const ref = idToRefDes.get(compId);
              return (
                <tr key={compId}>
                  <td>{ref ? `I(${ref})` : compId}</td>
                  <td>{formatCurrent(current)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="results-info">
        {dc.converged
          ? `Converged in ${dc.iterations} iteration(s)`
          : 'Warning: Solution did not converge'}
      </div>

      {hasSteps && (
        <div className="steps-banner" onClick={() => setActiveTab('steps')}>
          Step-by-step solution available &rarr;
        </div>
      )}
      {!hasSteps && dc.converged && (
        <div className="steps-info">
          Step-by-step walkthrough is available for basic resistive circuits (R + V + I sources).
        </div>
      )}
    </div>
  );
};

const StepsView: React.FC = () => {
  const result = useSimulationStore(s => s.result);
  const steps = result?.steps;

  if (!steps || steps.length === 0) {
    return (
      <div className="results-empty">
        <p>Step-by-step solution is available for basic resistive circuits (resistors + voltage/current sources).</p>
        <p>Build a simple circuit and run DC analysis to see the solution walkthrough.</p>
      </div>
    );
  }

  return (
    <div className="steps-view">
      {steps.map((step, i) => (
        <StepCard key={i} step={step} index={i} />
      ))}
    </div>
  );
};

interface StepCardProps {
  step: { type: string; title: string; lines: string[]; equations?: string[]; results?: Record<string, number> };
  index: number;
}

const StepCard: React.FC<StepCardProps> = ({ step, index }) => {
  const [expanded, setExpanded] = React.useState(true);

  return (
    <div className={`step-card step-${step.type}`}>
      <div className="step-header" onClick={() => setExpanded(!expanded)}>
        <span className="step-number">Step {index + 1}</span>
        <span className="step-title">{step.title}</span>
        <span className="step-toggle">{expanded ? '▼' : '▶'}</span>
      </div>
      {expanded && (
        <div className="step-body">
          {step.lines.map((line, j) => (
            <div key={j} className="step-line">{line}</div>
          ))}
          {step.equations && step.equations.length > 0 && (
            <div className="step-equations">
              {step.equations.map((eq, j) => (
                <div key={j} className="step-equation">{eq}</div>
              ))}
            </div>
          )}
          {step.results && Object.keys(step.results).length > 0 && (
            <div className="step-results">
              {Object.entries(step.results).map(([key, val]) => (
                <div key={key} className="step-result">
                  <strong>{key}</strong> = {val.toPrecision(4)}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ────────────────────────────────────────────────────────
// Plots View with per-component signal selection
// ────────────────────────────────────────────────────────

const PlotsView: React.FC = () => {
  const result = useSimulationStore(s => s.result);
  const components = useCircuitStore(s => s.components);
  const [plotMode, setPlotMode] = useState<'voltage' | 'current'>('voltage');

  if (!result?.ac && !result?.transient) {
    return (
      <div className="results-empty">
        Run an AC or Transient analysis to see plots.
      </div>
    );
  }

  const idToRefDes = new Map<string, string>();
  for (const comp of components) {
    idToRefDes.set(comp.id, comp.refDes);
  }

  return (
    <div className="plots-container">
      <div className="plot-controls">
        <label>Show:</label>
        <button
          className={`plot-mode-btn ${plotMode === 'voltage' ? 'active' : ''}`}
          onClick={() => setPlotMode('voltage')}
        >
          Voltages
        </button>
        <button
          className={`plot-mode-btn ${plotMode === 'current' ? 'active' : ''}`}
          onClick={() => setPlotMode('current')}
        >
          Currents
        </button>
      </div>

      {result?.ac && (
        <ACPlot result={result.ac} plotMode={plotMode} idToRefDes={idToRefDes} />
      )}
      {result?.transient && (
        <TransientPlot result={result.transient} plotMode={plotMode} idToRefDes={idToRefDes} />
      )}
    </div>
  );
};

interface ACPlotProps {
  result: {
    frequencies: number[];
    points: {
      frequency: number;
      nodeVoltages: Map<number, { real: number; imag: number }>;
      branchCurrents: Map<string, { real: number; imag: number }>;
    }[];
  };
  plotMode: 'voltage' | 'current';
  idToRefDes: Map<string, string>;
}

const ACPlot: React.FC<ACPlotProps> = ({ result, plotMode, idToRefDes }) => {
  const [Plot, setPlot] = React.useState<React.ComponentType<any> | null>(null);

  React.useEffect(() => {
    import('react-plotly.js').then(mod => {
      setPlot(() => mod.default);
    });
  }, []);

  if (!Plot) return <div>Loading plot...</div>;

  const traces: any[] = [];

  if (plotMode === 'voltage') {
    const nodeIds = result.points.length > 0
      ? Array.from(result.points[0].nodeVoltages.keys()).filter(id => id !== 0).sort()
      : [];

    for (const nodeId of nodeIds) {
      const magnitudes = result.points.map(p => {
        const v = p.nodeVoltages.get(nodeId);
        if (!v) return -300;
        const mag = Math.sqrt(v.real ** 2 + v.imag ** 2);
        return 20 * Math.log10(mag + 1e-30);
      });
      const phases = result.points.map(p => {
        const v = p.nodeVoltages.get(nodeId);
        if (!v) return 0;
        return (Math.atan2(v.imag, v.real) * 180) / Math.PI;
      });

      traces.push({
        x: result.frequencies,
        y: magnitudes,
        name: `V(N${nodeId}) mag`,
        type: 'scatter',
        yaxis: 'y',
      });
      traces.push({
        x: result.frequencies,
        y: phases,
        name: `V(N${nodeId}) phase`,
        type: 'scatter',
        yaxis: 'y2',
        line: { dash: 'dot' },
      });
    }
  } else {
    const branchIds = result.points.length > 0
      ? Array.from(result.points[0].branchCurrents.keys())
      : [];

    for (const compId of branchIds) {
      const ref = idToRefDes.get(compId) || compId;
      const magnitudes = result.points.map(p => {
        const c = p.branchCurrents.get(compId);
        if (!c) return -300;
        const mag = Math.sqrt(c.real ** 2 + c.imag ** 2);
        return 20 * Math.log10(mag + 1e-30);
      });
      const phases = result.points.map(p => {
        const c = p.branchCurrents.get(compId);
        if (!c) return 0;
        return (Math.atan2(c.imag, c.real) * 180) / Math.PI;
      });

      traces.push({
        x: result.frequencies,
        y: magnitudes,
        name: `I(${ref}) mag`,
        type: 'scatter',
        yaxis: 'y',
      });
      traces.push({
        x: result.frequencies,
        y: phases,
        name: `I(${ref}) phase`,
        type: 'scatter',
        yaxis: 'y2',
        line: { dash: 'dot' },
      });
    }
  }

  if (traces.length === 0) {
    return <div className="results-empty">No {plotMode === 'voltage' ? 'voltage' : 'current'} data available for AC plot.</div>;
  }

  return (
    <Plot
      data={traces}
      layout={{
        title: plotMode === 'voltage' ? 'Bode Plot - Node Voltages' : 'Bode Plot - Branch Currents',
        xaxis: { type: 'log', title: 'Frequency (Hz)' },
        yaxis: { title: 'Magnitude (dB)', side: 'left' },
        yaxis2: { title: 'Phase (deg)', side: 'right', overlaying: 'y' },
        showlegend: true,
        legend: { x: 0, y: -0.3, orientation: 'h' },
        margin: { t: 40, b: 80, l: 60, r: 60 },
        height: 350,
      }}
      config={{ responsive: true }}
      style={{ width: '100%' }}
    />
  );
};

interface TransientPlotProps {
  result: {
    times: number[];
    points: {
      time: number;
      nodeVoltages: Map<number, number>;
      branchCurrents: Map<string, number>;
    }[];
  };
  plotMode: 'voltage' | 'current';
  idToRefDes: Map<string, string>;
}

const TransientPlot: React.FC<TransientPlotProps> = ({ result, plotMode, idToRefDes }) => {
  const [Plot, setPlot] = React.useState<React.ComponentType<any> | null>(null);

  React.useEffect(() => {
    import('react-plotly.js').then(mod => {
      setPlot(() => mod.default);
    });
  }, []);

  if (!Plot) return <div>Loading plot...</div>;

  const traces: any[] = [];

  if (plotMode === 'voltage') {
    const nodeIds = result.points.length > 0
      ? Array.from(result.points[0].nodeVoltages.keys()).filter(id => id !== 0).sort()
      : [];

    for (const nodeId of nodeIds) {
      traces.push({
        x: result.times,
        y: result.points.map(p => p.nodeVoltages.get(nodeId) || 0),
        name: `V(N${nodeId})`,
        type: 'scatter',
      });
    }
  } else {
    const branchIds = result.points.length > 0
      ? Array.from(result.points[0].branchCurrents.keys())
      : [];

    for (const compId of branchIds) {
      const ref = idToRefDes.get(compId) || compId;
      traces.push({
        x: result.times,
        y: result.points.map(p => p.branchCurrents.get(compId) || 0),
        name: `I(${ref})`,
        type: 'scatter',
      });
    }
  }

  if (traces.length === 0) {
    return <div className="results-empty">No {plotMode === 'voltage' ? 'voltage' : 'current'} data available for transient plot.</div>;
  }

  return (
    <Plot
      data={traces}
      layout={{
        title: plotMode === 'voltage' ? 'Transient - Node Voltages' : 'Transient - Branch Currents',
        xaxis: { title: 'Time (s)' },
        yaxis: { title: plotMode === 'voltage' ? 'Voltage (V)' : 'Current (A)' },
        showlegend: true,
        legend: { x: 0, y: -0.3, orientation: 'h' },
        margin: { t: 40, b: 80, l: 60, r: 60 },
        height: 350,
      }}
      config={{ responsive: true }}
      style={{ width: '100%' }}
    />
  );
};
