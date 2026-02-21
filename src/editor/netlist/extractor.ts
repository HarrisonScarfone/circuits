/**
 * Netlist extraction from schematic.
 *
 * Takes a CircuitState (placed components + wires) and produces a Netlist
 * suitable for simulation.
 *
 * Algorithm:
 * 1. For each component, compute the absolute grid positions of its pins
 *    (accounting for position + rotation).
 * 2. For each wire, compute the grid positions of its segment endpoints.
 * 3. Use Union-Find to merge all pins / wire points that share the same
 *    grid position into the same electrical node.
 * 4. Also union consecutive wire segment endpoints (a wire connects all
 *    its listed points, plus every grid point along Manhattan segments).
 * 5. Assign node IDs.  Ground components force their pin's set to be node 0.
 * 6. Build the Netlist.
 */

import type {
  CircuitState,
  ComponentInstance,
  ComponentType,
  Netlist,
  NetlistNode,
  NetlistEntry,
  Point,
} from '../../types';
import { UnionFind } from './union-find';

// Re-export UnionFind so consumers can get it from extractor module too
export { UnionFind } from './union-find';

// ────────────────────────────────────────────────────────
// Pin position helpers
// ────────────────────────────────────────────────────────

/** Point key for the union-find (uses grid coordinates). */
function pointKey(p: Point): string {
  // Round to avoid floating-point mismatches at grid points
  return `${Math.round(p.x * 100) / 100},${Math.round(p.y * 100) / 100}`;
}

/**
 * Get the symbol dimensions for a given component type.
 * We need the width and height to compute the rotation centre.
 * These are taken from the symbol templates; we hard-code common sizes
 * here so the extractor doesn't depend on all symbol imports.
 */
function getSymbolSize(type: string): { width: number; height: number } {
  const sizes: Record<string, { width: number; height: number }> = {
    resistor:    { width: 6, height: 4 },
    capacitor:   { width: 6, height: 4 },
    inductor:    { width: 6, height: 4 },
    voltage_source: { width: 6, height: 6 },
    current_source: { width: 6, height: 6 },
    ground:      { width: 2, height: 3 },
    diode:       { width: 6, height: 4 },
    opamp:       { width: 8, height: 6 },
    bjt_npn:     { width: 6, height: 6 },
    bjt_pnp:     { width: 6, height: 6 },
    nmos:        { width: 6, height: 6 },
    pmos:        { width: 6, height: 6 },
    mutual_inductance: { width: 6, height: 6 },
    multimeter:  { width: 8, height: 7 },
    oscilloscope: { width: 8, height: 10 },
    waveform_generator: { width: 6, height: 6 },
  };
  return sizes[type] ?? { width: 6, height: 4 };
}

/**
 * Get the default pin offsets for a component type.
 * These must match the pin definitions in the component templates.
 */
