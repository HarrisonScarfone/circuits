import { v4 as uuidv4 } from 'uuid';
import type {
  GeneratedProblem,
  ProblemDifficulty,
  ProblemType,
  ProblemQuestion,
  ComponentInstance,
  Wire,
  Point,
} from '../../types';
import { getTemplate } from '../../editor/symbols/registry';
import { getPinWorldPosition } from '../../editor/geometry/grid';

export interface ProblemCategory {
  label: string;
  problems: { type: ProblemType; label: string }[];
}

export const PROBLEM_CATEGORIES: ProblemCategory[] = [
  {
    label: 'DC Basics',
    problems: [
      { type: 'series_resistors', label: 'Series Resistors' },
      { type: 'parallel_resistors', label: 'Parallel Resistors' },
      { type: 'voltage_divider', label: 'Voltage Divider' },
      { type: 'current_divider', label: 'Current Divider' },
      { type: 'wheatstone_bridge', label: 'Wheatstone Bridge' },
      { type: 'thevenin', label: 'Thevenin Equivalent' },
    ],
  },
  {
    label: 'AC & Reactive',
    problems: [
      { type: 'rc_circuit', label: 'RC Circuit' },
      { type: 'rl_circuit', label: 'RL Circuit' },
      { type: 'rlc_circuit', label: 'RLC Circuit' },
      { type: 'lc_resonance', label: 'LC Resonance' },
      { type: 'power_factor', label: 'Power Factor' },
      { type: 'impedance_matching', label: 'Impedance Matching' },
    ],
  },
  {
    label: 'Diodes & Power',
    problems: [
      { type: 'diode_rectifier', label: 'Diode Rectifier' },
      { type: 'full_bridge_rectifier', label: 'Full Bridge Rectifier' },
      { type: 'transformer', label: 'Transformer' },
    ],
  },
  {
    label: 'Op-Amps',
    problems: [
      { type: 'opamp_inverting', label: 'Inverting Op-Amp' },
      { type: 'opamp_noninverting', label: 'Non-Inverting Op-Amp' },
      { type: 'opamp_summing', label: 'Summing Amplifier' },
      { type: 'opamp_difference', label: 'Difference Amplifier' },
      { type: 'opamp_integrator', label: 'Op-Amp Integrator' },
      { type: 'opamp_follower', label: 'Voltage Follower' },
    ],
  },
  {
    label: 'Transistors',
    problems: [
      { type: 'bjt_bias', label: 'BJT Biasing' },
      { type: 'bjt_voltage_divider_bias', label: 'BJT Voltage Divider Bias' },
      { type: 'bjt_emitter_follower', label: 'BJT Emitter Follower' },
      { type: 'bjt_current_mirror', label: 'BJT Current Mirror' },
      { type: 'bjt_diff_pair', label: 'BJT Differential Pair' },
      { type: 'mosfet_common_source', label: 'MOSFET Common Source' },
      { type: 'mosfet_source_follower', label: 'MOSFET Source Follower' },
      { type: 'cmos_inverter', label: 'CMOS Inverter' },
    ],
  },
];

// Flat list for backwards compatibility
export const PROBLEM_TYPES: { type: ProblemType; label: string }[] =
  PROBLEM_CATEGORIES.flatMap(c => c.problems);

function randomResistance(difficulty: ProblemDifficulty): number {
  const easy = [100, 200, 330, 470, 1000, 2200, 3300, 4700, 10000];
  const medium = [100, 150, 220, 330, 470, 680, 1000, 1500, 2200, 3300, 4700, 6800, 10000, 15000, 22000, 47000];
  const hard = [120, 180, 270, 390, 560, 820, 1200, 1800, 2700, 3900, 5600, 8200, 12000, 18000, 27000, 39000, 56000, 82000, 100000];
  const pool = difficulty === 'easy' ? easy : difficulty === 'medium' ? medium : hard;
  return pool[Math.floor(Math.random() * pool.length)];
}

function randomVoltage(difficulty: ProblemDifficulty): number {
  const easy = [3, 5, 9, 12];
  const medium = [1.5, 3.3, 5, 6, 9, 12, 15, 24];
  const hard = [1.8, 2.5, 3.3, 4.5, 5, 6.8, 7.5, 9, 10, 12, 15, 18, 24, 36];
  const pool = difficulty === 'easy' ? easy : difficulty === 'medium' ? medium : hard;
  return pool[Math.floor(Math.random() * pool.length)];
}

function makeComponent(type: string, position: Point, rotation: number, props: Record<string, number | string>, refDes: string): ComponentInstance {
  return {
    id: uuidv4(),
    type: type as any,
    refDes,
    position,
    rotation,
    properties: props,
  };
}

function makeWire(points: Point[]): Wire {
  return { id: uuidv4(), points };
}

function makeQuestion(text: string, answer: number, unit: string, tolerance: number = 5): ProblemQuestion {
  return { id: uuidv4(), text, answer, unit, tolerance };
}

/** Get the world position of a component's pin by name. */
function pinPos(comp: ComponentInstance, pinName: string): Point {
  const template = getTemplate(comp.type);
  const pin = template.pins.find(p => p.name === pinName);
  if (!pin) throw new Error(`Pin "${pinName}" not found on ${comp.type}`);
  return getPinWorldPosition(
    comp.position, pin.offset, comp.rotation,
    template.symbol.width, template.symbol.height, comp.flipped
  );
}

/** Get first pin position (for 2-pin components: p1). */
function pin1(comp: ComponentInstance): Point {
  return pinPos(comp, comp.type === 'voltage_source' || comp.type === 'current_source' ? 'positive' : comp.type === 'ground' ? 'gnd' : 'p1');
}

/** Get second pin position (for 2-pin components: p2). */
function pin2(comp: ComponentInstance): Point {
  return pinPos(comp, comp.type === 'voltage_source' || comp.type === 'current_source' ? 'negative' : 'p2');
}

/** Wire from point A to point B with Manhattan routing (horizontal then vertical). */
function wireHV(a: Point, b: Point): Wire {
  if (a.x === b.x && a.y === b.y) return makeWire([a, b]);
  if (a.x === b.x || a.y === b.y) return makeWire([a, b]);
  return makeWire([a, { x: b.x, y: a.y }, b]);
}

/** Wire from point A to point B with Manhattan routing (vertical then horizontal). */
function wireVH(a: Point, b: Point): Wire {
  if (a.x === b.x && a.y === b.y) return makeWire([a, b]);
  if (a.x === b.x || a.y === b.y) return makeWire([a, b]);
  return makeWire([a, { x: a.x, y: b.y }, b]);
}

// ---------------------------------------------------------------------------
// Existing problem generators
// ---------------------------------------------------------------------------

function generateSeriesResistors(difficulty: ProblemDifficulty): GeneratedProblem {
  const numResistors = difficulty === 'easy' ? 2 : difficulty === 'medium' ? 3 : 4;
  const resistors: number[] = [];
  for (let i = 0; i < numResistors; i++) {
    resistors.push(randomResistance(difficulty));
  }
  const voltage = randomVoltage(difficulty);

  const totalR = resistors.reduce((a, b) => a + b, 0);
  const current = voltage / totalR;

  const components: ComponentInstance[] = [];
  const wires: Wire[] = [];

  // Voltage source on the left, vertical
  const vs = makeComponent('voltage_source', { x: 0, y: 4 }, 0, { voltage, frequency: 0, phase: 0 }, 'V1');
  components.push(vs);

  // Ground below voltage source
  const gnd = makeComponent('ground', { x: 2, y: 10 }, 0, {}, 'GND1');
  components.push(gnd);

  // Resistors in series along the top
  const rComps: ComponentInstance[] = [];
  for (let i = 0; i < numResistors; i++) {
    const r = makeComponent('resistor', { x: 4 + i * 8, y: 2 }, 0,
      { resistance: resistors[i] }, `R${i + 1}`);
    components.push(r);
    rComps.push(r);
  }

  // Wire from V+ up to first resistor p1
  const vPos = pin1(vs);
  const r1p1 = pin1(rComps[0]);
  wires.push(wireVH(vPos, r1p1));

  // Wire between consecutive resistors
  for (let i = 0; i < numResistors - 1; i++) {
    const p2Curr = pin2(rComps[i]);
    const p1Next = pin1(rComps[i + 1]);
    wires.push(wireHV(p2Curr, p1Next));
  }

  // Wire from last resistor p2 down to V- level, then back to V-
  const lastP2 = pin2(rComps[numResistors - 1]);
  const vNeg = pin2(vs);
  const gndPin = pinPos(gnd, 'gnd');
  wires.push(wireVH(lastP2, gndPin));
  wires.push(wireHV(gndPin, vNeg));

  const questions: ProblemQuestion[] = [
    makeQuestion('What is the total resistance?', totalR, 'Ohm'),
    makeQuestion('What is the current through the circuit?', current * 1000, 'mA'),
  ];

  for (let i = 0; i < numResistors; i++) {
    questions.push(makeQuestion(
      `What is the voltage across R${i + 1}?`,
      current * resistors[i],
      'V'
    ));
  }

  const hints = [
    `For series resistors: R_total = R1 + R2 + ... = ${resistors.join(' + ')} = ${totalR} Ohm`,
    `Current I = V / R_total = ${voltage} / ${totalR} = ${(current * 1000).toPrecision(4)} mA`,
    `Voltage across each resistor: V_Ri = I \u00d7 Ri`,
  ];

  return {
    id: uuidv4(),
    type: 'series_resistors',
    difficulty,
    title: `Series Resistors (${numResistors} resistors)`,
    description: `A ${voltage}V source is connected to ${numResistors} resistors in series: ${resistors.map((r, i) => `R${i + 1}=${r}\u03A9`).join(', ')}. Find the total resistance, circuit current, and voltage drops.`,
    circuit: { components, wires },
    questions,
    hints,
  };
}

function generateParallelResistors(difficulty: ProblemDifficulty): GeneratedProblem {
  const numResistors = difficulty === 'easy' ? 2 : difficulty === 'medium' ? 3 : 4;
  const resistors: number[] = [];
  for (let i = 0; i < numResistors; i++) {
    resistors.push(randomResistance(difficulty));
  }
  const voltage = randomVoltage(difficulty);

  const totalR = 1 / resistors.reduce((sum, r) => sum + 1 / r, 0);
  const totalI = voltage / totalR;
  const branchCurrents = resistors.map(r => voltage / r);

  const components: ComponentInstance[] = [];
  const wires: Wire[] = [];

  const vs = makeComponent('voltage_source', { x: 0, y: 4 }, 0, { voltage, frequency: 0, phase: 0 }, 'V1');
  components.push(vs);
  const gnd = makeComponent('ground', { x: 2, y: 14 }, 0, {}, 'GND1');
  components.push(gnd);

  // Resistors vertical, spaced apart
  const rComps: ComponentInstance[] = [];
  for (let i = 0; i < numResistors; i++) {
    const r = makeComponent('resistor', { x: 6 + i * 8, y: 4 }, 90,
      { resistance: resistors[i] }, `R${i + 1}`);
    components.push(r);
    rComps.push(r);
  }

  // Top rail: V+ to each resistor p1
  const vPos = pin1(vs);
  const topY = vPos.y;
  // Wire from V+ to the top rail
  for (let i = 0; i < numResistors; i++) {
    const rp1 = pin1(rComps[i]);
    if (i === 0) {
      wires.push(wireVH(vPos, rp1));
    } else {
      const prevP1 = pin1(rComps[i - 1]);
      wires.push(makeWire([{ x: prevP1.x, y: topY }, { x: rp1.x, y: topY }]));
      if (rp1.y !== topY) wires.push(makeWire([{ x: rp1.x, y: topY }, rp1]));
    }
  }

  // Bottom rail: V- to each resistor p2
  const vNeg = pin2(vs);
  const gndP = pinPos(gnd, 'gnd');
  const botY = gndP.y;
  wires.push(wireVH(vNeg, gndP));
  for (let i = 0; i < numResistors; i++) {
    const rp2 = pin2(rComps[i]);
    if (i === 0) {
      wires.push(makeWire([gndP, { x: rp2.x, y: botY }, rp2]));
    } else {
      const prevP2 = pin2(rComps[i - 1]);
      wires.push(makeWire([{ x: prevP2.x, y: botY }, { x: rp2.x, y: botY }]));
      if (rp2.y !== botY) wires.push(makeWire([{ x: rp2.x, y: botY }, rp2]));
    }
  }

  const questions: ProblemQuestion[] = [
    makeQuestion('What is the equivalent resistance?', totalR, 'Ohm'),
    makeQuestion('What is the total current from the source?', totalI * 1000, 'mA'),
  ];
  for (let i = 0; i < numResistors; i++) {
    questions.push(makeQuestion(
      `What is the current through R${i + 1}?`,
      branchCurrents[i] * 1000,
      'mA'
    ));
  }

  const hints = [
    `For parallel resistors: 1/R_eq = 1/R1 + 1/R2 + ... = ${resistors.map(r => `1/${r}`).join(' + ')}`,
    `R_eq = ${totalR.toPrecision(4)} Ohm`,
    `Each branch current: I_i = V / R_i (since all share the same voltage)`,
  ];

  return {
    id: uuidv4(),
    type: 'parallel_resistors',
    difficulty,
    title: `Parallel Resistors (${numResistors} resistors)`,
    description: `A ${voltage}V source is connected to ${numResistors} resistors in parallel: ${resistors.map((r, i) => `R${i + 1}=${r}\u03A9`).join(', ')}. Find the equivalent resistance, total current, and branch currents.`,
    circuit: { components, wires },
    questions,
    hints,
  };
}

