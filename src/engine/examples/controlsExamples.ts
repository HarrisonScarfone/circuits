import type { CircuitState } from '../../types';

/**
 * Prebuilt example circuits for control system lessons.
 *
 * Pin positions (rotation 0, from control-blocks.ts):
 *   Step Input (4x4):      out(4,2)
 *   Summing Junction (4x4): in1(0,2)  in2(2,4)  out(4,2)
 *   Gain (6x4):            in(0,2)  out(6,2)
 *   Integrator (6x4):      in(0,2)  out(6,2)
 *   Differentiator (6x4):  in(0,2)  out(6,2)
 *   Transfer Fn (6x4):     in(0,2)  out(6,2)
 *   PID (6x4):             in(0,2)  out(6,2)
 *   Plant (6x4):           in(0,2)  out(6,2)
 *   Sensor (6x4):          in(6,2)  out(0,2)   (reversed for feedback)
 *   Scope (4x4):           in(0,2)
 *   Saturation (6x4):      in(0,2)  out(6,2)
 *   Delay (6x4):           in(0,2)  out(6,2)
 *
 * Absolute pin = component position + pin offset.
 * Pins at the same grid position auto-connect (no wire needed).
 * Wire segments use Manhattan routing through integer grid points.
 */

// ---------------------------------------------------------------------------
// 1. Open-Loop System
//    Step -> Gain (K=2) -> Plant -> Scope
// ---------------------------------------------------------------------------
//  Step   pos(2,4)   out=(6,6)
//  Gain   pos(6,4)   in=(6,6)*  out=(12,6)
//  Plant  pos(14,4)  in=(14,6)  out=(20,6)
//  Scope  pos(22,4)  in=(22,6)
export const openLoopSystem: CircuitState = {
  components: [
    {
      id: 'step', type: 'ctrl_step_input', refDes: 'Step',
      position: { x: 2, y: 4 }, rotation: 0,
      properties: { amplitude: 1 },
    },
    {
      id: 'gain', type: 'ctrl_gain', refDes: 'K1',
      position: { x: 6, y: 4 }, rotation: 0,
      properties: { gain: 2 },
    },
    {
      id: 'plant', type: 'ctrl_plant', refDes: 'Plant',
      position: { x: 14, y: 4 }, rotation: 0,
      properties: { numerator: '1', denominator: 's+1' },
    },
    {
      id: 'scope', type: 'ctrl_scope', refDes: 'Scope',
      position: { x: 22, y: 4 }, rotation: 0,
      properties: {},
    },
  ],
  wires: [
    // Step out (6,6) auto-connects to Gain in (6,6) — no wire needed
    // Gain out (12,6) -> Plant in (14,6)
    { id: 'w1', points: [{ x: 12, y: 6 }, { x: 14, y: 6 }] },
    // Plant out (20,6) -> Scope in (22,6)
    { id: 'w2', points: [{ x: 20, y: 6 }, { x: 22, y: 6 }] },
  ],
};

