/**
 * Control Systems Block Diagram Simulation Engine
 *
 * Evaluates signal flow through control blocks and produces time-domain
 * output (step response, impulse response, ramp response).
 *
 * Algorithm overview:
 *   1. Build connectivity map via spatial pin matching
 *   2. Assign signal IDs to each connected net
 *   3. Locate input sources (ctrl_step_input) and outputs (ctrl_scope)
 *   4. Topologically sort blocks (handle feedback via iterative settling)
 *   5. March through time, evaluating every block per step
 */

import type {
  ComponentInstance,
  Wire,
  ControlsAnalysisConfig,
  ControlsResult,
  ControlsTimePoint,
} from '../../types';
import { getTemplate } from '../../editor/symbols/registry';
import { getPinWorldPosition } from '../../editor/geometry/grid';

// ────────────────────────────────────────────────────────
// Internal types
// ────────────────────────────────────────────────────────

/** A resolved pin with its world-space position and owning component. */
interface ResolvedPin {
  componentId: string;
  pinName: string;
  x: number;
  y: number;
}

/** Signal net: a group of pins that share the same electrical node. */
interface SignalNet {
  id: string;          // e.g. "net_0"
  pins: ResolvedPin[];
}

/** Directed connection metadata for a single block. */
interface BlockInfo {
  component: ComponentInstance;
  inputSignals: Map<string, string>;   // pinName -> signalId
  outputSignals: Map<string, string>;  // pinName -> signalId
}

/** Per-block persistent state used by stateful blocks (integrators, etc.). */
interface BlockState {
  // Integrator
  integral: number;
  prevInput: number;
  // Differentiator
  prevDiffInput: number;
  // PID
  pidIntegral: number;
  pidPrevError: number;
  // Delay buffer
  delayBuffer: number[];
  delayIndex: number;
  // Transfer function state-space
  tfState: number[];
}

// ────────────────────────────────────────────────────────
// Polynomial parsing for transfer functions
// ────────────────────────────────────────────────────────

/**
 * Parse a polynomial string like "s^2+2s+1" or "1,2,1" into coefficient
 * array in *descending* power order: [a_n, a_{n-1}, ... a_0].
 *
 * Supported formats:
 *   - Comma-separated coefficients (highest power first): "1,2,1" -> [1,2,1]
 *   - Symbolic: "s^2+2s+1" -> [1,2,1]
 *   - Plain number: "5" -> [5]
 */
function parsePolynomial(raw: string): number[] {
  const s = raw.trim();

  // Format 1: comma-separated coefficients
  if (s.includes(',')) {
    return s.split(',').map((c) => parseFloat(c.trim()));
  }

  // Format 2: check if it's just a plain number
  const asNum = parseFloat(s);
  if (!isNaN(asNum) && /^[+-]?\d+(\.\d+)?$/.test(s)) {
    return [asNum];
  }

  // Format 3: symbolic polynomial in s, e.g. "s^2+2s+1" or "3s^3 - s + 7"
  // Tokenise into terms by splitting on + or - while keeping the sign.
  const terms = s.replace(/\s+/g, '').match(/[+-]?[^+-]+/g) ?? [s];
  let order = 0;

  // First pass: determine the polynomial order
  const parsed: { coeff: number; power: number }[] = [];
  for (const term of terms) {
    const t = term.trim();
    if (t === '') continue;

    const m = t.match(/^([+-]?\d*\.?\d*)\s*s(?:\^(\d+))?$/);
    if (m) {
      // Term with s
      const coeffStr = m[1];
      const coeff =
        coeffStr === '' || coeffStr === '+' ? 1 : coeffStr === '-' ? -1 : parseFloat(coeffStr);
      const power = m[2] !== undefined ? parseInt(m[2], 10) : 1;
      parsed.push({ coeff, power });
      order = Math.max(order, power);
    } else {
      // Constant term
      parsed.push({ coeff: parseFloat(t), power: 0 });
    }
  }

  const coeffs = new Array<number>(order + 1).fill(0);
  for (const { coeff, power } of parsed) {
    coeffs[order - power] += coeff;
  }
  return coeffs;
}

