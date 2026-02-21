/**
 * MNA Solver — DC, AC, and Transient analysis.
 *
 * - DC: Linear solve or Newton-Raphson iteration for nonlinear circuits.
 * - AC: Complex MNA at each frequency point.
 * - Transient: Backward Euler time-stepping with companion models.
 */

import type {
  Netlist,
  DCResult,
  ACResult,
  ACAnalysisConfig,
  ACDataPoint,
  TransientResult,
  TransientAnalysisConfig,
  TransientDataPoint,
  ComponentType,
} from '../../types';
import { buildMNA, buildMNA_AC } from './builder';

// ────────────────────────────────────────────────────────
// Constants
// ────────────────────────────────────────────────────────

const NR_MAX_ITERATIONS = 100;
const NR_TOLERANCE = 1e-9;
const SOURCE_STEPPING_STEPS = 20;

// ────────────────────────────────────────────────────────
// Helpers
// ────────────────────────────────────────────────────────

/** Check if a netlist contains nonlinear components. */
function hasNonlinearComponents(netlist: Netlist): boolean {
  const nonlinearTypes: ComponentType[] = [
    'diode', 'bjt_npn', 'bjt_pnp', 'nmos', 'pmos',
  ];
  return netlist.entries.some((e) => nonlinearTypes.includes(e.type));
}

/**
 * Scale all source values in the netlist by a factor (for source stepping).
 * Returns a new netlist with scaled properties — does not mutate the original.
 */
function scaleNetlistSources(netlist: Netlist, factor: number): Netlist {
  return {
    ...netlist,
    entries: netlist.entries.map((entry) => {
      const props = { ...entry.properties };
      if (entry.type === 'voltage_source' && typeof props['voltage'] === 'number') {
        props['voltage'] = (props['voltage'] as number) * factor;
      }
      if (entry.type === 'current_source' && typeof props['current'] === 'number') {
        props['current'] = (props['current'] as number) * factor;
      }
      return { ...entry, properties: props };
    }),
  };
}

/**
 * Compute the maximum absolute difference between two solution vectors.
 */
function maxDelta(a: number[], b: number[]): number {
  let max = 0;
  for (let i = 0; i < a.length; i++) {
    const d = Math.abs(a[i] - b[i]);
    if (d > max) max = d;
  }
  return max;
}

/**
 * Extract node voltages from the solution vector using the node map.
 */
function extractNodeVoltages(
  solution: number[],
  nodeMap: Map<number, number>,
  groundNodeId: number,
): Map<number, number> {
  const voltages = new Map<number, number>();
  for (const [nodeId, idx] of nodeMap.entries()) {
    if (nodeId === groundNodeId || idx < 0) {
      voltages.set(nodeId, 0);
    } else {
      voltages.set(nodeId, solution[idx] ?? 0);
    }
  }
  return voltages;
}

/**
 * Extract branch currents from the solution vector using the branch map.
 */
function extractBranchCurrents(
  solution: number[],
  branchMap: Map<string, number>,
): Map<string, number> {
  const currents = new Map<string, number>();
  for (const [componentId, idx] of branchMap.entries()) {
    currents.set(componentId, solution[idx] ?? 0);
  }
  return currents;
}

// ────────────────────────────────────────────────────────
// DC Solver
// ────────────────────────────────────────────────────────

/**
 * Solve DC operating point.
 *
 * For linear circuits, a single matrix solve suffices.
 * For nonlinear circuits, Newton-Raphson iteration is used.
 * If NR doesn't converge, source stepping is tried as a fallback.
 */
export function solveDC(netlist: Netlist): DCResult {
  const isNonlinear = hasNonlinearComponents(netlist);

  if (!isNonlinear) {
    // Linear circuit — single solve
    const system = buildMNA(netlist);
    try {
      const solution = system.G.solve(system.b);
      return {
        nodeVoltages: extractNodeVoltages(solution, system.nodeMap, netlist.groundNodeId),
        branchCurrents: extractBranchCurrents(solution, system.branchMap),
        converged: true,
        iterations: 1,
      };
    } catch {
      return {
        nodeVoltages: new Map(),
        branchCurrents: new Map(),
        converged: false,
        iterations: 1,
      };
    }
  }

  // Nonlinear circuit — Newton-Raphson
  const result = solveNR(netlist);
  if (result.converged) return result;

  // Fallback: source stepping
  return solveWithSourceStepping(netlist);
}

/**
 * Newton-Raphson iteration for nonlinear DC analysis.
 */
