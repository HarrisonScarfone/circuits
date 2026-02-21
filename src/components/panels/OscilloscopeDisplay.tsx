import React, { useMemo } from 'react';
import { useSimulationStore } from '../../editor/stores/simulationStore';
import { useCircuitStore } from '../../editor/stores/circuitStore';
import { extractNetlist } from '../../editor/netlist/extractor';
import { getTemplate } from '../../editor/symbols/registry';
import { getPinWorldPosition } from '../../editor/geometry/grid';
import type { ComponentInstance, TransientResult } from '../../types';

/**
 * Find which netlist node a given component pin is connected to.
 */
function findNodeForPin(
  comp: ComponentInstance,
  pinName: string,
  circuit: { components: ComponentInstance[]; wires: { id: string; points: { x: number; y: number }[] }[] },
): number | null {
  try {
    const template = getTemplate(comp.type);
    const pin = template.pins.find(p => p.name === pinName);
    if (!pin) return null;
    const pos = getPinWorldPosition(
      comp.position, pin.offset, comp.rotation,
      template.symbol.width, template.symbol.height, comp.flipped
    );
    // Extract netlist and find which node this position belongs to
    const netlist = extractNetlist(circuit, 1, 0);
    for (const node of netlist.nodes) {
      for (const cp of node.connectedPins) {
        // Check if any pin at this node matches our position
        const otherComp = circuit.components.find(c => c.id === cp.componentId);
        if (!otherComp) continue;
        try {
          const otherTemplate = getTemplate(otherComp.type);
          const otherPin = otherTemplate.pins.find(p => p.name === cp.pinName);
          if (!otherPin) continue;
          const otherPos = getPinWorldPosition(
            otherComp.position, otherPin.offset, otherComp.rotation,
            otherTemplate.symbol.width, otherTemplate.symbol.height, otherComp.flipped
          );
          if (Math.abs(otherPos.x - pos.x) < 0.01 && Math.abs(otherPos.y - pos.y) < 0.01) {
            return node.id;
          }
        } catch { /* skip */ }
      }
    }
  } catch { /* skip */ }
  return null;
}

interface ScopeChannel {
  label: string;
  color: string;
  nodePos: number | null;
  nodeNeg: number | null;
  voltsDiv: number;
}

export const OscilloscopeDisplay: React.FC = () => {
  const result = useSimulationStore(s => s.result);
  const components = useCircuitStore(s => s.components);
  const wires = useCircuitStore(s => s.wires);

  const oscilloscopes = useMemo(
    () => components.filter(c => c.type === 'oscilloscope'),
    [components]
  );

  const circuit = useMemo(() => ({ components, wires }), [components, wires]);

  // Get channel info for each oscilloscope
  const channels = useMemo(() => {
    const chs: ScopeChannel[] = [];
    for (const osc of oscilloscopes) {
      const ch1On = osc.properties.ch1Enabled !== 0 && osc.properties.ch1Enabled !== '0';
      const ch2On = osc.properties.ch2Enabled !== 0 && osc.properties.ch2Enabled !== '0';
      if (ch1On) {
        chs.push({
          label: `${osc.refDes} CH1`,
          color: '#FFD600',
          nodePos: findNodeForPin(osc, 'ch1_pos', circuit),
          nodeNeg: findNodeForPin(osc, 'ch1_neg', circuit),
          voltsDiv: (osc.properties.ch1VoltsDiv as number) || 1,
        });
      }
      if (ch2On) {
        chs.push({
          label: `${osc.refDes} CH2`,
          color: '#00E5FF',
          nodePos: findNodeForPin(osc, 'ch2_pos', circuit),
          nodeNeg: findNodeForPin(osc, 'ch2_neg', circuit),
          voltsDiv: (osc.properties.ch2VoltsDiv as number) || 1,
        });
      }
    }
    return chs;
  }, [oscilloscopes, circuit]);

  if (oscilloscopes.length === 0) {
    return (
      <div className="scope-display">
        <div className="scope-empty">
          Place an oscilloscope in your circuit and run a transient simulation to see waveforms.
        </div>
      </div>
    );
  }

  const transient = result?.transient;
  if (!transient || transient.points.length === 0) {
    return (
      <div className="scope-display">
        <div className="scope-empty">
          Run a transient simulation to see oscilloscope waveforms.
          <br />
          Set analysis type to "Transient" in the Simulation panel.
        </div>
      </div>
    );
  }

  return (
    <div className="scope-display">
      <div className="scope-screen">
        <ScopeCanvas transient={transient} channels={channels} />
      </div>
      <div className="scope-legend">
        {channels.map((ch, i) => (
          <span key={i} className="scope-legend-item" style={{ color: ch.color }}>
            {ch.label}: {ch.voltsDiv}V/div
            {ch.nodePos !== null ? ` (N${ch.nodePos}` : ' (NC'}
            {ch.nodeNeg !== null ? `-N${ch.nodeNeg})` : ')'}
          </span>
        ))}
      </div>
    </div>
  );
};