// ---------------------------------------------------------------------------
// 2. Closed-Loop Basic
//    Step -> Sum(+/-) -> Gain -> Plant -> out
//    Feedback: out -> Sensor -> Sum in2
//
//  Step   pos(2,6)    out=(6,8)
//  Sum    pos(8,6)    in1=(8,8)  in2=(10,10)  out=(12,8)
//  Gain   pos(14,6)   in=(14,8)  out=(20,8)
//  Plant  pos(22,6)   in=(22,8)  out=(28,8)
//  Sensor pos(14,14)  in=(20,16) out=(14,16)
// ---------------------------------------------------------------------------
export const closedLoopBasic: CircuitState = {
  components: [
    {
      id: 'step', type: 'ctrl_step_input', refDes: 'Step',
      position: { x: 2, y: 6 }, rotation: 0,
      properties: { amplitude: 1 },
    },
    {
      id: 'sum1', type: 'ctrl_summing', refDes: 'Sum1',
      position: { x: 8, y: 6 }, rotation: 0,
      properties: { sign1: '+', sign2: '-' },
    },
    {
      id: 'gain', type: 'ctrl_gain', refDes: 'K1',
      position: { x: 14, y: 6 }, rotation: 0,
      properties: { gain: 5 },
    },
    {
      id: 'plant', type: 'ctrl_plant', refDes: 'Plant',
      position: { x: 22, y: 6 }, rotation: 0,
      properties: { numerator: '1', denominator: 's+2' },
    },
    {
      id: 'sensor', type: 'ctrl_sensor', refDes: 'Sensor',
      position: { x: 14, y: 14 }, rotation: 0,
      properties: { gain: 1 },
    },
  ],
  wires: [
    // Step out (6,8) -> Sum in1 (8,8)
    { id: 'w1', points: [{ x: 6, y: 8 }, { x: 8, y: 8 }] },
    // Sum out (12,8) -> Gain in (14,8)
    { id: 'w2', points: [{ x: 12, y: 8 }, { x: 14, y: 8 }] },
    // Gain out (20,8) -> Plant in (22,8)
    { id: 'w3', points: [{ x: 20, y: 8 }, { x: 22, y: 8 }] },
    // Plant out (28,8) -> right & down to Sensor in (20,16)
    { id: 'w4', points: [{ x: 28, y: 8 }, { x: 30, y: 8 }, { x: 30, y: 16 }, { x: 20, y: 16 }] },
    // Sensor out (14,16) -> left & up to Sum in2 (10,10)
    { id: 'w5', points: [{ x: 14, y: 16 }, { x: 10, y: 16 }, { x: 10, y: 10 }] },
  ],
};

// ---------------------------------------------------------------------------
// 3. PID Control Loop
//    Step -> Sum(+/-) -> PID -> Plant -> out
//    Feedback: out -> Sensor -> Sum in2
//
//  Step   pos(2,6)    out=(6,8)
//  Sum    pos(8,6)    in1=(8,8)  in2=(10,10)  out=(12,8)
//  PID    pos(14,6)   in=(14,8)  out=(20,8)
//  Plant  pos(22,6)   in=(22,8)  out=(28,8)
//  Sensor pos(14,14)  in=(20,16) out=(14,16)
// ---------------------------------------------------------------------------
export const pidControlLoop: CircuitState = {
  components: [
    {
      id: 'step', type: 'ctrl_step_input', refDes: 'Step',
      position: { x: 2, y: 6 }, rotation: 0,
      properties: { amplitude: 1 },
    },
    {
      id: 'sum1', type: 'ctrl_summing', refDes: 'Sum1',
      position: { x: 8, y: 6 }, rotation: 0,
      properties: { sign1: '+', sign2: '-' },
    },
    {
      id: 'pid', type: 'ctrl_pid', refDes: 'PID1',
      position: { x: 14, y: 6 }, rotation: 0,
      properties: { kp: 10, ki: 5, kd: 1 },
    },
    {
      id: 'plant', type: 'ctrl_plant', refDes: 'Plant',
      position: { x: 22, y: 6 }, rotation: 0,
      properties: { numerator: '1', denominator: 's^2+3s+2' },
    },
    {
      id: 'sensor', type: 'ctrl_sensor', refDes: 'Sensor',
      position: { x: 14, y: 14 }, rotation: 0,
      properties: { gain: 1 },
    },
  ],
  wires: [
    // Step out (6,8) -> Sum in1 (8,8)
    { id: 'w1', points: [{ x: 6, y: 8 }, { x: 8, y: 8 }] },
    // Sum out (12,8) -> PID in (14,8)
    { id: 'w2', points: [{ x: 12, y: 8 }, { x: 14, y: 8 }] },
    // PID out (20,8) -> Plant in (22,8)
    { id: 'w3', points: [{ x: 20, y: 8 }, { x: 22, y: 8 }] },
    // Plant out (28,8) -> right & down to Sensor in (20,16)
    { id: 'w4', points: [{ x: 28, y: 8 }, { x: 30, y: 8 }, { x: 30, y: 16 }, { x: 20, y: 16 }] },
    // Sensor out (14,16) -> left & up to Sum in2 (10,10)
    { id: 'w5', points: [{ x: 14, y: 16 }, { x: 10, y: 16 }, { x: 10, y: 10 }] },
  ],
};

