// ============================================================
// Digital Logic Simulation Engine
// ============================================================
//
// Simulates combinational and sequential digital circuits by:
//   1. Building a connectivity graph from component pins and wires
//   2. Assigning logic levels from inputs, clocks, and ground
//   3. Propagating levels through gates until stable
//   4. Updating sequential element state on clock edges
//   5. Repeating for each requested clock cycle

import type {
  ComponentInstance,
  Wire,
  DigitalAnalysisConfig,
  DigitalResult,
  DigitalState,
  LogicLevel,
  ComponentType,
  Point,
} from '../../types';
import { getTemplate } from '../../editor/symbols/registry';
import { getPinWorldPosition } from '../../editor/geometry/grid';

// ---- Internal types ----

/** Uniquely identifies a single pin on a placed component. */
interface PinRef {
  componentId: string;
  pinName: string;
}

/** A connectivity node: a set of pins that share the same electrical point. */
interface NetNode {
  id: number;
  pins: PinRef[];
}

/** Flip-flop / latch internal memory. */
interface SequentialState {
  Q: LogicLevel;
  Qn: LogicLevel;
  prevCLK: LogicLevel; // for edge detection
  // Extended fields for multi-bit components (register, counter, shift register)
  Q0?: LogicLevel;
  Q1?: LogicLevel;
  Q2?: LogicLevel;
  Q3?: LogicLevel;
  count?: number;
  [key: string]: LogicLevel | number | undefined;
}

// ---- Constants ----

const UNKNOWN: LogicLevel = -1;
const LOW: LogicLevel = 0;
const HIGH: LogicLevel = 1;
const MAX_PROPAGATION_ITERATIONS = 100;
const SPATIAL_PRECISION = 100; // round to 1/100

// ---- Spatial key helper ----

/**
 * Create a string key from a world-space coordinate, rounding to the nearest
 * 0.01 so that floating-point noise does not break connectivity.
 */
function spatialKey(p: Point): string {
  const rx = Math.round(p.x * SPATIAL_PRECISION) / SPATIAL_PRECISION;
  const ry = Math.round(p.y * SPATIAL_PRECISION) / SPATIAL_PRECISION;
  return `${rx},${ry}`;
}

// ---- Union-Find for building net groups ----

class UnionFind {
  private parent: Map<string, string> = new Map();
  private rank: Map<string, number> = new Map();

  find(x: string): string {
    if (!this.parent.has(x)) {
      this.parent.set(x, x);
      this.rank.set(x, 0);
    }
    let root = x;
    while (this.parent.get(root) !== root) {
      root = this.parent.get(root)!;
    }
    // Path compression
    let curr = x;
    while (curr !== root) {
      const next = this.parent.get(curr)!;
      this.parent.set(curr, root);
      curr = next;
    }
    return root;
  }

  union(a: string, b: string): void {
    const ra = this.find(a);
    const rb = this.find(b);
    if (ra === rb) return;
    const rankA = this.rank.get(ra)!;
    const rankB = this.rank.get(rb)!;
    if (rankA < rankB) {
      this.parent.set(ra, rb);
    } else if (rankA > rankB) {
      this.parent.set(rb, ra);
    } else {
      this.parent.set(rb, ra);
      this.rank.set(ra, rankA + 1);
    }
  }

  /** Return all groups as arrays of member keys. */
  groups(): Map<string, string[]> {
    const result = new Map<string, string[]>();
    for (const key of this.parent.keys()) {
      const root = this.find(key);
      if (!result.has(root)) result.set(root, []);
      result.get(root)!.push(key);
    }
    return result;
  }
}

// ---- Netlist builder ----

interface BuildResult {
  nodes: NetNode[];
  pinToNode: Map<string, number>; // "componentId:pinName" -> nodeId
  groundNodeIds: Set<number>;
}

/**
 * Build a digital netlist by finding which pins and wire endpoints share the
 * same spatial location, then merging connected groups into numbered nodes.
 */
