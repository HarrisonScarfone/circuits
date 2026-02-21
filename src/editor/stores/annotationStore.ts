import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import type { Point, UnknownMarker } from '../../types';

interface AnnotationStore {
  markers: UnknownMarker[];
  addMarker: (position: Point, label?: string) => string;
  removeMarker: (id: string) => void;
  updateMarkerLabel: (id: string, label: string) => void;
  clearMarkers: () => void;
}

export const useAnnotationStore = create<AnnotationStore>((set, get) => ({
  markers: [],

  addMarker: (position, label = '?') => {
    const id = uuidv4();
    set({ markers: [...get().markers, { id, position, label }] });
    return id;
  },

  removeMarker: (id) => {
    set({ markers: get().markers.filter(m => m.id !== id) });
  },

  updateMarkerLabel: (id, label) => {
    set({
      markers: get().markers.map(m =>
        m.id === id ? { ...m, label } : m
      ),
    });
  },

  clearMarkers: () => {
    set({ markers: [] });
  },
}));
