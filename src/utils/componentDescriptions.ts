import type { ComponentType } from '../types';

export const componentDescriptions: Record<string, string> = {
  resistor:
    'A resistor opposes the flow of current. It follows Ohm\'s Law: V = IR, where V is the voltage across it, I is the current through it, and R is its resistance in Ohms (\u03A9). Resistors are used to limit current, divide voltages, and set bias points in circuits. In a series circuit, resistances add up. In parallel, the total resistance decreases: 1/Rtotal = 1/R1 + 1/R2.',

  capacitor:
    'A capacitor stores energy in an electric field between two conductive plates separated by an insulator. Its capacitance is measured in Farads (F). In DC circuits, a capacitor blocks current once fully charged. In AC circuits, it passes higher frequencies more easily (lower impedance at higher frequencies: Xc = 1/(2\u03C0fC)). Capacitors are used for filtering, energy storage, coupling, and timing circuits.',

  inductor:
    'An inductor stores energy in a magnetic field created by current flowing through a coil of wire. Its inductance is measured in Henrys (H). An inductor resists changes in current \u2014 when you try to increase current, it pushes back; when current decreases, it tries to maintain flow. In AC circuits, inductors block high frequencies (XL = 2\u03C0fL). They are used in filters, transformers, and energy storage.',

  voltage_source:
    'A voltage source provides a constant voltage difference between its terminals regardless of the current flowing. The positive terminal (+) is at higher potential. An ideal voltage source has zero internal resistance. Real voltage sources (batteries, power supplies) have some small internal resistance. Voltage is measured in Volts (V) and represents the "electrical pressure" pushing current through a circuit.',

  current_source:
    'A current source provides a constant current regardless of the voltage across its terminals. An ideal current source has infinite internal resistance. Current sources are common in transistor circuits (current mirrors) and are used to set bias points. Current is measured in Amperes (A) and represents the rate of charge flow: 1A = 1 Coulomb per second.',

  ground:
    'Ground is the reference point (0V) for all voltages in the circuit. Every circuit needs at least one ground connection. All other voltages are measured relative to ground. In real circuits, ground might be connected to the earth (earth ground) or simply be a common return path (chassis ground). Without a ground reference, the simulator cannot determine absolute voltages.',

  diode:
    'A diode is a semiconductor device that conducts current in one direction only \u2014 from anode (+) to cathode (-). When forward-biased (anode voltage > cathode voltage by ~0.7V for silicon), it conducts freely. When reverse-biased, it blocks current. Diodes are used for rectification (converting AC to DC), protection, voltage regulation (Zener diodes), and signal clipping.',

  opamp:
    'An operational amplifier (op-amp) is a high-gain differential amplifier with two inputs (non-inverting + and inverting -) and one output. The ideal op-amp rules: (1) infinite open-loop gain, (2) no current flows into the inputs, (3) with negative feedback, the op-amp adjusts its output so both inputs are at the same voltage. Common configurations include inverting amplifier (gain = -Rf/Rin), non-inverting amplifier (gain = 1 + Rf/Rin), and voltage follower (gain = 1).',

  bjt_npn:
    'An NPN Bipolar Junction Transistor (BJT) is a current-controlled device with three terminals: Base (B), Collector (C), and Emitter (E). A small base current (Ib) controls a much larger collector current: Ic = \u03B2 \u00D7 Ib, where \u03B2 (beta) is the current gain (typically 50-300). The base-emitter junction acts like a diode with ~0.7V drop. In the active region, the BJT amplifies signals. In saturation (both junctions forward-biased), it acts as a closed switch.',

  bjt_pnp:
    'A PNP BJT works like an NPN but with reversed polarities. Current flows from emitter to collector, and the base-emitter voltage must be negative (Veb \u2248 0.7V) for the transistor to conduct. PNP transistors are often used in complementary pairs with NPN transistors, in push-pull output stages, and as high-side switches. The same \u03B2 relationship applies: Ic = \u03B2 \u00D7 Ib.',

  nmos:
    'An NMOS (N-channel MOSFET) is a voltage-controlled transistor with Gate (G), Drain (D), and Source (S) terminals. When the gate-source voltage (Vgs) exceeds the threshold voltage (Vth), a conducting channel forms between drain and source. Unlike BJTs, the gate draws virtually no current. In saturation: Id = Kn(Vgs - Vth)\u00B2. NMOS is used in digital logic (pulls output LOW), analog amplifiers, and switching circuits.',

  pmos:
    'A PMOS (P-channel MOSFET) is the complement of NMOS. It conducts when the gate voltage is LOW (Vsg > |Vth|). Current flows from source to drain. PMOS is used in CMOS logic alongside NMOS \u2014 PMOS pulls output HIGH while NMOS pulls output LOW. This complementary arrangement means one transistor is always off, resulting in very low static power consumption.',

  mutual_inductance:
    'Mutual inductance (K) represents the magnetic coupling between two inductors. When current changes in one inductor, it induces a voltage in the coupled inductor through their shared magnetic field. The coupling coefficient k ranges from 0 (no coupling) to 1 (perfect coupling). This is the operating principle behind transformers. The mutual inductance M = k\u221A(L1\u00D7L2).',

  oscilloscope:
    'An oscilloscope displays voltage waveforms over time. Connect the + and \u2212 probes across any two points in the circuit to visualize the voltage difference. In real life, oscilloscopes are essential for debugging circuits, measuring frequency, amplitude, rise time, and observing transient behavior. The horizontal axis shows time, the vertical axis shows voltage.',

  multimeter:
    'A digital multimeter (DMM) measures voltage, current, or resistance. In voltage mode, connect it in parallel across the component you want to measure. In current mode, connect it in series (break the circuit and insert the meter). In resistance mode, disconnect the component and measure across its terminals. A multimeter is the most basic and essential tool for circuit debugging.',

  // Digital components
  gate_and:
    'An AND gate outputs HIGH (1) only when ALL inputs are HIGH. If any input is LOW (0), the output is LOW. Truth table: 0&0=0, 0&1=0, 1&0=0, 1&1=1. AND gates are fundamental building blocks of digital logic. In CMOS implementation, an AND gate is built from a NAND gate followed by an inverter. AND gates are used for enabling signals, masking bits, and implementing logical conditions.',

  gate_or:
    'An OR gate outputs HIGH (1) when ANY input is HIGH. The output is LOW only when ALL inputs are LOW. Truth table: 0|0=0, 0|1=1, 1|0=1, 1|1=1. OR gates combine multiple signals and are used for interrupt handling, flag checking, and creating inclusive conditions in digital circuits.',

  gate_not:
    'A NOT gate (inverter) flips the input: if input is HIGH, output is LOW, and vice versa. It is the simplest logic gate, implemented in CMOS using one NMOS and one PMOS transistor. Inverters are used in oscillator circuits, signal conditioning, and as building blocks for more complex gates. Two inverters in series form a buffer.',

  gate_nand:
    'A NAND gate (NOT-AND) outputs LOW only when ALL inputs are HIGH. It is considered a "universal gate" because any other gate can be built using only NAND gates. NAND gates are the most common gate in CMOS digital design because they require fewer transistors than AND gates. In CMOS, a 2-input NAND needs only 4 transistors.',

  gate_nor:
    'A NOR gate (NOT-OR) outputs HIGH only when ALL inputs are LOW. Like NAND, NOR is also a universal gate. NOR gates are used in SR latches (the most basic memory element) and are fundamental in some logic families. In CMOS, a 2-input NOR also needs 4 transistors but typically has worse performance than NAND due to PMOS stacking.',

  gate_xor:
    'An XOR (Exclusive OR) gate outputs HIGH when the inputs are DIFFERENT. If both inputs are the same (both 0 or both 1), the output is LOW. XOR is essential for binary addition (it computes the sum bit of a half-adder), parity checking, and error detection. It can also be used as a controlled inverter: XOR with 1 inverts, XOR with 0 passes through.',

  gate_xnor:
    'An XNOR (Exclusive NOR) gate outputs HIGH when the inputs are the SAME. It is the complement of XOR. XNOR is used as an equality comparator \u2014 the output is HIGH when both inputs match. It is essential in comparator circuits, error detection, and synchronization logic.',

  gate_buffer:
    'A buffer passes the input directly to the output without inversion. While it seems useless logically, buffers serve important electrical purposes: they restore signal strength, provide isolation between circuit stages, and add controlled propagation delay. Tri-state buffers can also disconnect their output (high-impedance state), useful for shared buses.',

  digital_input:
    'A digital input pin represents an external signal source with a fixed logic level (0 or 1). In real circuits, this could be a switch, button, sensor output, or signal from another system. Change the Value property to toggle between HIGH and LOW to test your circuit\u2019s behavior with different input combinations.',

  digital_output:
    'A digital output pin displays the logic level at its input. In real circuits, this could drive an LED, a relay, a speaker, or another digital system. Use output pins to observe the results of your logic circuit and verify it matches the expected truth table.',

  clock_source:
    'A clock source generates a periodic square wave that alternates between HIGH and LOW at a specified frequency. Clocks are essential for synchronous digital circuits \u2014 they coordinate the timing of flip-flops, registers, and processors. The clock frequency determines how fast the circuit operates. In modern CPUs, clock frequencies reach several GHz.',

  sr_latch:
    'An SR (Set-Reset) latch is the simplest memory element. Setting S=1 stores a 1 (Q=1). Setting R=1 resets to 0 (Q=0). When both S and R are 0, the latch remembers its previous state. S=R=1 is an invalid/forbidden state. SR latches are built from two cross-coupled NOR or NAND gates and are the foundation of all sequential logic.',

  d_flipflop:
    'A D (Data) flip-flop captures the value of the D input at the rising edge of the clock signal. Between clock edges, the output Q holds its value regardless of changes to D. This edge-triggered behavior makes D flip-flops ideal for building registers, counters, and synchronizing signals between clock domains. A single D flip-flop stores one bit of data.',

  jk_flipflop:
    'A JK flip-flop is a versatile memory element. J=1,K=0 sets Q=1. J=0,K=1 resets Q=0. J=K=0 holds the previous state. J=K=1 toggles (Q flips to its complement). The toggle mode makes JK flip-flops useful for building counters and frequency dividers. Unlike the SR latch, there is no invalid input combination.',

  mux_2to1:
    'A 2-to-1 multiplexer (mux) selects one of two inputs (A or B) based on the select signal S. When S=0, output Y=A. When S=1, output Y=B. Multiplexers are the digital equivalent of a switch. They are used extensively in data routing, bus architectures, and implementing arbitrary Boolean functions. An n-to-1 mux can implement any function of n variables.',

  demux_1to2:
    'A 1-to-2 demultiplexer (demux) routes a single input to one of two outputs based on the select signal S. When S=0, Y0=input and Y1=0. When S=1, Y0=0 and Y1=input. Demuxes are used for address decoding, data distribution, and memory chip selection.',

  decoder_2to4:
    'A 2-to-4 decoder converts a 2-bit binary address (A1:A0) into a one-hot output. Exactly one of the four outputs (Y0-Y3) goes HIGH based on the address: address 00 activates Y0, 01 activates Y1, 10 activates Y2, 11 activates Y3. The EN (enable) pin must be HIGH for any output to be active. Decoders are used for memory address decoding, instruction decoding in CPUs, and 7-segment display drivers.',

  encoder_4to2:
    'A 4-to-2 priority encoder converts a one-hot input (D0-D3) into a 2-bit binary code (Y1:Y0). The highest-numbered active input takes priority: if D3 is HIGH, Y1:Y0 = 11 regardless of other inputs. The V (valid) output indicates whether any input is active. Encoders are used for interrupt priority systems, keyboard encoding, and converting positional data to binary.',

  register_4bit:
    'A 4-bit parallel register stores four bits simultaneously. On each rising edge of CLK, the data inputs (D0-D3) are captured and held on the outputs (Q0-Q3) until the next clock edge. The CLR (clear) pin asynchronously resets all outputs to 0. Registers are the fundamental building blocks of CPUs, forming the register file that holds data during computation.',

  counter_4bit:
    'A 4-bit binary counter increments its value by 1 on each rising clock edge when enabled (EN=HIGH). The count wraps from 15 (1111) back to 0 (0000). CLR asynchronously resets the count to 0. The four outputs (Q0-Q3) represent the current count in binary. Counters are used for frequency division, event counting, address generation, and timing circuits.',

  shift_register:
    'A 4-bit shift register shifts data one position on each rising clock edge. New data enters at DIN (serial input) and appears at Q0, then shifts to Q1, Q2, Q3 on subsequent clocks. CLR resets all bits to 0. Shift registers are used for serial-to-parallel conversion, data buffering, delay lines, and implementing FIFO queues.',

  rom_16x4:
    'A 16\u00D74 Read-Only Memory (ROM) stores 16 words of 4 bits each. The 4-bit address inputs (A0-A3) select which word to read, and the corresponding data appears on outputs D0-D3. ROM contents are set via the "data" property as 16 comma-separated values. ROMs are used for lookup tables, character generators, microcode storage, and implementing arbitrary combinational logic.',

  // Control system components
  ctrl_summing:
    'A summing junction adds or subtracts signals. In a feedback control system, the summing junction typically computes the error signal e(t) = r(t) - y(t), where r(t) is the reference (desired) and y(t) is the measured output. The signs (+ or -) on each input determine whether signals are added or subtracted.',

  ctrl_gain:
    'A gain block multiplies the input signal by a constant K. Output = K \u00D7 Input. Gain blocks represent amplifiers, attenuators, or proportional scaling in a control system. A gain greater than 1 amplifies, less than 1 attenuates, and negative gain inverts the signal.',

  ctrl_integrator:
    'An integrator block computes the running integral of its input: Y(s) = X(s)/s. In the time domain, the output is the accumulated sum of the input over time. Integrators are essential in PID controllers (the I term), and in modeling systems where position is the integral of velocity, or velocity is the integral of acceleration.',

  ctrl_differentiator:
    'A differentiator block computes the derivative of its input: Y(s) = s \u00D7 X(s). In the time domain, the output responds to the RATE OF CHANGE of the input. Differentiators are used in the D term of PID controllers to provide anticipatory action. Pure differentiators amplify noise, so they are often combined with a low-pass filter.',

  ctrl_transfer_fn:
    'A transfer function block G(s) represents a linear time-invariant system in the Laplace domain. The output Y(s) = G(s) \u00D7 X(s). The transfer function encodes the system\u2019s dynamic behavior: poles determine stability and natural frequencies, zeros affect the transient response shape. Enter the numerator and denominator polynomials in s.',

  ctrl_pid:
    'A PID controller combines Proportional, Integral, and Derivative actions: u(t) = Kp\u00B7e(t) + Ki\u00B7\u222Be(t)dt + Kd\u00B7de(t)/dt. The P term responds to present error, I eliminates steady-state error, and D reacts to the rate of change. PID controllers are the most widely used controller type in industry \u2014 from temperature control to motor speed regulation.',

  ctrl_plant:
    'The plant block represents the physical system being controlled (motor, heater, tank, aircraft, etc.). Its transfer function describes how the plant responds to control inputs. The denominator\u2019s roots (poles) determine the plant\u2019s natural dynamics: a second-order plant like 1/(s\u00B2+2\u03B6\u03C9s+\u03C9\u00B2) has damping ratio \u03B6 and natural frequency \u03C9.',

  ctrl_sensor:
    'The sensor block H(s) represents the measurement device in the feedback path. An ideal sensor has H(s) = 1 (perfect measurement). Real sensors may have gain errors, delays, or dynamics that affect closed-loop performance. The sensor converts the plant output (physical quantity) into a signal that can be compared with the reference.',

  ctrl_step_input:
    'A step input produces a signal that jumps from 0 to a specified amplitude at time t=0 and stays constant. The step response is the most fundamental test of a control system, revealing settling time, overshoot, rise time, and steady-state error. These metrics define how well the controller performs.',

  ctrl_scope:
    'A scope block displays the time-domain waveform of the signal at its input. Use it to observe the step response, track error signals, or visualize any signal in your control system. In real systems, this corresponds to using an oscilloscope or data logger.',

  ctrl_saturation:
    'A saturation block limits the output to upper and lower bounds. When the input exceeds the upper limit, the output stays at the upper limit (and similarly for the lower limit). Saturation models real-world actuator limits (e.g., a motor can only apply so much torque, a valve can only open so far). Saturation can cause integrator windup in PID controllers.',

  ctrl_delay:
    'A time delay block introduces a pure transport delay: y(t) = x(t - T). In the Laplace domain: Y(s) = e^(-sT) \u00D7 X(s). Time delays are common in systems like conveyor belts, communication channels, and chemical processes. Delays are destabilizing \u2014 they reduce phase margin and make control design more challenging.',

  led:
    'A Light Emitting Diode (LED) converts electrical energy into light. Like a regular diode, current flows from anode (+) to cathode (\u2212). In analog circuits, an LED has a forward voltage drop of 1.8\u20133.3V depending on color (red \u2248 1.8V, blue/white \u2248 3.3V). Always use a current-limiting resistor! In digital circuits, an LED indicates the logic level: HIGH = ON, LOW = OFF. LEDs are used for status indicators, displays, communication (fiber optics), and lighting.',

  waveform_generator:
    'A function/waveform generator produces periodic signals of various shapes: sine, square, triangle, or sawtooth waves. Set the frequency, amplitude, offset, and duty cycle. In the simulator, connect the output terminals to your circuit just like a voltage source. The waveform generator is essential for testing amplifier frequency response, filter behavior, and driving time-varying circuits in transient analysis.',
};

export function getComponentDescription(type: ComponentType | string): string {
  return componentDescriptions[type] || 'No description available for this component type.';
}