function buildNetlist(
  components: ComponentInstance[],
  wires: Wire[],
): BuildResult {
  const uf = new UnionFind();

  // Map from spatial key to the list of pin-ref keys ("compId:pinName") at that point
  const spatialToPinKeys = new Map<string, string[]>();

  // Compute world position for every pin on every component
  for (const comp of components) {
    const template = getTemplate(comp.type);
    for (const pinDef of template.pins) {
      const worldPos = getPinWorldPosition(
        comp.position,
        pinDef.offset,
        comp.rotation,
        template.symbol.width,
        template.symbol.height,
        comp.flipped,
      );
      const pinKey = `${comp.id}:${pinDef.name}`;
      const sk = spatialKey(worldPos);

      if (!spatialToPinKeys.has(sk)) spatialToPinKeys.set(sk, []);
      spatialToPinKeys.get(sk)!.push(pinKey);

      // Ensure the pin key exists in the union-find
      uf.find(pinKey);
    }
  }

  // Merge all pins that share the same spatial key
  for (const [, keys] of spatialToPinKeys) {
    for (let i = 1; i < keys.length; i++) {
      uf.union(keys[0], keys[i]);
    }
  }

  // Process wires: each wire segment endpoint connects to any pin at the same
  // spatial location, and consecutive points on a wire are connected to each other.
  // We use synthetic keys for wire points that don't coincide with pins.
  let wirePointCounter = 0;
  for (const wire of wires) {
    const wireKeys: string[] = [];
    for (const pt of wire.points) {
      const sk = spatialKey(pt);
      // Check if any pins exist at this spatial location
      const existingPins = spatialToPinKeys.get(sk);
      let representativeKey: string;
      if (existingPins && existingPins.length > 0) {
        representativeKey = existingPins[0];
      } else {
        // Create a synthetic key for this wire point
        representativeKey = `__wire_${wirePointCounter++}`;
        uf.find(representativeKey);
        // Register so future wire points can find it
        if (!spatialToPinKeys.has(sk)) spatialToPinKeys.set(sk, []);
        spatialToPinKeys.get(sk)!.push(representativeKey);
      }
      wireKeys.push(representativeKey);
    }
    // Connect consecutive wire points
    for (let i = 1; i < wireKeys.length; i++) {
      uf.union(wireKeys[i - 1], wireKeys[i]);
    }
    // Also merge all pins at each wire point location with the wire key
    for (const pt of wire.points) {
      const sk = spatialKey(pt);
      const keys = spatialToPinKeys.get(sk);
      if (keys && keys.length > 1) {
        for (let i = 1; i < keys.length; i++) {
          uf.union(keys[0], keys[i]);
        }
      }
    }
  }

  // Build node groups
  const groups = uf.groups();
  const nodes: NetNode[] = [];
  const pinToNode = new Map<string, number>();
  const groundNodeIds = new Set<number>();
  let nextNodeId = 0;

  for (const [, members] of groups) {
    const nodeId = nextNodeId++;
    const pins: PinRef[] = [];
    for (const memberKey of members) {
      if (memberKey.startsWith('__wire_')) continue; // skip synthetic wire keys
      const sepIdx = memberKey.indexOf(':');
      if (sepIdx === -1) continue;
      const componentId = memberKey.substring(0, sepIdx);
      const pinName = memberKey.substring(sepIdx + 1);
      pins.push({ componentId, pinName });
      pinToNode.set(memberKey, nodeId);
    }
    nodes.push({ id: nodeId, pins });
  }

  // Identify ground nodes: any node connected to a ground component's pin
  for (const comp of components) {
    if (comp.type === 'ground') {
      const template = getTemplate(comp.type);
      for (const pinDef of template.pins) {
        const pinKey = `${comp.id}:${pinDef.name}`;
        const nodeId = pinToNode.get(pinKey);
        if (nodeId !== undefined) {
          groundNodeIds.add(nodeId);
        }
      }
    }
  }

  return { nodes, pinToNode, groundNodeIds };
}

// ---- Helper: resolve a component pin's current node logic level ----

function getPinLevel(
  compId: string,
  pinName: string,
  pinToNode: Map<string, number>,
  nodeStates: Map<number, LogicLevel>,
): LogicLevel {
  const nodeId = pinToNode.get(`${compId}:${pinName}`);
  if (nodeId === undefined) return UNKNOWN;
  return nodeStates.get(nodeId) ?? UNKNOWN;
}