// ---------------------------------------------------------------------------
// 4. Cascade Control
//    Step -> Sum1(+/-) -> PID1(outer) -> Sum2(+/-) -> PID2(inner) -> Plant -> out
//    Inner feedback: Plant out -> Sum2 in2
//    Outer feedback: out -> Sensor -> Sum1 in2
//
//  Step   pos(2,6)     out=(6,8)
//  Sum1   pos(8,6)     in1=(8,8)   in2=(10,10) out=(12,8)
//  PID1   pos(14,6)    in=(14,8)   out=(20,8)
//  Sum2   pos(22,6)    in1=(22,8)  in2=(24,10) out=(26,8)
//  PID2   pos(28,6)    in=(28,8)   out=(34,8)
//  Plant  pos(36,6)    in=(36,8)   out=(42,8)
//  Sensor pos(18,18)   in=(24,20)  out=(18,20)
// ---------------------------------------------------------------------------
export const cascadeControl: CircuitState = {
  components: [
    {
      id: 'step', type: 'ctrl_step_input', refDes: 'Step',
      position: { x: 2, y: 6 }, rotation: 0,
      properties: { amplitude: 1 },
    },
    {
      id: 'sum1', type: 'ctrl_summing', refDes: 'Sum1',
      position: { x: 8, y: 6 }, rotation: 0,
      properties: { sign1: '+', sign2: '-' },
    },
    {
      id: 'pid1', type: 'ctrl_pid', refDes: 'PID1',
      position: { x: 14, y: 6 }, rotation: 0,
      properties: { kp: 4, ki: 2, kd: 0 },
    },
    {
      id: 'sum2', type: 'ctrl_summing', refDes: 'Sum2',
      position: { x: 22, y: 6 }, rotation: 0,
      properties: { sign1: '+', sign2: '-' },
    },
    {
      id: 'pid2', type: 'ctrl_pid', refDes: 'PID2',
      position: { x: 28, y: 6 }, rotation: 0,
      properties: { kp: 8, ki: 3, kd: 0.5 },
    },
    {
      id: 'plant', type: 'ctrl_plant', refDes: 'Plant',
      position: { x: 36, y: 6 }, rotation: 0,
      properties: { numerator: '1', denominator: 's^2+4s+4' },
    },
    {
      id: 'sensor', type: 'ctrl_sensor', refDes: 'Sensor',
      position: { x: 18, y: 18 }, rotation: 0,
      properties: { gain: 1 },
    },
  ],
  wires: [
    // Step out (6,8) -> Sum1 in1 (8,8)
    { id: 'w1', points: [{ x: 6, y: 8 }, { x: 8, y: 8 }] },
    // Sum1 out (12,8) -> PID1 in (14,8)
    { id: 'w2', points: [{ x: 12, y: 8 }, { x: 14, y: 8 }] },
    // PID1 out (20,8) -> Sum2 in1 (22,8)
    { id: 'w3', points: [{ x: 20, y: 8 }, { x: 22, y: 8 }] },
    // Sum2 out (26,8) -> PID2 in (28,8)
    { id: 'w4', points: [{ x: 26, y: 8 }, { x: 28, y: 8 }] },
    // PID2 out (34,8) -> Plant in (36,8)
    { id: 'w5', points: [{ x: 34, y: 8 }, { x: 36, y: 8 }] },
    // Inner feedback: Plant out (42,8) -> down -> left to Sum2 in2 (24,10)
    { id: 'w6', points: [{ x: 42, y: 8 }, { x: 44, y: 8 }, { x: 44, y: 14 }, { x: 24, y: 14 }, { x: 24, y: 10 }] },
    // Outer feedback: junction from (44,14) -> down to Sensor in (24,20)
    { id: 'w7', points: [{ x: 44, y: 14 }, { x: 44, y: 20 }, { x: 24, y: 20 }] },
    // Sensor out (18,20) -> left & up to Sum1 in2 (10,10)
    { id: 'w8', points: [{ x: 18, y: 20 }, { x: 10, y: 20 }, { x: 10, y: 10 }] },
  ],
};

