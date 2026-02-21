import type { Netlist, NetlistEntry, SolutionStep } from '../../types';

/**
 * Generate step-by-step KVL/KCL solution for basic resistive circuits.
 * Works for circuits containing only: resistors, voltage sources, current sources, ground.
 */
export function generateSolutionSteps(netlist: Netlist): SolutionStep[] | null {
  // Check if circuit is basic (only R, V, I, GND)
  const supportedTypes = new Set(['resistor', 'voltage_source', 'current_source', 'ground']);
  const isBasic = netlist.entries.every(e => supportedTypes.has(e.type));

  if (!isBasic) {
    return null; // Not a basic resistive circuit
  }

  const steps: SolutionStep[] = [];
  const nonGroundNodes = netlist.nodes.filter(n => n.id !== netlist.groundNodeId);

  if (nonGroundNodes.length === 0) {
    return null;
  }

  // Step 1: Identify nodes
  const nodeLines: string[] = [];
  nodeLines.push(`Ground node: Node ${netlist.groundNodeId} (reference, V = 0)`);
  for (const node of nonGroundNodes) {
    const connectedComps = node.connectedPins
      .map(pin => {
        const entry = netlist.entries.find(e => e.componentId === pin.componentId);
        return entry ? entry.refDes : pin.componentId;
      });
    nodeLines.push(`Node ${node.id}: connected to ${[...new Set(connectedComps)].join(', ')}`);
  }

  steps.push({
    type: 'identify_nodes',
    title: 'Identify Nodes',
    lines: [
      `The circuit has ${nonGroundNodes.length} unknown node(s) (plus ground reference).`,
      ...nodeLines,
    ],
  });

  // Classify components
  const resistors = netlist.entries.filter(e => e.type === 'resistor');
  const voltageSources = netlist.entries.filter(e => e.type === 'voltage_source');
  const currentSources = netlist.entries.filter(e => e.type === 'current_source');

  // Step 2: Handle voltage source constraints + supernodes
  interface Supernode {
    vs: NetlistEntry;
    nodeA: number;
    nodeB: number;
  }
  const supernodes: Supernode[] = [];

  if (voltageSources.length > 0) {
    const vsLines: string[] = [];
    const knownVoltages = new Map<number, { voltage: number; expression: string }>();

    for (const vs of voltageSources) {
      const [nPos, nNeg] = vs.nodes;
      const v = vs.properties.voltage as number;
      vsLines.push(`${vs.refDes}: V(node ${nPos}) - V(node ${nNeg}) = ${v}V`);

      // If one terminal is ground, we know the other node's voltage
      if (nNeg === netlist.groundNodeId) {
        knownVoltages.set(nPos, { voltage: v, expression: `${v}V (from ${vs.refDes})` });
        vsLines.push(`  → Since node ${nNeg} is ground: V${nPos} = ${v}V`);
      } else if (nPos === netlist.groundNodeId) {
        knownVoltages.set(nNeg, { voltage: -v, expression: `${-v}V (from ${vs.refDes})` });
        vsLines.push(`  → Since node ${nPos} is ground: V${nNeg} = ${-v}V`);
      } else {
        // Voltage source connects two non-ground unknown nodes → supernode
        supernodes.push({ vs, nodeA: nPos, nodeB: nNeg });
        vsLines.push(`  → Nodes ${nPos} and ${nNeg} are connected by ${vs.refDes} — these form a supernode.`);
      }
    }

    steps.push({
      type: 'write_kvl',
      title: 'Apply Voltage Source Constraints',
      lines: vsLines,
      results: Object.fromEntries(
        Array.from(knownVoltages.entries()).map(([n, v]) => [`V${n}`, v.voltage])
      ),
    });
  }

  // Step 2b: Supernode details
  if (supernodes.length > 0) {
    const snLines: string[] = [];
    const snEquations: string[] = [];

    snLines.push('When a voltage source connects two unknown nodes, those nodes form a supernode.');
    snLines.push('We get two equations from each supernode:');
    snLines.push('  1. The voltage constraint: V_A - V_B = V_source');
    snLines.push('  2. A combined KCL equation: sum of all currents entering the supernode boundary = 0');
    snLines.push('');

    for (const sn of supernodes) {
      const v = sn.vs.properties.voltage as number;
      snLines.push(`Supernode {Node ${sn.nodeA}, Node ${sn.nodeB}} via ${sn.vs.refDes}:`);
      snEquations.push(`V${sn.nodeA} - V${sn.nodeB} = ${v}`);

      // Combined KCL: sum currents leaving nodeA + sum currents leaving nodeB = 0
      // (excluding the current through the voltage source connecting them)
      const terms: string[] = [];
      for (const r of resistors) {
        const [n1, n2] = r.nodes;
        // Resistor touches nodeA
        if (n1 === sn.nodeA || n2 === sn.nodeA) {
          const otherNode = n1 === sn.nodeA ? n2 : n1;
          if (otherNode === sn.nodeB) continue; // internal to supernode
          if (otherNode === netlist.groundNodeId) {
            terms.push(`V${sn.nodeA}/${r.refDes}`);
          } else {
            terms.push(`(V${sn.nodeA} - V${otherNode})/${r.refDes}`);
          }
        }
        // Resistor touches nodeB
        if (n1 === sn.nodeB || n2 === sn.nodeB) {
          const otherNode = n1 === sn.nodeB ? n2 : n1;
          if (otherNode === sn.nodeA) continue; // internal to supernode
          if (otherNode === netlist.groundNodeId) {
            terms.push(`V${sn.nodeB}/${r.refDes}`);
          } else {
            terms.push(`(V${sn.nodeB} - V${otherNode})/${r.refDes}`);
          }
        }
      }
      for (const cs of currentSources) {
        const [nPos, nNeg] = cs.nodes;
        if (nPos === sn.nodeA || nPos === sn.nodeB) {
          terms.push(`-${cs.refDes}`);
        }
        if (nNeg === sn.nodeA || nNeg === sn.nodeB) {
          terms.push(`${cs.refDes}`);
        }
      }
      if (terms.length > 0) {
        snEquations.push(`Combined KCL: ${terms.join(' + ')} = 0`);
      }
      snLines.push('');
    }

    steps.push({
      type: 'supernode',
      title: 'Supernode Analysis',
      lines: snLines,
      equations: snEquations,
    });
  }

  // Step 3: Write KCL equations
  const unknownNodes = nonGroundNodes.filter(n => {
    // Check if this node's voltage is directly determined by a voltage source from ground
    return !voltageSources.some(vs => {
      const [nPos, nNeg] = vs.nodes;
      return (nPos === n.id && nNeg === netlist.groundNodeId) ||
             (nNeg === n.id && nPos === netlist.groundNodeId);
    });
  });

  // If there are no unknowns and no supernodes, all voltages are directly known
  if (unknownNodes.length === 0 && supernodes.length === 0) {
    steps.push({
      type: 'summary',
      title: 'All Node Voltages Are Known',
      lines: [
        'All non-ground node voltages are directly determined by voltage sources.',
        'There are no unknown node voltages to solve for.',
        '',
        'The circuit results are computed directly from the given source values.',
      ],
    });

    // Still calculate branch currents for the summary
    if (resistors.length > 0) {
      const nodeVoltages = new Map<number, number>();
      nodeVoltages.set(netlist.groundNodeId, 0);
      for (const vs of voltageSources) {
        const [nPos, nNeg] = vs.nodes;
        const v = vs.properties.voltage as number;
        if (nNeg === netlist.groundNodeId) nodeVoltages.set(nPos, v);
        if (nPos === netlist.groundNodeId) nodeVoltages.set(nNeg, -v);
      }

      const currentLines: string[] = ['Branch currents (from Ohm\'s law):'];
      const currentResults: Record<string, number> = {};
      for (const r of resistors) {
        const [n1, n2] = r.nodes;
        const v1 = nodeVoltages.get(n1) ?? 0;
        const v2 = nodeVoltages.get(n2) ?? 0;
        const R = r.properties.resistance as number;
        const I = (v1 - v2) / R;
        currentLines.push(`I(${r.refDes}) = (${v1.toPrecision(4)} - ${v2.toPrecision(4)}) / ${R} = ${(I * 1000).toPrecision(4)} mA`);
        currentResults[`I(${r.refDes})`] = I;
      }

      steps.push({
        type: 'calculate_currents',
        title: 'Calculate Branch Currents',
        lines: currentLines,
        results: currentResults,
      });
    }

    return steps;
  }

  // Build set of secondary supernode nodes (nodeB of each supernode) to skip individual KCL
  const supernodeSecondaryNodes = new Set(supernodes.map(sn => sn.nodeB));
  const superNodePrimaryToSN = new Map(supernodes.map(sn => [sn.nodeA, sn]));

  if (unknownNodes.length > 0 || resistors.length > 0) {
    const kclLines: string[] = [];
    const kclEquations: string[] = [];

    kclLines.push('Apply KCL at each unknown node (sum of currents leaving = 0):');
    kclLines.push('Convention: current leaving the node is positive.');
    if (supernodes.length > 0) {
      kclLines.push('For supernodes, we write a combined KCL around the supernode boundary.');
    }

    for (const node of unknownNodes) {
      const nodeId = node.id;

      // Skip secondary supernode nodes — they're handled in the combined KCL
      if (supernodeSecondaryNodes.has(nodeId)) continue;

      const sn = superNodePrimaryToSN.get(nodeId);
      const nodesInGroup = sn ? [sn.nodeA, sn.nodeB] : [nodeId];
      const terms: string[] = [];

      for (const nId of nodesInGroup) {
        for (const r of resistors) {
          const [n1, n2] = r.nodes;
          if (n1 !== nId && n2 !== nId) continue;
          const otherNode = n1 === nId ? n2 : n1;
          // Skip if other node is inside the same supernode
          if (nodesInGroup.includes(otherNode)) continue;

          if (otherNode === netlist.groundNodeId) {
            terms.push(`V${nId}/${r.refDes}`);
          } else {
            terms.push(`(V${nId} - V${otherNode})/${r.refDes}`);
          }
        }

        for (const cs of currentSources) {
          const [nPos, nNeg] = cs.nodes;
          if (nPos === nId) {
            terms.push(`-${cs.refDes}`);
          } else if (nNeg === nId) {
            terms.push(`${cs.refDes}`);
          }
        }
      }

      if (terms.length > 0) {
        const label = sn ? `Supernode {${sn.nodeA},${sn.nodeB}}` : `Node ${nodeId}`;
        const equation = `${label}: ${terms.join(' + ')} = 0`;
        kclEquations.push(equation);
      }
    }

    steps.push({
      type: 'write_kcl',
      title: 'Write KCL Equations (Nodal Analysis)',
      lines: kclLines,
      equations: kclEquations,
    });
  }

  // Step 4: Substitute known values
  {
    const subLines: string[] = [];
    const subEquations: string[] = [];

    subLines.push('Substitute component values into the KCL equations:');

    for (const node of unknownNodes) {
      const terms: string[] = [];
      const nodeId = node.id;

      for (const r of resistors) {
        const [n1, n2] = r.nodes;
        if (n1 !== nodeId && n2 !== nodeId) continue;
        const otherNode = n1 === nodeId ? n2 : n1;
        const R = r.properties.resistance as number;

        // Check if other node voltage is known (from voltage source)
        const knownV = voltageSources.find(vs => {
          const [vp, vn] = vs.nodes;
          return (vp === otherNode && vn === netlist.groundNodeId) ||
                 (vn === otherNode && vp === netlist.groundNodeId);
        });

        if (otherNode === netlist.groundNodeId) {
          terms.push(`V${nodeId}/${R}`);
        } else if (knownV) {
          const v = knownV.properties.voltage as number;
          const sign = knownV.nodes[0] === otherNode ? v : -v;
          terms.push(`(V${nodeId} - ${sign})/${R}`);
        } else {
          terms.push(`(V${nodeId} - V${otherNode})/${R}`);
        }
      }

      for (const cs of currentSources) {
        const [nPos, nNeg] = cs.nodes;
        const I = cs.properties.current as number;
        if (nPos === nodeId) {
          terms.push(`(-${I})`);
        } else if (nNeg === nodeId) {
          terms.push(`(${I})`);
        }
      }

      if (terms.length > 0) {
        subEquations.push(`Node ${nodeId}: ${terms.join(' + ')} = 0`);
      }
    }

    if (subEquations.length > 0) {
      steps.push({
        type: 'substitute',
        title: 'Substitute Component Values',
        lines: subLines,
        equations: subEquations,
      });
    }
  }

  // Step 5: Solve the system
  // Build and solve the actual linear system
  const numUnknowns = unknownNodes.length;
  if (numUnknowns > 0) {
    const nodeIdToIdx = new Map<number, number>();
    unknownNodes.forEach((n, i) => nodeIdToIdx.set(n.id, i));

    // Build matrix A and vector b for Ax = b
    const A: number[][] = Array.from({ length: numUnknowns }, () =>
      new Array(numUnknowns).fill(0)
    );
    const b: number[] = new Array(numUnknowns).fill(0);

    // For supernodes: replace secondary node row with voltage constraint
    const snSecondaryIdxToSN = new Map<number, Supernode>();
    const snPrimaryIdxToSN = new Map<number, Supernode>();
    for (const sn of supernodes) {
      const idxB = nodeIdToIdx.get(sn.nodeB);
      const idxA = nodeIdToIdx.get(sn.nodeA);
      if (idxB !== undefined) snSecondaryIdxToSN.set(idxB, sn);
      if (idxA !== undefined) snPrimaryIdxToSN.set(idxA, sn);
    }

    for (let i = 0; i < numUnknowns; i++) {
      const nodeId = unknownNodes[i].id;

      // If this row is a secondary supernode node, write voltage constraint
      const snForSecondary = snSecondaryIdxToSN.get(i);
      if (snForSecondary) {
        const idxA = nodeIdToIdx.get(snForSecondary.nodeA);
        const idxB = nodeIdToIdx.get(snForSecondary.nodeB);
        if (idxA !== undefined) A[i][idxA] = 1;
        if (idxB !== undefined) A[i][idxB] = -1;
        b[i] = snForSecondary.vs.properties.voltage as number;
        continue;
      }

      // For primary supernode node, write combined KCL for both nodes
      const snForPrimary = snPrimaryIdxToSN.get(i);
      const nodesInGroup = snForPrimary ? [snForPrimary.nodeA, snForPrimary.nodeB] : [nodeId];

      for (const nId of nodesInGroup) {
        const rowIdx = i; // Combined KCL goes in the primary node's row
        for (const r of resistors) {
          const [n1, n2] = r.nodes;
          if (n1 !== nId && n2 !== nId) continue;
          const otherNode = n1 === nId ? n2 : n1;
          // Skip internal supernode connections
          if (nodesInGroup.includes(otherNode)) continue;
          const R = r.properties.resistance as number;
          const G = 1 / R;

          const selfIdx = nodeIdToIdx.get(nId);
          if (selfIdx !== undefined) A[rowIdx][selfIdx] += G;

          if (otherNode === netlist.groundNodeId) {
            // V_other = 0, already handled
          } else {
            const j = nodeIdToIdx.get(otherNode);
            if (j !== undefined) {
              A[rowIdx][j] -= G;
            } else {
              const vs = voltageSources.find(v => {
                const [vp, vn] = v.nodes;
                return (vp === otherNode && vn === netlist.groundNodeId) ||
                       (vn === otherNode && vp === netlist.groundNodeId);
              });
              if (vs) {
                const v = vs.nodes[0] === otherNode
                  ? (vs.properties.voltage as number)
                  : -(vs.properties.voltage as number);
                b[rowIdx] += G * v;
              }
            }
          }
        }

        for (const cs of currentSources) {
          const [nPos, nNeg] = cs.nodes;
          const I = cs.properties.current as number;
          if (nPos === nId) {
            b[i] += I;
          } else if (nNeg === nId) {
            b[i] -= I;
          }
        }
      }
    }

    // Actually solve
    const solution = gaussianElimination(A, b);

    if (solution) {
      const results: Record<string, number> = {};
      for (let i = 0; i < numUnknowns; i++) {
        results[`V${unknownNodes[i].id}`] = solution[i];
      }

      // Also add known voltages from voltage sources
      for (const vs of voltageSources) {
        const [nPos, nNeg] = vs.nodes;
        const v = vs.properties.voltage as number;
        if (nNeg === netlist.groundNodeId && !nodeIdToIdx.has(nPos)) {
          results[`V${nPos}`] = v;
        } else if (nPos === netlist.groundNodeId && !nodeIdToIdx.has(nNeg)) {
          results[`V${nNeg}`] = -v;
        }
      }

      // Show algebraic rearrangement for small systems
      if (numUnknowns === 1) {
        // Single unknown — show clean algebra
        const algebraLines: string[] = [];
        const algebraEqs: string[] = [];
        const vName = `V${unknownNodes[0].id}`;
        const coeff = A[0][0];
        const rhs = b[0];

        algebraLines.push(`Rearrange to solve for ${vName}:`);
        algebraLines.push('');

        // Show the equation with actual numbers
        // Collect conductance terms and known voltage terms
        const nodeId = unknownNodes[0].id;
        const selfTerms: string[] = [];
        const knownTerms: string[] = [];

        for (const r of resistors) {
          const [n1, n2] = r.nodes;
          if (n1 !== nodeId && n2 !== nodeId) continue;
          const otherNode = n1 === nodeId ? n2 : n1;
          const R = r.properties.resistance as number;

          if (otherNode === netlist.groundNodeId) {
            selfTerms.push(`${vName}/${R}`);
          } else {
            const knownV = voltageSources.find(vs => {
              const [vp, vn] = vs.nodes;
              return (vp === otherNode && vn === netlist.groundNodeId) ||
                     (vn === otherNode && vp === netlist.groundNodeId);
            });
            if (knownV) {
              const v = knownV.nodes[0] === otherNode
                ? (knownV.properties.voltage as number)
                : -(knownV.properties.voltage as number);
              selfTerms.push(`${vName}/${R}`);
              knownTerms.push(`${v}/${R}`);
            } else {
              selfTerms.push(`${vName}/${R}`);
            }
          }
        }

        for (const cs of currentSources) {
          const [nPos, nNeg] = cs.nodes;
          const I = cs.properties.current as number;
          if (nPos === nodeId) knownTerms.push(`${I}`);
          else if (nNeg === nodeId) knownTerms.push(`-${I}`);
        }

        // Show: collect terms with Vx on left, known values on right
        if (selfTerms.length > 0) {
          algebraEqs.push(`${selfTerms.join(' + ')} = ${knownTerms.length > 0 ? knownTerms.join(' + ') : '0'}`);
        }

        // Show factoring out
        const coeffStr = coeff.toPrecision(4);
        const rhsStr = rhs.toPrecision(4);
        algebraLines.push(`Collect ${vName} terms on left, constants on right:`);
        algebraEqs.push(`${coeffStr} · ${vName} = ${rhsStr}`);
        algebraLines.push('');
        algebraLines.push(`Divide both sides by ${coeffStr}:`);
        algebraEqs.push(`${vName} = ${rhsStr} / ${coeffStr} = ${solution[0].toPrecision(4)} V`);

        steps.push({
          type: 'solve',
          title: 'Algebraic Solution',
          lines: algebraLines,
          equations: algebraEqs,
          results,
        });

      } else if (numUnknowns === 2) {
        // Two unknowns — show substitution or Cramer's rule
        const algebraLines: string[] = [];
        const algebraEqs: string[] = [];
        const v1Name = `V${unknownNodes[0].id}`;
        const v2Name = `V${unknownNodes[1].id}`;

        algebraLines.push('Two equations, two unknowns — solve by substitution:');
        algebraLines.push('');

        // Show both equations
        for (let i = 0; i < 2; i++) {
          const terms = unknownNodes.map((n, j) => {
            const c = A[i][j];
            if (Math.abs(c) < 1e-15) return '';
            const sign = c > 0 && j > 0 ? '+ ' : '';
            return `${sign}${c.toPrecision(4)}·V${n.id}`;
          }).filter(t => t !== '').join(' ');
          algebraEqs.push(`(${i + 1})  ${terms} = ${b[i].toPrecision(4)}`);
        }

        // Show Cramer's rule solution
        const det = A[0][0] * A[1][1] - A[0][1] * A[1][0];
        if (Math.abs(det) > 1e-15) {
          algebraLines.push('');
          algebraLines.push('Using Cramer\'s rule (or substitution):');

          const det1 = b[0] * A[1][1] - A[0][1] * b[1];
          const det2 = A[0][0] * b[1] - b[0] * A[1][0];

          algebraEqs.push(`${v1Name} = ${det1.toPrecision(4)} / ${det.toPrecision(4)} = ${solution[0].toPrecision(4)} V`);
          algebraEqs.push(`${v2Name} = ${det2.toPrecision(4)} / ${det.toPrecision(4)} = ${solution[1].toPrecision(4)} V`);
        }

        steps.push({
          type: 'solve',
          title: 'Algebraic Solution',
          lines: algebraLines,
          equations: algebraEqs,
          results,
        });

      } else {
        // 3+ unknowns — show matrix form
        const solveLines: string[] = [];
        const solveEquations: string[] = [];

        solveLines.push('System of equations (matrix form):');
        for (let i = 0; i < numUnknowns; i++) {
          const terms = unknownNodes.map((n, j) => {
            const c = A[i][j];
            if (Math.abs(c) < 1e-15) return '';
            const sign = c > 0 && j > 0 ? '+ ' : '';
            return `${sign}${c.toPrecision(4)}·V${n.id}`;
          }).filter(t => t !== '').join(' ');
          solveEquations.push(`${terms} = ${b[i].toPrecision(4)}`);
        }

        solveLines.push('');
        solveLines.push('Solving by Gaussian elimination:');
        for (let i = 0; i < numUnknowns; i++) {
          solveLines.push(`V${unknownNodes[i].id} = ${solution[i].toPrecision(4)} V`);
        }

        steps.push({
          type: 'solve',
          title: 'Solve the System of Equations',
          lines: solveLines,
          equations: solveEquations,
          results,
        });
      }

      // Step 6: Calculate branch currents
      const currentLines: string[] = [];
      const currentResults: Record<string, number> = {};

      currentLines.push('Calculate current through each component using Ohm\'s law:');
      currentLines.push('I = (V_high - V_low) / R  (positive = current from node1 to node2)');
      currentLines.push('');

      // Get all node voltages
      const nodeVoltages = new Map<number, number>();
      nodeVoltages.set(netlist.groundNodeId, 0);
      for (let i = 0; i < numUnknowns; i++) {
        nodeVoltages.set(unknownNodes[i].id, solution[i]);
      }
      for (const vs of voltageSources) {
        const [nPos, nNeg] = vs.nodes;
        const v = vs.properties.voltage as number;
        if (nNeg === netlist.groundNodeId) nodeVoltages.set(nPos, v);
        if (nPos === netlist.groundNodeId) nodeVoltages.set(nNeg, -v);
      }

      for (const r of resistors) {
        const [n1, n2] = r.nodes;
        const v1 = nodeVoltages.get(n1) || 0;
        const v2 = nodeVoltages.get(n2) || 0;
        const R = r.properties.resistance as number;
        const I = (v1 - v2) / R;

        currentLines.push(`I(${r.refDes}) = (V${n1} - V${n2}) / ${R}`);
        currentLines.push(`         = (${v1.toPrecision(4)} - ${v2.toPrecision(4)}) / ${R}`);
        currentLines.push(`         = ${(I * 1000).toPrecision(4)} mA`);
        currentLines.push('');
        currentResults[`I(${r.refDes})`] = I;
      }

      steps.push({
        type: 'calculate_currents',
        title: 'Calculate Branch Currents',
        lines: currentLines,
        results: currentResults,
      });

      // Step 7: Summary
      const summaryLines: string[] = [];
      summaryLines.push('Node Voltages:');
      for (const [nodeId, v] of nodeVoltages) {
        if (nodeId === netlist.groundNodeId) continue;
        summaryLines.push(`  V${nodeId} = ${v.toPrecision(4)} V`);
      }
      summaryLines.push('');
      summaryLines.push('Branch Currents:');
      for (const [name, I] of Object.entries(currentResults)) {
        summaryLines.push(`  ${name} = ${(I * 1000).toPrecision(4)} mA`);
      }

      // Power calculations
      summaryLines.push('');
      summaryLines.push('Power Dissipation:');
      for (const r of resistors) {
        const [n1, n2] = r.nodes;
        const v1 = nodeVoltages.get(n1) || 0;
        const v2 = nodeVoltages.get(n2) || 0;
        const I = currentResults[`I(${r.refDes})`] || 0;
        const P = Math.abs(I * (v1 - v2));
        summaryLines.push(`  P(${r.refDes}) = ${(P * 1000).toPrecision(4)} mW`);
      }

      steps.push({
        type: 'summary',
        title: 'Summary',
        lines: summaryLines,
      });
    }
  }

  return steps;
}

