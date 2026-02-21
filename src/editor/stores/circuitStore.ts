import { create } from 'zustand';
import { enableMapSet, produce } from 'immer';
import { v4 as uuidv4 } from 'uuid';
import type { CircuitState, ComponentInstance, ComponentType, Point } from '../../types';
import { getTemplate } from '../symbols/registry';
import { getPinWorldPosition } from '../geometry/grid';

enableMapSet();

interface RefDesCounters {
  [prefix: string]: number;
}

interface CircuitStore extends CircuitState {
  refDesCounters: RefDesCounters;

  // History for undo/redo
  history: CircuitState[];
  historyIndex: number;

  // Actions
  addComponent: (type: ComponentType, refDesPrefix: string, position: Point, rotation: number, properties: Record<string, number | string>) => string;
  removeComponent: (id: string) => void;
  updateComponentPosition: (id: string, position: Point) => void;
  updateComponentRotation: (id: string, rotation: number) => void;
  updateComponentProperty: (id: string, key: string, value: number | string) => void;
  updateComponentFlip: (id: string, flipped: boolean) => void;

  addWire: (points: Point[]) => string;
  removeWire: (id: string) => void;
  updateWireProperty: (id: string, key: string, value: number | string) => void;

  removeItems: (ids: string[]) => void;
  moveItems: (ids: string[], delta: Point) => void;

  // Undo/redo
  pushHistory: () => void;
  undo: () => void;
  redo: () => void;

  // Bulk
  loadCircuit: (state: CircuitState) => void;
  clear: () => void;

  // Snapshot for save
  getCircuitState: () => CircuitState;
}

const initialState: CircuitState = {
  components: [],
  wires: [],
};