// ---------------------------------------------------------------------------
// 5. Feedforward Control
//    Step -> Sum1(+/-) -> PID -> Sum2(+/+) -> Plant -> out
//    Feedforward: Step -> Gain -> Sum2 in2
//    Feedback: out -> Sum1 in2
//
//  Step   pos(2,6)     out=(6,8)
//  Sum1   pos(8,6)     in1=(8,8)   in2=(10,10) out=(12,8)
//  PID    pos(14,6)    in=(14,8)   out=(20,8)
//  Sum2   pos(22,6)    in1=(22,8)  in2=(24,10) out=(26,8)
//  Plant  pos(28,6)    in=(28,8)   out=(34,8)
//  Gain   pos(14,14)   in=(14,16)  out=(20,16) (feedforward)
// ---------------------------------------------------------------------------
export const feedforwardControl: CircuitState = {
  components: [
    {
      id: 'step', type: 'ctrl_step_input', refDes: 'Step',
      position: { x: 2, y: 6 }, rotation: 0,
      properties: { amplitude: 1 },
    },
    {
      id: 'sum1', type: 'ctrl_summing', refDes: 'Sum1',
      position: { x: 8, y: 6 }, rotation: 0,
      properties: { sign1: '+', sign2: '-' },
    },
    {
      id: 'pid', type: 'ctrl_pid', refDes: 'PID1',
      position: { x: 14, y: 6 }, rotation: 0,
      properties: { kp: 6, ki: 3, kd: 0.5 },
    },
    {
      id: 'sum2', type: 'ctrl_summing', refDes: 'Sum2',
      position: { x: 22, y: 6 }, rotation: 0,
      properties: { sign1: '+', sign2: '+' },
    },
    {
      id: 'plant', type: 'ctrl_plant', refDes: 'Plant',
      position: { x: 28, y: 6 }, rotation: 0,
      properties: { numerator: '1', denominator: 's^2+2s+1' },
    },
    {
      id: 'kff', type: 'ctrl_gain', refDes: 'Kff',
      position: { x: 14, y: 14 }, rotation: 0,
      properties: { gain: 0.5 },
    },
  ],
  wires: [
    // Step out (6,8) -> Sum1 in1 (8,8)
    { id: 'w1', points: [{ x: 6, y: 8 }, { x: 8, y: 8 }] },
    // Sum1 out (12,8) -> PID in (14,8)
    { id: 'w2', points: [{ x: 12, y: 8 }, { x: 14, y: 8 }] },
    // PID out (20,8) -> Sum2 in1 (22,8)
    { id: 'w3', points: [{ x: 20, y: 8 }, { x: 22, y: 8 }] },
    // Sum2 out (26,8) -> Plant in (28,8)
    { id: 'w4', points: [{ x: 26, y: 8 }, { x: 28, y: 8 }] },
    // Feedforward: Step out (6,8) -> down to Gain in (14,16)
    { id: 'w5', points: [{ x: 6, y: 8 }, { x: 6, y: 16 }, { x: 14, y: 16 }] },
    // Gain out (20,16) -> right & up to Sum2 in2 (24,10)
    { id: 'w6', points: [{ x: 20, y: 16 }, { x: 24, y: 16 }, { x: 24, y: 10 }] },
    // Feedback: Plant out (34,8) -> right & down & left to Sum1 in2 (10,10)
    { id: 'w7', points: [{ x: 34, y: 8 }, { x: 36, y: 8 }, { x: 36, y: 22 }, { x: 10, y: 22 }, { x: 10, y: 10 }] },
  ],
};