/**
 * Simple Gaussian elimination with partial pivoting
 */
function gaussianElimination(A: number[][], b: number[]): number[] | null {
  const n = A.length;
  // Create augmented matrix
  const aug: number[][] = A.map((row, i) => [...row, b[i]]);

  // Forward elimination
  for (let col = 0; col < n; col++) {
    // Partial pivoting
    let maxRow = col;
    let maxVal = Math.abs(aug[col][col]);
    for (let row = col + 1; row < n; row++) {
      if (Math.abs(aug[row][col]) > maxVal) {
        maxVal = Math.abs(aug[row][col]);
        maxRow = row;
      }
    }
    if (maxVal < 1e-15) return null; // Singular

    if (maxRow !== col) {
      [aug[col], aug[maxRow]] = [aug[maxRow], aug[col]];
    }

    // Eliminate below
    for (let row = col + 1; row < n; row++) {
      const factor = aug[row][col] / aug[col][col];
      for (let j = col; j <= n; j++) {
        aug[row][j] -= factor * aug[col][j];
      }
    }
  }

  // Back substitution
  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let sum = aug[i][n];
    for (let j = i + 1; j < n; j++) {
      sum -= aug[i][j] * x[j];
    }
    x[i] = sum / aug[i][i];
  }

  return x;
}