function solveNR(
  netlist: Netlist,
  initialSolution?: number[],
): DCResult {
  // Initial guess
  let solution: number[] | null = initialSolution ?? null;
  let iterations = 0;

  for (let iter = 0; iter < NR_MAX_ITERATIONS; iter++) {
    iterations = iter + 1;

    // Build system with current operating point
    const system = buildMNA(netlist, solution);

    let newSolution: number[];
    try {
      newSolution = system.G.solve(system.b);
    } catch {
      // Singular matrix — can't continue
      return {
        nodeVoltages: new Map(),
        branchCurrents: new Map(),
        converged: false,
        iterations,
      };
    }

    // Check convergence
    if (solution !== null) {
      const delta = maxDelta(newSolution, solution);
      if (delta < NR_TOLERANCE) {
        return {
          nodeVoltages: extractNodeVoltages(newSolution, system.nodeMap, netlist.groundNodeId),
          branchCurrents: extractBranchCurrents(newSolution, system.branchMap),
          converged: true,
          iterations,
        };
      }
    }

    solution = newSolution;
  }

  // Did not converge within max iterations
  const system = buildMNA(netlist, solution);
  return {
    nodeVoltages: solution
      ? extractNodeVoltages(solution, system.nodeMap, netlist.groundNodeId)
      : new Map(),
    branchCurrents: solution
      ? extractBranchCurrents(solution, system.branchMap)
      : new Map(),
    converged: false,
    iterations,
  };
}

/**
 * Source stepping fallback: gradually ramp up source values from 0 to full.
 */
function solveWithSourceStepping(netlist: Netlist): DCResult {
  let solution: number[] | null = null;
  let totalIterations = 0;

  for (let step = 1; step <= SOURCE_STEPPING_STEPS; step++) {
    const factor = step / SOURCE_STEPPING_STEPS;
    const scaledNetlist = scaleNetlistSources(netlist, factor);
    const result = solveNR(scaledNetlist, solution ?? undefined);
    totalIterations += result.iterations;

    if (!result.converged) {
      return {
        nodeVoltages: new Map(),
        branchCurrents: new Map(),
        converged: false,
        iterations: totalIterations,
      };
    }

    // Extract the solution vector from the converged result for use as
    // the initial guess in the next source-stepping iteration.
    const system = buildMNA(scaledNetlist, null);
    solution = extractSolutionVector(result, system);
  }

  // Final solve at full source values (the last step already uses factor=1,
  // but we do one more NR pass to ensure full convergence with the unscaled netlist)
  const finalResult = solveNR(netlist, solution ?? undefined);
  finalResult.iterations += totalIterations;
  return finalResult;
}

/**
 * Extract a flat solution vector from a DCResult using the MNA system's maps.
 */
function extractSolutionVector(
  result: DCResult,
  system: { size: number; nodeMap: Map<number, number>; branchMap: Map<string, number> },
): number[] {
  const sol = new Array<number>(system.size).fill(0);

  for (const [nodeId, idx] of system.nodeMap.entries()) {
    if (idx >= 0) {
      sol[idx] = result.nodeVoltages.get(nodeId) ?? 0;
    }
  }

  for (const [compId, idx] of system.branchMap.entries()) {
    sol[idx] = result.branchCurrents.get(compId) ?? 0;
  }

  return sol;
}

// ────────────────────────────────────────────────────────
// AC Solver
// ────────────────────────────────────────────────────────

/**
 * Solve AC frequency-domain analysis.
 *
 * First finds the DC operating point (needed for linearising nonlinear devices),
 * then sweeps frequency and solves the complex MNA system at each point.
 */
