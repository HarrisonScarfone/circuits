/**
 * Analysis orchestrator — validates the netlist and dispatches to the
 * appropriate solver (DC, AC, or transient).
 */

import type {
  Netlist,
  AnalysisConfig,
  SimulationResult,
  ACAnalysisConfig,
  TransientAnalysisConfig,
} from '../../types';
import { solveDC, solveAC, solveTransient } from '../mna/solver';
import { generateSolutionSteps } from '../solver-steps/step-solver';

// ────────────────────────────────────────────────────────
// Netlist validation
// ────────────────────────────────────────────────────────

interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

/**
 * Validate that a netlist is well-formed and solvable.
 */
function validateNetlist(netlist: Netlist): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  // 1. Must have a ground node
  const hasGround = netlist.nodes.some((n) => n.id === netlist.groundNodeId);
  if (!hasGround) {
    errors.push('Circuit must have a ground node (reference node).');
  }

  // 2. Must have at least one component
  if (netlist.entries.length === 0) {
    errors.push('Circuit has no components.');
  }

  // 3. Check for floating nodes (nodes connected to only one component pin)
  const nodeConnectionCount = new Map<number, number>();
  for (const entry of netlist.entries) {
    for (const nodeId of entry.nodes) {
      nodeConnectionCount.set(nodeId, (nodeConnectionCount.get(nodeId) ?? 0) + 1);
    }
  }

  for (const [nodeId, count] of nodeConnectionCount.entries()) {
    if (count === 1 && nodeId !== netlist.groundNodeId) {
      // Check if it's a node connected to a multi-pin device — that's OK
      // A truly floating node has only 1 pin total connected to it
      const node = netlist.nodes.find((n) => n.id === nodeId);
      const label = node?.label ?? `node ${nodeId}`;
      warnings.push(`Node "${label}" may be floating (only one connection).`);
    }
  }

  // 4. Check that all node IDs referenced by entries exist in the nodes list
  const nodeIds = new Set(netlist.nodes.map((n) => n.id));
  for (const entry of netlist.entries) {
    for (const nodeId of entry.nodes) {
      if (!nodeIds.has(nodeId)) {
        warnings.push(
          `Component ${entry.refDes} references node ${nodeId} which is not in the nodes list.`,
        );
      }
    }
  }

  // 5. Must have at least one voltage source or current source
  const hasSources = netlist.entries.some(
    (e) => e.type === 'voltage_source' || e.type === 'current_source' || e.type === 'waveform_generator',
  );
  if (!hasSources) {
    warnings.push('Circuit has no independent sources — all node voltages will be zero.');
  }

  // 6. Check for voltage source loops (two voltage sources in parallel)
  // Simple check: warn if two voltage sources share the same pair of nodes
  const vsNodes = new Map<string, string>();
  for (const entry of netlist.entries) {
    if (entry.type === 'voltage_source' || entry.type === 'waveform_generator') {
      const key = [Math.min(entry.nodes[0], entry.nodes[1]), Math.max(entry.nodes[0], entry.nodes[1])].join(',');
      if (vsNodes.has(key)) {
        errors.push(
          `Voltage sources ${vsNodes.get(key)} and ${entry.refDes} form a loop (same nodes). This makes the circuit unsolvable.`,
        );
      } else {
        vsNodes.set(key, entry.refDes);
      }
    }
  }

  return { valid: errors.length === 0, errors, warnings };
}

// ────────────────────────────────────────────────────────
// Analysis config validation
// ────────────────────────────────────────────────────────

function validateConfig(config: AnalysisConfig): string[] {
  const errors: string[] = [];

  switch (config.type) {
    case 'ac': {
      const ac = config as ACAnalysisConfig;
      if (ac.startFreq <= 0) errors.push('AC start frequency must be positive.');
      if (ac.stopFreq <= 0) errors.push('AC stop frequency must be positive.');
      if (ac.startFreq >= ac.stopFreq) {
        errors.push('AC start frequency must be less than stop frequency.');
      }
      if (ac.pointsPerDecade < 1) {
        errors.push('Points per decade must be at least 1.');
      }
      break;
    }
    case 'transient': {
      const tr = config as TransientAnalysisConfig;
      if (tr.stopTime <= 0) errors.push('Transient stop time must be positive.');
      if (tr.timeStep <= 0) errors.push('Transient time step must be positive.');
      if (tr.timeStep > tr.stopTime) {
        errors.push('Transient time step must be less than stop time.');
      }
      break;
    }
    case 'dc':
      // No special validation needed
      break;
  }

  return errors;
}

// ────────────────────────────────────────────────────────
// Main analysis entry point
// ────────────────────────────────────────────────────────

/**
 * Run a circuit analysis.
 *
 * Validates the netlist and config, then dispatches to the appropriate solver.
 * All errors are caught and returned in the result object.
 */
export function runAnalysis(
  netlist: Netlist,
  config: AnalysisConfig,
): SimulationResult {
  const result: SimulationResult = {
    errors: [],
    warnings: [],
  };

  // Validate netlist
  const validation = validateNetlist(netlist);
  result.errors.push(...validation.errors);
  result.warnings.push(...validation.warnings);

  if (!validation.valid) {
    return result;
  }

  // Validate config
  const configErrors = validateConfig(config);
  if (configErrors.length > 0) {
    result.errors.push(...configErrors);
    return result;
  }

  // Run the analysis
  try {
    switch (config.type) {
      case 'dc': {
        const dcResult = solveDC(netlist);
        result.dc = dcResult;
        if (!dcResult.converged) {
          result.errors.push(
            `DC analysis did not converge after ${dcResult.iterations} iterations.`,
          );
        }
        // Generate step-by-step solution (best-effort, don't block sim on failure)
        try {
          const steps = generateSolutionSteps(netlist);
          if (steps) {
            result.steps = steps;
          }
        } catch {
          // Step generation failed — non-critical, continue
        }
        break;
      }

      case 'ac': {
        // AC analysis requires a DC operating point for nonlinear devices
        const hasNonlinear = netlist.entries.some(
          e => e.type === 'diode' || e.type === 'bjt_npn' || e.type === 'bjt_pnp' || e.type === 'nmos' || e.type === 'pmos',
        );
        const acResult = solveAC(netlist, config);
        result.ac = acResult;
        // Check if DC didn't converge — warn user about linearization issues
        if (hasNonlinear) {
          const dcCheck = solveDC(netlist);
          if (!dcCheck.converged) {
            result.warnings.push(
              'DC operating point did not converge. AC small-signal results may be inaccurate. ' +
              'Ensure the circuit has proper biasing (e.g., bias resistors for BJT base, gate voltage for MOSFET).',
            );
          }
        }
        break;
      }

      case 'transient': {
        const transResult = solveTransient(netlist, config);
        result.transient = transResult;
        break;
      }
    }
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    result.errors.push(`Simulation failed: ${message}`);
  }

  return result;
}
