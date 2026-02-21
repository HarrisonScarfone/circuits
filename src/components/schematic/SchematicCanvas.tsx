import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useCircuitStore } from '../../editor/stores/circuitStore';
import { useEditorStore } from '../../editor/stores/editorStore';
import { useSimulationStore } from '../../editor/stores/simulationStore';
import { SchematicSymbol } from './SchematicSymbol';
import { WireRenderer, WirePreview } from './WireRenderer';
import { UnknownMarkerOverlay } from './UnknownMarkerOverlay';
import { getTemplate } from '../../editor/symbols/registry';
import { useAnnotationStore } from '../../editor/stores/annotationStore';
import { snapToGrid, screenToWorld, getPinWorldPosition } from '../../editor/geometry/grid';
import { formatEngineering, formatVoltage, formatCurrent, formatResistance } from '../../utils/engineering';
import { findWireCrossings } from '../../editor/geometry/wireCrossings';
import { findOverlappingSegments } from '../../editor/geometry/wireOverlaps';
import { extractNetlist } from '../../editor/netlist/extractor';
import { useSettingsStore } from '../../editor/stores/settingsStore';
import type { Point, ComponentType, LogicLevel } from '../../types';

// Get value label for a component
function getValueLabel(type: ComponentType, props: Record<string, number | string>): string {
  switch (type) {
    case 'resistor': return formatEngineering(props.resistance as number) + '\u03A9';
    case 'capacitor': return formatEngineering(props.capacitance as number) + 'F';
    case 'inductor': return formatEngineering(props.inductance as number) + 'H';
    case 'voltage_source': return formatEngineering(props.voltage as number) + 'V';
    case 'current_source': return formatEngineering(props.current as number) + 'A';
    case 'diode': return 'D';
    case 'opamp': return 'OpAmp';
    case 'bjt_npn': return `\u03B2=${props.beta}`;
    case 'bjt_pnp': return `\u03B2=${props.beta}`;
    case 'nmos': return `Kn=${formatEngineering(props.kn as number)}`;
    case 'pmos': return `Kp=${formatEngineering(props.kp as number)}`;
    default: return '';
  }
}