export function solveAC(netlist: Netlist, config: ACAnalysisConfig): ACResult {
  // Step 1: Find DC operating point for linearisation
  const dcResult = solveDC(netlist);
  let dcSolution: number[] | null = null;

  if (dcResult.converged) {
    // Build a flat solution vector from DC result
    const tempSystem = buildMNA(netlist);
    dcSolution = new Array<number>(tempSystem.size).fill(0);
    for (const [nodeId, idx] of tempSystem.nodeMap.entries()) {
      if (idx >= 0) {
        dcSolution[idx] = dcResult.nodeVoltages.get(nodeId) ?? 0;
      }
    }
    for (const [compId, idx] of tempSystem.branchMap.entries()) {
      dcSolution[idx] = dcResult.branchCurrents.get(compId) ?? 0;
    }
  }

  // Step 2: Generate frequency points (logarithmic sweep)
  const frequencies: number[] = [];
  const logStart = Math.log10(config.startFreq);
  const logStop = Math.log10(config.stopFreq);
  const numDecades = logStop - logStart;
  const totalPoints = Math.max(1, Math.round(numDecades * config.pointsPerDecade));

  for (let i = 0; i <= totalPoints; i++) {
    const logF = logStart + (i / totalPoints) * (logStop - logStart);
    frequencies.push(Math.pow(10, logF));
  }

  // Step 3: Solve at each frequency
  const points: ACDataPoint[] = [];

  for (const freq of frequencies) {
    const omega = 2 * Math.PI * freq;
    const acSystem = buildMNA_AC(netlist, omega, dcSolution);

    try {
      const complexSolution = acSystem.Y.solve(acSystem.b);

      // Extract node voltages as complex phasors
      const nodeVoltages = new Map<number, { real: number; imag: number }>();
      for (const [nodeId, idx] of acSystem.nodeMap.entries()) {
        if (idx < 0) {
          nodeVoltages.set(nodeId, { real: 0, imag: 0 });
        } else {
          const c = complexSolution[idx];
          nodeVoltages.set(nodeId, { real: c.real, imag: c.imag });
        }
      }

      // Extract branch currents
      const branchCurrents = new Map<string, { real: number; imag: number }>();
      for (const [compId, idx] of acSystem.branchMap.entries()) {
        const c = complexSolution[idx];
        branchCurrents.set(compId, { real: c.real, imag: c.imag });
      }

      points.push({ frequency: freq, nodeVoltages, branchCurrents });
    } catch {
      // If solve fails at this frequency, skip the point
      const emptyVoltages = new Map<number, { real: number; imag: number }>();
      for (const [nodeId] of acSystem.nodeMap.entries()) {
        emptyVoltages.set(nodeId, { real: 0, imag: 0 });
      }
      points.push({
        frequency: freq,
        nodeVoltages: emptyVoltages,
        branchCurrents: new Map(),
      });
    }
  }

  return { points, frequencies };
}

// ────────────────────────────────────────────────────────
// Transient Solver
// ────────────────────────────────────────────────────────

/**
 * Solve transient analysis using Backward Euler time stepping.
 *
 * At each time step:
 * 1. Build companion models for reactive elements using previous time step values.
 * 2. Solve the resulting (possibly nonlinear) system.
 * 3. Record the solution.
 */
