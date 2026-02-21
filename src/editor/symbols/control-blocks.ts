import type { ComponentTemplate } from '../../types';

/**
 * Control system block diagram components.
 * Convention: signal flows left-to-right.
 * Standard block: 6x4, input at (0,2), output at (6,2)
 * Summing junction: 4x4, inputs at (0,2) and (2,0), output at (4,2)
 * I/O blocks: 4x4
 */

export const ctrlSummingTemplate: ComponentTemplate = {
  type: 'ctrl_summing',
  displayName: 'Summing Junction',
  category: 'ctrl_blocks',
  domain: 'controls',
  refDesPrefix: 'SUM',
  pins: [
    { name: 'in1', offset: { x: 0, y: 2 } },
    { name: 'in2', offset: { x: 2, y: 4 } },
    { name: 'out', offset: { x: 4, y: 2 } },
  ],
  defaultProperties: { sign1: '+', sign2: '-' },
  propertySchema: [
    { key: 'sign1', label: 'Input 1 Sign', type: 'select', options: ['+', '-'] },
    { key: 'sign2', label: 'Input 2 Sign', type: 'select', options: ['+', '-'] },
  ],
  symbol: {
    width: 4,
    height: 4,
    primitives: [
      { kind: 'circle', cx: 2, cy: 2, r: 1.2 },
      { kind: 'line', x1: 1.5, y1: 2, x2: 2.5, y2: 2 }, // horizontal cross
      { kind: 'line', x1: 2, y1: 1.5, x2: 2, y2: 2.5 }, // vertical cross
      // Signs
      { kind: 'text', x: 0.8, y: 1.5, text: '+', fontSize: 0.7 },
      { kind: 'text', x: 2.3, y: 3.6, text: '\u2212', fontSize: 0.7 },
      // Pin lines
      { kind: 'line', x1: 0, y1: 2, x2: 0.8, y2: 2 },
      { kind: 'line', x1: 2, y1: 3.2, x2: 2, y2: 4 },
      { kind: 'line', x1: 3.2, y1: 2, x2: 4, y2: 2 },
    ],
  },
};

export const ctrlGainTemplate: ComponentTemplate = {
  type: 'ctrl_gain',
  displayName: 'Gain Block',
  category: 'ctrl_blocks',
  domain: 'controls',
  refDesPrefix: 'K',
  pins: [
    { name: 'in', offset: { x: 0, y: 2 } },
    { name: 'out', offset: { x: 6, y: 2 } },
  ],
  defaultProperties: { gain: 1 },
  propertySchema: [
    { key: 'gain', label: 'Gain (K)', type: 'number' },
  ],
  symbol: {
    width: 6,
    height: 4,
    primitives: [
      // Triangle
      { kind: 'line', x1: 1, y1: 0.3, x2: 1, y2: 3.7 },
      { kind: 'line', x1: 1, y1: 0.3, x2: 5, y2: 2 },
      { kind: 'line', x1: 1, y1: 3.7, x2: 5, y2: 2 },
      { kind: 'text', x: 2.2, y: 2.3, text: 'K', fontSize: 1, anchor: 'middle' },
      // Pin lines
      { kind: 'line', x1: 0, y1: 2, x2: 1, y2: 2 },
      { kind: 'line', x1: 5, y1: 2, x2: 6, y2: 2 },
    ],
  },
};

export const ctrlIntegratorTemplate: ComponentTemplate = {
  type: 'ctrl_integrator',
  displayName: 'Integrator (1/s)',
  category: 'ctrl_blocks',
  domain: 'controls',
  refDesPrefix: 'INT',
  pins: [
    { name: 'in', offset: { x: 0, y: 2 } },
    { name: 'out', offset: { x: 6, y: 2 } },
  ],
  defaultProperties: {},
  propertySchema: [],
  symbol: {
    width: 6,
    height: 4,
    primitives: [
      { kind: 'rect', x: 1, y: 0.3, width: 4, height: 3.4, fill: '#fff' },
      { kind: 'text', x: 3, y: 1.2, text: '1', fontSize: 0.8, anchor: 'middle' },
      { kind: 'line', x1: 2.2, y1: 2, x2: 3.8, y2: 2 }, // fraction bar
      { kind: 'text', x: 3, y: 2.85, text: 's', fontSize: 0.8, anchor: 'middle' },
      { kind: 'line', x1: 0, y1: 2, x2: 1, y2: 2 },
      { kind: 'line', x1: 5, y1: 2, x2: 6, y2: 2 },
    ],
  },
};