function generateVoltageDivider(difficulty: ProblemDifficulty): GeneratedProblem {
  const r1 = randomResistance(difficulty);
  const r2 = randomResistance(difficulty);
  const vin = randomVoltage(difficulty);
  const vout = vin * r2 / (r1 + r2);
  const current = vin / (r1 + r2);

  const components: ComponentInstance[] = [];
  const wires: Wire[] = [];

  const vs = makeComponent('voltage_source', { x: 0, y: 4 }, 0, { voltage: vin, frequency: 0, phase: 0 }, 'V1');
  const gnd = makeComponent('ground', { x: 2, y: 14 }, 0, {}, 'GND1');
  const r1c = makeComponent('resistor', { x: 6, y: 2 }, 90, { resistance: r1 }, 'R1');
  const r2c = makeComponent('resistor', { x: 6, y: 8 }, 90, { resistance: r2 }, 'R2');
  components.push(vs, gnd, r1c, r2c);

  // V+ to R1 p1
  wires.push(wireVH(pin1(vs), pin1(r1c)));
  // R1 p2 to R2 p1
  wires.push(wireHV(pin2(r1c), pin1(r2c)));
  // R2 p2 to GND, then to V-
  const gndP = pinPos(gnd, 'gnd');
  wires.push(wireVH(pin2(r2c), gndP));
  wires.push(wireHV(gndP, pin2(vs)));

  const questions = [
    makeQuestion('What is the output voltage (across R2)?', vout, 'V'),
    makeQuestion('What is the current through the divider?', current * 1000, 'mA'),
    makeQuestion('What is the voltage across R1?', vin - vout, 'V'),
  ];

  const hints = [
    `Voltage divider formula: Vout = Vin \u00d7 R2 / (R1 + R2)`,
    `Vout = ${vin} \u00d7 ${r2} / (${r1} + ${r2}) = ${vout.toPrecision(4)} V`,
    `Current I = Vin / (R1 + R2) = ${vin} / ${r1 + r2} = ${(current * 1000).toPrecision(4)} mA`,
  ];

  return {
    id: uuidv4(),
    type: 'voltage_divider',
    difficulty,
    title: 'Voltage Divider',
    description: `A voltage divider with R1=${r1}\u03A9 and R2=${r2}\u03A9 is connected to a ${vin}V source. Find the output voltage across R2.`,
    circuit: { components, wires },
    questions,
    hints,
  };
}

function generateCurrentDivider(difficulty: ProblemDifficulty): GeneratedProblem {
  const r1 = randomResistance(difficulty);
  const r2 = randomResistance(difficulty);
  const iTotal = (difficulty === 'easy' ? [1, 2, 5, 10] : [0.5, 1, 2, 3, 5, 10, 15, 20])[Math.floor(Math.random() * (difficulty === 'easy' ? 4 : 8))] / 1000;

  const i1 = iTotal * r2 / (r1 + r2);
  const i2 = iTotal * r1 / (r1 + r2);
  const voltage = iTotal * (r1 * r2) / (r1 + r2);

  const components: ComponentInstance[] = [];
  const wires: Wire[] = [];

  const isrc = makeComponent('current_source', { x: 0, y: 4 }, 0, { current: iTotal }, 'I1');
  const gnd = makeComponent('ground', { x: 2, y: 14 }, 0, {}, 'GND1');
  const r1c = makeComponent('resistor', { x: 6, y: 4 }, 90, { resistance: r1 }, 'R1');
  const r2c = makeComponent('resistor', { x: 14, y: 4 }, 90, { resistance: r2 }, 'R2');
  components.push(isrc, gnd, r1c, r2c);

  // Top rail
  const iPos = pin1(isrc);
  wires.push(wireVH(iPos, pin1(r1c)));
  wires.push(makeWire([pin1(r1c), { x: pin1(r2c).x, y: pin1(r1c).y }, pin1(r2c)]));
  // Bottom rail
  const iNeg = pin2(isrc);
  const gndP = pinPos(gnd, 'gnd');
  wires.push(wireVH(iNeg, gndP));
  wires.push(makeWire([gndP, { x: pin2(r1c).x, y: gndP.y }, pin2(r1c)]));
  wires.push(makeWire([{ x: pin2(r1c).x, y: gndP.y }, { x: pin2(r2c).x, y: gndP.y }, pin2(r2c)]));

  const questions = [
    makeQuestion(`What is the current through R1?`, i1 * 1000, 'mA'),
    makeQuestion(`What is the current through R2?`, i2 * 1000, 'mA'),
    makeQuestion(`What is the voltage across the parallel combination?`, voltage, 'V'),
  ];

  const hints = [
    `Current divider: I1 = I_total \u00d7 R2 / (R1 + R2)`,
    `I1 = ${iTotal * 1000}mA \u00d7 ${r2} / (${r1} + ${r2}) = ${(i1 * 1000).toPrecision(4)} mA`,
    `I2 = ${iTotal * 1000}mA \u00d7 ${r1} / (${r1} + ${r2}) = ${(i2 * 1000).toPrecision(4)} mA`,
  ];

  return {
    id: uuidv4(),
    type: 'current_divider',
    difficulty,
    title: 'Current Divider',
    description: `A ${iTotal * 1000}mA current source drives two parallel resistors: R1=${r1}\u03A9 and R2=${r2}\u03A9. Find the branch currents and voltage.`,
    circuit: { components, wires },
    questions,
    hints,
  };
}

function generateWheatstoneBridge(difficulty: ProblemDifficulty): GeneratedProblem {
  const r1 = randomResistance(difficulty);
  const r2 = randomResistance(difficulty);
  const r3 = randomResistance(difficulty);
  const r4 = randomResistance(difficulty);
  const vin = randomVoltage(difficulty);

  const va = vin * r2 / (r1 + r2);
  const vb = vin * r4 / (r3 + r4);
  const vBridge = va - vb;

  const components: ComponentInstance[] = [];
  const wires: Wire[] = [];

  const vs = makeComponent('voltage_source', { x: 0, y: 6 }, 0, { voltage: vin, frequency: 0, phase: 0 }, 'V1');
  const gnd = makeComponent('ground', { x: 2, y: 18 }, 0, {}, 'GND1');
  const r1c = makeComponent('resistor', { x: 6, y: 2 }, 90, { resistance: r1 }, 'R1');
  const r2c = makeComponent('resistor', { x: 6, y: 10 }, 90, { resistance: r2 }, 'R2');
  const r3c = makeComponent('resistor', { x: 14, y: 2 }, 90, { resistance: r3 }, 'R3');
  const r4c = makeComponent('resistor', { x: 14, y: 10 }, 90, { resistance: r4 }, 'R4');
  components.push(vs, gnd, r1c, r2c, r3c, r4c);

  // Top rail: V+ to R1 and R3 tops
  const vPos = pin1(vs);
  wires.push(wireVH(vPos, pin1(r1c)));
  wires.push(makeWire([{ x: pin1(r1c).x, y: pin1(r1c).y }, { x: pin1(r3c).x, y: pin1(r1c).y }, pin1(r3c)]));

  // Middle: R1-R2 junction and R3-R4 junction
  wires.push(wireHV(pin2(r1c), pin1(r2c)));
  wires.push(wireHV(pin2(r3c), pin1(r4c)));

  // Bottom rail: R2 and R4 bottoms to GND and V-
  const gndP = pinPos(gnd, 'gnd');
  const vNeg = pin2(vs);
  wires.push(wireVH(pin2(r2c), gndP));
  wires.push(makeWire([{ x: pin2(r2c).x, y: gndP.y }, { x: pin2(r4c).x, y: gndP.y }, pin2(r4c)]));
  wires.push(wireHV(gndP, vNeg));

  const questions = [
    makeQuestion('What is the voltage at node A (R1-R2 junction)?', va, 'V'),
    makeQuestion('What is the voltage at node B (R3-R4 junction)?', vb, 'V'),
    makeQuestion('What is the bridge voltage (VA - VB)?', vBridge, 'V'),
  ];

  const hints = [
    `Node A voltage: VA = Vin \u00d7 R2/(R1+R2) = ${vin} \u00d7 ${r2}/(${r1}+${r2}) = ${va.toPrecision(4)}V`,
    `Node B voltage: VB = Vin \u00d7 R4/(R3+R4) = ${vin} \u00d7 ${r4}/(${r3}+${r4}) = ${vb.toPrecision(4)}V`,
    `Bridge voltage: V_bridge = VA - VB = ${vBridge.toPrecision(4)}V`,
    r1 * r4 === r2 * r3 ? 'The bridge is balanced! (R1\u00d7R4 = R2\u00d7R3)' : 'The bridge is unbalanced.',
  ];

  return {
    id: uuidv4(),
    type: 'wheatstone_bridge',
    difficulty,
    title: 'Wheatstone Bridge',
    description: `A Wheatstone bridge with R1=${r1}\u03A9, R2=${r2}\u03A9, R3=${r3}\u03A9, R4=${r4}\u03A9 is powered by ${vin}V.`,
    circuit: { components, wires },
    questions,
    hints,
  };
}

function generateRCCircuit(difficulty: ProblemDifficulty): GeneratedProblem {
  const r = randomResistance(difficulty);
  const cValues = difficulty === 'easy'
    ? [1e-6, 10e-6, 100e-6]
    : [0.1e-6, 0.47e-6, 1e-6, 4.7e-6, 10e-6, 47e-6, 100e-6];
  const c = cValues[Math.floor(Math.random() * cValues.length)];
  const vin = randomVoltage(difficulty);

  const tau = r * c;
  const fc = 1 / (2 * Math.PI * r * c);

  const components: ComponentInstance[] = [];
  const wires: Wire[] = [];

  const vs = makeComponent('voltage_source', { x: 0, y: 4 }, 0, { voltage: vin, frequency: 0, phase: 0 }, 'V1');
  const gnd = makeComponent('ground', { x: 2, y: 14 }, 0, {}, 'GND1');
  const rc = makeComponent('resistor', { x: 6, y: 2 }, 0, { resistance: r }, 'R1');
  const cc = makeComponent('capacitor', { x: 14, y: 4 }, 90, { capacitance: c }, 'C1');
  components.push(vs, gnd, rc, cc);

  // V+ to R p1
  wires.push(wireVH(pin1(vs), pin1(rc)));
  // R p2 to C p1
  wires.push(wireHV(pin2(rc), pin1(cc)));
  // C p2 to GND to V-
  const gndP = pinPos(gnd, 'gnd');
  wires.push(wireVH(pin2(cc), gndP));
  wires.push(wireHV(gndP, pin2(vs)));

  const questions = [
    makeQuestion('What is the time constant (\u03c4 = RC)?', tau * 1000, 'ms'),
    makeQuestion('What is the cutoff frequency (-3dB)?', fc, 'Hz'),
    makeQuestion(`What is the voltage across C after one time constant (\u03c4)?`, vin * (1 - Math.exp(-1)), 'V'),
  ];

  const hints = [
    `Time constant: \u03c4 = R \u00d7 C = ${r} \u00d7 ${c} = ${(tau * 1000).toPrecision(4)} ms`,
    `Cutoff frequency: fc = 1/(2\u03c0\u00d7R\u00d7C) = ${fc.toPrecision(4)} Hz`,
    `Capacitor charges to 63.2% of Vin after one time constant`,
  ];

  return {
    id: uuidv4(),
    type: 'rc_circuit',
    difficulty,
    title: 'RC Circuit Analysis',
    description: `An RC circuit with R=${r}\u03A9 and C=${c * 1e6}\u00b5F is driven by a ${vin}V step input.`,
    circuit: { components, wires },
    questions,
    hints,
  };
}

function generateRLCircuit(difficulty: ProblemDifficulty): GeneratedProblem {
  const r = randomResistance(difficulty);
  const lValues = [1e-3, 2.2e-3, 4.7e-3, 10e-3, 22e-3, 47e-3, 100e-3];
  const l = lValues[Math.floor(Math.random() * lValues.length)];
  const vin = randomVoltage(difficulty);

  const tau = l / r;
  const fc = r / (2 * Math.PI * l);

  const components: ComponentInstance[] = [];
  const wires: Wire[] = [];

  const vs = makeComponent('voltage_source', { x: 0, y: 4 }, 0, { voltage: vin, frequency: 0, phase: 0 }, 'V1');
  const gnd = makeComponent('ground', { x: 2, y: 14 }, 0, {}, 'GND1');
  const rc = makeComponent('resistor', { x: 6, y: 2 }, 0, { resistance: r }, 'R1');
  const lc = makeComponent('inductor', { x: 14, y: 4 }, 90, { inductance: l }, 'L1');
  components.push(vs, gnd, rc, lc);

  wires.push(wireVH(pin1(vs), pin1(rc)));
  wires.push(wireHV(pin2(rc), pin1(lc)));
  const gndP = pinPos(gnd, 'gnd');
  wires.push(wireVH(pin2(lc), gndP));
  wires.push(wireHV(gndP, pin2(vs)));

  const questions = [
    makeQuestion('What is the time constant (\u03c4 = L/R)?', tau * 1000, 'ms'),
    makeQuestion('What is the cutoff frequency?', fc, 'Hz'),
    makeQuestion('What is the steady-state current?', (vin / r) * 1000, 'mA'),
  ];

  const hints = [
    `Time constant: \u03c4 = L/R = ${l}/${r} = ${(tau * 1000).toPrecision(4)} ms`,
    `Cutoff frequency: fc = R/(2\u03c0\u00d7L) = ${fc.toPrecision(4)} Hz`,
    `Steady-state: inductor is a short circuit, I = V/R = ${((vin / r) * 1000).toPrecision(4)} mA`,
  ];

  return {
    id: uuidv4(),
    type: 'rl_circuit',
    difficulty,
    title: 'RL Circuit Analysis',
    description: `An RL circuit with R=${r}\u03A9 and L=${l * 1000}mH is driven by a ${vin}V step input.`,
    circuit: { components, wires },
    questions,
    hints,
  };
}

