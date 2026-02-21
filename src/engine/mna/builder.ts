/**
 * MNA (Modified Nodal Analysis) matrix builder.
 *
 * Takes a Netlist and constructs the conductance matrix G and source vector b.
 *
 * Matrix layout:
 *   - Rows/cols 0..(numNodes-2) correspond to non-ground nodes.
 *     Node 0 (ground) is eliminated; all other node IDs are mapped to
 *     sequential 0-based indices.
 *   - Rows/cols (numNodes-1).. are branch variables for components that need
 *     them (voltage sources, inductors in DC, opamps).
 */

import { Matrix } from '../math/matrix';
import { Complex, ComplexMatrix } from '../math/complex';
import { stampComponent, stampComponentAC } from '../models/stamps';
import type { Netlist, NetlistEntry, ComponentType } from '../../types';

// ────────────────────────────────────────────────────────
// Types returned by the builder
// ────────────────────────────────────────────────────────

export interface MNASystem {
  G: Matrix;
  b: number[];
  size: number;
  /** Maps netlist node ID -> matrix row/col index. Ground maps to -1. */
  nodeMap: Map<number, number>;
  /** Maps componentId -> branch variable index (matrix row/col). */
  branchMap: Map<string, number>;
  /** Ordered list of entries, with their mapped nodes and branch index. */
  entryInfo: MNAEntryInfo[];
}

export interface MNAComplexSystem {
  Y: ComplexMatrix;
  b: Complex[];
  size: number;
  nodeMap: Map<number, number>;
  branchMap: Map<string, number>;
  entryInfo: MNAEntryInfo[];
}

export interface MNAEntryInfo {
  entry: NetlistEntry;
  mappedNodes: number[];  // node IDs mapped through nodeMap (-1 for ground)
  branchIndex: number;    // -1 if no branch variable
}

// ────────────────────────────────────────────────────────
// Which component types need a branch variable?
// ────────────────────────────────────────────────────────

function needsBranchVariable(type: ComponentType, _isTransient: boolean, properties?: Record<string, number | string>): boolean {
  switch (type) {
    case 'voltage_source':
    case 'waveform_generator':
      return true;
    case 'inductor':
      // Inductor needs branch variable in DC (short circuit model)
      // and also in transient (Backward Euler companion model uses branch current)
      // and in AC (branch current approach for impedance)
      return true;
    case 'opamp':
      return true;
    case 'multimeter':
      // Current mode needs a branch variable (acts as 0V voltage source / ammeter)
      return properties?.mode === 'current';
    default:
      return false;
  }
}

// ────────────────────────────────────────────────────────
// Extract numeric properties from an entry
// ────────────────────────────────────────────────────────

function numericProps(entry: NetlistEntry): Record<string, number> {
  const result: Record<string, number> = {};
  for (const [k, v] of Object.entries(entry.properties)) {
    if (typeof v === 'number') {
      result[k] = v;
    } else {
      const parsed = parseFloat(v);
      if (!isNaN(parsed)) result[k] = parsed;
    }
  }
  return result;
}

// ────────────────────────────────────────────────────────
// Build node map
// ────────────────────────────────────────────────────────

function buildNodeMap(netlist: Netlist): Map<number, number> {
  const nodeMap = new Map<number, number>();
  const groundId = netlist.groundNodeId;
  nodeMap.set(groundId, -1);

  let idx = 0;
  for (const node of netlist.nodes) {
    if (node.id === groundId) continue;
    if (!nodeMap.has(node.id)) {
      nodeMap.set(node.id, idx++);
    }
  }

  // Also map any node IDs referenced by entries but not in the nodes list
  for (const entry of netlist.entries) {
    for (const nid of entry.nodes) {
      if (!nodeMap.has(nid)) {
        if (nid === groundId) {
          nodeMap.set(nid, -1);
        } else {
          nodeMap.set(nid, idx++);
        }
      }
    }
  }

  return nodeMap;
}

// ────────────────────────────────────────────────────────
// Build DC / Transient MNA system
// ────────────────────────────────────────────────────────