function getDefaultPins(type: string): { name: string; offset: Point }[] {
  switch (type) {
    case 'resistor':
    case 'capacitor':
    case 'inductor':
      return [
        { name: 'p1', offset: { x: 0, y: 2 } },
        { name: 'p2', offset: { x: 6, y: 2 } },
      ];
    case 'voltage_source':
    case 'current_source':
      return [
        { name: 'positive', offset: { x: 3, y: 0 } },
        { name: 'negative', offset: { x: 3, y: 6 } },
      ];
    case 'ground':
      return [
        { name: 'gnd', offset: { x: 1, y: 0 } },
      ];
    case 'diode':
      return [
        { name: 'anode', offset: { x: 0, y: 2 } },
        { name: 'cathode', offset: { x: 6, y: 2 } },
      ];
    case 'opamp':
      return [
        { name: 'in+', offset: { x: 0, y: 2 } },
        { name: 'in-', offset: { x: 0, y: 4 } },
        { name: 'out', offset: { x: 8, y: 3 } },
      ];
    case 'bjt_npn':
    case 'bjt_pnp':
      return [
        { name: 'base', offset: { x: 0, y: 3 } },
        { name: 'collector', offset: { x: 6, y: 0 } },
        { name: 'emitter', offset: { x: 6, y: 6 } },
      ];
    case 'nmos':
    case 'pmos':
      return [
        { name: 'gate', offset: { x: 0, y: 3 } },
        { name: 'drain', offset: { x: 6, y: 0 } },
        { name: 'source', offset: { x: 6, y: 6 } },
      ];
    case 'mutual_inductance':
      return [
        { name: 'L1_p1', offset: { x: 1, y: 0 } },
        { name: 'L1_p2', offset: { x: 1, y: 6 } },
        { name: 'L2_p1', offset: { x: 5, y: 0 } },
        { name: 'L2_p2', offset: { x: 5, y: 6 } },
      ];
    case 'multimeter':
      return [
        { name: 'pos', offset: { x: 0, y: 2 } },
        { name: 'neg', offset: { x: 0, y: 5 } },
      ];
    case 'oscilloscope':
      return [
        { name: 'ch1_pos', offset: { x: 0, y: 2 } },
        { name: 'ch1_neg', offset: { x: 0, y: 4 } },
        { name: 'ch2_pos', offset: { x: 0, y: 6 } },
        { name: 'ch2_neg', offset: { x: 0, y: 8 } },
      ];
    case 'waveform_generator':
      return [
        { name: 'output_pos', offset: { x: 0, y: 2 } },
        { name: 'output_neg', offset: { x: 0, y: 4 } },
      ];
    default:
      return [];
  }
}

/**
 * Rotate a point (px, py) around a centre (cx, cy) by the given angle
 * (0, 90, 180, 270 degrees, clockwise).
 */
function rotatePoint(
  px: number,
  py: number,
  cx: number,
  cy: number,
  angleDeg: number,
): Point {
  const dx = px - cx;
  const dy = py - cy;

  switch (((angleDeg % 360) + 360) % 360) {
    case 0:
      return { x: cx + dx, y: cy + dy };
    case 90:
      return { x: cx - dy, y: cy + dx };
    case 180:
      return { x: cx - dx, y: cy - dy };
    case 270:
      return { x: cx + dy, y: cy - dx };
    default:
      // General rotation (shouldn't happen with grid snapping)
      {
        const rad = (angleDeg * Math.PI) / 180;
        const cos = Math.cos(rad);
        const sin = Math.sin(rad);
        return {
          x: cx + dx * cos - dy * sin,
          y: cy + dx * sin + dy * cos,
        };
      }
  }
}

/**
 * Compute the absolute position of a pin given the component placement.
 */
function getPinPosition(
  component: ComponentInstance,
  pinOffset: Point,
): Point {
  const size = getSymbolSize(component.type);
  // Rotation centre is the centre of the symbol bounding box
  const cx = size.width / 2;
  const cy = size.height / 2;

  // Rotate pin offset around symbol centre
  const rotated = rotatePoint(pinOffset.x, pinOffset.y, cx, cy, component.rotation);

  // Translate to component position
  return {
    x: component.position.x + rotated.x,
    y: component.position.y + rotated.y,
  };
}

/**
 * Get all grid points along a Manhattan segment between two points.
 * This ensures that if a wire passes through a pin position, it connects.
 * Assumes Manhattan routing (segments are either horizontal or vertical).
 */
function getSegmentGridPoints(a: Point, b: Point, gridSize: number): Point[] {
  const points: Point[] = [{ x: a.x, y: a.y }];

  if (Math.abs(a.x - b.x) < 0.01) {
    // Vertical segment
    const step = a.y < b.y ? gridSize : -gridSize;
    let y = a.y + step;
    while (step > 0 ? y < b.y - 0.01 : y > b.y + 0.01) {
      points.push({ x: a.x, y });
      y += step;
    }
  } else if (Math.abs(a.y - b.y) < 0.01) {
    // Horizontal segment
    const step = a.x < b.x ? gridSize : -gridSize;
    let x = a.x + step;
    while (step > 0 ? x < b.x - 0.01 : x > b.x + 0.01) {
      points.push({ x, y: a.y });
      x += step;
    }
  }

  points.push({ x: b.x, y: b.y });
  return points;
}