export const ctrlDifferentiatorTemplate: ComponentTemplate = {
  type: 'ctrl_differentiator',
  displayName: 'Differentiator (s)',
  category: 'ctrl_blocks',
  domain: 'controls',
  refDesPrefix: 'DIF',
  pins: [
    { name: 'in', offset: { x: 0, y: 2 } },
    { name: 'out', offset: { x: 6, y: 2 } },
  ],
  defaultProperties: {},
  propertySchema: [],
  symbol: {
    width: 6,
    height: 4,
    primitives: [
      { kind: 'rect', x: 1, y: 0.3, width: 4, height: 3.4, fill: '#fff' },
      { kind: 'text', x: 3, y: 2, text: 's', fontSize: 1.0, anchor: 'middle' },
      { kind: 'line', x1: 0, y1: 2, x2: 1, y2: 2 },
      { kind: 'line', x1: 5, y1: 2, x2: 6, y2: 2 },
    ],
  },
};

export const ctrlTransferFnTemplate: ComponentTemplate = {
  type: 'ctrl_transfer_fn',
  displayName: 'Transfer Function',
  category: 'ctrl_blocks',
  domain: 'controls',
  refDesPrefix: 'G',
  pins: [
    { name: 'in', offset: { x: 0, y: 2 } },
    { name: 'out', offset: { x: 6, y: 2 } },
  ],
  defaultProperties: { numerator: '1', denominator: 's+1' },
  propertySchema: [
    { key: 'numerator', label: 'Numerator', type: 'string' },
    { key: 'denominator', label: 'Denominator', type: 'string' },
  ],
  symbol: {
    width: 6,
    height: 4,
    primitives: [
      { kind: 'rect', x: 1, y: 0.3, width: 4, height: 3.4, fill: '#fff' },
      { kind: 'text', x: 3, y: 2.3, text: 'G(s)', fontSize: 0.9, anchor: 'middle' },
      { kind: 'line', x1: 0, y1: 2, x2: 1, y2: 2 },
      { kind: 'line', x1: 5, y1: 2, x2: 6, y2: 2 },
    ],
  },
};

export const ctrlPidTemplate: ComponentTemplate = {
  type: 'ctrl_pid',
  displayName: 'PID Controller',
  category: 'ctrl_blocks',
  domain: 'controls',
  refDesPrefix: 'PID',
  pins: [
    { name: 'in', offset: { x: 0, y: 2 } },
    { name: 'out', offset: { x: 6, y: 2 } },
  ],
  defaultProperties: { kp: 1, ki: 0, kd: 0 },
  propertySchema: [
    { key: 'kp', label: 'Kp (Proportional)', type: 'number' },
    { key: 'ki', label: 'Ki (Integral)', type: 'number' },
    { key: 'kd', label: 'Kd (Derivative)', type: 'number' },
  ],
  symbol: {
    width: 6,
    height: 4,
    primitives: [
      { kind: 'rect', x: 1, y: 0.3, width: 4, height: 3.4, fill: '#E8EAF6' },
      { kind: 'text', x: 3, y: 2.3, text: 'PID', fontSize: 1, anchor: 'middle' },
      { kind: 'line', x1: 0, y1: 2, x2: 1, y2: 2 },
      { kind: 'line', x1: 5, y1: 2, x2: 6, y2: 2 },
    ],
  },
};

export const ctrlPlantTemplate: ComponentTemplate = {
  type: 'ctrl_plant',
  displayName: 'Plant',
  category: 'ctrl_blocks',
  domain: 'controls',
  refDesPrefix: 'P',
  pins: [
    { name: 'in', offset: { x: 0, y: 2 } },
    { name: 'out', offset: { x: 6, y: 2 } },
  ],
  defaultProperties: { numerator: '1', denominator: 's^2+2s+1' },
  propertySchema: [
    { key: 'numerator', label: 'Numerator', type: 'string' },
    { key: 'denominator', label: 'Denominator', type: 'string' },
  ],
  symbol: {
    width: 6,
    height: 4,
    primitives: [
      { kind: 'rect', x: 1, y: 0.3, width: 4, height: 3.4, fill: '#FFF3E0' },
      { kind: 'text', x: 3, y: 2.3, text: 'Plant', fontSize: 0.9, anchor: 'middle' },
      { kind: 'line', x1: 0, y1: 2, x2: 1, y2: 2 },
      { kind: 'line', x1: 5, y1: 2, x2: 6, y2: 2 },
    ],
  },
};

export const ctrlSensorTemplate: ComponentTemplate = {
  type: 'ctrl_sensor',
  displayName: 'Sensor (H)',
  category: 'ctrl_blocks',
  domain: 'controls',
  refDesPrefix: 'H',
  pins: [
    { name: 'in', offset: { x: 6, y: 2 } },
    { name: 'out', offset: { x: 0, y: 2 } },
  ],
  defaultProperties: { gain: 1 },
  propertySchema: [
    { key: 'gain', label: 'Sensor Gain (H)', type: 'number' },
  ],
  symbol: {
    width: 6,
    height: 4,
    primitives: [
      { kind: 'rect', x: 1, y: 0.3, width: 4, height: 3.4, fill: '#E8F5E9' },
      { kind: 'text', x: 3, y: 2.3, text: 'H(s)', fontSize: 0.9, anchor: 'middle' },
      { kind: 'line', x1: 0, y1: 2, x2: 1, y2: 2 },
      { kind: 'line', x1: 5, y1: 2, x2: 6, y2: 2 },
      // Arrow pointing left (feedback direction)
      { kind: 'path', d: 'M 0.8 2 L 0.3 1.7 M 0.8 2 L 0.3 2.3' },
    ],
  },
};