/**
 * Convert a transfer function N(s)/D(s) given as coefficient arrays
 * (descending power) into a controllable-canonical state-space form
 * (A, B, C, D matrices stored as flat arrays for a SISO system).
 *
 * For a strictly proper system (deg N < deg D) D_scalar = 0.
 * For a proper system (deg N == deg D) we factor out the direct term.
 */
interface StateSpace {
  A: number[][];   // n x n
  B: number[];     // n x 1
  C: number[];     // 1 x n
  D: number;       // scalar feed-through
  n: number;       // state dimension
}

function toStateSpace(num: number[], den: number[]): StateSpace {
  // Normalise so leading denominator coefficient is 1
  const d0 = den[0];
  const dn = den.map((v) => v / d0);
  let nn = num.map((v) => v / d0);

  const n = dn.length - 1; // system order

  if (n === 0) {
    // Static gain
    return { A: [], B: [], C: [], D: nn[0] ?? 0, n: 0 };
  }

  // Ensure numerator length matches denominator length by zero-padding on the left
  while (nn.length < dn.length) {
    nn = [0, ...nn];
  }

  // Direct feed-through
  const Dscalar = nn[0];

  // Modified numerator after removing direct term
  const bCoeffs = nn.slice(1).map((v, i) => v - Dscalar * dn[i + 1]);

  // Controllable canonical form
  const A: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0));
  for (let i = 0; i < n - 1; i++) {
    A[i][i + 1] = 1;
  }
  for (let i = 0; i < n; i++) {
    A[n - 1][i] = -dn[n - i];
  }

  const B = new Array<number>(n).fill(0);
  B[n - 1] = 1;

  const C = bCoeffs.slice();
  while (C.length < n) C.push(0);

  return { A, B, C, D: Dscalar, n };
}

/**
 * Advance a state-space system one time step using the matrix exponential
 * approximation (bilinear / Tustin method for better stability).
 *
 * x[k+1] = Ad * x[k] + Bd * u[k]
 * y[k]   = C * x[k] + D * u[k]
 *
 * We precompute Ad, Bd from (A, B) at each step; for efficiency we use a
 * simple RK4 integration of dx/dt = Ax + Bu over one dt interval.
 */
function ssStep(
  ss: StateSpace,
  state: number[],
  input: number,
  dt: number,
): { newState: number[]; output: number } {
  const { A, B, C, D, n } = ss;

  if (n === 0) {
    return { newState: [], output: D * input };
  }

  // f(x) = A*x + B*u
  const f = (x: number[]): number[] => {
    const dx = new Array<number>(n).fill(0);
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        dx[i] += A[i][j] * x[j];
      }
      dx[i] += B[i] * input;
    }
    return dx;
  };

  // RK4
  const k1 = f(state);
  const s2 = state.map((v, i) => v + 0.5 * dt * k1[i]);
  const k2 = f(s2);
  const s3 = state.map((v, i) => v + 0.5 * dt * k2[i]);
  const k3 = f(s3);
  const s4 = state.map((v, i) => v + dt * k3[i]);
  const k4 = f(s4);

  const newState = state.map(
    (v, i) => v + (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]),
  );

  // Output
  let y = D * input;
  for (let i = 0; i < n; i++) {
    y += C[i] * newState[i];
  }

  return { newState, output: y };
}

// ────────────────────────────────────────────────────────
// Connectivity: spatial pin matching
// ────────────────────────────────────────────────────────

const PIN_MATCH_THRESHOLD = 0.5;

/**
 * Build a list of all resolved pins in world coordinates.
 */
function resolveAllPins(components: ComponentInstance[]): ResolvedPin[] {
  const pins: ResolvedPin[] = [];
  for (const comp of components) {
    const template = getTemplate(comp.type);
    for (const pinDef of template.pins) {
      const pos = getPinWorldPosition(
        comp.position,
        pinDef.offset,
        comp.rotation,
        template.symbol.width,
        template.symbol.height,
        comp.flipped,
      );
      pins.push({
        componentId: comp.id,
        pinName: pinDef.name,
        x: Math.round(pos.x * 1000) / 1000,
        y: Math.round(pos.y * 1000) / 1000,
      });
    }
  }
  return pins;
}

/**
 * Build signal nets by grouping pins that are co-located or connected
 * through wires.
 */