function setPinLevel(
  compId: string,
  pinName: string,
  level: LogicLevel,
  pinToNode: Map<string, number>,
  nodeStates: Map<number, LogicLevel>,
): void {
  const nodeId = pinToNode.get(`${compId}:${pinName}`);
  if (nodeId !== undefined) {
    nodeStates.set(nodeId, level);
  }
}

// ---- Combinational gate evaluation ----

/** Set of component types that are combinational gates (including mux/demux). */
const COMBINATIONAL_TYPES: Set<ComponentType> = new Set([
  'gate_and',
  'gate_or',
  'gate_not',
  'gate_nand',
  'gate_nor',
  'gate_xor',
  'gate_xnor',
  'gate_buffer',
  'mux_2to1',
  'demux_1to2',
  'decoder_2to4',
  'encoder_4to2',
  'rom_16x4',
]);

const SEQUENTIAL_TYPES: Set<ComponentType> = new Set([
  'sr_latch',
  'd_flipflop',
  'jk_flipflop',
  'register_4bit',
  'counter_4bit',
  'shift_register',
]);

/**
 * Evaluate a single combinational component given current node states.
 * Returns a map of output pin name -> computed logic level.
 */
function evaluateCombinational(
  comp: ComponentInstance,
  pinToNode: Map<string, number>,
  nodeStates: Map<number, LogicLevel>,
): Record<string, LogicLevel> {
  const pin = (name: string) => getPinLevel(comp.id, name, pinToNode, nodeStates);

  switch (comp.type) {
    case 'gate_and': {
      const a = pin('A');
      const b = pin('B');
      const y: LogicLevel = (a === UNKNOWN || b === UNKNOWN) ? UNKNOWN
        : (a === HIGH && b === HIGH) ? HIGH : LOW;
      return { Y: y };
    }
    case 'gate_or': {
      const a = pin('A');
      const b = pin('B');
      const y: LogicLevel = (a === UNKNOWN || b === UNKNOWN) ? UNKNOWN
        : (a === HIGH || b === HIGH) ? HIGH : LOW;
      return { Y: y };
    }
    case 'gate_not': {
      const a = pin('A');
      const y: LogicLevel = a === UNKNOWN ? UNKNOWN : (a === HIGH ? LOW : HIGH);
      return { Y: y };
    }
    case 'gate_nand': {
      const a = pin('A');
      const b = pin('B');
      const y: LogicLevel = (a === UNKNOWN || b === UNKNOWN) ? UNKNOWN
        : (a === HIGH && b === HIGH) ? LOW : HIGH;
      return { Y: y };
    }
    case 'gate_nor': {
      const a = pin('A');
      const b = pin('B');
      const y: LogicLevel = (a === UNKNOWN || b === UNKNOWN) ? UNKNOWN
        : (a === HIGH || b === HIGH) ? LOW : HIGH;
      return { Y: y };
    }
    case 'gate_xor': {
      const a = pin('A');
      const b = pin('B');
      const y: LogicLevel = (a === UNKNOWN || b === UNKNOWN) ? UNKNOWN
        : (a !== b) ? HIGH : LOW;
      return { Y: y };
    }
    case 'gate_xnor': {
      const a = pin('A');
      const b = pin('B');
      const y: LogicLevel = (a === UNKNOWN || b === UNKNOWN) ? UNKNOWN
        : (a === b) ? HIGH : LOW;
      return { Y: y };
    }
    case 'gate_buffer': {
      const a = pin('A');
      return { Y: a };
    }
    case 'mux_2to1': {
      const a = pin('A');
      const b = pin('B');
      const s = pin('S');
      if (s === UNKNOWN) return { Y: UNKNOWN };
      const y: LogicLevel = s === LOW ? a : b;
      return { Y: y };
    }
    case 'demux_1to2': {
      const a = pin('A');
      const s = pin('S');
      if (s === UNKNOWN) return { Y0: UNKNOWN, Y1: UNKNOWN };
      if (s === LOW) return { Y0: a, Y1: LOW };
      return { Y0: LOW, Y1: a };
    }
    case 'decoder_2to4': {
      const a0 = pin('A0');
      const a1 = pin('A1');
      const en = pin('EN');
      if (en === LOW) return { Y0: LOW, Y1: LOW, Y2: LOW, Y3: LOW };
      if (a0 === UNKNOWN || a1 === UNKNOWN || en === UNKNOWN) {
        return { Y0: UNKNOWN, Y1: UNKNOWN, Y2: UNKNOWN, Y3: UNKNOWN };
      }
      const sel = (a1 === HIGH ? 2 : 0) + (a0 === HIGH ? 1 : 0);
      return {
        Y0: sel === 0 ? HIGH : LOW,
        Y1: sel === 1 ? HIGH : LOW,
        Y2: sel === 2 ? HIGH : LOW,
        Y3: sel === 3 ? HIGH : LOW,
      };
    }
    case 'encoder_4to2': {
      const d0 = pin('D0');
      const d1 = pin('D1');
      const d2 = pin('D2');
      const d3 = pin('D3');
      // Priority encoder: highest active input wins
      if (d3 === HIGH) return { Y1: HIGH, Y0: HIGH, V: HIGH };
      if (d2 === HIGH) return { Y1: HIGH, Y0: LOW, V: HIGH };
      if (d1 === HIGH) return { Y1: LOW, Y0: HIGH, V: HIGH };
      if (d0 === HIGH) return { Y1: LOW, Y0: LOW, V: HIGH };
      // No input active: V (valid) = LOW
      if (d0 === UNKNOWN || d1 === UNKNOWN || d2 === UNKNOWN || d3 === UNKNOWN) {
        return { Y1: UNKNOWN, Y0: UNKNOWN, V: UNKNOWN };
      }
      return { Y1: LOW, Y0: LOW, V: LOW };
    }
    case 'rom_16x4': {
      const a0 = pin('A0');
      const a1 = pin('A1');
      const a2 = pin('A2');
      const a3 = pin('A3');
      if (a0 === UNKNOWN || a1 === UNKNOWN || a2 === UNKNOWN || a3 === UNKNOWN) {
        return { D0: UNKNOWN, D1: UNKNOWN, D2: UNKNOWN, D3: UNKNOWN };
      }
      const addr = (a3 === HIGH ? 8 : 0) + (a2 === HIGH ? 4 : 0) +
                   (a1 === HIGH ? 2 : 0) + (a0 === HIGH ? 1 : 0);
      const dataStr = String(comp.properties.data || '0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15');
      const romData = dataStr.split(',').map(s => parseInt(s.trim(), 10) || 0);
      const val = romData[addr] ?? 0;
      return {
        D0: (val & 1) ? HIGH : LOW,
        D1: (val & 2) ? HIGH : LOW,
        D2: (val & 4) ? HIGH : LOW,
        D3: (val & 8) ? HIGH : LOW,
      };
    }
    default:
      return {};
  }
}