export const useCircuitStore = create<CircuitStore>((set, get) => ({
  ...initialState,
  refDesCounters: {},
  history: [initialState],
  historyIndex: 0,

  pushHistory: () => {
    set(produce((state: CircuitStore) => {
      const snapshot: CircuitState = {
        components: JSON.parse(JSON.stringify(state.components)),
        wires: JSON.parse(JSON.stringify(state.wires)),
      };
      // Truncate future history
      state.history = state.history.slice(0, state.historyIndex + 1);
      state.history.push(snapshot);
      state.historyIndex = state.history.length - 1;
      // Limit history size
      if (state.history.length > 100) {
        state.history.shift();
        state.historyIndex--;
      }
    }));
  },

  undo: () => {
    const { historyIndex, history } = get();
    if (historyIndex > 0) {
      const prev = history[historyIndex - 1];
      set({
        components: JSON.parse(JSON.stringify(prev.components)),
        wires: JSON.parse(JSON.stringify(prev.wires)),
        historyIndex: historyIndex - 1,
      });
    }
  },

  redo: () => {
    const { historyIndex, history } = get();
    if (historyIndex < history.length - 1) {
      const next = history[historyIndex + 1];
      set({
        components: JSON.parse(JSON.stringify(next.components)),
        wires: JSON.parse(JSON.stringify(next.wires)),
        historyIndex: historyIndex + 1,
      });
    }
  },

  addComponent: (type, refDesPrefix, position, rotation, properties) => {
    const id = uuidv4();
    let refNum: number;

    set(produce((state: CircuitStore) => {
      const current = state.refDesCounters[refDesPrefix] || 0;
      refNum = current + 1;
      state.refDesCounters[refDesPrefix] = refNum;

      const comp: ComponentInstance = {
        id,
        type,
        refDes: `${refDesPrefix}${refNum}`,
        position: { ...position },
        rotation,
        properties: { ...properties },
      };
      state.components.push(comp);
    }));

    get().pushHistory();
    return id;
  },

  removeComponent: (id) => {
    set(produce((state: CircuitStore) => {
      state.components = state.components.filter(c => c.id !== id);
    }));
    get().pushHistory();
  },

  updateComponentPosition: (id, position) => {
    set(produce((state: CircuitStore) => {
      const comp = state.components.find(c => c.id === id);
      if (comp) {
        comp.position = { ...position };
      }
    }));
  },

  updateComponentRotation: (id, rotation) => {
    set(produce((state: CircuitStore) => {
      const comp = state.components.find(c => c.id === id);
      if (comp) {
        comp.rotation = rotation;
      }
    }));
    get().pushHistory();
  },

  updateComponentProperty: (id, key, value) => {
    set(produce((state: CircuitStore) => {
      const comp = state.components.find(c => c.id === id);
      if (comp) {
        comp.properties[key] = value;
      }
    }));
    get().pushHistory();
  },

  updateComponentFlip: (id, flipped) => {
    set(produce((state: CircuitStore) => {
      const comp = state.components.find(c => c.id === id);
      if (comp) {
        comp.flipped = flipped;
      }
    }));
    get().pushHistory();
  },

  addWire: (points) => {
    const id = uuidv4();
    set(produce((state: CircuitStore) => {
      state.wires.push({ id, points: points.map(p => ({ ...p })) });
    }));
    get().pushHistory();
    return id;
  },

  removeWire: (id) => {
    set(produce((state: CircuitStore) => {
      state.wires = state.wires.filter(w => w.id !== id);
    }));
    get().pushHistory();
  },

  updateWireProperty: (id, key, value) => {
    set(produce((state: CircuitStore) => {
      const wire = state.wires.find(w => w.id === id);
      if (wire) {
        if (!wire.properties) wire.properties = {};
        wire.properties[key] = value;
      }
    }));
    get().pushHistory();
  },

  removeItems: (ids) => {
    set(produce((state: CircuitStore) => {
      const idSet = new Set(ids);
      state.components = state.components.filter(c => !idSet.has(c.id));
      state.wires = state.wires.filter(w => !idSet.has(w.id));
    }));
    get().pushHistory();
  },

  moveItems: (ids, delta) => {
    set(produce((state: CircuitStore) => {
      const idSet = new Set(ids);

      // Collect pin positions of selected components BEFORE moving
      const pinPositions: { x: number; y: number }[] = [];
      for (const comp of state.components) {
        if (!idSet.has(comp.id)) continue;
        try {
          const template = getTemplate(comp.type);
          for (const pin of template.pins) {
            const pos = getPinWorldPosition(
              comp.position, pin.offset, comp.rotation,
              template.symbol.width, template.symbol.height, comp.flipped
            );
            pinPositions.push(pos);
          }
        } catch { /* skip if template not found */ }
      }

      // Move selected components
      for (const comp of state.components) {
        if (idSet.has(comp.id)) {
          comp.position.x += delta.x;
          comp.position.y += delta.y;
        }
      }

      // Move selected wires
      for (const wire of state.wires) {
        if (idSet.has(wire.id)) {
          for (const pt of wire.points) {
            pt.x += delta.x;
            pt.y += delta.y;
          }
        }
      }

      // Wire stretching: move endpoints of UNSELECTED wires that match pin positions
      if (pinPositions.length > 0) {
        const pinKeys = new Set<string>();
        for (const pos of pinPositions) {
          pinKeys.add(`${Math.round(pos.x * 100)},${Math.round(pos.y * 100)}`);
        }

        for (const wire of state.wires) {
          if (idSet.has(wire.id)) continue; // skip selected wires
          for (const pt of wire.points) {
            const key = `${Math.round(pt.x * 100)},${Math.round(pt.y * 100)}`;
            if (pinKeys.has(key)) {
              pt.x += delta.x;
              pt.y += delta.y;
            }
          }
        }
      }
    }));
  },

  loadCircuit: (circuitState) => {
    // Rebuild refDes counters
    const counters: RefDesCounters = {};
    for (const comp of circuitState.components) {
      const match = comp.refDes.match(/^([A-Z]+)(\d+)$/);
      if (match) {
        const prefix = match[1];
        const num = parseInt(match[2]);
        counters[prefix] = Math.max(counters[prefix] || 0, num);
      }
    }

    set({
      components: JSON.parse(JSON.stringify(circuitState.components)),
      wires: JSON.parse(JSON.stringify(circuitState.wires)),
      refDesCounters: counters,
      history: [circuitState],
      historyIndex: 0,
    });
  },

  clear: () => {
    set({
      components: [],
      wires: [],
      refDesCounters: {},
      history: [initialState],
      historyIndex: 0,
    });
  },

  getCircuitState: () => {
    const { components, wires } = get();
    return { components, wires };
  },
}));