function buildSignalNets(
  components: ComponentInstance[],
  wires: Wire[],
): SignalNet[] {
  const allPins = resolveAllPins(components);

  // Union-Find
  const parent = new Map<string, string>();
  const pinKey = (p: ResolvedPin) => `${p.componentId}::${p.pinName}`;

  for (const p of allPins) {
    const k = pinKey(p);
    parent.set(k, k);
  }

  function find(a: string): string {
    let r = a;
    while (parent.get(r) !== r) r = parent.get(r)!;
    // Path compression
    let c = a;
    while (c !== r) {
      const next = parent.get(c)!;
      parent.set(c, r);
      c = next;
    }
    return r;
  }

  function union(a: string, b: string): void {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) parent.set(ra, rb);
  }

  // Direct pin-to-pin matching (within threshold)
  for (let i = 0; i < allPins.length; i++) {
    for (let j = i + 1; j < allPins.length; j++) {
      const dx = allPins[i].x - allPins[j].x;
      const dy = allPins[i].y - allPins[j].y;
      if (Math.sqrt(dx * dx + dy * dy) < PIN_MATCH_THRESHOLD) {
        union(pinKey(allPins[i]), pinKey(allPins[j]));
      }
    }
  }

  // Pin-to-wire and wire-mediated matching
  // Build a quick spatial index of wire point -> list of pin keys touching it
  const wpBuckets = new Map<string, string[]>();

  const bucketKey = (x: number, y: number) =>
    `${Math.round(x * 100)}:${Math.round(y * 100)}`;

  for (const p of allPins) {
    const bk = bucketKey(p.x, p.y);
    if (!wpBuckets.has(bk)) wpBuckets.set(bk, []);
    wpBuckets.get(bk)!.push(pinKey(p));
  }

  // For each wire, gather all pins touching any of its points and union them
  for (const w of wires) {
    const touchingPinKeys: string[] = [];
    for (const pt of w.points) {
      const rx = Math.round(pt.x * 1000) / 1000;
      const ry = Math.round(pt.y * 1000) / 1000;
      // Check all pins near this wire point
      for (const p of allPins) {
        const dx = p.x - rx;
        const dy = p.y - ry;
        if (Math.sqrt(dx * dx + dy * dy) < PIN_MATCH_THRESHOLD) {
          touchingPinKeys.push(pinKey(p));
        }
      }
    }
    // Union all touching pins together through this wire
    for (let i = 1; i < touchingPinKeys.length; i++) {
      union(touchingPinKeys[0], touchingPinKeys[i]);
    }
  }

  // Group pins by their root
  const groups = new Map<string, ResolvedPin[]>();
  for (const p of allPins) {
    const root = find(pinKey(p));
    if (!groups.has(root)) groups.set(root, []);
    groups.get(root)!.push(p);
  }

  let netIdx = 0;
  const nets: SignalNet[] = [];
  for (const [, pins] of groups) {
    nets.push({ id: `net_${netIdx++}`, pins });
  }
  return nets;
}

// ────────────────────────────────────────────────────────
// Block graph construction
// ────────────────────────────────────────────────────────

/** Pin direction lookup for control blocks. */
function pinDirection(
  _componentType: string,
  pinName: string,
): 'input' | 'output' {
  // Output pins by convention
  if (pinName === 'out') return 'output';
  // Input pins
  if (pinName === 'in' || pinName === 'in1' || pinName === 'in2') return 'input';
  return 'input';
}

function buildBlockInfos(
  components: ComponentInstance[],
  nets: SignalNet[],
): Map<string, BlockInfo> {
  const infos = new Map<string, BlockInfo>();
  const compMap = new Map<string, ComponentInstance>();

  for (const c of components) {
    compMap.set(c.id, c);
    infos.set(c.id, {
      component: c,
      inputSignals: new Map(),
      outputSignals: new Map(),
    });
  }

  for (const net of nets) {
    for (const pin of net.pins) {
      const info = infos.get(pin.componentId);
      if (!info) continue;
      const dir = pinDirection(info.component.type, pin.pinName);
      if (dir === 'input') {
        info.inputSignals.set(pin.pinName, net.id);
      } else {
        info.outputSignals.set(pin.pinName, net.id);
      }
    }
  }

  return infos;
}