// ---------------------------------------------------------------------------
// 6. System With Delay
//    Step -> Sum(+/-) -> PID -> Plant -> Delay -> out
//    Feedback: out -> Sensor -> Sum in2
//
//  Step   pos(2,6)     out=(6,8)
//  Sum    pos(8,6)     in1=(8,8)   in2=(10,10) out=(12,8)
//  PID    pos(14,6)    in=(14,8)   out=(20,8)
//  Plant  pos(22,6)    in=(22,8)   out=(28,8)
//  Delay  pos(30,6)    in=(30,8)   out=(36,8)
//  Sensor pos(18,14)   in=(24,16)  out=(18,16)
// ---------------------------------------------------------------------------
export const systemWithDelay: CircuitState = {
  components: [
    {
      id: 'step', type: 'ctrl_step_input', refDes: 'Step',
      position: { x: 2, y: 6 }, rotation: 0,
      properties: { amplitude: 1 },
    },
    {
      id: 'sum1', type: 'ctrl_summing', refDes: 'Sum1',
      position: { x: 8, y: 6 }, rotation: 0,
      properties: { sign1: '+', sign2: '-' },
    },
    {
      id: 'pid', type: 'ctrl_pid', refDes: 'PID1',
      position: { x: 14, y: 6 }, rotation: 0,
      properties: { kp: 5, ki: 2, kd: 1 },
    },
    {
      id: 'plant', type: 'ctrl_plant', refDes: 'Plant',
      position: { x: 22, y: 6 }, rotation: 0,
      properties: { numerator: '1', denominator: 's+1' },
    },
    {
      id: 'delay', type: 'ctrl_delay', refDes: 'Delay',
      position: { x: 30, y: 6 }, rotation: 0,
      properties: { delay: 0.5 },
    },
    {
      id: 'sensor', type: 'ctrl_sensor', refDes: 'Sensor',
      position: { x: 18, y: 14 }, rotation: 0,
      properties: { gain: 1 },
    },
  ],
  wires: [
    // Step out (6,8) -> Sum in1 (8,8)
    { id: 'w1', points: [{ x: 6, y: 8 }, { x: 8, y: 8 }] },
    // Sum out (12,8) -> PID in (14,8)
    { id: 'w2', points: [{ x: 12, y: 8 }, { x: 14, y: 8 }] },
    // PID out (20,8) -> Plant in (22,8)
    { id: 'w3', points: [{ x: 20, y: 8 }, { x: 22, y: 8 }] },
    // Plant out (28,8) -> Delay in (30,8)
    { id: 'w4', points: [{ x: 28, y: 8 }, { x: 30, y: 8 }] },
    // Delay out (36,8) -> right & down to Sensor in (24,16)
    { id: 'w5', points: [{ x: 36, y: 8 }, { x: 38, y: 8 }, { x: 38, y: 16 }, { x: 24, y: 16 }] },
    // Sensor out (18,16) -> left & up to Sum in2 (10,10)
    { id: 'w6', points: [{ x: 18, y: 16 }, { x: 10, y: 16 }, { x: 10, y: 10 }] },
  ],
};