function generateOpAmpInverting(difficulty: ProblemDifficulty): GeneratedProblem {
  const rf = randomResistance(difficulty);
  const rin = randomResistance(difficulty);
  const vin = randomVoltage(difficulty);

  const gain = -rf / rin;
  const vout = gain * vin;

  const components: ComponentInstance[] = [];
  const wires: Wire[] = [];

  const vs = makeComponent('voltage_source', { x: 0, y: 6 }, 0, { voltage: vin, frequency: 0, phase: 0 }, 'V1');
  const gnd1 = makeComponent('ground', { x: 2, y: 14 }, 0, {}, 'GND1');
  const gnd2 = makeComponent('ground', { x: 12, y: 10 }, 0, {}, 'GND2');
  const rinC = makeComponent('resistor', { x: 6, y: 4 }, 0, { resistance: rin }, 'R_in');
  const rfC = makeComponent('resistor', { x: 14, y: 0 }, 0, { resistance: rf }, 'R_f');
  const opamp = makeComponent('opamp', { x: 14, y: 4 }, 0, { gain: 1e6 }, 'U1');
  components.push(vs, gnd1, gnd2, rinC, rfC, opamp);

  // V+ to Rin p1
  wires.push(wireVH(pin1(vs), pin1(rinC)));
  // Rin p2 to opamp in- (inverting input)
  const inNeg = pinPos(opamp, 'in_neg');
  wires.push(wireHV(pin2(rinC), inNeg));
  // Rf from opamp in- node to opamp out
  const opOut = pinPos(opamp, 'out');
  wires.push(wireVH(pin2(rinC), pin1(rfC)));
  wires.push(wireVH(pin2(rfC), opOut));
  // Opamp in+ to GND2
  const inPos = pinPos(opamp, 'in_pos');
  const gnd2P = pinPos(gnd2, 'gnd');
  wires.push(wireVH(inPos, gnd2P));
  // V- to GND1
  const gnd1P = pinPos(gnd1, 'gnd');
  wires.push(wireVH(pin2(vs), gnd1P));

  const questions = [
    makeQuestion('What is the voltage gain (Vout/Vin)?', gain, ''),
    makeQuestion('What is the output voltage?', vout, 'V'),
    makeQuestion('What is the input current?', (vin / rin) * 1000, 'mA'),
  ];

  const hints = [
    `Inverting amplifier gain: Av = -Rf/Rin = -${rf}/${rin} = ${gain.toPrecision(4)}`,
    `Output voltage: Vout = Av \u00d7 Vin = ${gain.toPrecision(4)} \u00d7 ${vin} = ${vout.toPrecision(4)} V`,
    `Virtual ground at inverting input means Iin = Vin/Rin`,
  ];

  return {
    id: uuidv4(),
    type: 'opamp_inverting',
    difficulty,
    title: 'Inverting Op-Amp Amplifier',
    description: `An inverting amplifier with Rin=${rin}\u03A9 and Rf=${rf}\u03A9. Input voltage is ${vin}V.`,
    circuit: { components, wires },
    questions,
    hints,
  };
}

function generateOpAmpNonInverting(difficulty: ProblemDifficulty): GeneratedProblem {
  const rf = randomResistance(difficulty);
  const r1 = randomResistance(difficulty);
  const vin = randomVoltage(difficulty);

  const gain = 1 + rf / r1;
  const vout = gain * vin;

  const components: ComponentInstance[] = [];
  const wires: Wire[] = [];

  const vs = makeComponent('voltage_source', { x: 0, y: 6 }, 0, { voltage: vin, frequency: 0, phase: 0 }, 'V1');
  const gnd1 = makeComponent('ground', { x: 2, y: 14 }, 0, {}, 'GND1');
  const gnd2 = makeComponent('ground', { x: 12, y: 14 }, 0, {}, 'GND2');
  const r1c = makeComponent('resistor', { x: 12, y: 8 }, 90, { resistance: r1 }, 'R1');
  const rfc = makeComponent('resistor', { x: 14, y: 0 }, 0, { resistance: rf }, 'R_f');
  const opamp = makeComponent('opamp', { x: 14, y: 4 }, 0, { gain: 1e6 }, 'U1');
  components.push(vs, gnd1, gnd2, r1c, rfc, opamp);

  // V+ to opamp in+ (non-inverting)
  const inPos = pinPos(opamp, 'in_pos');
  wires.push(wireVH(pin1(vs), inPos));
  // V- to GND1
  wires.push(wireVH(pin2(vs), pinPos(gnd1, 'gnd')));
  // R1 bottom to GND2
  wires.push(wireVH(pin2(r1c), pinPos(gnd2, 'gnd')));
  // R1 top to opamp in-
  const inNeg = pinPos(opamp, 'in_neg');
  wires.push(wireHV(pin1(r1c), inNeg));
  // Rf from in- node to output
  const opOut = pinPos(opamp, 'out');
  wires.push(wireVH(pin1(r1c), pin1(rfc)));
  wires.push(wireVH(pin2(rfc), opOut));

  const questions = [
    makeQuestion('What is the voltage gain?', gain, ''),
    makeQuestion('What is the output voltage?', vout, 'V'),
  ];

  const hints = [
    `Non-inverting amplifier gain: Av = 1 + Rf/R1 = 1 + ${rf}/${r1} = ${gain.toPrecision(4)}`,
    `Output voltage: Vout = Av \u00d7 Vin = ${gain.toPrecision(4)} \u00d7 ${vin} = ${vout.toPrecision(4)} V`,
  ];

  return {
    id: uuidv4(),
    type: 'opamp_noninverting',
    difficulty,
    title: 'Non-Inverting Op-Amp Amplifier',
    description: `A non-inverting amplifier with R1=${r1}\u03A9 and Rf=${rf}\u03A9. Input voltage is ${vin}V.`,
    circuit: { components, wires },
    questions,
    hints,
  };
}

function generateBJTBias(difficulty: ProblemDifficulty): GeneratedProblem {
  const vcc = difficulty === 'easy' ? 12 : randomVoltage(difficulty);
  const beta = difficulty === 'easy' ? 100 : [50, 75, 100, 150, 200][Math.floor(Math.random() * 5)];
  const rc = randomResistance(difficulty);
  let rb = randomResistance('hard');
  if (rb < 10000) rb = 47000;

  const vbe = 0.7;
  const ib = (vcc - vbe) / rb;
  const ic = beta * ib;
  const vce = vcc - ic * rc;

  const components: ComponentInstance[] = [];
  const wires: Wire[] = [];

  const vs = makeComponent('voltage_source', { x: 0, y: 6 }, 0, { voltage: vcc, frequency: 0, phase: 0 }, 'VCC');
  const gnd = makeComponent('ground', { x: 2, y: 18 }, 0, {}, 'GND1');
  const rbc = makeComponent('resistor', { x: 6, y: 4 }, 0, { resistance: rb }, 'R_B');
  const rcc = makeComponent('resistor', { x: 16, y: 2 }, 90, { resistance: rc }, 'R_C');
  const q = makeComponent('bjt_npn', { x: 14, y: 8 }, 0, { beta, saturationCurrent: 1e-14 }, 'Q1');
  components.push(vs, gnd, rbc, rcc, q);

  // V+ to top rail
  const vPos = pin1(vs);
  wires.push(wireVH(vPos, pin1(rbc)));
  wires.push(makeWire([{ x: pin1(rbc).x, y: vPos.y }, { x: pin1(rcc).x, y: vPos.y }, pin1(rcc)]));
  // Rb p2 to Q base
  const base = pinPos(q, 'base');
  wires.push(wireHV(pin2(rbc), base));
  // Rc p2 to Q collector
  const collector = pinPos(q, 'collector');
  wires.push(wireHV(pin2(rcc), collector));
  // Q emitter to GND to V-
  const emitter = pinPos(q, 'emitter');
  const gndP = pinPos(gnd, 'gnd');
  wires.push(wireVH(emitter, gndP));
  wires.push(wireHV(gndP, pin2(vs)));

  const questions = [
    makeQuestion('What is the base current (IB)?', ib * 1e6, '\u00b5A'),
    makeQuestion('What is the collector current (IC)?', ic * 1000, 'mA'),
    makeQuestion('What is VCE?', Math.max(vce, 0.2), 'V'),
  ];

  const hints = [
    `Assume VBE = 0.7V for silicon BJT`,
    `IB = (VCC - VBE) / RB = (${vcc} - 0.7) / ${rb} = ${(ib * 1e6).toPrecision(4)} \u00b5A`,
    `IC = \u03b2 \u00d7 IB = ${beta} \u00d7 ${(ib * 1e6).toPrecision(4)}\u00b5A = ${(ic * 1000).toPrecision(4)} mA`,
    `VCE = VCC - IC\u00d7RC = ${vcc} - ${(ic * 1000).toPrecision(4)}mA \u00d7 ${rc} = ${vce.toPrecision(4)} V`,
    vce < 0.2 ? 'Note: The transistor is in saturation (VCE < 0.2V)' : 'The transistor is in active region.',
  ];

  return {
    id: uuidv4(),
    type: 'bjt_bias',
    difficulty,
    title: 'BJT Fixed Bias Circuit',
    description: `A BJT with \u03b2=${beta} in fixed bias configuration. VCC=${vcc}V, RB=${rb}\u03A9, RC=${rc}\u03A9.`,
    circuit: { components, wires },
    questions,
    hints,
  };
}

function generateThevenin(difficulty: ProblemDifficulty): GeneratedProblem {
  const vin = randomVoltage(difficulty);
  const r1 = randomResistance(difficulty);
  const r2 = randomResistance(difficulty);

  // For medium/hard, add a third resistor in parallel with R2
  const hasR3 = difficulty !== 'easy';
  const r3 = hasR3 ? randomResistance(difficulty) : 0;

  let vth: number;
  let rth: number;

  if (hasR3) {
    const r2r3 = (r2 * r3) / (r2 + r3);
    vth = vin * r2r3 / (r1 + r2r3);
    rth = (r1 * r2r3) / (r1 + r2r3);
  } else {
    vth = vin * r2 / (r1 + r2);
    rth = (r1 * r2) / (r1 + r2);
  }

  const components: ComponentInstance[] = [];
  const wires: Wire[] = [];

  // Voltage source on the left
  const vs = makeComponent('voltage_source', { x: 0, y: 4 }, 0,
    { voltage: vin, frequency: 0, phase: 0 }, 'V1');
  const gnd = makeComponent('ground', { x: 2, y: 14 }, 0, {}, 'GND1');
  components.push(vs, gnd);

  // R1 horizontal along the top
  const r1c = makeComponent('resistor', { x: 6, y: 2 }, 0, { resistance: r1 }, 'R1');
  components.push(r1c);

  // R2 vertical (from node A down to ground rail)
  const r2c = makeComponent('resistor', { x: 14, y: 4 }, 90, { resistance: r2 }, 'R2');
  components.push(r2c);

  // V+ to R1 p1
  wires.push(wireVH(pin1(vs), pin1(r1c)));

  // R1 p2 to R2 p1 (node A)
  wires.push(wireHV(pin2(r1c), pin1(r2c)));

  if (hasR3) {
    // R3 vertical, parallel to R2
    const r3c = makeComponent('resistor', { x: 22, y: 4 }, 90, { resistance: r3 }, 'R3');
    components.push(r3c);

    // Top rail from R2 p1 to R3 p1
    const r2Top = pin1(r2c);
    const r3Top = pin1(r3c);
    wires.push(makeWire([{ x: r2Top.x, y: r2Top.y }, { x: r3Top.x, y: r2Top.y }, r3Top]));

    // Bottom rail: R2 p2 to GND, R3 p2 to same rail
    const gndP = pinPos(gnd, 'gnd');
    const r2Bot = pin2(r2c);
    const r3Bot = pin2(r3c);
    wires.push(wireVH(r2Bot, gndP));
    wires.push(makeWire([{ x: r2Bot.x, y: gndP.y }, { x: r3Bot.x, y: gndP.y }, r3Bot]));
    wires.push(wireHV(gndP, pin2(vs)));
  } else {
    // Simple: R2 p2 to GND to V-
    const gndP = pinPos(gnd, 'gnd');
    wires.push(wireVH(pin2(r2c), gndP));
    wires.push(wireHV(gndP, pin2(vs)));
  }

  const questions: ProblemQuestion[] = [
    makeQuestion('What is the Thevenin voltage (Vth)?', vth, 'V'),
    makeQuestion('What is the Thevenin resistance (Rth)?', rth, 'Ohm'),
  ];

  if (hasR3) {
    const isc = vth / rth;
    questions.push(
      makeQuestion('What is the short-circuit current (Isc) at the port?', isc * 1000, 'mA'),
    );
  }

  let hints: string[];
  if (hasR3) {
    const r2r3 = (r2 * r3) / (r2 + r3);
    hints = [
      `Identify the port: the open-circuit terminals are node A (junction of R1, R2, R3) and ground.`,
      `R2 and R3 are in parallel: R2||R3 = (${r2} \u00d7 ${r3}) / (${r2} + ${r3}) = ${r2r3.toPrecision(4)} \u03A9`,
      `Open-circuit voltage (voltage divider): Vth = Vin \u00d7 R2||R3 / (R1 + R2||R3)`,
      `Vth = ${vin} \u00d7 ${r2r3.toPrecision(4)} / (${r1} + ${r2r3.toPrecision(4)}) = ${vth.toPrecision(4)} V`,
      `To find Rth, deactivate the voltage source (replace with short): Rth = R1 || R2||R3`,
      `Rth = (${r1} \u00d7 ${r2r3.toPrecision(4)}) / (${r1} + ${r2r3.toPrecision(4)}) = ${rth.toPrecision(4)} \u03A9`,
    ];
  } else {
    hints = [
      `Identify the port: the open-circuit terminals are node A (junction of R1 and R2) and ground.`,
      `Open-circuit voltage (voltage divider): Vth = Vin \u00d7 R2 / (R1 + R2)`,
      `Vth = ${vin} \u00d7 ${r2} / (${r1} + ${r2}) = ${vth.toPrecision(4)} V`,
      `To find Rth, deactivate the voltage source (replace with short): Rth = R1 || R2`,
      `Rth = (${r1} \u00d7 ${r2}) / (${r1} + ${r2}) = ${rth.toPrecision(4)} \u03A9`,
    ];
  }

  const resistorDesc = hasR3
    ? `R1=${r1}\u03A9, R2=${r2}\u03A9, R3=${r3}\u03A9 (R2 and R3 in parallel)`
    : `R1=${r1}\u03A9 and R2=${r2}\u03A9`;

  return {
    id: uuidv4(),
    type: 'thevenin',
    difficulty,
    title: hasR3 ? 'Thevenin Equivalent (3 Resistors)' : 'Thevenin Equivalent (2 Resistors)',
    description: `Find the Thevenin equivalent circuit at the output port (node A to ground) for a ${vin}V source with ${resistorDesc}.`,
    circuit: { components, wires },
    questions,
    hints,
  };
}

