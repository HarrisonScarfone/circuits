// ============================================================
// Core Types for Analog Circuit Simulator
// ============================================================

// --- Geometry ---

export interface Point {
  x: number;
  y: number;
}

// --- Symbol Primitives (for SVG rendering) ---

export type SymbolPrimitive =
  | { kind: 'line'; x1: number; y1: number; x2: number; y2: number }
  | { kind: 'rect'; x: number; y: number; width: number; height: number; fill?: string }
  | { kind: 'circle'; cx: number; cy: number; r: number; fill?: string }
  | { kind: 'path'; d: string; fill?: string }
  | { kind: 'text'; x: number; y: number; text: string; fontSize?: number; anchor?: string }
  | { kind: 'polyline'; points: string; fill?: string }
  | { kind: 'arc'; cx: number; cy: number; r: number; startAngle: number; endAngle: number };

export interface SymbolDefinition {
  primitives: SymbolPrimitive[];
  width: number;
  height: number;
}

// --- Pin ---

export interface PinDefinition {
  offset: Point;
  name: string;
}

// --- Property Schema ---

export interface PropertySchema {
  key: string;
  label: string;
  type: 'number' | 'string' | 'select';
  unit?: string;
  options?: string[]; // for 'select' type
  min?: number;
  max?: number;
}

// --- Component Template ---

export type ComponentType =
  | 'resistor'
  | 'capacitor'
  | 'inductor'
  | 'voltage_source'
  | 'current_source'
  | 'ground'
  | 'diode'
  | 'opamp'
  | 'bjt_npn'
  | 'bjt_pnp'
  | 'nmos'
  | 'pmos'
  | 'mutual_inductance'
  | 'oscilloscope'
  | 'multimeter'
  // Digital components
  | 'gate_and'
  | 'gate_or'
  | 'gate_not'
  | 'gate_nand'
  | 'gate_nor'
  | 'gate_xor'
  | 'gate_xnor'
  | 'gate_buffer'
  | 'digital_input'
  | 'digital_output'
  | 'clock_source'
  | 'sr_latch'
  | 'd_flipflop'
  | 'jk_flipflop'
  | 'mux_2to1'
  | 'demux_1to2'
  | 'decoder_2to4'
  | 'encoder_4to2'
  | 'register_4bit'
  | 'counter_4bit'
  | 'shift_register'
  | 'rom_16x4'
  // Control system components
  | 'ctrl_summing'
  | 'ctrl_gain'
  | 'ctrl_integrator'
  | 'ctrl_differentiator'
  | 'ctrl_transfer_fn'
  | 'ctrl_pid'
  | 'ctrl_plant'
  | 'ctrl_sensor'
  | 'ctrl_step_input'
  | 'ctrl_scope'
  | 'ctrl_saturation'
  | 'ctrl_delay'
  // LED
  | 'led'
  // Instruments
  | 'waveform_generator';

export type SimulatorDomain = 'analog' | 'digital' | 'controls';

export interface ComponentTemplate {
  type: ComponentType;
  displayName: string;
  category: 'passive' | 'source' | 'semiconductor' | 'special' | 'digital_gate' | 'digital_io' | 'digital_memory' | 'digital_mux' | 'digital_combo' | 'digital_register' | 'ctrl_blocks' | 'ctrl_io' | 'ctrl_nonlinear';
  domain?: SimulatorDomain;
  refDesPrefix: string;
  pins: PinDefinition[];
  defaultProperties: Record<string, number | string>;
  propertySchema: PropertySchema[];
  symbol: SymbolDefinition;
}

// --- Placed Component Instance ---

export interface ComponentInstance {
  id: string;
  type: ComponentType;
  refDes: string;
  position: Point;
  rotation: number; // 0, 90, 180, 270
  properties: Record<string, number | string>;
  flipped?: boolean;
}

// --- Wires ---

export interface Wire {
  id: string;
  points: Point[]; // ordered list of vertices (Manhattan routing)
  properties?: Record<string, number | string>;
}

// --- Circuit State ---

export interface CircuitState {
  components: ComponentInstance[];
  wires: Wire[];
}

// --- Editor State ---

export type EditorMode = 'select' | 'place' | 'wire' | 'delete';

export interface EditorState {
  mode: EditorMode;
  placingType: ComponentType | null;
  placingRotation: number;
  selectedIds: string[]; // component or wire ids
  ghostPosition: Point | null;
  wirePoints: Point[]; // points accumulated while drawing a wire
  zoom: number;
  panOffset: Point;
  gridSize: number;
}

// --- Netlist (extracted for simulation) ---

export interface NetlistNode {
  id: number; // 0 = ground
  label: string;
  connectedPins: { componentId: string; pinName: string }[];
}

export interface NetlistEntry {
  componentId: string;
  type: ComponentType;
  refDes: string;
  properties: Record<string, number | string>;
  nodes: number[]; // node IDs for each pin (in pin order)
}

export interface Netlist {
  nodes: NetlistNode[];
  entries: NetlistEntry[];
  groundNodeId: number;
}