export function buildMNA(
  netlist: Netlist,
  solution: number[] | null = null,
  transientInfo?: {
    dt: number;
    prevVoltages: Map<string, number>;
    prevCurrents: Map<string, number>;
  },
): MNASystem {
  const isTransient = transientInfo !== undefined;
  const nodeMap = buildNodeMap(netlist);

  // Count non-ground nodes
  let numNodes = 0;
  for (const v of nodeMap.values()) {
    if (v >= 0 && v >= numNodes) numNodes = v + 1;
  }

  // Assign branch variables
  const branchMap = new Map<string, number>();
  let branchCount = 0;
  for (const entry of netlist.entries) {
    if (needsBranchVariable(entry.type, isTransient, entry.properties)) {
      branchMap.set(entry.componentId, numNodes + branchCount);
      branchCount++;
    }
  }

  const size = numNodes + branchCount;
  const G = Matrix.zeros(size);
  const b = new Array<number>(size).fill(0);

  // Build entry info and stamp each component
  const entryInfo: MNAEntryInfo[] = [];

  for (const entry of netlist.entries) {
    const mappedNodes = entry.nodes.map((nid) => nodeMap.get(nid) ?? -1);
    const branchIndex = branchMap.get(entry.componentId) ?? -1;
    const props = numericProps(entry);

    // For multimeter, encode the mode as a numeric flag
    if (entry.type === 'multimeter') {
      const mode = entry.properties['mode'] as string;
      props['_meterMode'] = mode === 'current' ? 1 : mode === 'resistance' ? 2 : 0;
    }

    entryInfo.push({ entry, mappedNodes, branchIndex });

    const tInfo = transientInfo
      ? { ...transientInfo, componentId: entry.componentId }
      : undefined;

    stampComponent(
      entry.type,
      G,
      b,
      mappedNodes,
      props,
      branchIndex,
      solution,
      tInfo,
    );
  }

  return { G, b, size, nodeMap, branchMap, entryInfo };
}

// ────────────────────────────────────────────────────────
// Build AC (complex) MNA system
// ────────────────────────────────────────────────────────

export function buildMNA_AC(
  netlist: Netlist,
  omega: number,
  dcSolution?: number[] | null,
): MNAComplexSystem {
  const nodeMap = buildNodeMap(netlist);

  let numNodes = 0;
  for (const v of nodeMap.values()) {
    if (v >= 0 && v >= numNodes) numNodes = v + 1;
  }

  // Branch variables (same components as DC)
  const branchMap = new Map<string, number>();
  let branchCount = 0;
  for (const entry of netlist.entries) {
    if (needsBranchVariable(entry.type, false, entry.properties)) {
      branchMap.set(entry.componentId, numNodes + branchCount);
      branchCount++;
    }
  }

  const size = numNodes + branchCount;
  const Y = ComplexMatrix.zeros(size);
  const b: Complex[] = new Array(size).fill(null).map(() => Complex.zero);

  const entryInfo: MNAEntryInfo[] = [];

  // For mutual inductance, we need to pass branch indices of the coupled inductors
  // Precompute a map of componentId -> branchIndex for lookups
  const branchLookup = new Map<string, number>();
  for (const [cid, bi] of branchMap.entries()) {
    branchLookup.set(cid, bi);
  }

  for (const entry of netlist.entries) {
    const mappedNodes = entry.nodes.map((nid) => nodeMap.get(nid) ?? -1);
    const branchIndex = branchMap.get(entry.componentId) ?? -1;
    const props = numericProps(entry);

    // For mutual inductance, inject branch indices of the two inductors
    if (entry.type === 'mutual_inductance') {
      const l1Id = entry.properties['inductor1'] as string | undefined;
      const l2Id = entry.properties['inductor2'] as string | undefined;
      if (l1Id && l2Id) {
        props['branchIndex1'] = branchLookup.get(l1Id) ?? -1;
        props['branchIndex2'] = branchLookup.get(l2Id) ?? -1;
      }
    }

    // For multimeter, encode the mode as a numeric flag
    if (entry.type === 'multimeter') {
      const mode = entry.properties['mode'] as string;
      props['_meterMode'] = mode === 'current' ? 1 : mode === 'resistance' ? 2 : 0;
    }

    entryInfo.push({ entry, mappedNodes, branchIndex });

    stampComponentAC(
      entry.type,
      Y,
      b,
      mappedNodes,
      props,
      branchIndex,
      omega,
      dcSolution,
    );
  }

  return { Y, b, size, nodeMap, branchMap, entryInfo };
}