// ---------------------------------------------------------------------------
// 7. System With Saturation
//    Step -> Sum(+/-) -> PID -> Saturation -> Plant -> out
//    Feedback: out -> Sum in2
//
//  Step   pos(2,6)     out=(6,8)
//  Sum    pos(8,6)     in1=(8,8)   in2=(10,10) out=(12,8)
//  PID    pos(14,6)    in=(14,8)   out=(20,8)
//  Sat    pos(22,6)    in=(22,8)   out=(28,8)
//  Plant  pos(30,6)    in=(30,8)   out=(36,8)
// ---------------------------------------------------------------------------
export const systemWithSaturation: CircuitState = {
  components: [
    {
      id: 'step', type: 'ctrl_step_input', refDes: 'Step',
      position: { x: 2, y: 6 }, rotation: 0,
      properties: { amplitude: 1 },
    },
    {
      id: 'sum1', type: 'ctrl_summing', refDes: 'Sum1',
      position: { x: 8, y: 6 }, rotation: 0,
      properties: { sign1: '+', sign2: '-' },
    },
    {
      id: 'pid', type: 'ctrl_pid', refDes: 'PID1',
      position: { x: 14, y: 6 }, rotation: 0,
      properties: { kp: 10, ki: 5, kd: 1 },
    },
    {
      id: 'sat', type: 'ctrl_saturation', refDes: 'Sat',
      position: { x: 22, y: 6 }, rotation: 0,
      properties: { upper: 5, lower: -5 },
    },
    {
      id: 'plant', type: 'ctrl_plant', refDes: 'Plant',
      position: { x: 30, y: 6 }, rotation: 0,
      properties: { numerator: '1', denominator: 's^2+2s+1' },
    },
  ],
  wires: [
    // Step out (6,8) -> Sum in1 (8,8)
    { id: 'w1', points: [{ x: 6, y: 8 }, { x: 8, y: 8 }] },
    // Sum out (12,8) -> PID in (14,8)
    { id: 'w2', points: [{ x: 12, y: 8 }, { x: 14, y: 8 }] },
    // PID out (20,8) -> Sat in (22,8)
    { id: 'w3', points: [{ x: 20, y: 8 }, { x: 22, y: 8 }] },
    // Sat out (28,8) -> Plant in (30,8)
    { id: 'w4', points: [{ x: 28, y: 8 }, { x: 30, y: 8 }] },
    // Feedback: Plant out (36,8) -> right & down & left & up to Sum in2 (10,10)
    { id: 'w5', points: [{ x: 36, y: 8 }, { x: 38, y: 8 }, { x: 38, y: 16 }, { x: 10, y: 16 }, { x: 10, y: 10 }] },
  ],
};

// ---------------------------------------------------------------------------
// 8. First-Order System
//    Step -> Transfer Function (1/(s+1)) -> Scope
//
//  Step   pos(2,4)    out=(6,6)
//  TF     pos(10,4)   in=(10,6)  out=(16,6)
//  Scope  pos(20,4)   in=(20,6)
// ---------------------------------------------------------------------------
export const firstOrderSystem: CircuitState = {
  components: [
    {
      id: 'step', type: 'ctrl_step_input', refDes: 'Step',
      position: { x: 2, y: 4 }, rotation: 0,
      properties: { amplitude: 1 },
    },
    {
      id: 'tf', type: 'ctrl_transfer_fn', refDes: 'G1',
      position: { x: 10, y: 4 }, rotation: 0,
      properties: { numerator: '1', denominator: 's+1' },
    },
    {
      id: 'scope', type: 'ctrl_scope', refDes: 'Scope',
      position: { x: 20, y: 4 }, rotation: 0,
      properties: {},
    },
  ],
  wires: [
    // Step out (6,6) -> TF in (10,6)
    { id: 'w1', points: [{ x: 6, y: 6 }, { x: 10, y: 6 }] },
    // TF out (16,6) -> Scope in (20,6)
    { id: 'w2', points: [{ x: 16, y: 6 }, { x: 20, y: 6 }] },
  ],
};