// ────────────────────────────────────────────────────────
// Topological sort (Kahn's algorithm with cycle tolerance)
// ────────────────────────────────────────────────────────

function topologicalSort(
  blockInfos: Map<string, BlockInfo>,
): string[] {
  // Build adjacency: an edge from block A to block B exists when
  // an output signal of A is an input signal of B.
  const outSigToBlock = new Map<string, string>();
  for (const [id, info] of blockInfos) {
    for (const [, sigId] of info.outputSignals) {
      outSigToBlock.set(sigId, id);
    }
  }

  const adj = new Map<string, Set<string>>();
  const inDeg = new Map<string, number>();

  for (const id of blockInfos.keys()) {
    adj.set(id, new Set());
    inDeg.set(id, 0);
  }

  for (const [id, info] of blockInfos) {
    for (const [, sigId] of info.inputSignals) {
      const src = outSigToBlock.get(sigId);
      if (src !== undefined && src !== id) {
        if (!adj.get(src)!.has(id)) {
          adj.get(src)!.add(id);
          inDeg.set(id, (inDeg.get(id) ?? 0) + 1);
        }
      }
    }
  }

  // Kahn's algorithm
  const queue: string[] = [];
  for (const [id, deg] of inDeg) {
    if (deg === 0) queue.push(id);
  }

  const sorted: string[] = [];
  while (queue.length > 0) {
    const node = queue.shift()!;
    sorted.push(node);
    for (const neighbour of adj.get(node) ?? []) {
      const nd = (inDeg.get(neighbour) ?? 1) - 1;
      inDeg.set(neighbour, nd);
      if (nd === 0) queue.push(neighbour);
    }
  }

  // Any remaining blocks are part of feedback loops; append them
  // in their original order (they will be handled by iterative settling).
  for (const id of blockInfos.keys()) {
    if (!sorted.includes(id)) {
      sorted.push(id);
    }
  }

  return sorted;
}

// ────────────────────────────────────────────────────────
// Input signal generation
// ────────────────────────────────────────────────────────

function generateInput(
  t: number,
  dt: number,
  config: ControlsAnalysisConfig,
  amplitude: number,
): number {
  switch (config.inputType) {
    case 'step':
      return t >= 0 ? amplitude : 0;
    case 'impulse':
      // Approximate Dirac delta: amplitude/dt in the first time step
      return t >= 0 && t < dt ? amplitude / dt : 0;
    case 'ramp':
      return t >= 0 ? amplitude * t : 0;
    default:
      return 0;
  }
}

// ────────────────────────────────────────────────────────
// Block evaluation
// ────────────────────────────────────────────────────────

/** Read a signal value from the current signal map (default 0). */
function sig(signals: Map<string, number>, id: string | undefined): number {
  if (id === undefined) return 0;
  return signals.get(id) ?? 0;
}

/** Safely read a numeric property. */
function numProp(props: Record<string, number | string>, key: string, fallback: number): number {
  const v = props[key];
  if (v === undefined) return fallback;
  if (typeof v === 'number') return v;
  const n = parseFloat(v);
  return isNaN(n) ? fallback : n;
}

/** Safely read a string property. */
function strProp(props: Record<string, number | string>, key: string, fallback: string): string {
  const v = props[key];
  if (v === undefined) return fallback;
  return String(v);
}

/**
 * Evaluate a single block, writing its output signal(s) into `signals`.
 * Returns nothing; mutates `signals` and `blockStates` in place.
 */
