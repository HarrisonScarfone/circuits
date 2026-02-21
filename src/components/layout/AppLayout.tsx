import React, { useCallback, useEffect, useRef, useState, lazy, Suspense } from 'react';
import { Toolbar } from './Toolbar';
import { Sidebar } from './Sidebar';
import { SchematicCanvas } from '../schematic/SchematicCanvas';
import { PropertyPanel } from '../panels/PropertyPanel';
import { SimulationPanel } from '../panels/SimulationPanel';
import { TheveninPanel } from '../panels/TheveninPanel';
import { ResultsPanel } from '../panels/ResultsPanel';
import { ProblemPanel } from '../problems/ProblemPanel';
import { ShortcutsPanel } from '../panels/ShortcutsPanel';
import { TutorialOverlay } from '../tutorial/TutorialOverlay';
import { useCircuitStore } from '../../editor/stores/circuitStore';
import { useEditorStore } from '../../editor/stores/editorStore';
import { useSimulationStore } from '../../editor/stores/simulationStore';
import { autoSave, loadAutoSave } from '../../editor/persistence/storage';
import { getComponentDescription } from '../../utils/componentDescriptions';

const LessonListPanel = lazy(() => import('../lessons/LessonListPanel').then(m => ({ default: m.LessonListPanel })));
const LessonPanel = lazy(() => import('../lessons/LessonPanel').then(m => ({ default: m.LessonPanel })));

import type { ComponentInstance, Wire } from '../../types';

const WIRE_EXPLANATION = 'A wire is an ideal conductor that connects two or more points in a circuit with zero resistance. In real life, every wire has some small resistance determined by its material, length, and cross-sectional area (R = ρL/A). For short PCB traces and breadboard jumpers, this resistance is negligible (milliohms). But for long runs, thin traces carrying high current, or precision analog circuits, wire resistance matters and can cause voltage drops (V = IR) along the wire. You can set a non-zero resistance on this wire to model these real-world effects — the simulator will treat it as a resistor in the netlist.';

const ExplainPanel: React.FC<{ selectedIds: string[]; components: ComponentInstance[]; wires: Wire[] }> = ({ selectedIds, components, wires }) => {
  const selectedComponent = components.find(c => selectedIds.includes(c.id));
  const selectedWire = wires.find(w => selectedIds.includes(w.id));

  if (selectedWire && !selectedComponent) {
    const label = (selectedWire.properties?.label as string) || selectedWire.id.slice(0, 8);
    return (
      <div style={{ padding: '1rem', overflow: 'auto' }}>
        <h3 style={{ margin: '0 0 0.5rem 0' }}>Wire — {label}</h3>
        <p style={{ lineHeight: 1.6, margin: 0 }}>{WIRE_EXPLANATION}</p>
      </div>
    );
  }

  if (!selectedComponent) {
    return (
      <div className="panel-empty" style={{ padding: '1rem' }}>
        Select a component or wire on the schematic to see its explanation.
      </div>
    );
  }
  const description = getComponentDescription(selectedComponent.type);
  const displayName = selectedComponent.type.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  return (
    <div style={{ padding: '1rem', overflow: 'auto' }}>
      <h3 style={{ margin: '0 0 0.5rem 0' }}>{selectedComponent.refDes} — {displayName}</h3>
      <p style={{ lineHeight: 1.6, margin: 0 }}>{description}</p>
    </div>
  );
};