const ScopeCanvas: React.FC<{
  transient: TransientResult;
  channels: ScopeChannel[];
}> = ({ transient, channels }) => {
  const W = 600;
  const H = 300;
  const PAD = 10;
  const plotW = W - 2 * PAD;
  const plotH = H - 2 * PAD;

  const times = transient.times;
  const tMin = times[0];
  const tMax = times[times.length - 1];
  const tRange = tMax - tMin || 1;

  // Determine voltage range from all channels
  let vMax = 1;
  for (const ch of channels) {
    for (const pt of transient.points) {
      const vPos = ch.nodePos !== null ? (pt.nodeVoltages.get(ch.nodePos) ?? 0) : 0;
      const vNeg = ch.nodeNeg !== null ? (pt.nodeVoltages.get(ch.nodeNeg) ?? 0) : 0;
      const v = Math.abs(vPos - vNeg);
      if (v > vMax) vMax = v;
    }
  }
  // Round up to a nice volts/div
  const totalDivs = 4;
  const autoVoltsDiv = Math.ceil(vMax / totalDivs * 10) / 10;

  function buildPath(ch: ScopeChannel): string {
    const effectiveVDiv = ch.voltsDiv || autoVoltsDiv;
    const vRange = effectiveVDiv * totalDivs * 2; // +/- range
    const parts: string[] = [];
    for (let i = 0; i < transient.points.length; i++) {
      const pt = transient.points[i];
      const vPos = ch.nodePos !== null ? (pt.nodeVoltages.get(ch.nodePos) ?? 0) : 0;
      const vNeg = ch.nodeNeg !== null ? (pt.nodeVoltages.get(ch.nodeNeg) ?? 0) : 0;
      const v = vPos - vNeg;
      const x = PAD + ((pt.time - tMin) / tRange) * plotW;
      const y = PAD + plotH / 2 - (v / vRange) * plotH;
      const clamped = Math.max(PAD, Math.min(PAD + plotH, y));
      parts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${clamped.toFixed(1)}`);
    }
    return parts.join(' ');
  }

  // Grid lines
  const gridLines: React.ReactNode[] = [];
  for (let i = 0; i <= 8; i++) {
    const x = PAD + (i / 8) * plotW;
    gridLines.push(
      <line key={`v${i}`} x1={x} y1={PAD} x2={x} y2={PAD + plotH}
        stroke="#2E7D32" strokeWidth={0.5} opacity={0.4} />
    );
  }
  for (let i = 0; i <= 8; i++) {
    const y = PAD + (i / 8) * plotH;
    gridLines.push(
      <line key={`h${i}`} x1={PAD} y1={y} x2={PAD + plotW} y2={y}
        stroke="#2E7D32" strokeWidth={0.5} opacity={0.4} />
    );
  }

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="scope-svg">
      {/* Background */}
      <rect x={0} y={0} width={W} height={H} fill="#0a1a0a" rx={4} />
      {/* Grid */}
      {gridLines}
      {/* Center line */}
      <line x1={PAD} y1={PAD + plotH / 2} x2={PAD + plotW} y2={PAD + plotH / 2}
        stroke="#2E7D32" strokeWidth={1} opacity={0.6} />
      {/* Channel waveforms */}
      {channels.map((ch, i) => (
        <path key={i} d={buildPath(ch)} fill="none" stroke={ch.color}
          strokeWidth={1.5} opacity={0.9} />
      ))}
      {/* Time axis label */}
      <text x={W / 2} y={H - 1} fill="#4CAF50" fontSize={10} textAnchor="middle">
        {((tMax - tMin) * 1000).toFixed(2)} ms total
      </text>
    </svg>
  );
};