function evaluateBlock(
  info: BlockInfo,
  signals: Map<string, number>,
  blockStates: Map<string, BlockState>,
  dt: number,
  ssCache: Map<string, StateSpace>,
): void {
  const comp = info.component;
  const props = comp.properties;

  // Ensure block state exists
  if (!blockStates.has(comp.id)) {
    blockStates.set(comp.id, {
      integral: 0,
      prevInput: 0,
      prevDiffInput: 0,
      pidIntegral: 0,
      pidPrevError: 0,
      delayBuffer: [],
      delayIndex: 0,
      tfState: [],
    });
  }
  const bs = blockStates.get(comp.id)!;

  switch (comp.type) {
    // ── Gain ──
    case 'ctrl_gain': {
      const gain = numProp(props, 'gain', 1);
      const input = sig(signals, info.inputSignals.get('in'));
      const outSig = info.outputSignals.get('out');
      if (outSig) signals.set(outSig, gain * input);
      break;
    }

    // ── Summing junction ──
    case 'ctrl_summing': {
      const s1 = strProp(props, 'sign1', '+') === '-' ? -1 : 1;
      const s2 = strProp(props, 'sign2', '+') === '-' ? -1 : 1;
      const in1 = sig(signals, info.inputSignals.get('in1'));
      const in2 = sig(signals, info.inputSignals.get('in2'));
      const outSig = info.outputSignals.get('out');
      if (outSig) signals.set(outSig, s1 * in1 + s2 * in2);
      break;
    }

    // ── Integrator (1/s) using trapezoidal rule ──
    case 'ctrl_integrator': {
      const input = sig(signals, info.inputSignals.get('in'));
      bs.integral += 0.5 * (input + bs.prevInput) * dt;
      bs.prevInput = input;
      const outSig = info.outputSignals.get('out');
      if (outSig) signals.set(outSig, bs.integral);
      break;
    }

    // ── Differentiator (s) ──
    case 'ctrl_differentiator': {
      const input = sig(signals, info.inputSignals.get('in'));
      const deriv = dt > 0 ? (input - bs.prevDiffInput) / dt : 0;
      bs.prevDiffInput = input;
      const outSig = info.outputSignals.get('out');
      if (outSig) signals.set(outSig, deriv);
      break;
    }

    // ── PID controller ──
    case 'ctrl_pid': {
      const kp = numProp(props, 'kp', 1);
      const ki = numProp(props, 'ki', 0);
      const kd = numProp(props, 'kd', 0);
      const error = sig(signals, info.inputSignals.get('in'));

      // Integral term (trapezoidal)
      bs.pidIntegral += 0.5 * (error + bs.pidPrevError) * dt;

      // Derivative term
      const dError = dt > 0 ? (error - bs.pidPrevError) / dt : 0;

      const output = kp * error + ki * bs.pidIntegral + kd * dError;
      bs.pidPrevError = error;

      const outSig = info.outputSignals.get('out');
      if (outSig) signals.set(outSig, output);
      break;
    }

    // ── Plant (transfer function) ──
    case 'ctrl_plant': {
      const numStr = strProp(props, 'numerator', '1');
      const denStr = strProp(props, 'denominator', 's+1');
      const cacheKey = `plant_${comp.id}`;

      if (!ssCache.has(cacheKey)) {
        const num = parsePolynomial(numStr);
        const den = parsePolynomial(denStr);
        ssCache.set(cacheKey, toStateSpace(num, den));
      }
      const ss = ssCache.get(cacheKey)!;

      // Initialise state vector if needed
      if (bs.tfState.length !== ss.n) {
        bs.tfState = new Array<number>(ss.n).fill(0);
      }

      const input = sig(signals, info.inputSignals.get('in'));
      const { newState, output } = ssStep(ss, bs.tfState, input, dt);
      bs.tfState = newState;

      const outSig = info.outputSignals.get('out');
      if (outSig) signals.set(outSig, output);
      break;
    }

    // ── Transfer function (generic) ──
    case 'ctrl_transfer_fn': {
      const numStr = strProp(props, 'numerator', '1');
      const denStr = strProp(props, 'denominator', '1,1');
      const cacheKey = `tf_${comp.id}`;

      if (!ssCache.has(cacheKey)) {
        const num = parsePolynomial(numStr);
        const den = parsePolynomial(denStr);
        ssCache.set(cacheKey, toStateSpace(num, den));
      }
      const ss = ssCache.get(cacheKey)!;

      if (bs.tfState.length !== ss.n) {
        bs.tfState = new Array<number>(ss.n).fill(0);
      }

      const input = sig(signals, info.inputSignals.get('in'));
      const { newState, output } = ssStep(ss, bs.tfState, input, dt);
      bs.tfState = newState;

      const outSig = info.outputSignals.get('out');
      if (outSig) signals.set(outSig, output);
      break;
    }

    // ── Sensor (feedback gain) ──
    case 'ctrl_sensor': {
      const gain = numProp(props, 'gain', 1);
      const input = sig(signals, info.inputSignals.get('in'));
      const outSig = info.outputSignals.get('out');
      if (outSig) signals.set(outSig, gain * input);
      break;
    }

    // ── Saturation (clamp) ──
    case 'ctrl_saturation': {
      const lower = numProp(props, 'lower', -1);
      const upper = numProp(props, 'upper', 1);
      const input = sig(signals, info.inputSignals.get('in'));
      const clamped = Math.max(lower, Math.min(upper, input));
      const outSig = info.outputSignals.get('out');
      if (outSig) signals.set(outSig, clamped);
      break;
    }

    // ── Time delay ──
    case 'ctrl_delay': {
      const delayTime = numProp(props, 'delay', 1);
      const bufferLen = Math.max(1, Math.round(delayTime / dt));
      const input = sig(signals, info.inputSignals.get('in'));

      // Initialise buffer if empty or wrong size
      if (bs.delayBuffer.length !== bufferLen) {
        bs.delayBuffer = new Array<number>(bufferLen).fill(0);
        bs.delayIndex = 0;
      }

      // Read the oldest sample (the delayed output)
      const output = bs.delayBuffer[bs.delayIndex];

      // Write current input into the buffer at the current position
      bs.delayBuffer[bs.delayIndex] = input;
      bs.delayIndex = (bs.delayIndex + 1) % bufferLen;

      const outSig = info.outputSignals.get('out');
      if (outSig) signals.set(outSig, output);
      break;
    }

    // ── Step input (handled separately in the main loop) ──
    case 'ctrl_step_input':
      // Output already set by input generation phase
      break;

    // ── Scope (passive observer) ──
    case 'ctrl_scope':
      // Nothing to compute; signal is recorded automatically
      break;

    default:
      break;
  }
}