export const AppLayout: React.FC = () => {
  const [rightPanel, setRightPanel] = useState<'properties' | 'simulation' | 'thevenin' | 'problems' | 'learn'>('properties');
  const [bottomOpen, setBottomOpen] = useState(false);
  const [bottomMode, setBottomMode] = useState<'results' | 'shortcuts' | 'explain'>('results');
  const [showTutorial, setShowTutorial] = useState(false);
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [rightPanelWidth, setRightPanelWidth] = useState(() => {
    const saved = localStorage.getItem('right-panel-width');
    return saved ? Math.max(200, Math.min(800, parseInt(saved, 10))) : 320;
  });
  const isResizing = useRef(false);
  const isResizingBottom = useRef(false);
  const [bottomPanelHeight, setBottomPanelHeight] = useState(() => {
    const saved = localStorage.getItem('bottom-panel-height');
    return saved ? Math.max(100, Math.min(800, parseInt(saved, 10))) : 250;
  });
  const simResult = useSimulationStore(s => s.result);
  const selectedIds = useEditorStore(s => s.selectedIds);

  // Right panel resize handlers
  const handleResizeStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    isResizing.current = true;
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';

    const onMouseMove = (ev: MouseEvent) => {
      if (!isResizing.current) return;
      const newWidth = window.innerWidth - ev.clientX;
      const clamped = Math.max(200, Math.min(800, newWidth));
      setRightPanelWidth(clamped);
    };

    const onMouseUp = () => {
      isResizing.current = false;
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
      setRightPanelWidth(w => {
        localStorage.setItem('right-panel-width', String(w));
        return w;
      });
    };

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  }, []);

  // Bottom panel resize handler
  const handleBottomResizeStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    isResizingBottom.current = true;
    document.body.style.cursor = 'row-resize';
    document.body.style.userSelect = 'none';
    const startY = e.clientY;
    const startH = bottomPanelHeight;

    const onMouseMove = (ev: MouseEvent) => {
      if (!isResizingBottom.current) return;
      const delta = startY - ev.clientY;
      const newHeight = Math.max(100, Math.min(800, startH + delta));
      setBottomPanelHeight(newHeight);
    };

    const onMouseUp = () => {
      isResizingBottom.current = false;
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
      setBottomPanelHeight(h => {
        localStorage.setItem('bottom-panel-height', String(h));
        return h;
      });
    };

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  }, [bottomPanelHeight]);

  // Tutorial is now triggered manually via the "Intro" toolbar button.
  // No auto-show on first visit.

  // Auto-expand bottom panel when simulation results arrive
  useEffect(() => {
    if (simResult) {
      setBottomMode('results');
      setBottomOpen(true);
    }
  }, [simResult]);

  // Auto-switch to Properties tab when a component is selected
  const circuitComponents = useCircuitStore(s => s.components);
  useEffect(() => {
    if (selectedIds.length > 0) {
      const hasComponent = selectedIds.some(id =>
        circuitComponents.some(c => c.id === id)
      );
      if (hasComponent) {
        setRightPanel('properties');
      }
    }
  }, [selectedIds, circuitComponents]);

  const components = useCircuitStore(s => s.components);
  const wires = useCircuitStore(s => s.wires);
  const loadCircuit = useCircuitStore(s => s.loadCircuit);

  // Auto-save on changes
  useEffect(() => {
    const timer = setTimeout(() => {
      autoSave({ components, wires });
    }, 1000);
    return () => clearTimeout(timer);
  }, [components, wires]);

  // Load auto-save on mount
  useEffect(() => {
    const saved = loadAutoSave();
    if (saved && (saved.components.length > 0 || saved.wires.length > 0)) {
      loadCircuit(saved);
    }
  }, []);

  return (
    <div className="app-layout">
      <Toolbar
        onStartTutorial={() => setShowTutorial(true)}
        onShowShortcuts={() => { setBottomMode('shortcuts'); setBottomOpen(true); }}
        onShowExplain={() => { setBottomMode('explain'); setBottomOpen(true); }}
      />
      <div className="app-body">
        <Sidebar />
        <div className="app-center">
          <div className="canvas-container" data-tutorial="bottom-panel-area" style={{ flex: '1 1 auto', minHeight: 100 }}>
            <SchematicCanvas />
          </div>
          {bottomOpen && (
            <div className="bottom-panel" style={{ height: bottomPanelHeight, flex: 'none' }}>
              <div
                className="bottom-panel-resize-handle"
                onMouseDown={handleBottomResizeStart}
              />
              <div className="bottom-panel-header">
                <div className="bottom-panel-tabs">
                  <button
                    className={`bottom-tab-btn ${bottomMode === 'results' ? 'active' : ''}`}
                    onClick={() => setBottomMode('results')}
                  >
                    Results
                  </button>
                  <button
                    className={`bottom-tab-btn ${bottomMode === 'explain' ? 'active' : ''}`}
                    onClick={() => setBottomMode('explain')}
                  >
                    Explain
                  </button>
                  <button
                    className={`bottom-tab-btn ${bottomMode === 'shortcuts' ? 'active' : ''}`}
                    onClick={() => setBottomMode('shortcuts')}
                  >
                    Shortcuts
                  </button>
                </div>
                <button className="close-btn" onClick={() => setBottomOpen(false)}>×</button>
              </div>
              {bottomMode === 'results' && <ResultsPanel />}
              {bottomMode === 'shortcuts' && <ShortcutsPanel />}
              {bottomMode === 'explain' && (
                <ExplainPanel selectedIds={selectedIds} components={circuitComponents} wires={wires} />
              )}
            </div>
          )}
          {!bottomOpen && (
            <button className="show-results-btn" onClick={() => setBottomOpen(true)}>
              Show Results ▲
            </button>
          )}
        </div>
        <div
          className="right-panel-resize-handle"
          onMouseDown={handleResizeStart}
        />
        <div className="right-panel" data-tutorial="right-panel" style={{ width: rightPanelWidth }}>
          <div className="right-panel-tabs">
            <button
              className={`tab-btn ${rightPanel === 'properties' ? 'active' : ''}`}
              onClick={() => setRightPanel('properties')}
            >
              Properties
            </button>
            <button
              className={`tab-btn ${rightPanel === 'simulation' ? 'active' : ''}`}
              onClick={() => setRightPanel('simulation')}
              data-tutorial="sim-tab"
            >
              Simulate
            </button>
            <button
              className={`tab-btn ${rightPanel === 'thevenin' ? 'active' : ''}`}
              onClick={() => setRightPanel('thevenin')}
            >
              Thevenin
            </button>
            <button
              className={`tab-btn ${rightPanel === 'problems' ? 'active' : ''}`}
              onClick={() => setRightPanel('problems')}
            >
              Practice
            </button>
            <button
              className={`tab-btn ${rightPanel === 'learn' ? 'active' : ''}`}
              onClick={() => setRightPanel('learn')}
            >
              Learn
            </button>
          </div>
          {rightPanel === 'properties' && <PropertyPanel />}
          {rightPanel === 'simulation' && <SimulationPanel />}
          {rightPanel === 'thevenin' && <TheveninPanel />}
          {rightPanel === 'problems' && <ProblemPanel />}
          {rightPanel === 'learn' && (
            <Suspense fallback={<div className="panel-empty">Loading...</div>}>
              {activeLessonId ? (
                <LessonPanel
                  lessonId={activeLessonId}
                  onBack={() => setActiveLessonId(null)}
                />
              ) : (
                <LessonListPanel onSelectLesson={setActiveLessonId} />
              )}
            </Suspense>
          )}
        </div>
      </div>

      {showTutorial && (
        <TutorialOverlay onClose={() => {
          setShowTutorial(false);
          localStorage.setItem('circuit-sim-tutorial-seen', '1');
        }} />
      )}
    </div>
  );
};