export function solveTransient(
  netlist: Netlist,
  config: TransientAnalysisConfig,
): TransientResult {
  const dt = config.timeStep;
  const stopTime = config.stopTime;
  const isNonlinear = hasNonlinearComponents(netlist);

  // First, find DC operating point as initial condition (t=0)
  const dcResult = solveDC(netlist);
  const dcSystem = buildMNA(netlist);

  // Build initial solution vector
  let currentSolution = new Array<number>(dcSystem.size).fill(0);
  if (dcResult.converged) {
    for (const [nodeId, idx] of dcSystem.nodeMap.entries()) {
      if (idx >= 0) {
        currentSolution[idx] = dcResult.nodeVoltages.get(nodeId) ?? 0;
      }
    }
    for (const [compId, idx] of dcSystem.branchMap.entries()) {
      currentSolution[idx] = dcResult.branchCurrents.get(compId) ?? 0;
    }
  }

  // Track previous values for companion models
  const prevVoltages = new Map<string, number>();
  const prevCurrents = new Map<string, number>();

  // Initialize companion model values from DC solution
  for (const entry of netlist.entries) {
    if (entry.type === 'capacitor') {
      const mappedNodes = entry.nodes.map((nid) => dcSystem.nodeMap.get(nid) ?? -1);
      const v1 = mappedNodes[0] >= 0 ? currentSolution[mappedNodes[0]] : 0;
      const v2 = mappedNodes[1] >= 0 ? currentSolution[mappedNodes[1]] : 0;
      prevVoltages.set(`cap_${entry.componentId}`, v1 - v2);
    }
    if (entry.type === 'inductor') {
      const brIdx = dcSystem.branchMap.get(entry.componentId);
      const iPrev = brIdx !== undefined ? currentSolution[brIdx] : 0;
      prevCurrents.set(`ind_${entry.componentId}`, iPrev);
    }
  }

  // Results arrays
  const times: number[] = [0];
  const points: TransientDataPoint[] = [
    {
      time: 0,
      nodeVoltages: extractNodeVoltages(currentSolution, dcSystem.nodeMap, netlist.groundNodeId),
      branchCurrents: extractBranchCurrents(currentSolution, dcSystem.branchMap),
    },
  ];

  // Pre-compute original voltage values for time-varying sources
  const originalVoltages = new Map<string, number>();
  const sourceFreqs = new Map<string, { frequency: number; phase: number; waveform: string; amplitude: number; offset: number; dutyCycle: number }>();
  for (const entry of netlist.entries) {
    if (entry.type === 'voltage_source' || entry.type === 'waveform_generator') {
      const v = typeof entry.properties.voltage === 'number' ? entry.properties.voltage :
                typeof entry.properties.amplitude === 'number' ? entry.properties.amplitude : 0;
      originalVoltages.set(entry.componentId, v);
      const freq = Number(entry.properties.frequency) || 0;
      if (freq > 0 || entry.type === 'waveform_generator') {
        sourceFreqs.set(entry.componentId, {
          frequency: freq,
          phase: Number(entry.properties.phase) || 0,
          waveform: String(entry.properties.waveform || 'sine'),
          amplitude: Number(entry.properties.amplitude || entry.properties.voltage) || v,
          offset: Number(entry.properties.offset) || 0,
          dutyCycle: Number(entry.properties.dutyCycle) || 50,
        });
      }
    }
  }

  // Time-stepping loop
  let t = 0;
  while (t < stopTime - dt / 2) {
    t += dt;

    // Update time-varying source voltages
    for (const entry of netlist.entries) {
      const sf = sourceFreqs.get(entry.componentId);
      if (!sf || sf.frequency === 0) continue;
      const omega = 2 * Math.PI * sf.frequency;
      const phase = (sf.phase * Math.PI) / 180;
      let v: number;
      switch (sf.waveform) {
        case 'square': {
          const period = 1 / sf.frequency;
          const frac = ((t % period) + period) % period / period;
          v = frac < (sf.dutyCycle / 100) ? sf.amplitude : -sf.amplitude;
          break;
        }
        case 'triangle': {
          const period = 1 / sf.frequency;
          const frac = ((t % period) + period) % period / period;
          v = frac < 0.5
            ? sf.amplitude * (4 * frac - 1)
            : sf.amplitude * (3 - 4 * frac);
          break;
        }
        case 'sawtooth': {
          const period = 1 / sf.frequency;
          const frac = ((t % period) + period) % period / period;
          v = sf.amplitude * (2 * frac - 1);
          break;
        }
        default: // sine
          v = sf.amplitude * Math.sin(omega * t + phase);
      }
      entry.properties.voltage = v + sf.offset;
    }

    const transientInfo = {
      dt,
      prevVoltages: new Map(prevVoltages),
      prevCurrents: new Map(prevCurrents),
    };

    let solution: number[];

    if (isNonlinear) {
      // Newton-Raphson at this time step
      let sol: number[] | null = currentSolution;
      let converged = false;

      for (let iter = 0; iter < NR_MAX_ITERATIONS; iter++) {
        const system = buildMNA(netlist, sol, transientInfo);

        let newSol: number[];
        try {
          newSol = system.G.solve(system.b);
        } catch {
          break;
        }

        if (sol !== null) {
          const delta = maxDelta(newSol, sol);
          if (delta < NR_TOLERANCE) {
            converged = true;
            sol = newSol;
            break;
          }
        }
        sol = newSol;
      }

      solution = converged && sol ? sol : (sol ?? currentSolution);
    } else {
      // Linear — single solve
      const system = buildMNA(netlist, null, transientInfo);
      try {
        solution = system.G.solve(system.b);
      } catch {
        solution = currentSolution;
      }
    }

    // Update companion model state
    const system = buildMNA(netlist, null, transientInfo);
    for (const info of system.entryInfo) {
      if (info.entry.type === 'capacitor') {
        const v1 = info.mappedNodes[0] >= 0 ? solution[info.mappedNodes[0]] : 0;
        const v2 = info.mappedNodes[1] >= 0 ? solution[info.mappedNodes[1]] : 0;
        prevVoltages.set(`cap_${info.entry.componentId}`, v1 - v2);
      }
      if (info.entry.type === 'inductor') {
        const iPrev = info.branchIndex >= 0 ? solution[info.branchIndex] : 0;
        prevCurrents.set(`ind_${info.entry.componentId}`, iPrev);
      }
    }

    currentSolution = solution;

    // Record data point
    times.push(t);
    points.push({
      time: t,
      nodeVoltages: extractNodeVoltages(solution, system.nodeMap, netlist.groundNodeId),
      branchCurrents: extractBranchCurrents(solution, system.branchMap),
    });
  }

  return { points, times };
}