// ────────────────────────────────────────────────────────
// Main simulation entry point
// ────────────────────────────────────────────────────────

/**
 * Run a controls block-diagram simulation.
 *
 * @param components - All placed component instances in the schematic
 * @param wires      - All wires connecting pins
 * @param config     - Simulation configuration (stop time, step, input type)
 * @returns          - Time-domain simulation results
 */
export function runControlsSimulation(
  components: ComponentInstance[],
  wires: Wire[],
  config: ControlsAnalysisConfig,
): ControlsResult {
  const { stopTime, timeStep: dt } = config;

  // Filter to controls-domain components only
  const ctrlComponents = components.filter((c) => c.type.startsWith('ctrl_'));

  if (ctrlComponents.length === 0) {
    return { timePoints: [], times: [], outputId: null };
  }

  // 1. Build connectivity
  const nets = buildSignalNets(ctrlComponents, wires);

  // 2. Build block info (input/output signal mapping)
  const blockInfos = buildBlockInfos(ctrlComponents, nets);

  // 3. Find input sources and output sinks
  const inputSources = ctrlComponents.filter((c) => c.type === 'ctrl_step_input');
  const scopes = ctrlComponents.filter((c) => c.type === 'ctrl_scope');

  // Determine primary output: first scope, or last block in sorted order
  let outputId: string | null = null;
  if (scopes.length > 0) {
    outputId = scopes[0].id;
  }

  // 4. Topological sort
  const sortedIds = topologicalSort(blockInfos);

  // Separate stateless/algebraic blocks from source blocks for iteration
  const sourceIds = new Set(inputSources.map((c) => c.id));

  // 5. State-space cache (avoid re-parsing polynomials every step)
  const ssCache = new Map<string, StateSpace>();

  // 6. Per-block persistent state
  const blockStates = new Map<string, BlockState>();

  // 7. Signal map: signalId -> value
  const signals = new Map<string, number>();

  // Determine which blocks are in feedback loops for iterative settling
  const feedbackBlockIds = detectFeedbackBlocks(blockInfos);
  const maxSettlingIterations = feedbackBlockIds.size > 0 ? 10 : 1;
  const settlingTolerance = 1e-9;

  // 8. Time-march
  const timePoints: ControlsTimePoint[] = [];
  const times: number[] = [];
  const numSteps = Math.round(stopTime / dt) + 1;

  for (let step = 0; step < numSteps; step++) {
    const t = step * dt;

    // a. Set input source signals
    for (const src of inputSources) {
      const info = blockInfos.get(src.id);
      if (!info) continue;
      const amplitude = numProp(src.properties, 'amplitude', config.inputAmplitude);
      const value = generateInput(t, dt, config, amplitude);
      const outSig = info.outputSignals.get('out');
      if (outSig) signals.set(outSig, value);
    }

    // b. Evaluate blocks in topological order, iterating for feedback convergence
    for (let iter = 0; iter < maxSettlingIterations; iter++) {
      // Snapshot signals for convergence check
      const prevSignals = new Map(signals);

      for (const blockId of sortedIds) {
        if (sourceIds.has(blockId)) continue; // inputs already set
        const info = blockInfos.get(blockId);
        if (!info) continue;

        // For stateful blocks (integrators, transfer fns, delay), only
        // update their internal state on the FIRST iteration to avoid
        // double-integrating.
        if (iter > 0 && isStatefulBlock(info.component.type)) continue;

        evaluateBlock(info, signals, blockStates, dt, ssCache);
      }

      // Check convergence for algebraic loops
      if (maxSettlingIterations > 1) {
        let maxDiff = 0;
        for (const [key, val] of signals) {
          const prev = prevSignals.get(key) ?? 0;
          maxDiff = Math.max(maxDiff, Math.abs(val - prev));
        }
        if (maxDiff < settlingTolerance) break;
      }
    }

    // c. Record all signals keyed by component ID
    const pointSignals = new Map<string, number>();
    for (const comp of ctrlComponents) {
      const info = blockInfos.get(comp.id);
      if (!info) continue;

      // Record the output signal value for blocks that have outputs
      const outSig = info.outputSignals.get('out');
      if (outSig !== undefined) {
        pointSignals.set(comp.id, signals.get(outSig) ?? 0);
      }

      // For scopes, record the input signal value
      if (comp.type === 'ctrl_scope') {
        const inSig = info.inputSignals.get('in');
        if (inSig !== undefined) {
          pointSignals.set(comp.id, signals.get(inSig) ?? 0);
        }
      }
    }

    timePoints.push({ time: t, signals: pointSignals });
    times.push(t);
  }

  return { timePoints, times, outputId };
}