// ---- Sequential element evaluation ----

/**
 * Evaluate a sequential element. Returns new output levels and updated memory.
 * Clock edge detection compares the current CLK level against `prevCLK` stored
 * in the sequential state.
 */
function evaluateSequential(
  comp: ComponentInstance,
  pinToNode: Map<string, number>,
  nodeStates: Map<number, LogicLevel>,
  mem: SequentialState,
): { outputs: Record<string, LogicLevel>; newMem: SequentialState } {
  const pin = (name: string) => getPinLevel(comp.id, name, pinToNode, nodeStates);

  switch (comp.type) {
    case 'sr_latch': {
      const s = pin('S');
      const r = pin('R');
      let Q = mem.Q;
      let Qn = mem.Qn;
      if (s === HIGH && r === LOW) {
        Q = HIGH;
        Qn = LOW;
      } else if (s === LOW && r === HIGH) {
        Q = LOW;
        Qn = HIGH;
      } else if (s === HIGH && r === HIGH) {
        // Invalid state -- both set and reset asserted; output unknown
        Q = UNKNOWN;
        Qn = UNKNOWN;
      }
      // S=0, R=0 -> hold previous
      return {
        outputs: { Q, Qn },
        newMem: { Q, Qn, prevCLK: mem.prevCLK },
      };
    }

    case 'd_flipflop': {
      const d = pin('D');
      const clk = pin('CLK');
      let Q = mem.Q;
      let Qn = mem.Qn;
      // Rising edge: prevCLK was LOW (or UNKNOWN treated as LOW), current CLK is HIGH
      const risingEdge = (mem.prevCLK === LOW || mem.prevCLK === UNKNOWN) && clk === HIGH;
      if (risingEdge) {
        Q = d === UNKNOWN ? UNKNOWN : d;
        Qn = d === UNKNOWN ? UNKNOWN : (d === HIGH ? LOW : HIGH);
      }
      return {
        outputs: { Q, Qn },
        newMem: { Q, Qn, prevCLK: clk },
      };
    }

    case 'jk_flipflop': {
      const j = pin('J');
      const k = pin('K');
      const clk = pin('CLK');
      let Q = mem.Q;
      let Qn = mem.Qn;
      const risingEdge = (mem.prevCLK === LOW || mem.prevCLK === UNKNOWN) && clk === HIGH;
      if (risingEdge) {
        if (j === UNKNOWN || k === UNKNOWN) {
          Q = UNKNOWN;
          Qn = UNKNOWN;
        } else if (j === LOW && k === LOW) {
          // Hold
        } else if (j === HIGH && k === LOW) {
          Q = HIGH;
          Qn = LOW;
        } else if (j === LOW && k === HIGH) {
          Q = LOW;
          Qn = HIGH;
        } else {
          // J=1, K=1 -> toggle
          if (Q === UNKNOWN) {
            Q = UNKNOWN;
            Qn = UNKNOWN;
          } else {
            Q = Q === HIGH ? LOW : HIGH;
            Qn = Q === HIGH ? LOW : HIGH;
          }
        }
      }
      return {
        outputs: { Q, Qn },
        newMem: { Q, Qn, prevCLK: clk },
      };
    }

    case 'register_4bit': {
      const clk = pin('CLK');
      const clr = pin('CLR');
      const bits: LogicLevel[] = [mem.Q0 ?? LOW, mem.Q1 ?? LOW, mem.Q2 ?? LOW, mem.Q3 ?? LOW];
      const risingEdge = (mem.prevCLK === LOW || mem.prevCLK === UNKNOWN) && clk === HIGH;
      if (clr === HIGH) {
        return {
          outputs: { Q0: LOW, Q1: LOW, Q2: LOW, Q3: LOW },
          newMem: { Q: LOW, Qn: LOW, Q0: LOW, Q1: LOW, Q2: LOW, Q3: LOW, prevCLK: clk },
        };
      }
      if (risingEdge) {
        bits[0] = pin('D0');
        bits[1] = pin('D1');
        bits[2] = pin('D2');
        bits[3] = pin('D3');
      }
      return {
        outputs: { Q0: bits[0], Q1: bits[1], Q2: bits[2], Q3: bits[3] },
        newMem: { Q: LOW, Qn: LOW, Q0: bits[0], Q1: bits[1], Q2: bits[2], Q3: bits[3], prevCLK: clk },
      };
    }

    case 'counter_4bit': {
      const clk = pin('CLK');
      const en = pin('EN');
      const clr = pin('CLR');
      let count: number = (mem.count as number) ?? 0;
      const risingEdge = (mem.prevCLK === LOW || mem.prevCLK === UNKNOWN) && clk === HIGH;
      if (clr === HIGH) {
        count = 0;
      } else if (risingEdge && en !== LOW) {
        count = (count + 1) & 0xF; // 4-bit wrap
      }
      return {
        outputs: {
          Q0: (count & 1) ? HIGH : LOW,
          Q1: (count & 2) ? HIGH : LOW,
          Q2: (count & 4) ? HIGH : LOW,
          Q3: (count & 8) ? HIGH : LOW,
        },
        newMem: { Q: LOW, Qn: LOW, count, prevCLK: clk },
      };
    }

    case 'shift_register': {
      const din = pin('DIN');
      const clk = pin('CLK');
      const clr = pin('CLR');
      const bits: LogicLevel[] = [mem.Q0 ?? LOW, mem.Q1 ?? LOW, mem.Q2 ?? LOW, mem.Q3 ?? LOW];
      const risingEdge = (mem.prevCLK === LOW || mem.prevCLK === UNKNOWN) && clk === HIGH;
      if (clr === HIGH) {
        return {
          outputs: { Q0: LOW, Q1: LOW, Q2: LOW, Q3: LOW },
          newMem: { Q: LOW, Qn: LOW, Q0: LOW, Q1: LOW, Q2: LOW, Q3: LOW, prevCLK: clk },
        };
      }
      if (risingEdge) {
        // Shift right: Q3 <- Q2 <- Q1 <- Q0 <- DIN
        bits[3] = bits[2];
        bits[2] = bits[1];
        bits[1] = bits[0];
        bits[0] = din;
      }
      return {
        outputs: { Q0: bits[0], Q1: bits[1], Q2: bits[2], Q3: bits[3] },
        newMem: { Q: LOW, Qn: LOW, Q0: bits[0], Q1: bits[1], Q2: bits[2], Q3: bits[3], prevCLK: clk },
      };
    }

    default:
      return { outputs: {}, newMem: mem };
  }
}