// ---------------------------------------------------------------------------
// New problem generators
// ---------------------------------------------------------------------------

function generateRLCCircuit(difficulty: ProblemDifficulty): GeneratedProblem {
  const r = randomResistance(difficulty);
  const lValues = [1e-3, 2.2e-3, 4.7e-3, 10e-3, 22e-3, 47e-3, 100e-3];
  const l = lValues[Math.floor(Math.random() * lValues.length)];
  const cValues = difficulty === 'easy'
    ? [1e-6, 10e-6, 100e-6]
    : [0.1e-6, 0.47e-6, 1e-6, 4.7e-6, 10e-6, 47e-6, 100e-6];
  const c = cValues[Math.floor(Math.random() * cValues.length)];
  const vin = randomVoltage(difficulty);

  const f0 = 1 / (2 * Math.PI * Math.sqrt(l * c));
  const Q = (1 / r) * Math.sqrt(l / c);
  const BW = r / (2 * Math.PI * l);

  const components: ComponentInstance[] = [];
  const wires: Wire[] = [];

  // V source on the left
  const vs = makeComponent('voltage_source', { x: 0, y: 4 }, 0, { voltage: vin, frequency: 0, phase: 0 }, 'V1');
  const gnd = makeComponent('ground', { x: 2, y: 14 }, 0, {}, 'GND1');
  // R horizontal along top
  const rc = makeComponent('resistor', { x: 6, y: 2 }, 0, { resistance: r }, 'R1');
  // L vertical on right
  const lc = makeComponent('inductor', { x: 16, y: 2 }, 90, { inductance: l }, 'L1');
  // C vertical below L
  const cc = makeComponent('capacitor', { x: 16, y: 8 }, 90, { capacitance: c }, 'C1');
  components.push(vs, gnd, rc, lc, cc);

  // V+ to R p1
  wires.push(wireVH(pin1(vs), pin1(rc)));
  // R p2 to L p1
  wires.push(wireHV(pin2(rc), pin1(lc)));
  // L p2 to C p1
  wires.push(wireHV(pin2(lc), pin1(cc)));
  // C p2 to GND to V-
  const gndP = pinPos(gnd, 'gnd');
  wires.push(wireVH(pin2(cc), gndP));
  wires.push(wireHV(gndP, pin2(vs)));

  const questions = [
    makeQuestion('What is the resonant frequency (f0)?', f0, 'Hz'),
    makeQuestion('What is the quality factor (Q)?', Q, ''),
    makeQuestion('What is the bandwidth (BW)?', BW, 'Hz'),
  ];

  const hints = [
    `Resonant frequency: f0 = 1/(2\u03c0\u221a(LC)) = 1/(2\u03c0\u221a(${l}\u00d7${c})) = ${f0.toPrecision(4)} Hz`,
    `Quality factor: Q = (1/R)\u221a(L/C) = (1/${r})\u221a(${l}/${c}) = ${Q.toPrecision(4)}`,
    `Bandwidth: BW = R/(2\u03c0L) = ${r}/(2\u03c0\u00d7${l}) = ${BW.toPrecision(4)} Hz`,
  ];

  return {
    id: uuidv4(),
    type: 'rlc_circuit',
    difficulty,
    title: 'Series RLC Circuit',
    description: `A series RLC circuit with R=${r}\u03A9, L=${l * 1000}mH, and C=${c * 1e6}\u00b5F driven by ${vin}V. Find resonant frequency, Q factor, and bandwidth.`,
    circuit: { components, wires },
    questions,
    hints,
  };
}

function generateOpAmpSumming(difficulty: ProblemDifficulty): GeneratedProblem {
  const r1 = randomResistance(difficulty);
  const r2 = randomResistance(difficulty);
  const rf = randomResistance(difficulty);
  const v1 = randomVoltage(difficulty);
  const v2 = randomVoltage(difficulty);

  const vout = -(rf / r1 * v1 + rf / r2 * v2);
  const iF = -vout / rf; // current through Rf = (Vout - 0) / Rf, but from virtual ground perspective

  const components: ComponentInstance[] = [];
  const wires: Wire[] = [];

  // V1 source top-left
  const vs1 = makeComponent('voltage_source', { x: 0, y: 2 }, 0, { voltage: v1, frequency: 0, phase: 0 }, 'V1');
  // V2 source bottom-left
  const vs2 = makeComponent('voltage_source', { x: 0, y: 10 }, 0, { voltage: v2, frequency: 0, phase: 0 }, 'V2');
  const gnd1 = makeComponent('ground', { x: 2, y: 8 }, 0, {}, 'GND1');
  const gnd2 = makeComponent('ground', { x: 2, y: 16 }, 0, {}, 'GND2');
  const gnd3 = makeComponent('ground', { x: 14, y: 10 }, 0, {}, 'GND3');
  // R1 horizontal from V1
  const r1c = makeComponent('resistor', { x: 6, y: 2 }, 0, { resistance: r1 }, 'R1');
  // R2 horizontal from V2
  const r2c = makeComponent('resistor', { x: 6, y: 6 }, 0, { resistance: r2 }, 'R2');
  // Rf feedback horizontal on top
  const rfc = makeComponent('resistor', { x: 16, y: 0 }, 0, { resistance: rf }, 'Rf');
  // Opamp
  const opamp = makeComponent('opamp', { x: 14, y: 4 }, 0, { gain: 1e6 }, 'U1');
  components.push(vs1, vs2, gnd1, gnd2, gnd3, r1c, r2c, rfc, opamp);

  const inNeg = pinPos(opamp, 'in_neg');
  const inPos = pinPos(opamp, 'in_pos');
  const opOut = pinPos(opamp, 'out');

  // V1+ to R1 p1
  wires.push(wireVH(pin1(vs1), pin1(r1c)));
  // V1- to GND1
  wires.push(wireVH(pin2(vs1), pinPos(gnd1, 'gnd')));
  // V2+ to R2 p1
  wires.push(wireVH(pin1(vs2), pin1(r2c)));
  // V2- to GND2
  wires.push(wireVH(pin2(vs2), pinPos(gnd2, 'gnd')));
  // R1 p2 to summing node (in_neg)
  wires.push(wireHV(pin2(r1c), inNeg));
  // R2 p2 to summing node
  wires.push(wireHV(pin2(r2c), inNeg));
  // Rf from summing node up to Rf p1, then Rf p2 to output
  wires.push(wireVH(inNeg, pin1(rfc)));
  wires.push(wireVH(pin2(rfc), opOut));
  // in+ to GND3
  wires.push(wireVH(inPos, pinPos(gnd3, 'gnd')));

  const questions = [
    makeQuestion('What is the output voltage (Vout)?', vout, 'V'),
    makeQuestion('What is the current through Rf?', Math.abs(iF) * 1000, 'mA'),
  ];

  const hints = [
    `Summing amplifier: Vout = -(Rf/R1 \u00d7 V1 + Rf/R2 \u00d7 V2)`,
    `Vout = -(${rf}/${r1} \u00d7 ${v1} + ${rf}/${r2} \u00d7 ${v2}) = ${vout.toPrecision(4)} V`,
    `Current through Rf: If = |Vout|/Rf = ${(Math.abs(iF) * 1000).toPrecision(4)} mA`,
  ];

  return {
    id: uuidv4(),
    type: 'opamp_summing',
    difficulty,
    title: 'Summing Amplifier',
    description: `A summing amplifier with R1=${r1}\u03A9, R2=${r2}\u03A9, Rf=${rf}\u03A9, V1=${v1}V, V2=${v2}V.`,
    circuit: { components, wires },
    questions,
    hints,
  };
}

function generateOpAmpDifference(difficulty: ProblemDifficulty): GeneratedProblem {
  const r = randomResistance(difficulty);
  const rg = randomResistance(difficulty);
  const v1 = randomVoltage(difficulty);
  const v2 = randomVoltage(difficulty);

  // With R1=R2=R, Rf=R3=Rg: Vout = (Rg/R)(V2 - V1)
  const gain = rg / r;
  const vout = gain * (v2 - v1);

  const components: ComponentInstance[] = [];
  const wires: Wire[] = [];

  // V1 source top-left
  const vs1 = makeComponent('voltage_source', { x: 0, y: 2 }, 0, { voltage: v1, frequency: 0, phase: 0 }, 'V1');
  // V2 source bottom-left
  const vs2 = makeComponent('voltage_source', { x: 0, y: 10 }, 0, { voltage: v2, frequency: 0, phase: 0 }, 'V2');
  const gnd1 = makeComponent('ground', { x: 2, y: 8 }, 0, {}, 'GND1');
  const gnd2 = makeComponent('ground', { x: 2, y: 16 }, 0, {}, 'GND2');
  const gnd3 = makeComponent('ground', { x: 12, y: 14 }, 0, {}, 'GND3');
  // R1 from V1 to in-
  const r1c = makeComponent('resistor', { x: 6, y: 2 }, 0, { resistance: r }, 'R1');
  // R2 from V2 to in+
  const r2c = makeComponent('resistor', { x: 6, y: 8 }, 0, { resistance: r }, 'R2');
  // Rf from in- to output
  const rfc = makeComponent('resistor', { x: 16, y: 0 }, 0, { resistance: rg }, 'Rf');
  // R3 from in+ to ground
  const r3c = makeComponent('resistor', { x: 12, y: 8 }, 90, { resistance: rg }, 'R3');
  // Opamp
  const opamp = makeComponent('opamp', { x: 14, y: 4 }, 0, { gain: 1e6 }, 'U1');
  components.push(vs1, vs2, gnd1, gnd2, gnd3, r1c, r2c, rfc, r3c, opamp);

  const inNeg = pinPos(opamp, 'in_neg');
  const inPosPin = pinPos(opamp, 'in_pos');
  const opOut = pinPos(opamp, 'out');

  // V1+ to R1 p1
  wires.push(wireVH(pin1(vs1), pin1(r1c)));
  // V1- to GND1
  wires.push(wireVH(pin2(vs1), pinPos(gnd1, 'gnd')));
  // V2+ to R2 p1
  wires.push(wireVH(pin1(vs2), pin1(r2c)));
  // V2- to GND2
  wires.push(wireVH(pin2(vs2), pinPos(gnd2, 'gnd')));
  // R1 p2 to in-
  wires.push(wireHV(pin2(r1c), inNeg));
  // Rf from in- to output
  wires.push(wireVH(inNeg, pin1(rfc)));
  wires.push(wireVH(pin2(rfc), opOut));
  // R2 p2 to in+
  wires.push(wireHV(pin2(r2c), inPosPin));
  // R3 from in+ to GND3
  wires.push(wireVH(inPosPin, pin1(r3c)));
  wires.push(wireVH(pin2(r3c), pinPos(gnd3, 'gnd')));

  const questions = [
    makeQuestion('What is the output voltage (Vout)?', vout, 'V'),
    makeQuestion('What is the differential gain (Rg/R)?', gain, ''),
  ];

  const hints = [
    `Difference amplifier with R1=R2=R=${r}\u03A9 and Rf=R3=Rg=${rg}\u03A9`,
    `Vout = (Rg/R)(V2 - V1) = (${rg}/${r})(${v2} - ${v1}) = ${vout.toPrecision(4)} V`,
    `Differential gain: Ad = Rg/R = ${rg}/${r} = ${gain.toPrecision(4)}`,
  ];

  return {
    id: uuidv4(),
    type: 'opamp_difference',
    difficulty,
    title: 'Difference Amplifier',
    description: `A difference amplifier with R=${r}\u03A9, Rg=${rg}\u03A9, V1=${v1}V, V2=${v2}V.`,
    circuit: { components, wires },
    questions,
    hints,
  };
}