// ────────────────────────────────────────────────────────
// Main extraction function
// ────────────────────────────────────────────────────────

/**
 * Extract a Netlist from a CircuitState.
 *
 * @param circuit  The schematic state with placed components and wires.
 * @param gridSize Grid spacing (default 1) — used to enumerate wire midpoints.
 * @param wireResistance  If > 0, wires are modeled as resistors instead of ideal conductors.
 * @returns A Netlist ready for simulation.
 */
export function extractNetlist(
  circuit: CircuitState,
  gridSize: number = 1,
  wireResistance: number = 0,
): Netlist {
  const uf = new UnionFind<Point>(pointKey);

  // ── Step 1: Compute pin positions ────────────────────
  interface PinInfo {
    componentId: string;
    pinName: string;
    position: Point;
  }

  const allPins: PinInfo[] = [];

  for (const comp of circuit.components) {
    const pins = getDefaultPins(comp.type);
    for (const pin of pins) {
      const pos = getPinPosition(comp, pin.offset);
      allPins.push({
        componentId: comp.id,
        pinName: pin.name,
        position: pos,
      });
      uf.makeSet(pos);
    }
  }

  // ── Step 2: Process wires ────────────────────────────
  // Wires with per-wire resistance or global wireResistance > 0 become resistors;
  // ideal wires (resistance = 0) get unioned as conductors.
  for (const wire of circuit.wires) {
    if (wire.points.length < 2) continue;
    const perWireR = (wire.properties?.resistance as number) ?? 0;
    const isResistive = perWireR > 0 || wireResistance > 0;
    if (isResistive) continue; // skip unioning — will become a resistor later

    for (let i = 0; i < wire.points.length - 1; i++) {
      const a = wire.points[i];
      const b = wire.points[i + 1];
      const segPoints = getSegmentGridPoints(a, b, gridSize);

      for (const p of segPoints) {
        uf.makeSet(p);
      }

      // Union all consecutive points in this segment
      for (let j = 0; j < segPoints.length - 1; j++) {
        uf.union(segPoints[j], segPoints[j + 1]);
      }
    }
  }

  // ── Step 3: Union pins at same grid position ─────────
  const positionToPins = new Map<string, Point>();
  for (const pin of allPins) {
    const key = pointKey(pin.position);
    if (positionToPins.has(key)) {
      uf.union(pin.position, positionToPins.get(key)!);
    } else {
      positionToPins.set(key, pin.position);
    }
  }

  // Union pins with wire points (only for ideal conductor wires)
  for (const wire of circuit.wires) {
    const perWireR = (wire.properties?.resistance as number) ?? 0;
    const isResistive = perWireR > 0 || wireResistance > 0;
    if (isResistive) continue;

    for (const wp of wire.points) {
      const key = pointKey(wp);
      if (positionToPins.has(key)) {
        uf.union(wp, positionToPins.get(key)!);
      }
    }

    // Also check intermediate wire grid points against pins
    for (let i = 0; i < wire.points.length - 1; i++) {
      const segPoints = getSegmentGridPoints(wire.points[i], wire.points[i + 1], gridSize);
      for (const sp of segPoints) {
        const key = pointKey(sp);
        if (positionToPins.has(key)) {
          uf.union(sp, positionToPins.get(key)!);
        }
      }
    }
  }

  // ── Step 4: Identify ground node ─────────────────────
  let groundRoot: string | null = null;
  for (const comp of circuit.components) {
    if (comp.type === 'ground') {
      const pins = getDefaultPins('ground');
      if (pins.length > 0) {
        const pos = getPinPosition(comp, pins[0].offset);
        groundRoot = uf.find(pos);
        break; // Use first ground component found
      }
    }
  }

  // ── Step 5: Assign node IDs ──────────────────────────
  const rootToNodeId = new Map<string, number>();
  let nextNodeId = groundRoot !== null ? 1 : 0; // Reserve 0 for ground

  if (groundRoot !== null) {
    rootToNodeId.set(groundRoot, 0);
  }

  // Assign IDs to all pin roots
  for (const pin of allPins) {
    const root = uf.find(pin.position);
    if (!rootToNodeId.has(root)) {
      rootToNodeId.set(root, nextNodeId++);
    }
  }

  // ── Step 6: Build NetlistNodes ───────────────────────
  const nodeMap = new Map<number, NetlistNode>();

  for (const pin of allPins) {
    const root = uf.find(pin.position);
    const nodeId = rootToNodeId.get(root)!;

    if (!nodeMap.has(nodeId)) {
      nodeMap.set(nodeId, {
        id: nodeId,
        label: nodeId === 0 ? 'GND' : `N${nodeId}`,
        connectedPins: [],
      });
    }
    nodeMap.get(nodeId)!.connectedPins.push({
      componentId: pin.componentId,
      pinName: pin.pinName,
    });
  }

  const nodes: NetlistNode[] = Array.from(nodeMap.values()).sort(
    (a, b) => a.id - b.id,
  );

  // ── Step 7: Build NetlistEntries ─────────────────────
  const entries: NetlistEntry[] = [];

  for (const comp of circuit.components) {
    if (comp.type === 'ground') continue; // Ground is not a circuit element

    const pins = getDefaultPins(comp.type);
    const nodeIds: number[] = [];

    for (const pin of pins) {
      const pos = getPinPosition(comp, pin.offset);
      const root = uf.find(pos);
      const nodeId = rootToNodeId.get(root);
      nodeIds.push(nodeId ?? -1);
    }

    entries.push({
      componentId: comp.id,
      type: comp.type,
      refDes: comp.refDes,
      properties: { ...comp.properties },
      nodes: nodeIds,
    });
  }

  // ── Step 8: Add virtual wire resistors ────────────────
  // Wires with per-wire resistance or global wireResistance > 0 become resistors.
  {
    let wireIdx = 0;
    for (const wire of circuit.wires) {
      if (wire.points.length < 2) continue;
      const perWireR = (wire.properties?.resistance as number) ?? 0;
      const effectiveR = perWireR > 0 ? perWireR : wireResistance;
      if (effectiveR <= 0) continue;

      // Find all pin positions this wire passes through, in order
      const touchedPinPositions: Point[] = [];
      for (let i = 0; i < wire.points.length - 1; i++) {
        const segPoints = getSegmentGridPoints(wire.points[i], wire.points[i + 1], gridSize);
        for (const sp of segPoints) {
          const key = pointKey(sp);
          if (positionToPins.has(key)) {
            const pinPoint = positionToPins.get(key)!;
            // Avoid duplicate entries for the same pin group
            const lastTouched = touchedPinPositions[touchedPinPositions.length - 1];
            if (!lastTouched || pointKey(lastTouched) !== key) {
              touchedPinPositions.push(pinPoint);
            }
          }
        }
      }

      // Add a virtual resistor for each consecutive pin pair along the wire
      for (let i = 0; i < touchedPinPositions.length - 1; i++) {
        const posA = touchedPinPositions[i];
        const posB = touchedPinPositions[i + 1];
        const rootA = uf.find(posA);
        const rootB = uf.find(posB);

        // Skip if already in the same node (e.g., pins overlapping without a wire)
        if (rootA === rootB) continue;

        const nodeIdA = rootToNodeId.get(rootA);
        const nodeIdB = rootToNodeId.get(rootB);
        if (nodeIdA === undefined || nodeIdB === undefined) continue;

        entries.push({
          componentId: `__wire_${wireIdx++}`,
          type: 'resistor' as ComponentType,
          refDes: `Rw${wireIdx}`,
          properties: { resistance: effectiveR },
          nodes: [nodeIdA, nodeIdB],
        });
      }
    }
  }

  // ── Step 9: Determine ground node ID ─────────────────
  const groundNodeId = groundRoot !== null ? 0 : -1;

  return {
    nodes,
    entries,
    groundNodeId,
  };
}