// ---- Topological sort for combinational components ----

/**
 * Attempt a topological ordering of combinational components so that a gate's
 * inputs are evaluated before its outputs are needed. Falls back to the
 * original order if cycles exist (cycles are handled by the fixed-point
 * iteration in propagateCombinational).
 */
function topologicalSort(
  combComponents: ComponentInstance[],
  pinToNode: Map<string, number>,
): ComponentInstance[] {
  // Build adjacency: for each combinational component, record which node IDs are
  // its inputs and which are its outputs.
  const compInputNodes = new Map<string, Set<number>>();
  const nodeToProducers = new Map<number, Set<string>>(); // nodeId -> compIds that output to it

  for (const comp of combComponents) {
    const template = getTemplate(comp.type);
    const inputs = new Set<number>();

    for (const pinDef of template.pins) {
      const nodeId = pinToNode.get(`${comp.id}:${pinDef.name}`);
      if (nodeId === undefined) continue;

      // Determine pin direction by name convention
      if (isOutputPin(comp.type, pinDef.name)) {
        if (!nodeToProducers.has(nodeId)) nodeToProducers.set(nodeId, new Set());
        nodeToProducers.get(nodeId)!.add(comp.id);
      } else {
        inputs.add(nodeId);
      }
    }
    compInputNodes.set(comp.id, inputs);
  }

  // Build directed edges: comp A -> comp B if an output node of A is an input of B
  const adj = new Map<string, Set<string>>();
  const inDegree = new Map<string, number>();
  for (const comp of combComponents) {
    adj.set(comp.id, new Set());
    inDegree.set(comp.id, 0);
  }

  for (const comp of combComponents) {
    const inputs = compInputNodes.get(comp.id)!;
    for (const nodeId of inputs) {
      const producers = nodeToProducers.get(nodeId);
      if (!producers) continue;
      for (const producerId of producers) {
        if (producerId === comp.id) continue; // self-loop
        if (!adj.has(producerId)) continue; // not a combinational component
        adj.get(producerId)!.add(comp.id);
      }
    }
  }

  // Compute in-degrees
  for (const [, neighbors] of adj) {
    for (const neighbor of neighbors) {
      inDegree.set(neighbor, (inDegree.get(neighbor) ?? 0) + 1);
    }
  }

  // Kahn's algorithm
  const queue: string[] = [];
  for (const comp of combComponents) {
    if ((inDegree.get(comp.id) ?? 0) === 0) {
      queue.push(comp.id);
    }
  }

  const sorted: ComponentInstance[] = [];
  const compMap = new Map(combComponents.map(c => [c.id, c]));

  while (queue.length > 0) {
    const id = queue.shift()!;
    sorted.push(compMap.get(id)!);
    for (const neighbor of adj.get(id) ?? []) {
      const deg = (inDegree.get(neighbor) ?? 1) - 1;
      inDegree.set(neighbor, deg);
      if (deg === 0) queue.push(neighbor);
    }
  }

  // If not all components were sorted (cycle), append remaining in original order
  if (sorted.length < combComponents.length) {
    const sortedIds = new Set(sorted.map(c => c.id));
    for (const comp of combComponents) {
      if (!sortedIds.has(comp.id)) sorted.push(comp);
    }
  }

  return sorted;
}