function generateOpAmpIntegrator(difficulty: ProblemDifficulty): GeneratedProblem {
  const r = randomResistance(difficulty);
  const cValues = difficulty === 'easy'
    ? [1e-6, 10e-6, 100e-6]
    : [0.1e-6, 0.47e-6, 1e-6, 4.7e-6, 10e-6, 47e-6, 100e-6];
  const c = cValues[Math.floor(Math.random() * cValues.length)];

  // Pick a test frequency for gain magnitude question
  const freqValues = [100, 500, 1000, 5000, 10000];
  const freq = freqValues[Math.floor(Math.random() * freqValues.length)];
  const omega = 2 * Math.PI * freq;
  const gainMag = 1 / (omega * r * c);
  const cornerFreq = 1 / (2 * Math.PI * r * c);

  const components: ComponentInstance[] = [];
  const wires: Wire[] = [];

  const vs = makeComponent('voltage_source', { x: 0, y: 6 }, 0, { voltage: 1, frequency: freq, phase: 0 }, 'V1');
  const gnd1 = makeComponent('ground', { x: 2, y: 14 }, 0, {}, 'GND1');
  const gnd2 = makeComponent('ground', { x: 12, y: 10 }, 0, {}, 'GND2');
  const rc = makeComponent('resistor', { x: 6, y: 4 }, 0, { resistance: r }, 'R1');
  const cc = makeComponent('capacitor', { x: 16, y: 0 }, 0, { capacitance: c }, 'C1');
  const opamp = makeComponent('opamp', { x: 14, y: 4 }, 0, { gain: 1e6 }, 'U1');
  components.push(vs, gnd1, gnd2, rc, cc, opamp);

  const inNeg = pinPos(opamp, 'in_neg');
  const inPos = pinPos(opamp, 'in_pos');
  const opOut = pinPos(opamp, 'out');

  // Vin to R p1
  wires.push(wireVH(pin1(vs), pin1(rc)));
  // V- to GND1
  wires.push(wireVH(pin2(vs), pinPos(gnd1, 'gnd')));
  // R p2 to in-
  wires.push(wireHV(pin2(rc), inNeg));
  // C from in- to output (feedback)
  wires.push(wireVH(inNeg, pin1(cc)));
  wires.push(wireVH(pin2(cc), opOut));
  // in+ to GND2
  wires.push(wireVH(inPos, pinPos(gnd2, 'gnd')));

  const questions = [
    makeQuestion(`What is the gain magnitude |H(j\u03c9)| at ${freq} Hz?`, gainMag, ''),
    makeQuestion('What is the corner frequency (1/(2\u03c0RC))?', cornerFreq, 'Hz'),
  ];

  const hints = [
    `Integrator gain magnitude: |H(j\u03c9)| = 1/(\u03c9RC) = 1/(2\u03c0\u00d7${freq}\u00d7${r}\u00d7${c})`,
    `|H(j\u03c9)| = ${gainMag.toPrecision(4)}`,
    `Corner frequency: fc = 1/(2\u03c0RC) = 1/(2\u03c0\u00d7${r}\u00d7${c}) = ${cornerFreq.toPrecision(4)} Hz`,
  ];

  return {
    id: uuidv4(),
    type: 'opamp_integrator',
    difficulty,
    title: 'Op-Amp Integrator',
    description: `An op-amp integrator with R=${r}\u03A9 and C=${c * 1e6}\u00b5F. Evaluate gain at ${freq} Hz.`,
    circuit: { components, wires },
    questions,
    hints,
  };
}

function generateOpAmpFollower(difficulty: ProblemDifficulty): GeneratedProblem {
  const vin = randomVoltage(difficulty);

  const components: ComponentInstance[] = [];
  const wires: Wire[] = [];

  const vs = makeComponent('voltage_source', { x: 0, y: 6 }, 0, { voltage: vin, frequency: 0, phase: 0 }, 'V1');
  const gnd1 = makeComponent('ground', { x: 2, y: 14 }, 0, {}, 'GND1');
  const opamp = makeComponent('opamp', { x: 14, y: 4 }, 0, { gain: 1e6 }, 'U1');
  components.push(vs, gnd1, opamp);

  const inNeg = pinPos(opamp, 'in_neg');
  const inPos = pinPos(opamp, 'in_pos');
  const opOut = pinPos(opamp, 'out');

  // Vin to in+
  wires.push(wireVH(pin1(vs), inPos));
  // V- to GND1
  wires.push(wireVH(pin2(vs), pinPos(gnd1, 'gnd')));
  // Output directly back to in- (feedback)
  wires.push(wireVH(opOut, { x: opOut.x + 2, y: opOut.y }));
  wires.push(makeWire([{ x: opOut.x + 2, y: opOut.y }, { x: opOut.x + 2, y: inNeg.y + 4 }, { x: inNeg.x, y: inNeg.y + 4 }, inNeg]));

  const questions = [
    makeQuestion('What is the output voltage (Vout)?', vin, 'V'),
    makeQuestion('What is the voltage gain?', 1, ''),
  ];

  const hints = [
    `A voltage follower (buffer) has unity gain: Vout = Vin = ${vin} V`,
    `Gain = 1 (unity gain buffer)`,
    `Input impedance is ideally infinite, output impedance is ideally zero`,
  ];

  return {
    id: uuidv4(),
    type: 'opamp_follower',
    difficulty,
    title: 'Voltage Follower (Buffer)',
    description: `A unity-gain voltage follower with Vin=${vin}V. Find Vout and gain.`,
    circuit: { components, wires },
    questions,
    hints,
  };
}

function generateBJTVoltageDividerBias(difficulty: ProblemDifficulty): GeneratedProblem {
  const vcc = difficulty === 'easy' ? 12 : randomVoltage(difficulty);
  const beta = difficulty === 'easy' ? 100 : [50, 75, 100, 150, 200][Math.floor(Math.random() * 5)];
  const rc = randomResistance(difficulty);
  const re = randomResistance(difficulty);
  let r1val = randomResistance('hard');
  if (r1val < 10000) r1val = 22000;
  let r2val = randomResistance(difficulty);
  if (r2val < 1000) r2val = 4700;

  const vbe = 0.7;
  const vb = vcc * r2val / (r1val + r2val);
  const ve = vb - vbe;
  const ie = ve / re;
  const ic = ie; // IC approximately IE
  const vce = vcc - ic * (rc + re);

  const components: ComponentInstance[] = [];
  const wires: Wire[] = [];

  const vs = makeComponent('voltage_source', { x: 0, y: 6 }, 0, { voltage: vcc, frequency: 0, phase: 0 }, 'VCC');
  const gnd = makeComponent('ground', { x: 2, y: 22 }, 0, {}, 'GND1');
  // R1 vertical from VCC rail to base
  const r1c = makeComponent('resistor', { x: 8, y: 2 }, 90, { resistance: r1val }, 'R1');
  // R2 vertical from base to ground
  const r2c = makeComponent('resistor', { x: 8, y: 12 }, 90, { resistance: r2val }, 'R2');
  // RC from VCC rail to collector
  const rcc = makeComponent('resistor', { x: 18, y: 2 }, 90, { resistance: rc }, 'RC');
  // RE from emitter to ground
  const rec = makeComponent('resistor', { x: 18, y: 14 }, 90, { resistance: re }, 'RE');
  // NPN BJT
  const q = makeComponent('bjt_npn', { x: 14, y: 8 }, 0, { beta, saturationCurrent: 1e-14 }, 'Q1');
  components.push(vs, gnd, r1c, r2c, rcc, rec, q);

  const vPos = pin1(vs);
  const gndP = pinPos(gnd, 'gnd');
  const base = pinPos(q, 'base');
  const collector = pinPos(q, 'collector');
  const emitter = pinPos(q, 'emitter');

  // VCC rail: V+ to R1 top and RC top
  wires.push(wireVH(vPos, pin1(r1c)));
  wires.push(makeWire([{ x: pin1(r1c).x, y: vPos.y }, { x: pin1(rcc).x, y: vPos.y }, pin1(rcc)]));
  // R1 bottom to base node
  wires.push(wireHV(pin2(r1c), base));
  // R2 top to base node
  wires.push(wireHV(pin1(r2c), base));
  // R2 bottom to ground rail
  wires.push(wireVH(pin2(r2c), gndP));
  // RC bottom to collector
  wires.push(wireHV(pin2(rcc), collector));
  // Emitter to RE top
  wires.push(wireHV(emitter, pin1(rec)));
  // RE bottom to ground rail
  wires.push(makeWire([pin2(rec), { x: pin2(rec).x, y: gndP.y }, gndP]));
  // GND to V-
  wires.push(wireHV(gndP, pin2(vs)));

  const questions = [
    makeQuestion('What is the base voltage (VB)?', vb, 'V'),
    makeQuestion('What is the emitter voltage (VE)?', ve, 'V'),
    makeQuestion('What is the collector current (IC)?', ic * 1000, 'mA'),
    makeQuestion('What is VCE?', Math.max(vce, 0.2), 'V'),
  ];

  const hints = [
    `Voltage divider: VB = VCC \u00d7 R2/(R1+R2) = ${vcc} \u00d7 ${r2val}/(${r1val}+${r2val}) = ${vb.toPrecision(4)} V`,
    `VE = VB - VBE = ${vb.toPrecision(4)} - 0.7 = ${ve.toPrecision(4)} V`,
    `IC \u2248 IE = VE/RE = ${ve.toPrecision(4)}/${re} = ${(ic * 1000).toPrecision(4)} mA`,
    `VCE = VCC - IC(RC+RE) = ${vcc} - ${(ic * 1000).toPrecision(4)}mA \u00d7 (${rc}+${re}) = ${vce.toPrecision(4)} V`,
    vce < 0.2 ? 'Note: The transistor may be in saturation (VCE < 0.2V)' : 'The transistor is in active region.',
  ];

  return {
    id: uuidv4(),
    type: 'bjt_voltage_divider_bias',
    difficulty,
    title: 'BJT Voltage Divider Bias',
    description: `A BJT (\u03b2=${beta}) with voltage divider bias. VCC=${vcc}V, R1=${r1val}\u03A9, R2=${r2val}\u03A9, RC=${rc}\u03A9, RE=${re}\u03A9.`,
    circuit: { components, wires },
    questions,
    hints,
  };
}

function generateBJTEmitterFollower(difficulty: ProblemDifficulty): GeneratedProblem {
  const vcc = difficulty === 'easy' ? 12 : randomVoltage(difficulty);
  const beta = difficulty === 'easy' ? 100 : [50, 75, 100, 150, 200][Math.floor(Math.random() * 5)];
  const vin = difficulty === 'easy' ? 5 : randomVoltage(difficulty);
  let rb = randomResistance('hard');
  if (rb < 10000) rb = 47000;
  const re = randomResistance(difficulty);

  const vbe = 0.7;
  const vout = vin - vbe;
  const gainApprox = 1; // voltage gain approximately 1
  const zin = beta * re;

  const components: ComponentInstance[] = [];
  const wires: Wire[] = [];

  const vscc = makeComponent('voltage_source', { x: 0, y: 4 }, 0, { voltage: vcc, frequency: 0, phase: 0 }, 'VCC');
  const gnd = makeComponent('ground', { x: 2, y: 20 }, 0, {}, 'GND1');
  // Vin source on far left
  const vsin = makeComponent('voltage_source', { x: 0, y: 12 }, 0, { voltage: vin, frequency: 0, phase: 0 }, 'Vin');
  const gnd2 = makeComponent('ground', { x: 2, y: 18 }, 0, {}, 'GND2');
  // RB horizontal from Vin to base
  const rbc = makeComponent('resistor', { x: 6, y: 8 }, 0, { resistance: rb }, 'RB');
  // NPN BJT
  const q = makeComponent('bjt_npn', { x: 14, y: 8 }, 0, { beta, saturationCurrent: 1e-14 }, 'Q1');
  // RE from emitter to ground
  const rec = makeComponent('resistor', { x: 18, y: 12 }, 90, { resistance: re }, 'RE');
  components.push(vscc, gnd, vsin, gnd2, rbc, q, rec);

  const vccPos = pin1(vscc);
  const gndP = pinPos(gnd, 'gnd');
  const base = pinPos(q, 'base');
  const collector = pinPos(q, 'collector');
  const emitter = pinPos(q, 'emitter');

  // VCC to collector (direct connection)
  wires.push(wireVH(vccPos, collector));
  // Vin+ to RB p1
  wires.push(wireVH(pin1(vsin), pin1(rbc)));
  // RB p2 to base
  wires.push(wireHV(pin2(rbc), base));
  // Vin- to GND2
  wires.push(wireVH(pin2(vsin), pinPos(gnd2, 'gnd')));
  // Emitter to RE top
  wires.push(wireHV(emitter, pin1(rec)));
  // RE bottom to GND
  wires.push(wireVH(pin2(rec), gndP));
  // GND to VCC-
  wires.push(wireHV(gndP, pin2(vscc)));

  const questions = [
    makeQuestion('What is the output voltage (Vout at emitter)?', vout, 'V'),
    makeQuestion('What is the voltage gain?', gainApprox, ''),
    makeQuestion('What is the approximate input impedance (\u03b2\u00d7RE)?', zin, 'Ohm'),
  ];

  const hints = [
    `Emitter follower: Vout \u2248 Vin - VBE = ${vin} - 0.7 = ${vout.toPrecision(4)} V`,
    `Voltage gain \u2248 1 (unity gain)`,
    `Input impedance \u2248 \u03b2 \u00d7 RE = ${beta} \u00d7 ${re} = ${zin} \u03A9`,
  ];

  return {
    id: uuidv4(),
    type: 'bjt_emitter_follower',
    difficulty,
    title: 'BJT Emitter Follower',
    description: `An emitter follower with \u03b2=${beta}, VCC=${vcc}V, RB=${rb}\u03A9, RE=${re}\u03A9, Vin=${vin}V.`,
    circuit: { components, wires },
    questions,
    hints,
  };
}