export const SchematicCanvas: React.FC = () => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState<Point>({ x: 0, y: 0 });
  const [dragStart, setDragStart] = useState<Point | null>(null);
  const [dragOffset, setDragOffset] = useState<Point>({ x: 0, y: 0 });
  const [marqueeStart, setMarqueeStart] = useState<Point | null>(null);
  const [marqueeEnd, setMarqueeEnd] = useState<Point | null>(null);

  const components = useCircuitStore(s => s.components);
  const wires = useCircuitStore(s => s.wires);
  const addComponent = useCircuitStore(s => s.addComponent);
  const addWire = useCircuitStore(s => s.addWire);
  const moveItems = useCircuitStore(s => s.moveItems);
  const pushHistory = useCircuitStore(s => s.pushHistory);
  const removeItems = useCircuitStore(s => s.removeItems);

  const mode = useEditorStore(s => s.mode);
  const placingType = useEditorStore(s => s.placingType);
  const placingRotation = useEditorStore(s => s.placingRotation);
  const selectedIds = useEditorStore(s => s.selectedIds);
  const ghostPosition = useEditorStore(s => s.ghostPosition);
  const wirePoints = useEditorStore(s => s.wirePoints);
  const zoom = useEditorStore(s => s.zoom);
  const panOffset = useEditorStore(s => s.panOffset);
  const showGrid = useEditorStore(s => s.showGrid);
  const showValues = useEditorStore(s => s.showValues);
  const setGhostPosition = useEditorStore(s => s.setGhostPosition);
  const addWirePoint = useEditorStore(s => s.addWirePoint);
  const clearWirePoints = useEditorStore(s => s.clearWirePoints);
  const select = useEditorStore(s => s.select);
  const toggleSelect = useEditorStore(s => s.toggleSelect);
  const selectMultiple = useEditorStore(s => s.selectMultiple);
  const clearSelection = useEditorStore(s => s.clearSelection);
  const setZoom = useEditorStore(s => s.setZoom);
  const setPanOffset = useEditorStore(s => s.setPanOffset);
  const cancelPlacing = useEditorStore(s => s.cancelPlacing);
  const setMode = useEditorStore(s => s.setMode);
  const markingUnknown = useEditorStore(s => s.markingUnknown);
  const toggleMarkingUnknown = useEditorStore(s => s.toggleMarkingUnknown);

  const addMarker = useAnnotationStore(s => s.addMarker);

  const dcResult = useSimulationStore(s => s.result?.dc);
  const digitalResult = useSimulationStore(s => s.result?.digital);
  const showNodeLabels = useSimulationStore(s => s.showNodeLabels);

  // Compute node labels for display on schematic
  const nodeLabels = useMemo(() => {
    if (!showNodeLabels) return [];
    try {
      const wireResistance = useSettingsStore.getState().wireResistance;
      const netlist = extractNetlist({ components, wires }, 1, wireResistance);
      const labels: { x: number; y: number; label: string }[] = [];
      const seen = new Set<string>();
      for (const node of netlist.nodes) {
        for (const cp of node.connectedPins) {
          const comp = components.find(c => c.id === cp.componentId);
          if (!comp) continue;
          try {
            const template = getTemplate(comp.type);
            const pin = template.pins.find(p => p.name === cp.pinName);
            if (!pin) continue;
            const pos = getPinWorldPosition(
              comp.position, pin.offset, comp.rotation,
              template.symbol.width, template.symbol.height, comp.flipped
            );
            const key = `${Math.round(pos.x * 10)},${Math.round(pos.y * 10)}`;
            if (seen.has(key)) continue;
            seen.add(key);
            labels.push({
              x: pos.x,
              y: pos.y,
              label: node.id === 0 ? 'GND' : `N${node.id}`,
            });
            break; // one label per node is enough
          } catch { /* skip */ }
        }
      }
      return labels;
    } catch {
      return [];
    }
  }, [showNodeLabels, components, wires]);

  // Get current digital state for wire coloring
  const digitalNodeStates = useMemo(() => {
    if (!digitalResult?.currentState) return null;
    return digitalResult.currentState.nodeStates;
  }, [digitalResult]);

  // Compute live multimeter readings from simulation results
  const multimeterReadings = useMemo(() => {
    const readings = new Map<string, { text: string; unit: string }>();
    if (!dcResult || !dcResult.converged) return readings;

    const multimeters = components.filter(c => c.type === 'multimeter');
    if (multimeters.length === 0) return readings;

    try {
      const wireResistance = useSettingsStore.getState().wireResistance;
      const netlist = extractNetlist({ components, wires }, 1, wireResistance);
      for (const meter of multimeters) {
        const mode = meter.properties.mode as string;
        const entry = netlist.entries.find(e => e.componentId === meter.id);
        if (!entry || entry.nodes.length < 2) continue;

        if (mode === 'voltage' || !mode) {
          const v1 = dcResult.nodeVoltages.get(entry.nodes[0]) ?? 0;
          const v2 = dcResult.nodeVoltages.get(entry.nodes[1]) ?? 0;
          readings.set(meter.id, { text: formatVoltage(v1 - v2), unit: 'V DC' });
        } else if (mode === 'current') {
          const current = dcResult.branchCurrents.get(meter.id) ?? 0;
          readings.set(meter.id, { text: formatCurrent(current), unit: 'A DC' });
        } else if (mode === 'resistance') {
          // Approximate: R = V/I from node voltages and branch current
          const v1 = dcResult.nodeVoltages.get(entry.nodes[0]) ?? 0;
          const v2 = dcResult.nodeVoltages.get(entry.nodes[1]) ?? 0;
          const vDiff = v1 - v2;
          const current = dcResult.branchCurrents.get(meter.id) ?? 0;
          const r = current !== 0 ? Math.abs(vDiff / current) : Infinity;
          readings.set(meter.id, { text: isFinite(r) ? formatResistance(r) : 'OL', unit: '\u03A9' });
        }
      }
    } catch { /* skip on extraction error */ }
    return readings;
  }, [dcResult, components, wires]);

  // Compute oscilloscope channel voltage readings
  const scopeReadings = useMemo(() => {
    const readings = new Map<string, { ch1: string; ch2: string }>();
    if (!dcResult || !dcResult.converged) return readings;

    const scopes = components.filter(c => c.type === 'oscilloscope');
    if (scopes.length === 0) return readings;

    try {
      const wireResistance = useSettingsStore.getState().wireResistance;
      const netlist = extractNetlist({ components, wires }, 1, wireResistance);
      for (const scope of scopes) {
        const entry = netlist.entries.find(e => e.componentId === scope.id);
        if (!entry || entry.nodes.length < 4) continue;

        const ch1Pos = dcResult.nodeVoltages.get(entry.nodes[0]) ?? 0;
        const ch1Neg = dcResult.nodeVoltages.get(entry.nodes[1]) ?? 0;
        const ch2Pos = dcResult.nodeVoltages.get(entry.nodes[2]) ?? 0;
        const ch2Neg = dcResult.nodeVoltages.get(entry.nodes[3]) ?? 0;

        const ch1Enabled = scope.properties.ch1Enabled !== 0;
        const ch2Enabled = scope.properties.ch2Enabled !== 0;

        readings.set(scope.id, {
          ch1: ch1Enabled ? formatVoltage(ch1Pos - ch1Neg) : 'OFF',
          ch2: ch2Enabled ? formatVoltage(ch2Pos - ch2Neg) : 'OFF',
        });
      }
    } catch { /* skip */ }
    return readings;
  }, [dcResult, components, wires]);

  // Map wire endpoints to their netlist node IDs for digital coloring
  const wireNodeMap = useMemo(() => {
    if (!digitalNodeStates) return null;
    try {
      const wireResistance = useSettingsStore.getState().wireResistance;
      const netlist = extractNetlist({ components, wires }, 1, wireResistance);
      // Build position -> nodeId map
      const posToNode = new Map<string, number>();
      for (const node of netlist.nodes) {
        for (const cp of node.connectedPins) {
          const comp = components.find(c => c.id === cp.componentId);
          if (!comp) continue;
          try {
            const template = getTemplate(comp.type);
            const pin = template.pins.find(p => p.name === cp.pinName);
            if (!pin) continue;
            const pos = getPinWorldPosition(
              comp.position, pin.offset, comp.rotation,
              template.symbol.width, template.symbol.height, comp.flipped
            );
            posToNode.set(`${Math.round(pos.x * 100)},${Math.round(pos.y * 100)}`, node.id);
          } catch { /* skip */ }
        }
      }
      // Map each wire to its node's logic level
      const wireLogic = new Map<string, LogicLevel>();
      for (const wire of wires) {
        for (const p of wire.points) {
          const key = `${Math.round(p.x * 100)},${Math.round(p.y * 100)}`;
          const nodeId = posToNode.get(key);
          if (nodeId !== undefined) {
            const level = digitalNodeStates.get(nodeId);
            if (level !== undefined) {
              wireLogic.set(wire.id, level);
              break;
            }
          }
        }
      }
      return wireLogic;
    } catch {
      return null;
    }
  }, [digitalNodeStates, components, wires]);

  // Compute all pin positions and wire endpoint positions for connectivity checking
  const connectedWireIds = useMemo(() => {
    // Collect all pin positions as rounded keys
    const pinKeys = new Set<string>();
    for (const comp of components) {
      const template = getTemplate(comp.type);
      if (!template) continue;
      for (const pin of template.pins) {
        const pos = getPinWorldPosition(
          comp.position, pin.offset, comp.rotation,
          template.symbol.width, template.symbol.height, comp.flipped
        );
        pinKeys.add(`${Math.round(pos.x * 100)},${Math.round(pos.y * 100)}`);
      }
    }

    // Collect all wire endpoint positions (to detect wire-to-wire connections)
    const wireEndpointKeys = new Map<string, string[]>(); // key -> wire IDs touching this point
    for (const wire of wires) {
      if (wire.points.length < 2) continue;
      for (const p of wire.points) {
        const key = `${Math.round(p.x * 100)},${Math.round(p.y * 100)}`;
        const ids = wireEndpointKeys.get(key) || [];
        ids.push(wire.id);
        wireEndpointKeys.set(key, ids);
      }
    }

    // A wire endpoint is connected if it touches a pin OR touches another wire's point
    const connected = new Set<string>();
    for (const wire of wires) {
      if (wire.points.length < 2) continue;
      const startKey = `${Math.round(wire.points[0].x * 100)},${Math.round(wire.points[0].y * 100)}`;
      const endKey = `${Math.round(wire.points[wire.points.length - 1].x * 100)},${Math.round(wire.points[wire.points.length - 1].y * 100)}`;

      const startOk = pinKeys.has(startKey) || (wireEndpointKeys.get(startKey)?.length ?? 0) > 1;
      const endOk = pinKeys.has(endKey) || (wireEndpointKeys.get(endKey)?.length ?? 0) > 1;

      if (startOk && endOk) {
        connected.add(wire.id);
      }
    }
    return connected;
  }, [components, wires]);

  // Compute which components have labels blocked by wires/other components
  const labelBlockedMap = useMemo(() => {
    // Collect all wire segments as [x1,y1,x2,y2] for fast checking
    const wireSegs: [number, number, number, number][] = [];
    for (const wire of wires) {
      for (let i = 0; i < wire.points.length - 1; i++) {
        wireSegs.push([wire.points[i].x, wire.points[i].y, wire.points[i + 1].x, wire.points[i + 1].y]);
      }
    }

    // Check if a horizontal range [xMin, xMax] at a given y has a wire segment crossing through it
    function hasWireInZone(xMin: number, xMax: number, yMin: number, yMax: number): boolean {
      for (const [x1, y1, x2, y2] of wireSegs) {
        // Quick AABB check: does segment overlap the zone?
        const segMinX = Math.min(x1, x2);
        const segMaxX = Math.max(x1, x2);
        const segMinY = Math.min(y1, y2);
        const segMaxY = Math.max(y1, y2);
        if (segMaxX < xMin || segMinX > xMax || segMaxY < yMin || segMinY > yMax) continue;
        return true;
      }
      return false;
    }

    // Also check if another component's bounding box overlaps a label zone
    function hasComponentInZone(xMin: number, xMax: number, yMin: number, yMax: number, excludeId: string): boolean {
      for (const other of components) {
        if (other.id === excludeId) continue;
        const ot = getTemplate(other.type);
        if (!ot) continue;
        const ox = other.position.x;
        const oy = other.position.y;
        const ow = ot.symbol.width;
        const oh = ot.symbol.height;
        if (ox + ow < xMin || ox > xMax || oy + oh < yMin || oy > yMax) continue;
        return true;
      }
      return false;
    }

    const result = new Map<string, { aboveBlocked: boolean; belowBlocked: boolean }>();
    for (const comp of components) {
      const template = getTemplate(comp.type);
      if (!template) continue;
      const w = template.symbol.width;
      const h = template.symbol.height;
      // Label zone above: from x to x+w, y-1 to y
      const aboveZone = { xMin: comp.position.x, xMax: comp.position.x + w, yMin: comp.position.y - 1, yMax: comp.position.y };
      // Label zone below: from x to x+w, y+h to y+h+1
      const belowZone = { xMin: comp.position.x, xMax: comp.position.x + w, yMin: comp.position.y + h, yMax: comp.position.y + h + 1 };

      const aboveBlocked = hasWireInZone(aboveZone.xMin, aboveZone.xMax, aboveZone.yMin, aboveZone.yMax)
        || hasComponentInZone(aboveZone.xMin, aboveZone.xMax, aboveZone.yMin, aboveZone.yMax, comp.id);
      const belowBlocked = hasWireInZone(belowZone.xMin, belowZone.xMax, belowZone.yMin, belowZone.yMax)
        || hasComponentInZone(belowZone.xMin, belowZone.xMax, belowZone.yMin, belowZone.yMax, comp.id);

      result.set(comp.id, { aboveBlocked, belowBlocked });
    }
    return result;
  }, [components, wires]);

  // Wire crossing detection for bridge rendering
  const wireCrossingsMap = useMemo(() => findWireCrossings(wires), [wires]);

  // Wire overlap detection
  const overlappingSegments = useMemo(() => findOverlappingSegments(wires), [wires]);

  // Wire stretching preview: which unselected wire endpoints are attached to selected component pins
  const attachedWireEndpoints = useMemo(() => {
    if (selectedIds.length === 0) return new Map<string, Set<number>>();

    // Collect pin positions of selected components
    const pinKeys = new Set<string>();
    for (const id of selectedIds) {
      const comp = components.find(c => c.id === id);
      if (!comp) continue;
      try {
        const template = getTemplate(comp.type);
        for (const pin of template.pins) {
          const pos = getPinWorldPosition(
            comp.position, pin.offset, comp.rotation,
            template.symbol.width, template.symbol.height, comp.flipped
          );
          pinKeys.add(`${Math.round(pos.x * 100)},${Math.round(pos.y * 100)}`);
        }
      } catch { /* skip */ }
    }

    // Find unselected wire point indices that match
    const result = new Map<string, Set<number>>();
    for (const wire of wires) {
      if (selectedIds.includes(wire.id)) continue;
      for (let i = 0; i < wire.points.length; i++) {
        const key = `${Math.round(wire.points[i].x * 100)},${Math.round(wire.points[i].y * 100)}`;
        if (pinKeys.has(key)) {
          if (!result.has(wire.id)) result.set(wire.id, new Set());
          result.get(wire.id)!.add(i);
        }
      }
    }
    return result;
  }, [components, wires, selectedIds]);

  // Convert screen coordinates to world/grid coordinates
  const toWorld = useCallback((e: React.MouseEvent): Point => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const rect = svg.getBoundingClientRect();
    const screenX = e.clientX - rect.left;
    const screenY = e.clientY - rect.top;
    return screenToWorld(screenX, screenY, panOffset, zoom);
  }, [panOffset, zoom]);

  const toWorldSnapped = useCallback((e: React.MouseEvent): Point => {
    return snapToGrid(toWorld(e));
  }, [toWorld]);

  // Mouse handlers
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button === 1 || (e.button === 0 && e.altKey)) {
      setIsPanning(true);
      setPanStart({ x: e.clientX - panOffset.x, y: e.clientY - panOffset.y });
      e.preventDefault();
      return;
    }

    if (e.button !== 0) return;

    const worldPos = toWorldSnapped(e);

    // If marking unknowns, place a marker at click position
    if (markingUnknown && mode === 'select') {
      addMarker(worldPos);
      toggleMarkingUnknown();
      return;
    }

    if (mode === 'place' && placingType) {
      const template = getTemplate(placingType);
      if (template) {
        addComponent(
          placingType,
          template.refDesPrefix,
          worldPos,
          placingRotation,
          { ...template.defaultProperties }
        );
      }
      return;
    }

    if (mode === 'wire') {
      if (wirePoints.length === 0) {
        addWirePoint(worldPos);
      } else {
        const lastPoint = wirePoints[wirePoints.length - 1];
        const intermediate: Point[] = [];
        if (lastPoint.x !== worldPos.x && lastPoint.y !== worldPos.y) {
          intermediate.push({ x: worldPos.x, y: lastPoint.y });
        }
        for (const p of intermediate) {
          addWirePoint(p);
        }
        addWirePoint(worldPos);

        // Check if we clicked on a pin - if so, finish the wire
        const isOnPin = components.some(comp => {
          const template = getTemplate(comp.type);
          if (!template) return false;
          return template.pins.some(pin => {
            const pinPos = getPinWorldPosition(
              comp.position, pin.offset, comp.rotation,
              template.symbol.width, template.symbol.height, comp.flipped
            );
            return Math.abs(pinPos.x - worldPos.x) < 0.5 && Math.abs(pinPos.y - worldPos.y) < 0.5;
          });
        });

        if (isOnPin && wirePoints.length >= 1) {
          const allPoints = [...wirePoints, ...intermediate, worldPos];
          addWire(allPoints);
          clearWirePoints();
        }
      }
      return;
    }

    if (mode === 'select') {
      // Check if clicked on a component (hit test using bounding box)
      const raw = toWorld(e);
      const clickedComp = components.find(comp => {
        const template = getTemplate(comp.type);
        if (!template) return false;
        const w = template.symbol.width;
        const h = template.symbol.height;
        // Component position is top-left; check if click is within bounding box + margin
        const margin = 0.5;
        return raw.x >= comp.position.x - margin &&
               raw.x <= comp.position.x + w + margin &&
               raw.y >= comp.position.y - margin &&
               raw.y <= comp.position.y + h + margin;
      });

      if (clickedComp) {
        if (e.shiftKey) {
          toggleSelect(clickedComp.id);
        } else {
          if (!selectedIds.includes(clickedComp.id)) {
            select(clickedComp.id);
          }
          // Start dragging all selected items (components + wires)
          setDragStart(worldPos);
          setDragOffset({ x: 0, y: 0 });
        }
        return;
      }

      // Check if clicked on a wire that's already selected — start drag
      const clickedSelectedWire = wires.find(wire => {
        if (!selectedIds.includes(wire.id)) return false;
        for (let i = 0; i < wire.points.length - 1; i++) {
          const a = wire.points[i];
          const b = wire.points[i + 1];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const lenSq = dx * dx + dy * dy;
          if (lenSq === 0) continue;
          let t = ((raw.x - a.x) * dx + (raw.y - a.y) * dy) / lenSq;
          t = Math.max(0, Math.min(1, t));
          const closestX = a.x + t * dx;
          const closestY = a.y + t * dy;
          const dist = Math.sqrt((raw.x - closestX) ** 2 + (raw.y - closestY) ** 2);
          if (dist < 0.5) return true;
        }
        return false;
      });

      if (clickedSelectedWire) {
        setDragStart(worldPos);
        setDragOffset({ x: 0, y: 0 });
        return;
      }

      // Check if clicked on a wire
      const clickedWire = wires.find(wire => {
        for (let i = 0; i < wire.points.length - 1; i++) {
          const a = wire.points[i];
          const b = wire.points[i + 1];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const lenSq = dx * dx + dy * dy;
          if (lenSq === 0) continue;
          let t = ((raw.x - a.x) * dx + (raw.y - a.y) * dy) / lenSq;
          t = Math.max(0, Math.min(1, t));
          const closestX = a.x + t * dx;
          const closestY = a.y + t * dy;
          const dist = Math.sqrt((raw.x - closestX) ** 2 + (raw.y - closestY) ** 2);
          if (dist < 0.5) return true;
        }
        return false;
      });

      if (clickedWire) {
        if (e.shiftKey) {
          toggleSelect(clickedWire.id);
        } else {
          select(clickedWire.id);
        }
        return;
      }

      if (!e.shiftKey) {
        clearSelection();
      }
      setMarqueeStart(toWorld(e));
      setMarqueeEnd(toWorld(e));
    }
  }, [mode, placingType, placingRotation, wirePoints, components, wires, selectedIds, panOffset, toWorld, toWorldSnapped, addComponent, addWirePoint, addWire, clearWirePoints, select, toggleSelect, clearSelection]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (isPanning) {
      setPanOffset({
        x: e.clientX - panStart.x,
        y: e.clientY - panStart.y,
      });
      return;
    }

    const worldPos = toWorldSnapped(e);

    if (mode === 'place' || mode === 'wire') {
      setGhostPosition(worldPos);
    }

    if (dragStart && selectedIds.length > 0) {
      const dx = worldPos.x - dragStart.x;
      const dy = worldPos.y - dragStart.y;
      setDragOffset({ x: dx, y: dy });
    }

    if (marqueeStart) {
      setMarqueeEnd(toWorld(e));
    }
  }, [isPanning, panStart, mode, dragStart, selectedIds, marqueeStart, toWorld, toWorldSnapped, setGhostPosition, setPanOffset]);

  const handleMouseUp = useCallback((e: React.MouseEvent) => {
    if (isPanning) {
      setIsPanning(false);
      return;
    }

    if (dragStart && (dragOffset.x !== 0 || dragOffset.y !== 0)) {
      moveItems(selectedIds, dragOffset);
      pushHistory();
      setDragStart(null);
      setDragOffset({ x: 0, y: 0 });
      return;
    }
    setDragStart(null);
    setDragOffset({ x: 0, y: 0 });

    if (marqueeStart && marqueeEnd) {
      const minX = Math.min(marqueeStart.x, marqueeEnd.x);
      const maxX = Math.max(marqueeStart.x, marqueeEnd.x);
      const minY = Math.min(marqueeStart.y, marqueeEnd.y);
      const maxY = Math.max(marqueeStart.y, marqueeEnd.y);

      if (Math.abs(maxX - minX) > 0.5 || Math.abs(maxY - minY) > 0.5) {
        const ids: string[] = [];
        for (const comp of components) {
          const cx = comp.position.x;
          const cy = comp.position.y;
          if (cx >= minX && cx <= maxX && cy >= minY && cy <= maxY) {
            ids.push(comp.id);
          }
        }
        for (const wire of wires) {
          if (wire.points.every(p => p.x >= minX && p.x <= maxX && p.y >= minY && p.y <= maxY)) {
            ids.push(wire.id);
          }
        }
        if (ids.length > 0) {
          selectMultiple(e.shiftKey ? [...selectedIds, ...ids] : ids);
        }
      }

      setMarqueeStart(null);
      setMarqueeEnd(null);
    }
  }, [isPanning, dragStart, dragOffset, marqueeStart, marqueeEnd, selectedIds, components, wires, moveItems, pushHistory, selectMultiple]);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
    const newZoom = Math.max(5, Math.min(100, zoom * factor));

    const newPanX = mouseX - (mouseX - panOffset.x) * (newZoom / zoom);
    const newPanY = mouseY - (mouseY - panOffset.y) * (newZoom / zoom);

    setZoom(newZoom);
    setPanOffset({ x: newPanX, y: newPanY });
  }, [zoom, panOffset, setZoom, setPanOffset]);

  const startPlacing = useEditorStore(s => s.startPlacing);

  // Keyboard handlers
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      const placingType = useEditorStore.getState().placingType;

      switch (e.key) {
        case 'Escape':
          cancelPlacing();
          clearSelection();
          clearWirePoints();
          setMode('select');
          break;

        case 'r':
        case 'R':
          if (e.ctrlKey || e.metaKey) {
            // Ctrl+R always rotates
            e.preventDefault();
            if (mode === 'place') {
              useEditorStore.getState().rotatePlacing();
            } else {
              for (const id of selectedIds) {
                const comp = components.find(c => c.id === id);
                if (comp) {
                  useCircuitStore.getState().updateComponentRotation(comp.id, (comp.rotation + 90) % 360);
                }
              }
            }
          } else if (mode === 'place') {
            // R in place mode rotates the ghost
            useEditorStore.getState().rotatePlacing();
          } else if (selectedIds.length > 0 && components.some(c => selectedIds.includes(c.id))) {
            // R with selected component rotates it
            for (const id of selectedIds) {
              const comp = components.find(c => c.id === id);
              if (comp) {
                useCircuitStore.getState().updateComponentRotation(comp.id, (comp.rotation + 90) % 360);
              }
            }
          } else {
            // R with nothing selected: place resistor
            startPlacing('resistor');
          }
          break;

        case 'c':
        case 'C':
          if (e.ctrlKey || e.metaKey) break; // Don't interfere with Ctrl+C
          startPlacing('capacitor');
          break;

        case 'l':
        case 'L':
          if (e.ctrlKey || e.metaKey) break;
          startPlacing('inductor');
          break;

        case 'k':
        case 'K':
          startPlacing('mutual_inductance');
          break;

        case 'g':
        case 'G':
          startPlacing('ground');
          break;

        case 'v':
        case 'V':
          if (e.ctrlKey || e.metaKey) break; // Don't interfere with Ctrl+V
          startPlacing('voltage_source');
          break;

        case 'i':
        case 'I':
          startPlacing('current_source');
          break;

        case 'q':
        case 'Q':
          // Cycle: bjt_npn -> bjt_pnp -> cancel
          if (mode === 'place' && placingType === 'bjt_npn') {
            startPlacing('bjt_pnp');
          } else if (mode === 'place' && placingType === 'bjt_pnp') {
            cancelPlacing();
          } else {
            startPlacing('bjt_npn');
          }
          break;

        case 'm':
        case 'M':
          if (e.ctrlKey || e.metaKey) break;
          // Cycle: nmos -> pmos -> cancel
          if (mode === 'place' && placingType === 'nmos') {
            startPlacing('pmos');
          } else if (mode === 'place' && placingType === 'pmos') {
            cancelPlacing();
          } else {
            startPlacing('nmos');
          }
          break;

        case 'd':
        case 'D':
          if (e.ctrlKey || e.metaKey) break;
          if (selectedIds.length > 0) {
            removeItems(selectedIds);
            clearSelection();
          } else {
            setMode('delete');
          }
          break;

        case 'w':
        case 'W':
          if (mode !== 'wire') {
            setMode('wire');
            clearWirePoints();
          }
          break;

        case 'Delete':
        case 'Backspace':
          if (selectedIds.length > 0) {
            removeItems(selectedIds);
            clearSelection();
          }
          break;

        case 'z':
          if (e.ctrlKey || e.metaKey) {
            if (e.shiftKey) {
              useCircuitStore.getState().redo();
            } else {
              useCircuitStore.getState().undo();
            }
            e.preventDefault();
          }
          break;

        case 'y':
          if (e.ctrlKey || e.metaKey) {
            useCircuitStore.getState().redo();
            e.preventDefault();
          }
          break;

        case 'a':
          if (e.ctrlKey || e.metaKey) {
            selectMultiple([
              ...components.map(c => c.id),
              ...wires.map(w => w.id),
            ]);
            e.preventDefault();
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mode, selectedIds, components, wires, cancelPlacing, clearSelection, clearWirePoints, setMode, removeItems, selectMultiple, startPlacing]);

  // Double-click to finish wire
  const handleDoubleClick = useCallback(() => {
    if (mode === 'wire' && wirePoints.length >= 2) {
      addWire(wirePoints);
      clearWirePoints();
    }
  }, [mode, wirePoints, addWire, clearWirePoints]);

  const gridPatternSize = 1;

  return (
    <svg
      ref={svgRef}
      className="schematic-canvas"
      width="100%"
      height="100%"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onWheel={handleWheel}
      onDoubleClick={handleDoubleClick}
      onContextMenu={e => e.preventDefault()}
      data-tutorial="canvas"
      style={{ background: '#fafafa', cursor: isPanning ? 'grabbing' : markingUnknown ? 'cell' : mode === 'place' ? 'crosshair' : mode === 'wire' ? 'crosshair' : 'default' }}
    >
      <defs>
        <pattern
          id="grid"
          width={gridPatternSize * zoom}
          height={gridPatternSize * zoom}
          patternUnits="userSpaceOnUse"
          x={panOffset.x % (gridPatternSize * zoom)}
          y={panOffset.y % (gridPatternSize * zoom)}
        >
          <circle
            cx={gridPatternSize * zoom / 2}
            cy={gridPatternSize * zoom / 2}
            r={0.8}
            fill="#ddd"
          />
        </pattern>
      </defs>

      {showGrid && (
        <rect width="100%" height="100%" fill="url(#grid)" />
      )}

      <g transform={`translate(${panOffset.x},${panOffset.y}) scale(${zoom})`}>
        {/* Wires */}
        {wires.map(wire => {
          const isSelected = selectedIds.includes(wire.id);
          const wdx = isSelected && dragStart ? dragOffset.x : 0;
          const wdy = isSelected && dragStart ? dragOffset.y : 0;

          // Wire stretching preview: apply dragOffset to attached endpoints of unselected wires
          const attachedIndices = attachedWireEndpoints.get(wire.id);
          let displayWire = wire;
          if ((wdx !== 0 || wdy !== 0) && isSelected) {
            displayWire = { ...wire, points: wire.points.map(p => ({ x: p.x + wdx, y: p.y + wdy })) };
          } else if (dragStart && (dragOffset.x !== 0 || dragOffset.y !== 0) && attachedIndices && attachedIndices.size > 0) {
            displayWire = {
              ...wire,
              points: wire.points.map((p, idx) =>
                attachedIndices.has(idx)
                  ? { x: p.x + dragOffset.x, y: p.y + dragOffset.y }
                  : p
              ),
            };
          }

          return (
            <WireRenderer
              key={wire.id}
              wire={displayWire}
              selected={isSelected}
              connected={connectedWireIds.has(wire.id)}
              crossings={wireCrossingsMap.get(wire.id)}
              overlappingSegments={overlappingSegments.size > 0 ? overlappingSegments : undefined}
              logicLevel={wireNodeMap?.get(wire.id) ?? undefined}
              onClick={(e) => {
                e.stopPropagation();
                if (e.shiftKey) toggleSelect(wire.id);
                else select(wire.id);
              }}
            />
          );
        })}

        {/* Wire preview */}
        {mode === 'wire' && wirePoints.length > 0 && (
          <WirePreview points={wirePoints} currentPoint={ghostPosition} />
        )}

        {/* Components */}
        {components.map(comp => {
          const template = getTemplate(comp.type);
          if (!template) return null;

          const isSelected = selectedIds.includes(comp.id);
          const dx = isSelected && dragStart ? dragOffset.x : 0;
          const dy = isSelected && dragStart ? dragOffset.y : 0;

          return (
            <React.Fragment key={comp.id}>
              <SchematicSymbol
                symbol={template.symbol}
                x={comp.position.x + dx}
                y={comp.position.y + dy}
                rotation={comp.rotation}
                flipped={comp.flipped}
                selected={isSelected}
                label={comp.refDes}
                valueLabel={getValueLabel(comp.type, comp.properties)}
                showValues={showValues}
                labelAboveBlocked={labelBlockedMap.get(comp.id)?.aboveBlocked}
                labelBelowBlocked={labelBlockedMap.get(comp.id)?.belowBlocked}
              />
              {/* Pin dots */}
              {template.pins.map((pin, i) => {
                const pinPos = getPinWorldPosition(
                  { x: comp.position.x + dx, y: comp.position.y + dy },
                  pin.offset,
                  comp.rotation,
                  template.symbol.width,
                  template.symbol.height,
                  comp.flipped
                );
                return (
                  <circle
                    key={i}
                    cx={pinPos.x}
                    cy={pinPos.y}
                    r={0.1}
                    fill={isSelected ? '#2196F3' : '#666'}
                  />
                );
              })}
              {/* Rotate button on selected component */}
              {isSelected && !dragStart && (
                <g
                  className="rotate-btn"
                  transform={`translate(${comp.position.x + dx + template.symbol.width / 2}, ${comp.position.y + dy - 0.8})`}
                  onClick={(e) => {
                    e.stopPropagation();
                    useCircuitStore.getState().updateComponentRotation(comp.id, (comp.rotation + 90) % 360);
                  }}
                  style={{ cursor: 'pointer' }}
                >
                  <circle r={0.45} fill="#fff" stroke="#2196F3" strokeWidth={0.06} />
                  <path
                    d="M -0.2 -0.15 A 0.2 0.2 0 1 1 0.15 -0.2"
                    fill="none"
                    stroke="#2196F3"
                    strokeWidth={0.06}
                    strokeLinecap="round"
                  />
                  <path
                    d="M 0.15 -0.2 L 0.25 -0.1 L 0.08 -0.12"
                    fill="#2196F3"
                    stroke="none"
                  />
                </g>
              )}
            </React.Fragment>
          );
        })}

        {/* Ghost component while placing */}
        {mode === 'place' && placingType && ghostPosition && (() => {
          const template = getTemplate(placingType);
          if (!template) return null;
          return (
            <SchematicSymbol
              symbol={template.symbol}
              x={ghostPosition.x}
              y={ghostPosition.y}
              rotation={placingRotation}
              ghost
            />
          );
        })()}

        {/* Unknown markers overlay */}
        <UnknownMarkerOverlay />

        {/* Node labels */}
        {showNodeLabels && nodeLabels.map((nl, i) => (
          <g key={`nl-${i}`}>
            <rect
              x={nl.x + 0.15}
              y={nl.y - 0.55}
              width={nl.label.length * 0.32 + 0.2}
              height={0.55}
              rx={0.1}
              fill="rgba(255,255,255,0.85)"
              stroke="#1565C0"
              strokeWidth={0.04}
            />
            <text
              x={nl.x + 0.25}
              y={nl.y - 0.15}
              fill="#1565C0"
              fontSize={0.4}
              fontWeight="bold"
              fontFamily="monospace"
            >
              {nl.label}
            </text>
          </g>
        ))}

        {/* Digital state indicators on components */}
        {digitalResult?.currentState && components.map(comp => {
          if (comp.type !== 'led') return null;
          const outputs = digitalResult.currentState.componentOutputs.get(comp.id);
          const anodeVal = outputs?.anode ?? -1;
          const isOn = anodeVal === 1;
          const ledColor = (comp.properties.color as string) || 'red';
          const glowColors: Record<string, string> = {
            red: '#FF1744', green: '#00E676', blue: '#2979FF',
            yellow: '#FFEA00', white: '#FFFFFF'
          };
          if (!isOn) return null;
          const template = getTemplate(comp.type);
          return (
            <circle
              key={`led-glow-${comp.id}`}
              cx={comp.position.x + template.symbol.width / 2}
              cy={comp.position.y + template.symbol.height / 2}
              r={1.2}
              fill={glowColors[ledColor] || '#FF1744'}
              opacity={0.3}
            />
          );
        })}

        {/* Multimeter live reading overlay */}
        {dcResult && dcResult.converged && components.map(comp => {
          if (comp.type !== 'multimeter') return null;
          const reading = multimeterReadings.get(comp.id);
          if (!reading) return null;
          const template = getTemplate(comp.type);
          if (!template) return null;
          const isSelected = selectedIds.includes(comp.id);
          const dx = isSelected && dragStart ? dragOffset.x : 0;
          const dy = isSelected && dragStart ? dragOffset.y : 0;
          const cx = template.symbol.width / 2;
          const cy = template.symbol.height / 2;
          const flipScale = comp.flipped ? -1 : 1;
          return (
            <g key={`meter-${comp.id}`}
              transform={`translate(${comp.position.x + dx + cx},${comp.position.y + dy + cy}) rotate(${comp.rotation}) scale(1,${flipScale}) translate(${-cx},${-cy})`}>
              {/* Cover static "0.000" with live reading */}
              <rect x={2.1} y={0.6} width={5.3} height={2.3} fill="#C8E6C9" rx={0.1} />
              <text x={4.75} y={2} fontSize={1.0} textAnchor="middle" dominantBaseline="central"
                fill="#1B5E20" fontWeight="bold" fontFamily="monospace" style={{ userSelect: 'none' }}>
                {reading.text}
              </text>
              {/* Update mode indicator */}
              <rect x={5.5} y={0.6} width={1.8} height={0.7} fill="#A5D6A7" rx={0.05} />
              <text x={6.4} y={1.05} fontSize={0.4} textAnchor="middle" dominantBaseline="central"
                fill="#1B5E20" style={{ userSelect: 'none' }}>
                {reading.unit}
              </text>
            </g>
          );
        })}

        {/* Oscilloscope live reading overlay */}
        {dcResult && dcResult.converged && components.map(comp => {
          if (comp.type !== 'oscilloscope') return null;
          const reading = scopeReadings.get(comp.id);
          if (!reading) return null;
          const template = getTemplate(comp.type);
          if (!template) return null;
          const isSelected = selectedIds.includes(comp.id);
          const dx = isSelected && dragStart ? dragOffset.x : 0;
          const dy = isSelected && dragStart ? dragOffset.y : 0;
          const cx = template.symbol.width / 2;
          const cy = template.symbol.height / 2;
          const flipScale = comp.flipped ? -1 : 1;
          return (
            <g key={`scope-${comp.id}`}
              transform={`translate(${comp.position.x + dx + cx},${comp.position.y + dy + cy}) rotate(${comp.rotation}) scale(1,${flipScale}) translate(${-cx},${-cy})`}>
              {/* Cover static waveforms with live readings */}
              <rect x={2.1} y={0.6} width={5.3} height={6.8} fill="#1B5E20" rx={0.1} />
              {/* CH1 reading */}
              <text x={2.4} y={1.5} fontSize={0.45} fill="#FFD600" fontFamily="monospace" style={{ userSelect: 'none' }}>
                CH1
              </text>
              <text x={4.75} y={3} fontSize={0.9} textAnchor="middle" dominantBaseline="central"
                fill="#FFD600" fontWeight="bold" fontFamily="monospace" style={{ userSelect: 'none' }}>
                {reading.ch1}
              </text>
              {/* Divider line */}
              <line x1={2.3} y1={4} x2={7.2} y2={4} stroke="#2E7D32" strokeWidth={0.05} />
              {/* CH2 reading */}
              <text x={2.4} y={4.8} fontSize={0.45} fill="#00E5FF" fontFamily="monospace" style={{ userSelect: 'none' }}>
                CH2
              </text>
              <text x={4.75} y={6} fontSize={0.9} textAnchor="middle" dominantBaseline="central"
                fill="#00E5FF" fontWeight="bold" fontFamily="monospace" style={{ userSelect: 'none' }}>
                {reading.ch2}
              </text>
            </g>
          );
        })}
      </g>

      {/* Marquee selection rectangle */}
      {marqueeStart && marqueeEnd && (
        <rect
          x={Math.min(marqueeStart.x * zoom + panOffset.x, marqueeEnd.x * zoom + panOffset.x)}
          y={Math.min(marqueeStart.y * zoom + panOffset.y, marqueeEnd.y * zoom + panOffset.y)}
          width={Math.abs((marqueeEnd.x - marqueeStart.x) * zoom)}
          height={Math.abs((marqueeEnd.y - marqueeStart.y) * zoom)}
          fill="rgba(33, 150, 243, 0.1)"
          stroke="#2196F3"
          strokeWidth={1}
          strokeDasharray="4 2"
        />
      )}
    </svg>
  );
};
