import type { ComponentTemplate } from '../../types';

/**
 * Test & measurement instruments for the analog domain.
 * These can be placed in circuits to visualize signals.
 */

export const oscilloscopeTemplate: ComponentTemplate = {
  type: 'oscilloscope',
  displayName: 'Oscilloscope',
  category: 'special',
  refDesPrefix: 'OSC',
  pins: [
    { name: 'ch1_pos', offset: { x: 0, y: 2 } },
    { name: 'ch1_neg', offset: { x: 0, y: 4 } },
    { name: 'ch2_pos', offset: { x: 0, y: 6 } },
    { name: 'ch2_neg', offset: { x: 0, y: 8 } },
  ],
  defaultProperties: {
    timeDiv: 1e-3,
    ch1VoltsDiv: 1,
    ch2VoltsDiv: 1,
    ch1Enabled: 1,
    ch2Enabled: 1,
  },
  propertySchema: [
    { key: 'timeDiv', label: 'Time/div', type: 'number', unit: 's' },
    { key: 'ch1VoltsDiv', label: 'CH1 V/div', type: 'number', unit: 'V' },
    { key: 'ch2VoltsDiv', label: 'CH2 V/div', type: 'number', unit: 'V' },
    { key: 'ch1Enabled', label: 'CH1 On', type: 'select', options: ['0', '1'] },
    { key: 'ch2Enabled', label: 'CH2 On', type: 'select', options: ['0', '1'] },
  ],
  symbol: {
    width: 8,
    height: 10,
    primitives: [
      // Screen body
      { kind: 'rect', x: 1.5, y: 0, width: 6.5, height: 10, fill: '#263238' },
      // Screen display area
      { kind: 'rect', x: 2, y: 0.5, width: 5.5, height: 7, fill: '#1B5E20' },
      // Grid lines (horizontal)
      { kind: 'line', x1: 2, y1: 2.25, x2: 7.5, y2: 2.25 },
      { kind: 'line', x1: 2, y1: 4, x2: 7.5, y2: 4 },
      { kind: 'line', x1: 2, y1: 5.75, x2: 7.5, y2: 5.75 },
      // Grid lines (vertical)
      { kind: 'line', x1: 3.375, y1: 0.5, x2: 3.375, y2: 7.5 },
      { kind: 'line', x1: 4.75, y1: 0.5, x2: 4.75, y2: 7.5 },
      { kind: 'line', x1: 6.125, y1: 0.5, x2: 6.125, y2: 7.5 },
      // CH1 waveform (yellow)
      { kind: 'path', d: 'M 2.5 4 Q 3.2 1.5 3.9 4 Q 4.6 6.5 5.3 4 Q 6 1.5 6.7 4', fill: 'none' },
      // CH2 waveform hint (cyan) — offset and different frequency
      { kind: 'path', d: 'M 2.5 4 Q 3.5 2 4.75 4 Q 6 6 7 4', fill: 'none' },
      // CH1 pin lines + labels
      { kind: 'line', x1: 0, y1: 2, x2: 1.5, y2: 2 },
      { kind: 'line', x1: 0, y1: 4, x2: 1.5, y2: 4 },
      { kind: 'text', x: 0.6, y: 1.6, text: 'CH1+', fontSize: 0.45 },
      { kind: 'text', x: 0.7, y: 4.5, text: 'CH1\u2212', fontSize: 0.45 },
      // CH2 pin lines + labels
      { kind: 'line', x1: 0, y1: 6, x2: 1.5, y2: 6 },
      { kind: 'line', x1: 0, y1: 8, x2: 1.5, y2: 8 },
      { kind: 'text', x: 0.6, y: 5.6, text: 'CH2+', fontSize: 0.45 },
      { kind: 'text', x: 0.7, y: 8.5, text: 'CH2\u2212', fontSize: 0.45 },
      // Bottom controls area
      { kind: 'text', x: 4.75, y: 8.2, text: 'OSCILLOSCOPE', fontSize: 0.5, anchor: 'middle' },
      // Knob circles
      { kind: 'circle', cx: 3, cy: 9.2, r: 0.4, fill: '#FFD600' },
      { kind: 'circle', cx: 4.75, cy: 9.2, r: 0.4, fill: '#fff' },
      { kind: 'circle', cx: 6.5, cy: 9.2, r: 0.4, fill: '#00E5FF' },
    ],
  },
};