/** Determine if a pin is an output pin based on component type and pin name. */
function isOutputPin(type: ComponentType, pinName: string): boolean {
  switch (type) {
    case 'gate_and':
    case 'gate_or':
    case 'gate_not':
    case 'gate_nand':
    case 'gate_nor':
    case 'gate_xor':
    case 'gate_xnor':
    case 'gate_buffer':
    case 'mux_2to1':
      return pinName === 'Y';
    case 'demux_1to2':
      return pinName === 'Y0' || pinName === 'Y1';
    case 'digital_input':
    case 'clock_source':
      return pinName === 'Y';
    case 'sr_latch':
    case 'd_flipflop':
    case 'jk_flipflop':
      return pinName === 'Q' || pinName === 'Qn';
    case 'decoder_2to4':
      return pinName.startsWith('Y');
    case 'encoder_4to2':
      return pinName === 'Y0' || pinName === 'Y1' || pinName === 'V';
    case 'rom_16x4':
      return pinName.startsWith('D');
    case 'register_4bit':
    case 'counter_4bit':
    case 'shift_register':
      return pinName.startsWith('Q');
    case 'digital_output':
    case 'led':
      return false; // these only have inputs (or pass-through)
    case 'ground':
      return true; // ground drives its node to 0
    default:
      return false;
  }
}