function generateBJTCurrentMirror(difficulty: ProblemDifficulty): GeneratedProblem {
  const vcc = difficulty === 'easy' ? 12 : randomVoltage(difficulty);
  const rref = randomResistance(difficulty);
  const rload = randomResistance(difficulty);

  const vbe = 0.7;
  const iref = (vcc - vbe) / rref;
  const iout = iref; // matched transistors

  const components: ComponentInstance[] = [];
  const wires: Wire[] = [];

  const vs = makeComponent('voltage_source', { x: 0, y: 6 }, 0, { voltage: vcc, frequency: 0, phase: 0 }, 'VCC');
  const gnd = makeComponent('ground', { x: 2, y: 22 }, 0, {}, 'GND1');
  // Rref from VCC rail to Q1 collector
  const rrefC = makeComponent('resistor', { x: 8, y: 2 }, 90, { resistance: rref }, 'Rref');
  // Q1 (diode-connected) - left
  const q1 = makeComponent('bjt_npn', { x: 10, y: 10 }, 0, { beta: 100, saturationCurrent: 1e-14 }, 'Q1');
  // Q2 - right
  const q2 = makeComponent('bjt_npn', { x: 20, y: 10 }, 0, { beta: 100, saturationCurrent: 1e-14 }, 'Q2');
  // Rload from VCC rail to Q2 collector
  const rloadC = makeComponent('resistor', { x: 22, y: 2 }, 90, { resistance: rload }, 'Rload');
  components.push(vs, gnd, rrefC, q1, q2, rloadC);

  const vPos = pin1(vs);
  const gndP = pinPos(gnd, 'gnd');
  const q1Base = pinPos(q1, 'base');
  const q1Collector = pinPos(q1, 'collector');
  const q1Emitter = pinPos(q1, 'emitter');
  const q2Base = pinPos(q2, 'base');
  const q2Collector = pinPos(q2, 'collector');
  const q2Emitter = pinPos(q2, 'emitter');

  // VCC rail to Rref top and Rload top
  wires.push(wireVH(vPos, pin1(rrefC)));
  wires.push(makeWire([{ x: pin1(rrefC).x, y: vPos.y }, { x: pin1(rloadC).x, y: vPos.y }, pin1(rloadC)]));
  // Rref bottom to Q1 collector
  wires.push(wireHV(pin2(rrefC), q1Collector));
  // Q1 collector to Q1 base (diode-connected)
  wires.push(wireHV(q1Collector, q1Base));
  // Q1 base to Q2 base
  wires.push(makeWire([q1Base, { x: q1Base.x, y: q1Base.y + 2 }, { x: q2Base.x, y: q1Base.y + 2 }, q2Base]));
  // Rload bottom to Q2 collector
  wires.push(wireHV(pin2(rloadC), q2Collector));
  // Q1 emitter to GND
  wires.push(wireVH(q1Emitter, gndP));
  // Q2 emitter to GND rail
  wires.push(makeWire([q2Emitter, { x: q2Emitter.x, y: gndP.y }, gndP]));
  // GND to VCC-
  wires.push(wireHV(gndP, pin2(vs)));

  const questions = [
    makeQuestion('What is the reference current (Iref)?', iref * 1000, 'mA'),
    makeQuestion('What is the output current (Iout)?', iout * 1000, 'mA'),
  ];

  const hints = [
    `Reference current: Iref = (VCC - VBE)/Rref = (${vcc} - 0.7)/${rref} = ${(iref * 1000).toPrecision(4)} mA`,
    `For matched transistors: Iout \u2248 Iref = ${(iout * 1000).toPrecision(4)} mA`,
    `The diode-connected Q1 sets VBE for both transistors`,
  ];

  return {
    id: uuidv4(),
    type: 'bjt_current_mirror',
    difficulty,
    title: 'BJT Current Mirror',
    description: `A current mirror with VCC=${vcc}V, Rref=${rref}\u03A9, Rload=${rload}\u03A9.`,
    circuit: { components, wires },
    questions,
    hints,
  };
}

function generateBJTDiffPair(difficulty: ProblemDifficulty): GeneratedProblem {
  const vcc = difficulty === 'easy' ? 12 : randomVoltage(difficulty);
  const rc = randomResistance(difficulty);
  const re = randomResistance(difficulty);
  const v1 = randomVoltage(difficulty);
  const v2 = randomVoltage(difficulty);

  const vbe = 0.7;
  // Tail current through RE (both emitters to RE to GND)
  // Approximate: VE ~ average of (V1, V2) - VBE for the "on" transistor
  // For diff pair analysis, assume both are active:
  const vAvg = (v1 + v2) / 2;
  const vE = vAvg - vbe;
  const iTail = vE / re;
  // Each transistor gets half the tail current when inputs are equal
  // Differential transconductance gm = IC / VT where VT = 26mV
  const vt = 0.026;
  const ic = iTail / 2;
  const gm = ic / vt;
  const ad = gm * rc; // differential gain

  const components: ComponentInstance[] = [];
  const wires: Wire[] = [];

  const vs = makeComponent('voltage_source', { x: 0, y: 4 }, 0, { voltage: vcc, frequency: 0, phase: 0 }, 'VCC');
  const gnd = makeComponent('ground', { x: 2, y: 24 }, 0, {}, 'GND1');
  // V1 input source
  const vs1 = makeComponent('voltage_source', { x: 2, y: 12 }, 0, { voltage: v1, frequency: 0, phase: 0 }, 'V1');
  const gnd2 = makeComponent('ground', { x: 4, y: 18 }, 0, {}, 'GND2');
  // V2 input source
  const vs2 = makeComponent('voltage_source', { x: 24, y: 12 }, 0, { voltage: v2, frequency: 0, phase: 0 }, 'V2');
  const gnd3 = makeComponent('ground', { x: 26, y: 18 }, 0, {}, 'GND3');
  // RC1 and RC2 from VCC to collectors
  const rc1c = makeComponent('resistor', { x: 10, y: 2 }, 90, { resistance: rc }, 'RC1');
  const rc2c = makeComponent('resistor', { x: 20, y: 2 }, 90, { resistance: rc }, 'RC2');
  // Q1 and Q2
  const q1 = makeComponent('bjt_npn', { x: 10, y: 10 }, 0, { beta: 100, saturationCurrent: 1e-14 }, 'Q1');
  const q2 = makeComponent('bjt_npn', { x: 20, y: 10 }, 0, { beta: 100, saturationCurrent: 1e-14 }, 'Q2');
  // RE tail resistor
  const rec = makeComponent('resistor', { x: 15, y: 16 }, 90, { resistance: re }, 'RE');
  components.push(vs, gnd, vs1, gnd2, vs2, gnd3, rc1c, rc2c, q1, q2, rec);

  const vPos = pin1(vs);
  const gndP = pinPos(gnd, 'gnd');

  // VCC rail to RC1 and RC2
  wires.push(wireVH(vPos, pin1(rc1c)));
  wires.push(makeWire([{ x: pin1(rc1c).x, y: vPos.y }, { x: pin1(rc2c).x, y: vPos.y }, pin1(rc2c)]));
  // RC1 to Q1 collector
  wires.push(wireHV(pin2(rc1c), pinPos(q1, 'collector')));
  // RC2 to Q2 collector
  wires.push(wireHV(pin2(rc2c), pinPos(q2, 'collector')));
  // V1 to Q1 base
  wires.push(wireHV(pin1(vs1), pinPos(q1, 'base')));
  wires.push(wireVH(pin2(vs1), pinPos(gnd2, 'gnd')));
  // V2 to Q2 base
  wires.push(wireHV(pin1(vs2), pinPos(q2, 'base')));
  wires.push(wireVH(pin2(vs2), pinPos(gnd3, 'gnd')));
  // Q1 emitter and Q2 emitter to RE top (shared node)
  const reTop = pin1(rec);
  wires.push(wireVH(pinPos(q1, 'emitter'), reTop));
  wires.push(wireVH(pinPos(q2, 'emitter'), reTop));
  // RE bottom to GND
  wires.push(wireVH(pin2(rec), gndP));
  // GND to VCC-
  wires.push(wireHV(gndP, pin2(vs)));

  const questions = [
    makeQuestion('What is the differential gain (Ad = gm \u00d7 RC)?', ad, ''),
    makeQuestion('What is the tail current?', iTail * 1000, 'mA'),
  ];

  const hints = [
    `Tail current: I_tail = VE/RE. VE \u2248 (V1+V2)/2 - VBE = ${vAvg.toPrecision(4)} - 0.7 = ${vE.toPrecision(4)} V`,
    `I_tail = ${vE.toPrecision(4)}/${re} = ${(iTail * 1000).toPrecision(4)} mA`,
    `Each transistor: IC = I_tail/2 = ${(ic * 1000).toPrecision(4)} mA`,
    `gm = IC/VT = ${(ic * 1000).toPrecision(4)}mA / 26mV = ${gm.toPrecision(4)} S`,
    `Differential gain: Ad = gm \u00d7 RC = ${gm.toPrecision(4)} \u00d7 ${rc} = ${ad.toPrecision(4)}`,
  ];

  return {
    id: uuidv4(),
    type: 'bjt_diff_pair',
    difficulty,
    title: 'BJT Differential Pair',
    description: `A differential pair with RC=${rc}\u03A9, RE=${re}\u03A9, VCC=${vcc}V, V1=${v1}V, V2=${v2}V.`,
    circuit: { components, wires },
    questions,
    hints,
  };
}

function generateMOSFETCommonSource(difficulty: ProblemDifficulty): GeneratedProblem {
  const vdd = difficulty === 'easy' ? 12 : randomVoltage(difficulty);
  const rd = randomResistance(difficulty);
  const r1val = randomResistance('hard');
  const r2val = randomResistance(difficulty);
  // MOSFET parameters
  const vth = difficulty === 'easy' ? 2 : [1, 1.5, 2, 2.5, 3][Math.floor(Math.random() * 5)];
  const kn = difficulty === 'easy' ? 0.002 : [0.5e-3, 1e-3, 2e-3, 5e-3, 10e-3][Math.floor(Math.random() * 5)];

  const vgs = vdd * r2val / (r1val + r2val);
  const id = kn * Math.pow(Math.max(vgs - vth, 0), 2);
  const vds = vdd - id * rd;
  const gm = 2 * kn * Math.max(vgs - vth, 0);
  const gain = -gm * rd;

  const components: ComponentInstance[] = [];
  const wires: Wire[] = [];

  const vs = makeComponent('voltage_source', { x: 0, y: 6 }, 0, { voltage: vdd, frequency: 0, phase: 0 }, 'VDD');
  const gnd = makeComponent('ground', { x: 2, y: 22 }, 0, {}, 'GND1');
  // R1 from VDD to gate
  const r1c = makeComponent('resistor', { x: 8, y: 2 }, 90, { resistance: r1val }, 'R1');
  // R2 from gate to GND
  const r2c = makeComponent('resistor', { x: 8, y: 12 }, 90, { resistance: r2val }, 'R2');
  // RD from VDD to drain
  const rdc = makeComponent('resistor', { x: 18, y: 2 }, 90, { resistance: rd }, 'RD');
  // NMOS
  const m = makeComponent('nmos', { x: 14, y: 10 }, 0, { kn, vth }, 'M1');
  components.push(vs, gnd, r1c, r2c, rdc, m);

  const vPos = pin1(vs);
  const gndP = pinPos(gnd, 'gnd');
  const gate = pinPos(m, 'gate');
  const drain = pinPos(m, 'drain');
  const source = pinPos(m, 'source');

  // VDD rail to R1 top and RD top
  wires.push(wireVH(vPos, pin1(r1c)));
  wires.push(makeWire([{ x: pin1(r1c).x, y: vPos.y }, { x: pin1(rdc).x, y: vPos.y }, pin1(rdc)]));
  // R1 bottom to gate
  wires.push(wireHV(pin2(r1c), gate));
  // R2 top to gate
  wires.push(wireHV(pin1(r2c), gate));
  // R2 bottom to GND
  wires.push(wireVH(pin2(r2c), gndP));
  // RD bottom to drain
  wires.push(wireHV(pin2(rdc), drain));
  // Source to GND
  wires.push(wireVH(source, gndP));
  // GND to VDD-
  wires.push(wireHV(gndP, pin2(vs)));

  const questions = [
    makeQuestion('What is VGS (from bias network)?', vgs, 'V'),
    makeQuestion('What is the drain current ID?', id * 1000, 'mA'),
    makeQuestion('What is VDS?', Math.max(vds, 0), 'V'),
    makeQuestion('What is the voltage gain (-gm \u00d7 RD)?', gain, ''),
  ];

  const hints = [
    `VGS = VDD \u00d7 R2/(R1+R2) = ${vdd} \u00d7 ${r2val}/(${r1val}+${r2val}) = ${vgs.toPrecision(4)} V`,
    `ID = Kn(VGS-Vth)\u00b2 = ${kn}\u00d7(${vgs.toPrecision(4)}-${vth})\u00b2 = ${(id * 1000).toPrecision(4)} mA`,
    `VDS = VDD - ID\u00d7RD = ${vdd} - ${(id * 1000).toPrecision(4)}mA\u00d7${rd} = ${vds.toPrecision(4)} V`,
    `gm = 2\u00d7Kn\u00d7(VGS-Vth) = ${gm.toPrecision(4)} S`,
    `Gain = -gm\u00d7RD = ${gain.toPrecision(4)}`,
  ];

  return {
    id: uuidv4(),
    type: 'mosfet_common_source',
    difficulty,
    title: 'MOSFET Common Source Amplifier',
    description: `Common source with VDD=${vdd}V, RD=${rd}\u03A9, R1=${r1val}\u03A9, R2=${r2val}\u03A9, Kn=${kn}A/V\u00b2, Vth=${vth}V.`,
    circuit: { components, wires },
    questions,
    hints,
  };
}