export const multimeterTemplate: ComponentTemplate = {
  type: 'multimeter',
  displayName: 'Multimeter',
  category: 'special',
  refDesPrefix: 'DM',
  pins: [
    { name: 'pos', offset: { x: 0, y: 2 } },
    { name: 'neg', offset: { x: 0, y: 5 } },
  ],
  defaultProperties: { mode: 'voltage' },
  propertySchema: [
    { key: 'mode', label: 'Measure', type: 'select', options: ['voltage', 'current', 'resistance'] },
  ],
  symbol: {
    width: 8,
    height: 7,
    primitives: [
      // Body
      { kind: 'rect', x: 1.5, y: 0, width: 6.5, height: 7, fill: '#FFF8E1' },
      // Display area (large LCD screen)
      { kind: 'rect', x: 2, y: 0.5, width: 5.5, height: 2.5, fill: '#C8E6C9' },
      // Static "0.000" — will be overlaid with live reading after simulation
      { kind: 'text', x: 4.75, y: 2, text: '0.000', fontSize: 1.0, anchor: 'middle' },
      // Mode label area
      { kind: 'rect', x: 5.5, y: 0.6, width: 1.8, height: 0.7, fill: '#A5D6A7' },
      { kind: 'text', x: 6.4, y: 1.05, text: 'V DC', fontSize: 0.4, anchor: 'middle' },
      // Dial
      { kind: 'circle', cx: 4.75, cy: 4.5, r: 0.9 },
      { kind: 'text', x: 4.75, y: 4.7, text: 'V', fontSize: 0.7, anchor: 'middle' },
      // Terminal labels on body
      { kind: 'rect', x: 2.5, y: 5.8, width: 1.2, height: 0.8, fill: '#F44336' },
      { kind: 'text', x: 3.1, y: 6.3, text: 'V\u03A9', fontSize: 0.4, anchor: 'middle' },
      { kind: 'rect', x: 5.5, y: 5.8, width: 1.2, height: 0.8, fill: '#333' },
      { kind: 'text', x: 6.1, y: 6.3, text: 'COM', fontSize: 0.35, anchor: 'middle' },
      // Pin lines
      { kind: 'line', x1: 0, y1: 2, x2: 1.5, y2: 2 },
      { kind: 'line', x1: 0, y1: 5, x2: 1.5, y2: 5 },
      // Pin labels
      { kind: 'text', x: 0.5, y: 1.6, text: '+', fontSize: 0.7 },
      { kind: 'text', x: 0.5, y: 5.5, text: '\u2212', fontSize: 0.7 },
    ],
  },
};

export const waveformGeneratorTemplate: ComponentTemplate = {
  type: 'waveform_generator',
  displayName: 'Waveform Generator',
  category: 'special',
  refDesPrefix: 'FG',
  pins: [
    { name: 'output_pos', offset: { x: 0, y: 2 } },
    { name: 'output_neg', offset: { x: 0, y: 4 } },
  ],
  defaultProperties: {
    waveform: 'sine',
    frequency: 1000,
    amplitude: 5,
    offset: 0,
    dutyCycle: 50,
  },
  propertySchema: [
    { key: 'waveform', label: 'Waveform', type: 'select', options: ['sine', 'square', 'triangle', 'sawtooth'] },
    { key: 'frequency', label: 'Frequency', type: 'number', unit: 'Hz' },
    { key: 'amplitude', label: 'Amplitude', type: 'number', unit: 'V' },
    { key: 'offset', label: 'DC Offset', type: 'number', unit: 'V' },
    { key: 'dutyCycle', label: 'Duty Cycle', type: 'number', unit: '%' },
  ],
  symbol: {
    width: 6,
    height: 6,
    primitives: [
      // Body
      { kind: 'rect', x: 1.5, y: 0, width: 4.5, height: 6, fill: '#E8EAF6' },
      // Display area
      { kind: 'rect', x: 2, y: 0.5, width: 3.5, height: 3, fill: '#fff' },
      // Sine wave inside display
      { kind: 'path', d: 'M 2.3 2 Q 2.9 0.8 3.5 2 Q 4.1 3.2 4.7 2', fill: 'none' },
      // Pin lines (output on left side)
      { kind: 'line', x1: 0, y1: 2, x2: 1.5, y2: 2 },
      { kind: 'line', x1: 0, y1: 4, x2: 1.5, y2: 4 },
      // Pin labels
      { kind: 'text', x: 0.5, y: 1.7, text: 'OUT+', fontSize: 0.4 },
      { kind: 'text', x: 0.5, y: 4.5, text: 'OUT\u2212', fontSize: 0.4 },
      // Label "FG" inside body
      { kind: 'text', x: 3.75, y: 4.5, text: 'FG', fontSize: 0.8, anchor: 'middle' },
      // Bottom text
      { kind: 'text', x: 3.75, y: 5.6, text: 'FUNC GEN', fontSize: 0.4, anchor: 'middle' },
    ],
  },
};

export const instrumentTemplates: ComponentTemplate[] = [
  oscilloscopeTemplate,
  multimeterTemplate,
  waveformGeneratorTemplate,
];
