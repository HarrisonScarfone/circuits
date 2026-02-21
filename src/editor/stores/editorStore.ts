import { create } from 'zustand';
import type { ComponentType, EditorMode, Point } from '../../types';

interface EditorStore {
  mode: EditorMode;
  placingType: ComponentType | null;
  placingRotation: number;
  selectedIds: string[];
  ghostPosition: Point | null;
  wirePoints: Point[];
  zoom: number;
  panOffset: Point;
  gridSize: number;
  showGrid: boolean;
  showValues: boolean;
  markingUnknown: boolean;

  // Actions
  setMode: (mode: EditorMode) => void;
  startPlacing: (type: ComponentType) => void;
  cancelPlacing: () => void;
  rotatePlacing: () => void;
  setGhostPosition: (pos: Point | null) => void;

  // Wire drawing
  addWirePoint: (point: Point) => void;
  clearWirePoints: () => void;

  // Selection
  select: (id: string) => void;
  toggleSelect: (id: string) => void;
  selectMultiple: (ids: string[]) => void;
  clearSelection: () => void;
  isSelected: (id: string) => boolean;

  // Viewport
  setZoom: (zoom: number) => void;
  zoomIn: () => void;
  zoomOut: () => void;
  zoomToFit: () => void;
  setPanOffset: (offset: Point) => void;
  setGridSize: (size: number) => void;
  toggleGrid: () => void;
  toggleValues: () => void;
  toggleMarkingUnknown: () => void;
}

const ZOOM_MIN = 5;
const ZOOM_MAX = 100;
const ZOOM_STEP = 1.15;

export const useEditorStore = create<EditorStore>((set, get) => ({
  mode: 'select',
  placingType: null,
  placingRotation: 0,
  selectedIds: [],
  ghostPosition: null,
  wirePoints: [],
  zoom: 20, // pixels per grid unit
  panOffset: { x: 400, y: 300 },
  gridSize: 1,
  showGrid: true,
  showValues: true,
  markingUnknown: false,

  setMode: (mode) => {
    set({
      mode,
      placingType: mode === 'place' ? get().placingType : null,
      wirePoints: mode === 'wire' ? [] : get().wirePoints,
      ghostPosition: null,
    });
  },

  startPlacing: (type) => {
    set({
      mode: 'place',
      placingType: type,
      placingRotation: 0,
      ghostPosition: null,
    });
  },

  cancelPlacing: () => {
    set({
      mode: 'select',
      placingType: null,
      ghostPosition: null,
      wirePoints: [],
    });
  },

  rotatePlacing: () => {
    set({ placingRotation: (get().placingRotation + 90) % 360 });
  },

  setGhostPosition: (pos) => {
    set({ ghostPosition: pos });
  },

  addWirePoint: (point) => {
    set({ wirePoints: [...get().wirePoints, point] });
  },

  clearWirePoints: () => {
    set({ wirePoints: [] });
  },

  select: (id) => {
    set({ selectedIds: [id] });
  },

  toggleSelect: (id) => {
    const current = get().selectedIds;
    if (current.includes(id)) {
      set({ selectedIds: current.filter(i => i !== id) });
    } else {
      set({ selectedIds: [...current, id] });
    }
  },

  selectMultiple: (ids) => {
    set({ selectedIds: ids });
  },

  clearSelection: () => {
    set({ selectedIds: [] });
  },

  isSelected: (id) => {
    return get().selectedIds.includes(id);
  },

  setZoom: (zoom) => {
    set({ zoom: Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, zoom)) });
  },

  zoomIn: () => {
    const current = get().zoom;
    set({ zoom: Math.min(ZOOM_MAX, current * ZOOM_STEP) });
  },

  zoomOut: () => {
    const current = get().zoom;
    set({ zoom: Math.max(ZOOM_MIN, current / ZOOM_STEP) });
  },

  zoomToFit: () => {
    // Will be implemented with canvas dimensions
    set({ zoom: 20, panOffset: { x: 400, y: 300 } });
  },

  setPanOffset: (offset) => {
    set({ panOffset: offset });
  },

  setGridSize: (size) => {
    set({ gridSize: size });
  },

  toggleGrid: () => {
    set({ showGrid: !get().showGrid });
  },

  toggleValues: () => {
    set({ showValues: !get().showValues });
  },

  toggleMarkingUnknown: () => {
    const current = get().markingUnknown;
    set({
      markingUnknown: !current,
      mode: !current ? 'select' : get().mode,
    });
  },
}));