function generateMOSFETSourceFollower(difficulty: ProblemDifficulty): GeneratedProblem {
  const vdd = difficulty === 'easy' ? 12 : randomVoltage(difficulty);
  const rs = randomResistance(difficulty);
  const vin = randomVoltage(difficulty);
  const vth = difficulty === 'easy' ? 2 : [1, 1.5, 2, 2.5, 3][Math.floor(Math.random() * 5)];
  const kn = difficulty === 'easy' ? 0.002 : [0.5e-3, 1e-3, 2e-3, 5e-3, 10e-3][Math.floor(Math.random() * 5)];

  // For a source follower, VGS = Vin - Vout, and Vout = ID * RS
  // ID = Kn(VGS - Vth)^2 = Kn(Vin - Vout - Vth)^2
  // Vout = Kn * RS * (Vin - Vout - Vth)^2 -- solve iteratively or approximate
  // Approximate: gm = 2*Kn*(VGS-Vth), gain = gm*RS/(1+gm*RS)
  // For simplicity, estimate VGS ~ Vth + 1 as a rough operating point
  const vgsEstimate = vth + 1;
  const gm = 2 * kn * (vgsEstimate - vth);
  const gainApprox = (gm * rs) / (1 + gm * rs);
  const vout = vin - vgsEstimate; // approximate

  const components: ComponentInstance[] = [];
  const wires: Wire[] = [];

  const vsdd = makeComponent('voltage_source', { x: 0, y: 4 }, 0, { voltage: vdd, frequency: 0, phase: 0 }, 'VDD');
  const gnd = makeComponent('ground', { x: 2, y: 20 }, 0, {}, 'GND1');
  const vsin = makeComponent('voltage_source', { x: 0, y: 12 }, 0, { voltage: vin, frequency: 0, phase: 0 }, 'Vin');
  const gnd2 = makeComponent('ground', { x: 2, y: 18 }, 0, {}, 'GND2');
  // NMOS
  const m = makeComponent('nmos', { x: 14, y: 8 }, 0, { kn, vth }, 'M1');
  // RS from source to GND
  const rsc = makeComponent('resistor', { x: 18, y: 14 }, 90, { resistance: rs }, 'RS');
  components.push(vsdd, gnd, vsin, gnd2, m, rsc);

  const vddPos = pin1(vsdd);
  const gndP = pinPos(gnd, 'gnd');
  const gate = pinPos(m, 'gate');
  const drain = pinPos(m, 'drain');
  const source = pinPos(m, 'source');

  // VDD to drain
  wires.push(wireVH(vddPos, drain));
  // Vin to gate
  wires.push(wireHV(pin1(vsin), gate));
  // Vin- to GND2
  wires.push(wireVH(pin2(vsin), pinPos(gnd2, 'gnd')));
  // Source to RS top
  wires.push(wireHV(source, pin1(rsc)));
  // RS bottom to GND
  wires.push(wireVH(pin2(rsc), gndP));
  // GND to VDD-
  wires.push(wireHV(gndP, pin2(vsdd)));

  const questions = [
    makeQuestion('What is the approximate voltage gain?', gainApprox, '', 15),
    makeQuestion('What is the approximate output voltage (Vin - VGS)?', vout, 'V', 15),
  ];

  const hints = [
    `Source follower gain: Av = gm\u00d7RS/(1+gm\u00d7RS)`,
    `Estimating VGS \u2248 Vth + 1V = ${vgsEstimate} V for operating point`,
    `gm = 2\u00d7Kn\u00d7(VGS-Vth) = 2\u00d7${kn}\u00d71 = ${gm.toPrecision(4)} S`,
    `Gain \u2248 ${gm.toPrecision(4)}\u00d7${rs}/(1+${gm.toPrecision(4)}\u00d7${rs}) = ${gainApprox.toPrecision(4)}`,
    `Vout \u2248 Vin - VGS = ${vin} - ${vgsEstimate} = ${vout.toPrecision(4)} V`,
  ];

  return {
    id: uuidv4(),
    type: 'mosfet_source_follower',
    difficulty,
    title: 'MOSFET Source Follower',
    description: `A source follower with VDD=${vdd}V, RS=${rs}\u03A9, Vin=${vin}V, Kn=${kn}A/V\u00b2, Vth=${vth}V.`,
    circuit: { components, wires },
    questions,
    hints,
  };
}

function generateCMOSInverter(difficulty: ProblemDifficulty): GeneratedProblem {
  const vdd = difficulty === 'easy' ? 5 : randomVoltage(difficulty);

  // For matched PMOS/NMOS: VOH = VDD, VOL = 0, threshold ~ VDD/2, static power = 0
  const voh = vdd;
  const vol = 0;
  const switchingThreshold = vdd / 2;
  const staticPower = 0;

  const components: ComponentInstance[] = [];
  const wires: Wire[] = [];

  const vs = makeComponent('voltage_source', { x: 0, y: 6 }, 0, { voltage: vdd, frequency: 0, phase: 0 }, 'VDD');
  const gnd = makeComponent('ground', { x: 2, y: 22 }, 0, {}, 'GND1');
  // PMOS: source to VDD, drain to output node
  // Note: PMOS drain at y=6, source at y=0 (opposite of NMOS)
  const pmos = makeComponent('pmos', { x: 14, y: 4 }, 0, { kp: 0.002, vth: -2 }, 'M1');
  // NMOS: drain to output node, source to GND
  const nmos = makeComponent('nmos', { x: 14, y: 12 }, 0, { kn: 0.002, vth: 2 }, 'M2');
  components.push(vs, gnd, pmos, nmos);

  const vPos = pin1(vs);
  const gndP = pinPos(gnd, 'gnd');
  const pmosGate = pinPos(pmos, 'gate');
  const pmosDrain = pinPos(pmos, 'drain');
  const pmosSource = pinPos(pmos, 'source');
  const nmosGate = pinPos(nmos, 'gate');
  const nmosDrain = pinPos(nmos, 'drain');
  const nmosSource = pinPos(nmos, 'source');

  // VDD to PMOS source
  wires.push(wireVH(vPos, pmosSource));
  // PMOS drain to NMOS drain (output node)
  wires.push(wireHV(pmosDrain, nmosDrain));
  // PMOS gate to NMOS gate (input node)
  wires.push(wireHV(pmosGate, nmosGate));
  // NMOS source to GND
  wires.push(wireVH(nmosSource, gndP));
  // GND to VDD-
  wires.push(wireHV(gndP, pin2(vs)));

  const questions = [
    makeQuestion('What is VOH (output high)?', voh, 'V'),
    makeQuestion('What is VOL (output low)?', vol, 'V'),
    makeQuestion('What is the switching threshold (for matched devices)?', switchingThreshold, 'V'),
    makeQuestion('What is the static power dissipation?', staticPower, 'W'),
  ];

  const hints = [
    `CMOS inverter: when input is LOW, PMOS is ON, NMOS is OFF \u2192 Vout = VDD = ${vdd} V`,
    `When input is HIGH, PMOS is OFF, NMOS is ON \u2192 Vout = 0 V`,
    `Switching threshold for matched devices: VM \u2248 VDD/2 = ${switchingThreshold} V`,
    `Static power = 0 (no DC path from VDD to GND in either state)`,
  ];

  return {
    id: uuidv4(),
    type: 'cmos_inverter',
    difficulty,
    title: 'CMOS Inverter',
    description: `A CMOS inverter with VDD=${vdd}V and matched NMOS/PMOS transistors.`,
    circuit: { components, wires },
    questions,
    hints,
  };
}

function generateDiodeRectifier(difficulty: ProblemDifficulty): GeneratedProblem {
  const vpeak = randomVoltage(difficulty);
  const freq = difficulty === 'easy' ? 60 : [50, 60, 400, 1000][Math.floor(Math.random() * 4)];
  const rload = randomResistance(difficulty);

  const vd = 0.7; // diode forward voltage
  const voutPeak = vpeak - vd;
  const voutAvg = voutPeak / Math.PI; // half-wave average
  const rippleFreq = freq; // half-wave rectifier: ripple = source frequency

  const components: ComponentInstance[] = [];
  const wires: Wire[] = [];

  // AC voltage source
  const vs = makeComponent('voltage_source', { x: 0, y: 4 }, 0, { voltage: vpeak, frequency: freq, phase: 0 }, 'V1');
  const gnd = makeComponent('ground', { x: 2, y: 14 }, 0, {}, 'GND1');
  // Diode
  const d = makeComponent('diode', { x: 8, y: 2 }, 0, { forwardVoltage: vd, saturationCurrent: 1e-12 }, 'D1');
  // Load resistor
  const rl = makeComponent('resistor', { x: 16, y: 4 }, 90, { resistance: rload }, 'Rload');
  components.push(vs, gnd, d, rl);

  const gndP = pinPos(gnd, 'gnd');
  const anode = pinPos(d, 'anode');
  const cathode = pinPos(d, 'cathode');

  // V+ to diode anode
  wires.push(wireVH(pin1(vs), anode));
  // Diode cathode to Rload p1
  wires.push(wireHV(cathode, pin1(rl)));
  // Rload p2 to GND
  wires.push(wireVH(pin2(rl), gndP));
  // GND to V-
  wires.push(wireHV(gndP, pin2(vs)));

  const questions = [
    makeQuestion('What is the peak output voltage?', voutPeak, 'V'),
    makeQuestion('What is the average output voltage?', voutAvg, 'V'),
    makeQuestion('What is the ripple frequency?', rippleFreq, 'Hz'),
  ];

  const hints = [
    `Half-wave rectifier: peak output = Vpeak - Vd = ${vpeak} - 0.7 = ${voutPeak.toPrecision(4)} V`,
    `Average output voltage: Vavg = Vpeak_out / \u03c0 = ${voutPeak.toPrecision(4)} / \u03c0 = ${voutAvg.toPrecision(4)} V`,
    `Ripple frequency for half-wave = source frequency = ${freq} Hz`,
  ];

  return {
    id: uuidv4(),
    type: 'diode_rectifier',
    difficulty,
    title: 'Half-Wave Diode Rectifier',
    description: `A half-wave rectifier with Vpeak=${vpeak}V at ${freq}Hz, Rload=${rload}\u03A9.`,
    circuit: { components, wires },
    questions,
    hints,
  };
}

// ---------------------------------------------------------------------------
// Power & RF problem generators
// ---------------------------------------------------------------------------

function randomCapacitance(difficulty: ProblemDifficulty): number {
  const easy = [1e-9, 10e-9, 100e-9, 1e-6, 10e-6, 100e-6];
  const medium = [470e-12, 1e-9, 4.7e-9, 10e-9, 47e-9, 100e-9, 470e-9, 1e-6, 4.7e-6, 10e-6, 47e-6, 100e-6];
  const hard = [22e-12, 47e-12, 100e-12, 220e-12, 470e-12, 1e-9, 2.2e-9, 4.7e-9, 10e-9, 22e-9, 47e-9, 100e-9, 220e-9, 470e-9, 1e-6];
  const pool = difficulty === 'easy' ? easy : difficulty === 'medium' ? medium : hard;
  return pool[Math.floor(Math.random() * pool.length)];
}

function randomInductance(difficulty: ProblemDifficulty): number {
  const easy = [1e-3, 10e-3, 100e-3];
  const medium = [100e-6, 220e-6, 470e-6, 1e-3, 2.2e-3, 4.7e-3, 10e-3, 22e-3, 47e-3, 100e-3];
  const hard = [1e-6, 2.2e-6, 4.7e-6, 10e-6, 22e-6, 47e-6, 100e-6, 220e-6, 470e-6, 1e-3];
  const pool = difficulty === 'easy' ? easy : difficulty === 'medium' ? medium : hard;
  return pool[Math.floor(Math.random() * pool.length)];
}

function generatePowerFactor(difficulty: ProblemDifficulty): GeneratedProblem {
  const V = randomVoltage(difficulty);
  const R = randomResistance(difficulty);
  const XL = randomResistance(difficulty); // inductive reactance
  const Z = Math.sqrt(R * R + XL * XL);
  const I = V / Z;
  const PF = R / Z; // power factor
  const realPower = V * I * PF;
  const apparentPower = V * I;
  const reactivePower = V * I * Math.sqrt(1 - PF * PF);

  const comp_vs = makeComponent('voltage_source', { x: 2, y: 3 }, 0, { voltage: V, frequency: 60, phase: 0 }, 'V1');
  const comp_r = makeComponent('resistor', { x: 10, y: 2 }, 90, { resistance: R }, 'R1');
  const comp_l = makeComponent('inductor', { x: 16, y: 2 }, 90, { inductance: XL / (2 * Math.PI * 60) }, 'L1');
  const comp_gnd = makeComponent('ground', { x: 4, y: 18 }, 0, {}, 'GND');

  const wires = [
    wireHV(pin1(comp_vs), pin1(comp_r)),
    wireHV(pin2(comp_r), pin1(comp_l)),
    wireVH(pin2(comp_l), pin2(comp_vs)),
    wireHV(pin2(comp_vs), { x: comp_gnd.position.x + 1, y: comp_gnd.position.y }),
  ];

  const questions: ProblemQuestion[] = [
    makeQuestion('What is the impedance magnitude Z (Ohms)?', Z, '\u03A9'),
    makeQuestion('What is the power factor?', PF, '', 5),
    makeQuestion('What is the real power P (Watts)?', realPower, 'W'),
  ];

  if (difficulty !== 'easy') {
    questions.push(
      makeQuestion('What is the apparent power S (VA)?', apparentPower, 'VA'),
      makeQuestion('What is the reactive power Q (VAR)?', reactivePower, 'VAR'),
    );
  }

  return {
    id: uuidv4(),
    type: 'power_factor',
    difficulty,
    title: `Power Factor — ${difficulty}`,
    description: `A ${V}V AC source at 60Hz drives R=${R}\u03A9 in series with L (XL=${XL}\u03A9). Find the power triangle quantities.`,
    circuit: { components: [comp_vs, comp_r, comp_l, comp_gnd], wires },
    questions,
    hints: [
      `Z = \u221A(R\u00B2 + XL\u00B2) = \u221A(${R}\u00B2 + ${XL}\u00B2) = ${Z.toFixed(2)}\u03A9`,
      `PF = cos(\u03B8) = R/Z = ${R}/${Z.toFixed(2)} = ${PF.toFixed(4)}`,
      `I = V/Z = ${V}/${Z.toFixed(2)} = ${I.toFixed(4)}A`,
      `P = V\u00B7I\u00B7PF = ${realPower.toFixed(2)}W`,
      `S = V\u00B7I = ${apparentPower.toFixed(2)}VA`,
      `Q = V\u00B7I\u00B7sin(\u03B8) = ${reactivePower.toFixed(2)}VAR`,
    ],
  };
}