// ---------------------------------------------------------------------------
// 9. Second-Order System
//    Step -> Transfer Function (omega^2/(s^2+2*zeta*omega*s+omega^2)) -> Scope
//    Using omega=4, zeta=0.5: 16/(s^2+4s+16)
//
//  Step   pos(2,4)    out=(6,6)
//  TF     pos(10,4)   in=(10,6)  out=(16,6)
//  Scope  pos(20,4)   in=(20,6)
// ---------------------------------------------------------------------------
export const secondOrderSystem: CircuitState = {
  components: [
    {
      id: 'step', type: 'ctrl_step_input', refDes: 'Step',
      position: { x: 2, y: 4 }, rotation: 0,
      properties: { amplitude: 1 },
    },
    {
      id: 'tf', type: 'ctrl_transfer_fn', refDes: 'G1',
      position: { x: 10, y: 4 }, rotation: 0,
      properties: { numerator: '16', denominator: 's^2+4s+16' },
    },
    {
      id: 'scope', type: 'ctrl_scope', refDes: 'Scope',
      position: { x: 20, y: 4 }, rotation: 0,
      properties: {},
    },
  ],
  wires: [
    // Step out (6,6) -> TF in (10,6)
    { id: 'w1', points: [{ x: 6, y: 6 }, { x: 10, y: 6 }] },
    // TF out (16,6) -> Scope in (20,6)
    { id: 'w2', points: [{ x: 16, y: 6 }, { x: 20, y: 6 }] },
  ],
};

// ---------------------------------------------------------------------------
// 10. Proportional-Only Control
//     Step -> Sum(+/-) -> Gain (P-only) -> Plant -> out -> Sensor feedback
//     Shows steady-state error with P-only control
//
//  Step   pos(2,6)     out=(6,8)
//  Sum    pos(8,6)     in1=(8,8)   in2=(10,10) out=(12,8)
//  Gain   pos(14,6)    in=(14,8)   out=(20,8)
//  Plant  pos(22,6)    in=(22,8)   out=(28,8)
//  Sensor pos(14,14)   in=(20,16)  out=(14,16)
// ---------------------------------------------------------------------------
export const proportionalOnly: CircuitState = {
  components: [
    {
      id: 'step', type: 'ctrl_step_input', refDes: 'Step',
      position: { x: 2, y: 6 }, rotation: 0,
      properties: { amplitude: 1 },
    },
    {
      id: 'sum1', type: 'ctrl_summing', refDes: 'Sum1',
      position: { x: 8, y: 6 }, rotation: 0,
      properties: { sign1: '+', sign2: '-' },
    },
    {
      id: 'kp', type: 'ctrl_gain', refDes: 'Kp',
      position: { x: 14, y: 6 }, rotation: 0,
      properties: { gain: 3 },
    },
    {
      id: 'plant', type: 'ctrl_plant', refDes: 'Plant',
      position: { x: 22, y: 6 }, rotation: 0,
      properties: { numerator: '1', denominator: 's+1' },
    },
    {
      id: 'sensor', type: 'ctrl_sensor', refDes: 'Sensor',
      position: { x: 14, y: 14 }, rotation: 0,
      properties: { gain: 1 },
    },
  ],
  wires: [
    // Step out (6,8) -> Sum in1 (8,8)
    { id: 'w1', points: [{ x: 6, y: 8 }, { x: 8, y: 8 }] },
    // Sum out (12,8) -> Gain in (14,8)
    { id: 'w2', points: [{ x: 12, y: 8 }, { x: 14, y: 8 }] },
    // Gain out (20,8) -> Plant in (22,8)
    { id: 'w3', points: [{ x: 20, y: 8 }, { x: 22, y: 8 }] },
    // Plant out (28,8) -> right & down to Sensor in (20,16)
    { id: 'w4', points: [{ x: 28, y: 8 }, { x: 30, y: 8 }, { x: 30, y: 16 }, { x: 20, y: 16 }] },
    // Sensor out (14,16) -> left & up to Sum in2 (10,10)
    { id: 'w5', points: [{ x: 14, y: 16 }, { x: 10, y: 16 }, { x: 10, y: 10 }] },
  ],
};
