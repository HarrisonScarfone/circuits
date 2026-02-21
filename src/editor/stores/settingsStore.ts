import { create } from 'zustand';

interface SettingsStore {
  wireResistance: number;
  setWireResistance: (value: number) => void;
}

export const useSettingsStore = create<SettingsStore>((set) => ({
  wireResistance: 0,
  setWireResistance: (value) => set({ wireResistance: Math.max(0, value) }),
}));