function generateLCResonance(difficulty: ProblemDifficulty): GeneratedProblem {
  const L = randomInductance(difficulty);
  const C = randomCapacitance(difficulty);
  const f0 = 1 / (2 * Math.PI * Math.sqrt(L * C)); // resonant frequency
  const omega0 = 2 * Math.PI * f0;
  const XL = omega0 * L;
  const R = difficulty === 'easy' ? 100 : randomResistance(difficulty);
  const Q_factor = XL / R;
  const BW = f0 / Q_factor;

  const comp_vs = makeComponent('voltage_source', { x: 2, y: 3 }, 0, { voltage: 1, frequency: f0, phase: 0 }, 'V1');
  const comp_r = makeComponent('resistor', { x: 10, y: 2 }, 90, { resistance: R }, 'R1');
  const comp_l = makeComponent('inductor', { x: 10, y: 10 }, 90, { inductance: L }, 'L1');
  const comp_c = makeComponent('capacitor', { x: 16, y: 6 }, 90, { capacitance: C }, 'C1');
  const comp_gnd = makeComponent('ground', { x: 4, y: 18 }, 0, {}, 'GND');

  const wires = [
    wireHV(pin1(comp_vs), pin1(comp_r)),
    wireHV(pin2(comp_r), pin1(comp_l)),
    wireVH(pin2(comp_l), pin2(comp_vs)),
    wireHV(pin1(comp_r), pin1(comp_c)),
    wireHV(pin2(comp_c), pin2(comp_l)),
    wireHV(pin2(comp_vs), { x: comp_gnd.position.x + 1, y: comp_gnd.position.y }),
  ];

  const questions: ProblemQuestion[] = [
    makeQuestion('What is the resonant frequency f\u2080 (Hz)?', f0, 'Hz', 3),
    makeQuestion('What is the quality factor Q?', Q_factor, '', 5),
  ];

  if (difficulty !== 'easy') {
    questions.push(makeQuestion('What is the bandwidth BW (Hz)?', BW, 'Hz', 5));
  }

  return {
    id: uuidv4(),
    type: 'lc_resonance',
    difficulty,
    title: `LC Resonance — ${difficulty}`,
    description: `An RLC circuit has R=${R}\u03A9, L=${(L * 1e6).toFixed(1)}\u00B5H, C=${(C * 1e12).toFixed(1)}pF. Find the resonant frequency and quality factor.`,
    circuit: { components: [comp_vs, comp_r, comp_l, comp_c, comp_gnd], wires },
    questions,
    hints: [
      `f\u2080 = 1/(2\u03C0\u221A(LC)) = 1/(2\u03C0\u221A(${L} \u00D7 ${C})) = ${f0.toFixed(2)} Hz`,
      `\u03C9\u2080 = 2\u03C0f\u2080 = ${omega0.toFixed(2)} rad/s`,
      `XL = \u03C9\u2080L = ${XL.toFixed(2)}\u03A9`,
      `Q = XL/R = ${XL.toFixed(2)}/${R} = ${Q_factor.toFixed(2)}`,
      `BW = f\u2080/Q = ${f0.toFixed(2)}/${Q_factor.toFixed(2)} = ${BW.toFixed(2)} Hz`,
    ],
  };
}

function generateImpedanceMatching(difficulty: ProblemDifficulty): GeneratedProblem {
  const Zs = randomResistance(difficulty); // source impedance
  const ZL = randomResistance(difficulty); // load impedance
  // L-network matching: for Zs < ZL
  const swapped = Zs > ZL;
  const Rs = swapped ? ZL : Zs;
  const RL = swapped ? Zs : ZL;
  const Q_match = Math.sqrt(RL / Rs - 1);
  const Xs = Q_match * Rs; // series reactance
  const Xp = RL / Q_match; // parallel reactance
  const reflCoeff = (ZL - Zs) / (ZL + Zs);
  const returnLoss = -20 * Math.log10(Math.abs(reflCoeff));

  const questions: ProblemQuestion[] = [
    makeQuestion('What is the reflection coefficient \u0393?', reflCoeff, '', 3),
    makeQuestion('What is the return loss (dB)?', returnLoss, 'dB', 5),
  ];

  if (difficulty !== 'easy') {
    questions.push(
      makeQuestion(`For L-network matching at 1MHz, what series reactance Xs is needed (\u03A9)?`, Xs, '\u03A9', 5),
    );
  }

  return {
    id: uuidv4(),
    type: 'impedance_matching',
    difficulty,
    title: `Impedance Matching — ${difficulty}`,
    description: `A source with Z\u209B=${Zs}\u03A9 drives a load Z\u2097=${ZL}\u03A9. Calculate the reflection coefficient and matching network values at 1MHz.`,
    circuit: { components: [], wires: [] },
    questions,
    hints: [
      `\u0393 = (Z\u2097 - Z\u209B)/(Z\u2097 + Z\u209B) = (${ZL} - ${Zs})/(${ZL} + ${Zs}) = ${reflCoeff.toFixed(4)}`,
      `Return Loss = -20log\u2081\u2080|\u0393| = ${returnLoss.toFixed(2)} dB`,
      `Q = \u221A(R\u2097/R\u209B - 1) = ${Q_match.toFixed(3)}`,
      `Xs = Q \u00D7 Rs = ${Xs.toFixed(2)}\u03A9`,
      `Xp = RL/Q = ${Xp.toFixed(2)}\u03A9`,
    ],
  };
}

function generateTransformer(difficulty: ProblemDifficulty): GeneratedProblem {
  const turnsRatios = difficulty === 'easy' ? [2, 3, 5, 10] : [1.5, 2, 2.5, 3, 4, 5, 7.5, 10, 12, 20];
  const N = turnsRatios[Math.floor(Math.random() * turnsRatios.length)];
  const Vp = randomVoltage(difficulty);
  const Vs = Vp / N;
  const RL = randomResistance(difficulty);
  const Is = Vs / RL;
  const Ip = Is / N;
  const Zin = Vp / Ip; // reflected impedance = N^2 * RL

  const questions: ProblemQuestion[] = [
    makeQuestion('What is the secondary voltage V\u209B (V)?', Vs, 'V'),
    makeQuestion('What is the secondary current I\u209B (A)?', Is, 'A', 5),
    makeQuestion('What is the primary current I\u209A (A)?', Ip, 'A', 5),
  ];

  if (difficulty !== 'easy') {
    questions.push(
      makeQuestion('What is the reflected impedance at the primary (Ohms)?', Zin, '\u03A9', 5),
    );
  }

  return {
    id: uuidv4(),
    type: 'transformer',
    difficulty,
    title: `Transformer — ${difficulty}`,
    description: `An ideal transformer with turns ratio N=${N}:1 has V\u209A=${Vp}V and a load R\u2097=${RL}\u03A9 on the secondary. Find voltages and currents.`,
    circuit: { components: [], wires: [] },
    questions,
    hints: [
      `V\u209B = V\u209A/N = ${Vp}/${N} = ${Vs.toFixed(3)}V`,
      `I\u209B = V\u209B/R\u2097 = ${Vs.toFixed(3)}/${RL} = ${Is.toFixed(6)}A`,
      `I\u209A = I\u209B/N = ${Is.toFixed(6)}/${N} = ${Ip.toFixed(6)}A`,
      `Z\u1D62\u2099 = N\u00B2 \u00D7 R\u2097 = ${N}\u00B2 \u00D7 ${RL} = ${Zin.toFixed(2)}\u03A9`,
    ],
  };
}

function generateFullBridgeRectifier(difficulty: ProblemDifficulty): GeneratedProblem {
  const Vp = randomVoltage(difficulty);
  const RL = randomResistance(difficulty);
  const Vd = 0.7; // diode forward voltage
  const Vpeak = Vp - 2 * Vd; // two diode drops
  const freq = 60;
  const C = randomCapacitance(difficulty);
  const ripple = Vpeak / (2 * freq * RL * C);
  const Vdc = Vpeak - ripple / 2;
  const Idc = Vdc / RL;

  const questions: ProblemQuestion[] = [
    makeQuestion('What is the peak output voltage (V)?', Vpeak, 'V', 5),
    makeQuestion('What is the approximate DC output voltage (V)?', Vdc, 'V', 10),
  ];

  if (difficulty !== 'easy') {
    questions.push(
      makeQuestion('What is the peak-to-peak ripple voltage (V)?', ripple, 'V', 15),
      makeQuestion('What is the DC load current (A)?', Idc, 'A', 10),
    );
  }

  return {
    id: uuidv4(),
    type: 'full_bridge_rectifier',
    difficulty,
    title: `Full Bridge Rectifier — ${difficulty}`,
    description: `A full bridge rectifier with 4 silicon diodes (Vd=0.7V) rectifies ${Vp}V peak AC at ${freq}Hz. Load R\u2097=${RL}\u03A9, filter cap C=${(C * 1e6).toFixed(1)}\u00B5F. Find the output voltage and ripple.`,
    circuit: { components: [], wires: [] },
    questions,
    hints: [
      `V\u209A\u2091\u2090\u2096 = V\u1D62\u2099 - 2V\u1D48 = ${Vp} - 2(0.7) = ${Vpeak.toFixed(2)}V`,
      `Ripple \u2248 V\u209A\u2091\u2090\u2096/(2fR\u2097C) = ${Vpeak.toFixed(2)}/(2 \u00D7 ${freq} \u00D7 ${RL} \u00D7 ${C}) = ${ripple.toFixed(4)}V`,
      `V\u1D48\u1D04 \u2248 V\u209A\u2091\u2090\u2096 - ripple/2 = ${Vdc.toFixed(3)}V`,
      `I\u1D48\u1D04 = V\u1D48\u1D04/R\u2097 = ${Idc.toFixed(6)}A`,
    ],
  };
}

// ---------------------------------------------------------------------------
// Main dispatch
// ---------------------------------------------------------------------------

export function generateProblem(type: ProblemType, difficulty: ProblemDifficulty): GeneratedProblem {
  switch (type) {
    case 'series_resistors': return generateSeriesResistors(difficulty);
    case 'parallel_resistors': return generateParallelResistors(difficulty);
    case 'voltage_divider': return generateVoltageDivider(difficulty);
    case 'current_divider': return generateCurrentDivider(difficulty);
    case 'wheatstone_bridge': return generateWheatstoneBridge(difficulty);
    case 'rc_circuit': return generateRCCircuit(difficulty);
    case 'rl_circuit': return generateRLCircuit(difficulty);
    case 'rlc_circuit': return generateRLCCircuit(difficulty);
    case 'opamp_inverting': return generateOpAmpInverting(difficulty);
    case 'opamp_noninverting': return generateOpAmpNonInverting(difficulty);
    case 'opamp_summing': return generateOpAmpSumming(difficulty);
    case 'opamp_difference': return generateOpAmpDifference(difficulty);
    case 'opamp_integrator': return generateOpAmpIntegrator(difficulty);
    case 'opamp_follower': return generateOpAmpFollower(difficulty);
    case 'bjt_bias': return generateBJTBias(difficulty);
    case 'bjt_voltage_divider_bias': return generateBJTVoltageDividerBias(difficulty);
    case 'bjt_emitter_follower': return generateBJTEmitterFollower(difficulty);
    case 'bjt_current_mirror': return generateBJTCurrentMirror(difficulty);
    case 'bjt_diff_pair': return generateBJTDiffPair(difficulty);
    case 'mosfet_common_source': return generateMOSFETCommonSource(difficulty);
    case 'mosfet_source_follower': return generateMOSFETSourceFollower(difficulty);
    case 'cmos_inverter': return generateCMOSInverter(difficulty);
    case 'diode_rectifier': return generateDiodeRectifier(difficulty);
    case 'thevenin': return generateThevenin(difficulty);
    case 'power_factor': return generatePowerFactor(difficulty);
    case 'lc_resonance': return generateLCResonance(difficulty);
    case 'impedance_matching': return generateImpedanceMatching(difficulty);
    case 'transformer': return generateTransformer(difficulty);
    case 'full_bridge_rectifier': return generateFullBridgeRectifier(difficulty);
    default: return generateVoltageDivider(difficulty);
  }
}