// ---- Combinational propagation ----

/**
 * Propagate logic levels through all combinational gates until all outputs
 * stabilize or we hit the iteration limit (handles feedback loops).
 */
function propagateCombinational(
  sortedCombComps: ComponentInstance[],
  pinToNode: Map<string, number>,
  nodeStates: Map<number, LogicLevel>,
  componentOutputs: Map<string, Record<string, LogicLevel>>,
): void {
  for (let iter = 0; iter < MAX_PROPAGATION_ITERATIONS; iter++) {
    let changed = false;

    for (const comp of sortedCombComps) {
      const outputs = evaluateCombinational(comp, pinToNode, nodeStates);
      componentOutputs.set(comp.id, outputs);

      for (const [pinName, level] of Object.entries(outputs)) {
        const nodeId = pinToNode.get(`${comp.id}:${pinName}`);
        if (nodeId === undefined) continue;
        const currentLevel = nodeStates.get(nodeId);
        if (currentLevel !== level) {
          nodeStates.set(nodeId, level);
          changed = true;
        }
      }
    }

    if (!changed) break;
  }
}

// ---- LED evaluation ----

/**
 * Evaluate LED components. An LED lights up (anode output = 1) when
 * anode = 1 and cathode = 0. This is purely observational -- it records
 * state in componentOutputs but does not drive nodes.
 */
function evaluateLEDs(
  leds: ComponentInstance[],
  pinToNode: Map<string, number>,
  nodeStates: Map<number, LogicLevel>,
  componentOutputs: Map<string, Record<string, LogicLevel>>,
): void {
  for (const led of leds) {
    const anode = getPinLevel(led.id, 'anode', pinToNode, nodeStates);
    const cathode = getPinLevel(led.id, 'cathode', pinToNode, nodeStates);
    const lit: LogicLevel =
      anode === HIGH && cathode === LOW ? HIGH
      : (anode === UNKNOWN || cathode === UNKNOWN) ? UNKNOWN
      : LOW;
    componentOutputs.set(led.id, { anode, cathode, lit });
  }
}

// ---- Digital output evaluation ----

function evaluateDigitalOutputs(
  outputs: ComponentInstance[],
  pinToNode: Map<string, number>,
  nodeStates: Map<number, LogicLevel>,
  componentOutputs: Map<string, Record<string, LogicLevel>>,
): void {
  for (const comp of outputs) {
    const a = getPinLevel(comp.id, 'A', pinToNode, nodeStates);
    componentOutputs.set(comp.id, { A: a });
  }
}

// ---- Main simulation entry point ----

