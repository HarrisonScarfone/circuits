import { create } from 'zustand';
import type { AnalysisConfig, SimulationResult } from '../../types';

interface SimulationStore {
  analysisConfig: AnalysisConfig;
  result: SimulationResult | null;
  isRunning: boolean;
  error: string | null;
  activeTab: 'results' | 'steps' | 'plots' | 'scope' | 'digital' | 'controls';
  showNodeLabels: boolean;
  digitalViewCycle: number; // which clock cycle to view

  // Actions
  setAnalysisConfig: (config: AnalysisConfig) => void;
  setResult: (result: SimulationResult | null) => void;
  setRunning: (running: boolean) => void;
  setError: (error: string | null) => void;
  setActiveTab: (tab: 'results' | 'steps' | 'plots' | 'scope' | 'digital' | 'controls') => void;
  setShowNodeLabels: (show: boolean) => void;
  setDigitalViewCycle: (cycle: number) => void;
  clearResults: () => void;
}

export const useSimulationStore = create<SimulationStore>((set) => ({
  analysisConfig: { type: 'dc' },
  result: null,
  isRunning: false,
  error: null,
  activeTab: 'results',
  showNodeLabels: false,
  digitalViewCycle: 0,

  setAnalysisConfig: (config) => set({ analysisConfig: config }),
  setResult: (result) => set({ result, isRunning: false }),
  setRunning: (running) => set({ isRunning: running, error: null }),
  setError: (error) => set({ error, isRunning: false }),
  setActiveTab: (tab) => set({ activeTab: tab }),
  setShowNodeLabels: (show) => set({ showNodeLabels: show }),
  setDigitalViewCycle: (cycle) => set({ digitalViewCycle: cycle }),
  clearResults: () => set({ result: null, error: null }),
}));