// ────────────────────────────────────────────────────────
// Helpers
// ────────────────────────────────────────────────────────

/** Returns true if the block type carries internal state across time steps. */
function isStatefulBlock(type: string): boolean {
  return (
    type === 'ctrl_integrator' ||
    type === 'ctrl_differentiator' ||
    type === 'ctrl_pid' ||
    type === 'ctrl_plant' ||
    type === 'ctrl_transfer_fn' ||
    type === 'ctrl_delay'
  );
}

/**
 * Detect blocks that participate in feedback loops by finding strongly
 * connected components of size > 1 (simplified: any block whose output
 * can reach its own input).
 */
function detectFeedbackBlocks(
  blockInfos: Map<string, BlockInfo>,
): Set<string> {
  // Build a directed graph: block -> set of successor blocks
  const outSigToBlock = new Map<string, string>();
  for (const [id, info] of blockInfos) {
    for (const [, sigId] of info.outputSignals) {
      outSigToBlock.set(sigId, id);
    }
  }

  const adj = new Map<string, Set<string>>();
  for (const id of blockInfos.keys()) {
    adj.set(id, new Set());
  }
  for (const [id, info] of blockInfos) {
    for (const [, sigId] of info.inputSignals) {
      const src = outSigToBlock.get(sigId);
      if (src !== undefined && src !== id) {
        adj.get(src)!.add(id);
      }
    }
  }

  // For each block, do a DFS to see if it can reach itself
  const feedbackBlocks = new Set<string>();

  for (const startId of blockInfos.keys()) {
    const visited = new Set<string>();
    const stack = [...(adj.get(startId) ?? [])];
    while (stack.length > 0) {
      const cur = stack.pop()!;
      if (cur === startId) {
        feedbackBlocks.add(startId);
        break;
      }
      if (visited.has(cur)) continue;
      visited.add(cur);
      for (const next of adj.get(cur) ?? []) {
        stack.push(next);
      }
    }
  }

  return feedbackBlocks;
}