export function runDigitalSimulation(
  components: ComponentInstance[],
  wires: Wire[],
  config: DigitalAnalysisConfig,
): DigitalResult {
  // ---- Step 1: Build netlist ----
  const { nodes, pinToNode, groundNodeIds } = buildNetlist(components, wires);

  // ---- Step 2: Classify components ----
  const digitalInputs = components.filter(c => c.type === 'digital_input');
  const clockSources = components.filter(c => c.type === 'clock_source');
  const digitalOutputs = components.filter(c => c.type === 'digital_output');
  const leds = components.filter(c => c.type === 'led');
  const combinationalComps = components.filter(c => COMBINATIONAL_TYPES.has(c.type));
  const sequentialComps = components.filter(c => SEQUENTIAL_TYPES.has(c.type));

  const isSequential = sequentialComps.length > 0 || clockSources.length > 0;
  const clockCycles = Math.max(1, config.clockCycles);

  // Topological sort of combinational components
  const sortedCombComps = topologicalSort(combinationalComps, pinToNode);

  // ---- Step 3: Initialize sequential memory ----
  const seqMemory = new Map<string, SequentialState>();
  for (const comp of sequentialComps) {
    seqMemory.set(comp.id, { Q: LOW, Qn: HIGH, prevCLK: LOW });
  }

  // ---- Step 4: Simulate each clock cycle ----
  const states: DigitalState[] = [];

  for (let cycle = 0; cycle < clockCycles; cycle++) {
    const nodeStates = new Map<number, LogicLevel>();
    const componentOutputs = new Map<string, Record<string, LogicLevel>>();

    // Initialize all nodes to UNKNOWN
    for (const node of nodes) {
      nodeStates.set(node.id, UNKNOWN);
    }

    // Ground nodes are always LOW
    for (const gndNodeId of groundNodeIds) {
      nodeStates.set(gndNodeId, LOW);
    }

    // Set digital input values
    for (const inp of digitalInputs) {
      // Check for input overrides from config
      let value: LogicLevel;
      if (config.inputOverrides && config.inputOverrides[inp.id] !== undefined) {
        value = config.inputOverrides[inp.id] === 1 ? HIGH : LOW;
      } else {
        const propValue = inp.properties['value'];
        value = (propValue === 1 || propValue === '1') ? HIGH : LOW;
      }
      setPinLevel(inp.id, 'Y', value, pinToNode, nodeStates);
      componentOutputs.set(inp.id, { Y: value });
    }

    // Set clock source values: alternates 0/1 per clock cycle
    for (const clk of clockSources) {
      const level: LogicLevel = (cycle % 2 === 0) ? LOW : HIGH;
      setPinLevel(clk.id, 'Y', level, pinToNode, nodeStates);
      componentOutputs.set(clk.id, { Y: level });
    }

    // Set sequential element outputs from their current memory state
    // (so combinational logic that reads Q/Qn sees the correct values)
    for (const comp of sequentialComps) {
      const mem = seqMemory.get(comp.id)!;
      setPinLevel(comp.id, 'Q', mem.Q, pinToNode, nodeStates);
      setPinLevel(comp.id, 'Qn', mem.Qn, pinToNode, nodeStates);
      componentOutputs.set(comp.id, { Q: mem.Q, Qn: mem.Qn });
    }

    // ---- Step 5: Propagate combinational logic ----
    propagateCombinational(sortedCombComps, pinToNode, nodeStates, componentOutputs);

    // ---- Step 6: Update sequential elements ----
    for (const comp of sequentialComps) {
      const mem = seqMemory.get(comp.id)!;
      const { outputs, newMem } = evaluateSequential(
        comp,
        pinToNode,
        nodeStates,
        mem,
      );
      seqMemory.set(comp.id, newMem);

      // Write outputs to node states
      for (const [pinName, level] of Object.entries(outputs)) {
        setPinLevel(comp.id, pinName, level, pinToNode, nodeStates);
      }
      componentOutputs.set(comp.id, outputs);
    }

    // After updating sequential elements, re-propagate combinational logic
    // in case sequential outputs feed into combinational gates
    if (sequentialComps.length > 0) {
      propagateCombinational(sortedCombComps, pinToNode, nodeStates, componentOutputs);
    }

    // ---- Step 7: Evaluate outputs and LEDs ----
    evaluateDigitalOutputs(digitalOutputs, pinToNode, nodeStates, componentOutputs);
    evaluateLEDs(leds, pinToNode, nodeStates, componentOutputs);

    states.push({
      nodeStates: new Map(nodeStates),
      componentOutputs: new Map(componentOutputs),
      clockCycle: cycle,
    });
  }

  // ---- Step 8: Return result ----
  const currentState = states[states.length - 1];

  return {
    states,
    currentState,
    isSequential,
  };
}