export const ctrlStepInputTemplate: ComponentTemplate = {
  type: 'ctrl_step_input',
  displayName: 'Step Input',
  category: 'ctrl_io',
  domain: 'controls',
  refDesPrefix: 'R',
  pins: [
    { name: 'out', offset: { x: 4, y: 2 } },
  ],
  defaultProperties: { amplitude: 1 },
  propertySchema: [
    { key: 'amplitude', label: 'Step Amplitude', type: 'number' },
  ],
  symbol: {
    width: 4,
    height: 4,
    primitives: [
      { kind: 'rect', x: 0.3, y: 0.3, width: 3, height: 3.4, fill: '#E3F2FD' },
      // Step function shape
      { kind: 'polyline', points: '0.8,2.8 1.8,2.8 1.8,1.2 2.8,1.2' },
      { kind: 'line', x1: 3.3, y1: 2, x2: 4, y2: 2 },
    ],
  },
};

export const ctrlScopeTemplate: ComponentTemplate = {
  type: 'ctrl_scope',
  displayName: 'Scope',
  category: 'ctrl_io',
  domain: 'controls',
  refDesPrefix: 'SC',
  pins: [
    { name: 'in', offset: { x: 0, y: 2 } },
  ],
  defaultProperties: {},
  propertySchema: [],
  symbol: {
    width: 4,
    height: 4,
    primitives: [
      { kind: 'rect', x: 0.5, y: 0.3, width: 3, height: 3.4, fill: '#F3E5F5' },
      // Waveform
      { kind: 'path', d: 'M 1 2.5 Q 1.5 0.5 2 2 Q 2.5 3.5 3 1.5' },
      { kind: 'line', x1: 0, y1: 2, x2: 0.5, y2: 2 },
    ],
  },
};

export const ctrlSaturationTemplate: ComponentTemplate = {
  type: 'ctrl_saturation',
  displayName: 'Saturation',
  category: 'ctrl_nonlinear',
  domain: 'controls',
  refDesPrefix: 'SAT',
  pins: [
    { name: 'in', offset: { x: 0, y: 2 } },
    { name: 'out', offset: { x: 6, y: 2 } },
  ],
  defaultProperties: { upper: 1, lower: -1 },
  propertySchema: [
    { key: 'upper', label: 'Upper Limit', type: 'number' },
    { key: 'lower', label: 'Lower Limit', type: 'number' },
  ],
  symbol: {
    width: 6,
    height: 4,
    primitives: [
      { kind: 'rect', x: 1, y: 0.3, width: 4, height: 3.4, fill: '#fff' },
      // Saturation curve
      { kind: 'polyline', points: '1.5,3 2.2,3 3,2 3.8,1 4.5,1' },
      { kind: 'line', x1: 0, y1: 2, x2: 1, y2: 2 },
      { kind: 'line', x1: 5, y1: 2, x2: 6, y2: 2 },
    ],
  },
};

export const ctrlDelayTemplate: ComponentTemplate = {
  type: 'ctrl_delay',
  displayName: 'Time Delay',
  category: 'ctrl_nonlinear',
  domain: 'controls',
  refDesPrefix: 'DLY',
  pins: [
    { name: 'in', offset: { x: 0, y: 2 } },
    { name: 'out', offset: { x: 6, y: 2 } },
  ],
  defaultProperties: { delay: 1 },
  propertySchema: [
    { key: 'delay', label: 'Delay (s)', type: 'number', unit: 's' },
  ],
  symbol: {
    width: 6,
    height: 4,
    primitives: [
      { kind: 'rect', x: 1, y: 0.3, width: 4, height: 3.4, fill: '#fff' },
      { kind: 'text', x: 3, y: 1.5, text: 'e', fontSize: 0.8, anchor: 'middle' },
      { kind: 'text', x: 3.6, y: 1.2, text: '-sT', fontSize: 0.6 },
      { kind: 'line', x1: 0, y1: 2, x2: 1, y2: 2 },
      { kind: 'line', x1: 5, y1: 2, x2: 6, y2: 2 },
    ],
  },
};

/** All control system templates for registration */
export const controlsTemplates: ComponentTemplate[] = [
  ctrlSummingTemplate,
  ctrlGainTemplate,
  ctrlIntegratorTemplate,
  ctrlDifferentiatorTemplate,
  ctrlTransferFnTemplate,
  ctrlPidTemplate,
  ctrlPlantTemplate,
  ctrlSensorTemplate,
  ctrlStepInputTemplate,
  ctrlScopeTemplate,
  ctrlSaturationTemplate,
  ctrlDelayTemplate,
];