// --- Simulation Types ---

export type AnalysisType = 'dc' | 'ac' | 'transient' | 'digital' | 'controls';

export interface DCAnalysisConfig {
  type: 'dc';
}

export interface ACAnalysisConfig {
  type: 'ac';
  startFreq: number;
  stopFreq: number;
  pointsPerDecade: number;
  sourceId?: string; // which source to use as AC stimulus
}

export interface TransientAnalysisConfig {
  type: 'transient';
  stopTime: number;
  timeStep: number;
  maxStep?: number;
}

export interface DigitalAnalysisConfig {
  type: 'digital';
  clockCycles: number;
  inputOverrides?: Record<string, number>; // componentId -> value (0 or 1)
}

export interface ControlsAnalysisConfig {
  type: 'controls';
  stopTime: number;
  timeStep: number;
  inputType: 'step' | 'impulse' | 'ramp';
  inputAmplitude: number;
}

export type AnalysisConfig = DCAnalysisConfig | ACAnalysisConfig | TransientAnalysisConfig | DigitalAnalysisConfig | ControlsAnalysisConfig;

// --- Simulation Results ---

export interface DCResult {
  nodeVoltages: Map<number, number>;
  branchCurrents: Map<string, number>; // componentId -> current
  converged: boolean;
  iterations: number;
}

export interface ACDataPoint {
  frequency: number;
  nodeVoltages: Map<number, { real: number; imag: number }>;
  branchCurrents: Map<string, { real: number; imag: number }>;
}

export interface ACResult {
  points: ACDataPoint[];
  frequencies: number[];
}

export interface TransientDataPoint {
  time: number;
  nodeVoltages: Map<number, number>;
  branchCurrents: Map<string, number>;
}

export interface TransientResult {
  points: TransientDataPoint[];
  times: number[];
}

// --- Digital Simulation Results ---

export type LogicLevel = 0 | 1 | -1; // LOW, HIGH, UNKNOWN/FLOATING

export interface DigitalState {
  nodeStates: Map<number, LogicLevel>; // netlist node ID -> logic level
  componentOutputs: Map<string, Record<string, LogicLevel>>; // componentId -> { pinName: level }
  clockCycle: number;
}

export interface DigitalResult {
  states: DigitalState[]; // one per clock cycle (or single for combinational)
  currentState: DigitalState; // final state
  isSequential: boolean;
}

// --- Controls Simulation Results ---

export interface ControlsTimePoint {
  time: number;
  signals: Map<string, number>; // componentId -> signal value
}

export interface ControlsResult {
  timePoints: ControlsTimePoint[];
  times: number[];
  outputId: string | null; // primary output component
}

export interface SimulationResult {
  dc?: DCResult;
  ac?: ACResult;
  transient?: TransientResult;
  digital?: DigitalResult;
  controls?: ControlsResult;
  steps?: SolutionStep[];
  errors: string[];
  warnings: string[];
}

// --- KVL/KCL Step-by-Step Solution ---

export type SolutionStepType =
  | 'identify_nodes'
  | 'identify_loops'
  | 'write_kcl'
  | 'write_kvl'
  | 'supernode'
  | 'substitute'
  | 'solve'
  | 'calculate_currents'
  | 'summary';

export interface SolutionStep {
  type: SolutionStepType;
  title: string;
  lines: string[];
  equations?: string[];
  results?: Record<string, number>;
}

// --- Unknown Markers ---

export interface UnknownMarker {
  id: string;
  position: Point;
  label: string; // e.g. "?", "Vx", "I1"
}

// --- Problem Generator ---

export type ProblemDifficulty = 'easy' | 'medium' | 'hard';

export type ProblemType =
  | 'series_resistors'
  | 'parallel_resistors'
  | 'voltage_divider'
  | 'current_divider'
  | 'wheatstone_bridge'
  | 'rc_circuit'
  | 'rl_circuit'
  | 'rlc_circuit'
  | 'opamp_inverting'
  | 'opamp_noninverting'
  | 'opamp_summing'
  | 'opamp_difference'
  | 'opamp_integrator'
  | 'opamp_follower'
  | 'bjt_bias'
  | 'bjt_voltage_divider_bias'
  | 'bjt_emitter_follower'
  | 'bjt_current_mirror'
  | 'bjt_diff_pair'
  | 'mosfet_common_source'
  | 'mosfet_source_follower'
  | 'cmos_inverter'
  | 'diode_rectifier'
  | 'thevenin'
  // Power & RF
  | 'power_factor'
  | 'lc_resonance'
  | 'impedance_matching'
  | 'transformer'
  | 'full_bridge_rectifier';

export interface GeneratedProblem {
  id: string;
  type: ProblemType;
  difficulty: ProblemDifficulty;
  title: string;
  description: string;
  circuit: CircuitState;
  questions: ProblemQuestion[];
  hints: string[];
}

export interface ProblemQuestion {
  id: string;
  text: string;
  answer: number;
  unit: string;
  tolerance: number; // percentage tolerance for answer checking
}
