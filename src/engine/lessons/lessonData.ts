import type { CircuitState } from '../../types';
import {
  simpleVR,
  voltageDivider,
  seriesParallel,
  twoNodeCircuit,
  supernodeCircuit,
  wheatstoneBridge,
  bjtCommonEmitter,
  rcLowPass,
  rlcSeries,
  opampInverting,
  halfWaveRectifier,
  emitterFollower,
  mosfetCommonSource,
  amReceiver,
} from '../examples/prebuiltCircuits';

// ─── Step types ────────────────────────────────────────────

export type LessonStepType =
  | 'text'
  | 'load_circuit'
  | 'interact'
  | 'run_sim'
  | 'view_steps'
  | 'highlight'
  | 'quiz';

export interface LessonStep {
  type: LessonStepType;
  title: string;
  content: string;             // Markdown-ish text (rendered as paragraphs)
  circuitToLoad?: CircuitState;
  highlightTarget?: string;    // data-tutorial attribute to spotlight
  popText?: string;            // Pop text box to show alongside highlight
  requiredAction?: string;     // Human-readable description of what to do
  quizQuestion?: string;
  quizOptions?: string[];
  quizAnswer?: number;         // index into quizOptions
}

export interface Lesson {
  id: string;
  title: string;
  description: string;
  estimatedMinutes: number;
  domain?: 'analog' | 'digital' | 'controls';
  steps: LessonStep[];
}

// ─── Lessons ───────────────────────────────────────────────

export const lessons: Lesson[] = [
  // ══════════════════════════════════════════════════════════
  // Lesson 1: What is Electricity?
  // ══════════════════════════════════════════════════════════
  {
    id: 'what-is-electricity',
    title: 'What is Electricity?',
    description: 'Understand charge, current, voltage, and resistance from scratch using everyday analogies.',
    estimatedMinutes: 5,
    steps: [
      {
        type: 'text',
        title: 'The Water Analogy',
        content:
          'Imagine a system of water pipes connected to a pump. The pump pushes water through the pipes, and the water flows in a loop back to the pump. This is almost exactly how an electrical circuit works, and we will use this analogy throughout the course to build your intuition.\n\n' +
          'In this analogy, the pump is like a battery — it provides the "push" that makes things move. The water flowing through the pipes is like electric current — it is the actual movement of charges through a wire. The width of the pipes determines how easily water can flow, just like resistance in a wire determines how easily current can pass. A narrow pipe resists flow (high resistance), while a wide pipe allows flow easily (low resistance).\n\n' +
          'Keep this picture in your mind: a pump (battery) pushing water (current) through pipes of various widths (resistors). Almost every concept in electronics maps back to this simple image.',
      },
      {
        type: 'text',
        title: 'Charge and Current',
        content:
          'Everything in the universe is made of atoms, and atoms contain tiny particles called electrons that carry a negative electric charge. When electrons move through a material (like a copper wire), we call that movement "electric current." Current is simply the rate at which charge flows past a point — how many electrons per second are streaming by.\n\n' +
          'We measure current in Amperes (abbreviated A), often just called "amps." One amp means roughly 6.2 quintillion electrons flowing past a point every second — but do not worry about that huge number. In practice, most circuits you will encounter deal with milliamps (mA, one thousandth of an amp) or even microamps (uA, one millionth of an amp).\n\n' +
          'Here is an important convention: by historical accident, we define "conventional current" as flowing from positive (+) to negative (-), which is actually the opposite direction that electrons physically move. This can be confusing at first, but just remember: when we draw current arrows on a circuit diagram, they point from + to -.',
      },
      {
        type: 'text',
        title: 'Voltage: The "Pressure" Behind Current',
        content:
          'Going back to our water analogy, voltage is the water pressure. A pump creates a pressure difference between its output and input — one side is high pressure, the other is low pressure, and that difference is what drives the water to flow. Similarly, a battery creates a voltage difference between its positive and negative terminals, and that difference is what drives current through a circuit.\n\n' +
          'We measure voltage in Volts (abbreviated V). A standard AA battery provides 1.5V. A USB charger provides 5V. A wall outlet in the US provides about 120V. The higher the voltage, the more "push" the source provides, and (all else being equal) the more current will flow.\n\n' +
          'Crucially, voltage is always measured between two points. When we say "this point is at 5V," we really mean "this point is 5 volts higher than our chosen reference point." You cannot have voltage at a single point in isolation, just like you cannot have water pressure without comparing it to something.',
      },
      {
        type: 'text',
        title: 'Resistance and Ohms',
        content:
          'Resistance is how much a component opposes the flow of current. In our water analogy, it is the narrowness of the pipe — a thin pipe resists water flow, while a wide pipe allows it freely. We measure resistance in Ohms, symbolized by the Greek letter omega (the number followed by the symbol looks like: 100, 1k, 10k, etc.).\n\n' +
          'A resistor is a component specifically designed to have a known, fixed resistance. Resistors are everywhere in electronics — they limit current, divide voltages, and set operating points for other components. In real life, a 1k ohm (1000 ohm) resistor is a tiny cylinder with colored bands that indicate its value.\n\n' +
          'Materials have different natural resistances. Copper wire has extremely low resistance (essentially zero for our purposes), which is why we use it for wires. Rubber has extremely high resistance, which is why we use it for insulation. Resistors use special materials (like carbon or metal films) tuned to a precise resistance value.',
      },
      {
        type: 'text',
        title: 'What is a Circuit?',
        content:
          'A circuit is a closed loop that provides a complete path for current to flow. This is the single most important concept: current must have a complete loop to flow. If the loop is broken anywhere — a cut wire, an open switch, a disconnected component — current stops flowing entirely. Think of it like a circular water pipe system: if you cut the pipe anywhere, the water stops flowing everywhere.\n\n' +
          'Every circuit needs at least three things: a voltage source (like a battery) to provide the push, a load (like a resistor or a light bulb) that uses the electrical energy, and conducting paths (wires) to connect everything in a loop. The source pushes current out of its positive terminal, through the load, and back into its negative terminal.\n\n' +
          'When a circuit loop is complete and current can flow, we say the circuit is "closed." When the loop is broken, we say the circuit is "open." A light switch on your wall is simply a device that opens and closes a circuit — when the switch is on, the circuit is closed and current flows through the bulb. When the switch is off, the circuit is open and no current flows.',
      },
      {
        type: 'text',
        title: 'Ground: The Reference Point',
        content:
          'Remember how we said voltage is always measured between two points? In order to avoid constantly specifying "the voltage between point A and point B," engineers pick one point in the circuit and call it "ground" (abbreviated GND). Ground is defined as 0 volts, and every other voltage in the circuit is measured relative to it.\n\n' +
          'Think of ground like sea level for altitude. When we say a mountain is 3000 meters tall, we mean 3000 meters above sea level. Similarly, when we say a node is at 5V, we mean 5 volts above ground. Ground is just a reference — it does not mean the wire is physically connected to the earth (although in some systems it is).\n\n' +
          'In circuit diagrams, you will see the ground symbol as a triangle of horizontal lines. Typically, the negative terminal of the battery is connected to ground, making it 0V, and the positive terminal is at whatever the battery voltage is. This convention makes it easy to talk about voltages at different points in the circuit.',
      },
      {
        type: 'quiz',
        title: 'Electricity Basics Quiz',
        content: 'Let us check your understanding of the basic concepts we just covered.',
        quizQuestion: 'In the water analogy for electronics, what does water pressure correspond to?',
        quizOptions: ['Current', 'Voltage', 'Resistance', 'Ground'],
        quizAnswer: 1,
      },
    ],
  },

  // ══════════════════════════════════════════════════════════
  // Lesson 2: Your First Circuit
  // ══════════════════════════════════════════════════════════
  {
    id: 'first-circuit',
    title: 'Your First Circuit',
    description: 'Build and simulate a simple resistor circuit. Learn what each component does and how to read simulation results.',
    estimatedMinutes: 5,
    steps: [
      {
        type: 'text',
        title: 'Building a Circuit Step by Step',
        content:
          'Now that you understand the basic concepts, let us build an actual circuit. We are going to start with the simplest possible circuit: a battery connected to a single resistor. Even though it looks trivial, this circuit demonstrates every fundamental principle we just learned.\n\n' +
          'Here is what we need: a voltage source (our "battery") set to 5 volts, a resistor set to 1000 ohms (1k ohm), wires to connect them, and a ground reference so we know where 0V is. The voltage source pushes current through the resistor, and the resistor limits how much current flows. That is it — the simplest complete circuit.',
      },
      {
        type: 'load_circuit',
        title: 'Loading the Circuit',
        content:
          'Here is your first circuit, now loaded into the simulator. Take a moment to look at the schematic. You can see V1 (the voltage source) on the left, set to 5V. On the right is R1 (the resistor), set to 1000 ohms. Wires connect the positive terminal of V1 through R1 and back to the negative terminal of V1. A ground symbol marks the 0V reference point.\n\n' +
          'Notice how the circuit forms a complete loop — current can flow from V1\'s positive terminal, through the wire, through R1, through more wire, and back to V1\'s negative terminal. This closed loop is what makes it a working circuit. If you were to remove any wire or component, the loop would break and no current would flow.',
        circuitToLoad: simpleVR,
      },
      {
        type: 'text',
        title: 'Understanding Each Component',
        content:
          'Let us look at each component in detail. V1 is the voltage source — think of it as an ideal battery that always maintains exactly 5V between its terminals, no matter how much current is drawn. Its positive terminal (marked +) is at a higher voltage than its negative terminal. The negative terminal is connected to ground, so it is at 0V, and the positive terminal is at 5V.\n\n' +
          'R1 is the resistor — it opposes current flow and converts electrical energy into heat. In this circuit, it is the only thing limiting how much current flows. Without the resistor, you would have a "short circuit" — a direct connection from + to - with no resistance, which would mean infinite current (and in real life, sparks, melting wires, or a dead battery).\n\n' +
          'The ground symbol is not a physical component — it is a label that tells the simulator (and us) where 0V is. Every circuit needs at least one ground reference so that all voltages have a meaningful value.',
      },
      {
        type: 'highlight',
        title: 'Run the Simulation',
        content:
          'Now let us see this circuit in action. Click on the Simulate tab and run the simulation. The simulator will calculate the exact voltage at every node and the current through every component. For a circuit this simple, you could do the math in your head: current = voltage / resistance = 5V / 1000 ohms = 0.005A = 5mA. But the simulator will confirm this and show you the step-by-step solution.',
        highlightTarget: 'sim-tab',
        popText: 'Click "Simulate" then "Run Simulation" to solve this circuit!',
      },
      {
        type: 'text',
        title: 'Reading the Simulation Results',
        content:
          'After running the simulation, you will see several pieces of information. Node voltages tell you the voltage at each connection point in the circuit — you should see 5V at the node connected to V1\'s positive terminal, and 0V at the ground node. Branch currents tell you how much current flows through each component — you should see 5mA (0.005A) through both V1 and R1.\n\n' +
          'The Solution Steps tab is especially valuable. It shows you how the simulator solved the circuit, step by step, using the same techniques you would use by hand. For this simple circuit, the steps are straightforward: identify the nodes, note that V1 forces one node to 5V, apply Ohm\'s law to find the current through R1, and done.\n\n' +
          'Notice that the current through V1 and R1 is the same (5mA). This makes sense — it is a single loop, so the same current flows through every part of the loop, just like water in a single pipe loop flows at the same rate everywhere.',
      },
      {
        type: 'text',
        title: 'Open vs Closed Circuits',
        content:
          'What happens if we break the circuit? If you were to disconnect one of the wires (opening the circuit), current would immediately stop flowing everywhere. The voltage source would still try to push, but with no complete path, no charges can move. This is exactly like turning off a light switch — the switch creates a gap in the circuit.\n\n' +
          'In a closed circuit (like the one you just simulated), current flows continuously. Energy is transferred from the source to the load. In our circuit, V1 is providing 5V x 5mA = 25 milliwatts (mW) of power, and R1 is absorbing that same 25mW as heat. Energy is conserved — everything the source provides, the load consumes.\n\n' +
          'This concept — that a circuit must be a closed loop for anything to happen — is so fundamental that it will come up again and again throughout these lessons.',
      },
      {
        type: 'quiz',
        title: 'First Circuit Quiz',
        content: 'Based on the circuit we just built and simulated, answer this question.',
        quizQuestion: 'If we changed R1 to 500 ohms (keeping V1 = 5V), what would the current be?',
        quizOptions: ['5 mA', '10 mA', '2.5 mA', '1 mA'],
        quizAnswer: 1,
      },
    ],
  },

  // ══════════════════════════════════════════════════════════
  // Lesson 3: Ohm's Law
  // ══════════════════════════════════════════════════════════
  {
    id: 'ohms-law',
    title: "Ohm's Law",
    description: 'The most important equation in electronics: V = IR. Learn it through intuition, then apply it to a voltage divider.',
    estimatedMinutes: 6,
    steps: [
      {
        type: 'text',
        title: 'What Happens When You Turn Up the Pressure?',
        content:
          'Let us start with a thought experiment. You have the simple circuit from the last lesson: a battery and a resistor. What happens if you increase the battery voltage from 5V to 10V? Intuitively, you are increasing the "push" — more pressure means more flow. So the current should increase. And it does — it doubles, from 5mA to 10mA.\n\n' +
          'Now, what happens if you keep the voltage at 5V but double the resistance from 1k to 2k ohms? You are making the pipe narrower — harder to push current through. So the current should decrease. And it does — it halves, from 5mA to 2.5mA.\n\n' +
          'These two observations capture the entire essence of Ohm\'s Law: more voltage means more current, and more resistance means less current. The relationship is beautifully simple and linear.',
      },
      {
        type: 'text',
        title: "Ohm's Law: V = IR",
        content:
          'The formal statement of Ohm\'s Law is: **V = I x R**. This says that the voltage across a resistor equals the current through it multiplied by its resistance. It is the most fundamental equation in circuit analysis, and you will use it in virtually every circuit problem you encounter.\n\n' +
          '**The Three Forms of Ohm\'s Law:**\n\n' +
          '- **V = I x R** — find voltage when you know current and resistance\n\n' +
          '- **I = V / R** — find current when you know voltage and resistance\n\n' +
          '- **R = V / I** — find resistance when you know voltage and current\n\n' +
          'Let us break down each variable. V is the voltage across the resistor, measured in Volts. I is the current flowing through the resistor, measured in Amperes. R is the resistance value, measured in Ohms. Memorize these three forms — you will use all of them constantly.',
      },
      {
        type: 'text',
        title: 'Practical Intuition for V = IR',
        content:
          'Here are some practical examples to cement your intuition. A typical LED needs about 20mA of current and has about 2V across it. If your battery is 5V, you need a resistor to drop the remaining 3V while passing 20mA. Using R = V/I: R = 3V / 0.020A = 150 ohms. That is why LED circuits always have a resistor — it limits the current to a safe level.\n\n' +
          'A typical USB port provides 5V and can deliver up to 500mA. Using R = V/I: that means your device must present at least R = 5V / 0.5A = 10 ohms of resistance. If the resistance were lower, the USB port would try to deliver too much current and its protection circuitry would shut it down.\n\n' +
          'When working with Ohm\'s Law, pay attention to units. If resistance is in kilohms (k ohm), the current will be in milliamps (mA) when voltage is in volts. This shortcut saves a lot of zeros: 5V / 1k = 5mA.',
      },
      {
        type: 'load_circuit',
        title: 'The Voltage Divider',
        content:
          'Now let us apply Ohm\'s Law to a practical circuit: the voltage divider. This circuit has two resistors in series (R1 = 1k ohm and R2 = 2k ohm) connected across a 10V source.\n\n' +
          '**Voltage Divider Formula:** Vout = Vin x R2 / (R1 + R2)\n\n' +
          'Plugging in: Vout = 10V x 2000 / (1000 + 2000) = 10V x 2/3 = **6.67V**. This makes intuitive sense — R2 is twice as big as R1, so it gets twice as much of the voltage drop.\n\n' +
          '**Power Formula:** P = V x I = I^2 x R = V^2 / R\n\n' +
          'Voltage dividers are one of the most common sub-circuits in all of electronics. They are used to scale down voltages, create reference voltages, and bias transistors.',
        circuitToLoad: voltageDivider,
      },
      {
        type: 'highlight',
        title: 'Simulate and Verify',
        content:
          'Run the simulation and check the results against our hand calculation. You should see Vout at approximately 6.67V. Also look at the Solution Steps tab — it will show you how to solve this using nodal analysis (KCL), which is the general-purpose technique for any circuit. For now, just notice that the step-by-step solution arrives at the same answer as our simple voltage divider formula.',
        highlightTarget: 'sim-tab',
        popText: 'Run the simulation to see the step-by-step solution!',
      },
      {
        type: 'text',
        title: 'Why Voltage Dividers Matter',
        content:
          'The voltage divider demonstrates a key insight: in a series circuit, the voltage "divides" proportionally across the resistors. The larger resistor gets the larger share of the voltage, and the smaller resistor gets a smaller share. This is a direct consequence of Ohm\'s Law — since the same current flows through both resistors (they are in series), V = IR means the resistor with bigger R gets bigger V.\n\n' +
          'In practice, voltage dividers show up everywhere. Sensor circuits use them to convert resistance changes (from a thermistor or photoresistor) into voltage changes that a microcontroller can read. Audio circuits use them as volume controls (a potentiometer is just an adjustable voltage divider). Feedback networks in amplifiers are voltage dividers.\n\n' +
          'One important limitation: a voltage divider only works correctly when very little current is drawn from the output node. If you connect a heavy load, it changes the effective resistance and the output voltage drops. We will explore this more when we learn about Thevenin equivalents.',
      },
      {
        type: 'quiz',
        title: "Ohm's Law Quiz",
        content: 'Test your understanding of Ohm\'s Law and voltage dividers.',
        quizQuestion: 'In a voltage divider with Vin = 12V, R1 = 3k ohm, R2 = 1k ohm, what is Vout?',
        quizOptions: ['3V', '4V', '6V', '9V'],
        quizAnswer: 0,
      },
    ],
  },

  // ══════════════════════════════════════════════════════════
  // Lesson 4: Series & Parallel
  // ══════════════════════════════════════════════════════════
  {
    id: 'series-parallel',
    title: 'Series & Parallel Circuits',
    description: 'Understand how components combine in series and parallel, and predict circuit behavior using simple rules.',
    estimatedMinutes: 6,
    steps: [
      {
        type: 'text',
        title: 'Series: The Single Road',
        content:
          'Imagine a single road with no intersections or alternate routes. Every car that enters one end must travel the entire road and exit at the other end. There is no way to take a shortcut or split off. This is exactly how series components work — they are connected end-to-end in a single path, and the same current must flow through every one of them.\n\n' +
          '**Series Resistance:** R_total = R1 + R2 + R3 + ...\n\n' +
          'This makes intuitive sense — putting narrow pipes end-to-end makes an even narrower total path. Each resistor adds its own resistance.\n\n' +
          '**Key Property:** Same current through all series components. Voltage divides proportionally: V_k = I x R_k. The voltage drops add up to the total source voltage (KVL).',
      },
      {
        type: 'text',
        title: 'Parallel: The Fork in the Road',
        content:
          'Now imagine a road that splits into two (or more) parallel lanes. Cars can take either lane, and the total number of cars per minute is the sum of cars in all lanes. This is how parallel components work — they are connected between the same two nodes, providing multiple paths for current.\n\n' +
          '**Parallel Resistance:** 1/R_total = 1/R1 + 1/R2 + ...\n\n' +
          '**Two-Resistor Shortcut:** R_total = (R1 x R2) / (R1 + R2)\n\n' +
          'The total resistance is always less than the smallest individual resistor. Adding more paths always makes it easier for current to flow.\n\n' +
          '**Key Property:** Same voltage across all parallel components. Current divides: I_k = V / R_k. The branch currents add up to the total current (KCL).\n\n' +
          '**Series vs Parallel Summary:** Series — same current, voltage divides. Parallel — same voltage, current divides.',
      },
      {
        type: 'text',
        title: 'Deriving the Formulas from Intuition',
        content:
          'Let us see why these formulas work. For series resistors: the same current I flows through each one. By Ohm\'s Law, V1 = I x R1, V2 = I x R2, and so on. The total voltage is V_total = V1 + V2 = I x R1 + I x R2 = I x (R1 + R2). Since V_total = I x R_total, we get R_total = R1 + R2. Simple addition.\n\n' +
          'For parallel resistors: the same voltage V appears across each one. By Ohm\'s Law, I1 = V / R1, I2 = V / R2. The total current is I_total = I1 + I2 = V / R1 + V / R2 = V x (1/R1 + 1/R2). Since I_total = V / R_total, we get 1/R_total = 1/R1 + 1/R2. This is why parallel resistance uses the reciprocal formula.\n\n' +
          'Notice that the formulas are not arbitrary — they follow directly from Ohm\'s Law plus the physical constraints (same current in series, same voltage in parallel). If you forget a formula, you can always re-derive it from these first principles.',
      },
      {
        type: 'load_circuit',
        title: 'A Series-Parallel Circuit',
        content:
          'This circuit combines both series and parallel connections. R1 (100 ohm) is in series with the parallel combination of R2 (200 ohm) and R3 (300 ohm). The source is 12V. Let us analyze it step by step.\n\n' +
          'First, find the parallel combination: R_parallel = (200 x 300) / (200 + 300) = 60000 / 500 = 120 ohm. Next, add the series resistance: R_total = R1 + R_parallel = 100 + 120 = 220 ohm. Now find total current: I_total = 12V / 220 ohm = 54.5mA. This current flows through R1 and then splits between R2 and R3.\n\n' +
          'The voltage across R1 is: V_R1 = 54.5mA x 100 = 5.45V. The voltage across the parallel combination is: V_parallel = 12V - 5.45V = 6.55V. Current through R2: 6.55V / 200 = 32.7mA. Current through R3: 6.55V / 300 = 21.8mA. Check: 32.7 + 21.8 = 54.5mA — it all adds up.',
        circuitToLoad: seriesParallel,
      },
      {
        type: 'highlight',
        title: 'Simulate and Verify',
        content:
          'Run the simulation to check our hand calculations. Verify that the total current matches approximately 54.5mA, and that the current splits between R2 and R3 as predicted. The Solution Steps will show you how nodal analysis handles this circuit — it sets up equations at each node and solves them simultaneously, arriving at the same answer.',
        highlightTarget: 'sim-tab',
        popText: 'Simulate to check your series-parallel calculation!',
      },
      {
        type: 'interact',
        title: 'Experiment: Change Values and Predict',
        content:
          'Try changing the resistor values and predicting what will happen before you simulate. For example: what if R2 and R3 are both 200 ohm? The parallel combination would be 100 ohm (two equal resistors in parallel give half the resistance). R_total would be 100 + 100 = 200 ohm, and I_total = 12V / 200 = 60mA.\n\n' +
          'What if R3 is much larger, say 10k ohm? Then almost all current would flow through R2 (the "easier" path), and R3 would barely matter. The parallel combination would be approximately equal to R2 alone. This is a useful rule of thumb: in parallel, if one resistor is 10x or more larger than another, the larger one can often be ignored.\n\n' +
          'Click on a component and modify its value, then re-simulate to see if your prediction was correct. Building this "predict first, then verify" habit is the fastest way to develop circuit intuition.',
        requiredAction: 'Click on a resistor to change its value, then re-run the simulation',
      },
      {
        type: 'quiz',
        title: 'Series & Parallel Quiz',
        content: 'Test your understanding of series and parallel resistance.',
        quizQuestion: 'Two 100 ohm resistors in parallel have a total resistance of:',
        quizOptions: ['200 ohm', '100 ohm', '50 ohm', '25 ohm'],
        quizAnswer: 2,
      },
    ],
  },

  // ══════════════════════════════════════════════════════════
  // Lesson 5: KVL & KCL
  // ══════════════════════════════════════════════════════════
  {
    id: 'kvl-kcl',
    title: 'KVL & KCL',
    description: "Kirchhoff's Voltage and Current Laws — the two fundamental rules that govern every circuit.",
    estimatedMinutes: 7,
    steps: [
      {
        type: 'text',
        title: "Kirchhoff's Current Law (KCL): Traffic at Intersections",
        content:
          'Imagine a busy intersection where three roads meet. Cars drive in on some roads and out on others. At any given moment, the number of cars arriving at the intersection must equal the number leaving — cars do not just appear or vanish at the intersection. This is Kirchhoff\'s Current Law (KCL): the sum of all currents entering a node must equal the sum of all currents leaving it.\n\n' +
          'Formally, we write it as: the sum of all currents at a node equals zero (using the convention that currents leaving are positive and currents entering are negative, or vice versa). This is really just conservation of charge — electric charge cannot be created or destroyed, and it cannot pile up at a single point.\n\n' +
          'For example, if 5mA enters a node from one wire, and 3mA leaves through a second wire, then exactly 2mA must leave through the third wire. The numbers always balance. KCL is the reason series components carry the same current — with only two wires at each connection point, what goes in must come out.',
      },
      {
        type: 'text',
        title: "Kirchhoff's Voltage Law (KVL): Walking in a Circle",
        content:
          'Imagine hiking in a loop trail that goes up a mountain and comes back down. No matter which path you take, if you end up back where you started, your total elevation change is zero — what you gained going up, you lost coming down. This is Kirchhoff\'s Voltage Law (KVL): the sum of all voltage rises and drops around any closed loop in a circuit equals zero.\n\n' +
          'KVL is conservation of energy in action. A battery provides a voltage rise (like climbing uphill), and resistors cause voltage drops (like going downhill). If a 10V battery drives current through a series loop of two resistors, those two resistors must drop a combined 10V — no more, no less.\n\n' +
          'You can apply KVL to any closed loop in a circuit, and the equation will always balance. In a complex circuit with many loops, KVL gives you one equation per loop. Combined with KCL (one equation per node), you get enough equations to solve for every unknown voltage and current in the circuit.',
      },
      {
        type: 'load_circuit',
        title: 'A Two-Node Circuit',
        content:
          'This circuit has a 10V voltage source, two resistors (R1 = 2k ohm and R2 = 4k ohm), and a 2mA current source. It has two essential nodes (connection points with three or more wires) plus the ground node. This means there are unknown voltages to solve for, and we will use KCL to find them.\n\n' +
          'The voltage source V1 forces one node to be at 10V (since its negative terminal is at ground, its positive terminal must be at 10V). The current source I1 injects 2mA into one of the nodes. The resistors connect the nodes and carry currents determined by the voltage differences across them.\n\n' +
          'When you run the simulation, the solver will apply KCL at each unknown node: it writes an equation saying "all the currents at this node sum to zero," expresses each current in terms of node voltages using Ohm\'s Law, and then solves the resulting system of equations.',
        circuitToLoad: twoNodeCircuit,
      },
      {
        type: 'highlight',
        title: 'Watch the Step-by-Step Solution',
        content:
          'Run the simulation and pay close attention to the Solution Steps. You will see the solver identify nodes, assign variables to unknown voltages, write KCL equations at each node, and solve the resulting algebra. Each KCL equation follows the pattern: sum of currents leaving the node through resistors plus any current source contributions equals zero.\n\n' +
          'For instance, at the node where R1 and R2 connect, the KCL equation says: current through R1 (from this node toward V1) plus current through R2 (from this node toward ground) plus current from I1 must all sum to zero. Each resistor current is expressed using Ohm\'s Law: I = (V_node - V_other_node) / R.',
        highlightTarget: 'sim-tab',
        popText: 'The step solver will walk through KCL at each node!',
      },
      {
        type: 'interact',
        title: 'Mark the Unknowns',
        content:
          'Use the "Mark ?" button in the toolbar to place unknown markers on nodes you want to solve for. This is a helpful visualization technique — it forces you to identify which voltages are unknown before diving into the math. The simulator already does this automatically, but placing the markers yourself helps build understanding.\n\n' +
          'In this circuit, the only truly unknown node voltage is at the junction where R1, R2, and I1 meet. V1 already tells us its positive terminal is at 10V, and ground is 0V. So there is exactly one unknown, and KCL at that node gives us exactly one equation to solve it.\n\n' +
          'As circuits get more complex, you will have more unknown nodes, and you will need more KCL equations — one per unknown. The systematic approach is always the same: identify unknowns, write KCL at each unknown node, solve the system of equations.',
        requiredAction: 'Click "Mark ?" in the toolbar, then click a node on the schematic',
      },
      {
        type: 'text',
        title: 'Putting KVL and KCL Together',
        content:
          'KVL and KCL are the two pillars of circuit analysis. Together, they are sufficient to solve any linear circuit, no matter how complex.\n\n' +
          '**Nodal Analysis Procedure (Systematic Solving Method):**\n\n' +
          '**Step 1:** Pick a ground node (usually the negative terminal of the main source)\n\n' +
          '**Step 2:** Label all other nodes with voltage variables (V1, V2, ...)\n\n' +
          '**Step 3:** If a voltage source connects a node to ground, that node\'s voltage is known immediately\n\n' +
          '**Step 4:** At each remaining unknown node, write a KCL equation: sum of currents leaving = 0, where each resistor current = (V_this - V_other) / R\n\n' +
          '**Step 5:** Solve the resulting system of equations (substitution or matrix methods)\n\n' +
          '**Step 6:** Use Ohm\'s Law to find branch currents: I = (V_a - V_b) / R\n\n' +
          'This procedure works for any linear circuit. The simulator follows exactly this algorithm, and the Solution Steps show you each stage.',
      },
      {
        type: 'quiz',
        title: 'KCL Quiz',
        content: 'Apply Kirchhoff\'s Current Law to solve this problem.',
        quizQuestion: 'If 3mA enters a node from one wire, and 1mA leaves through a resistor, how much current leaves through the other branch?',
        quizOptions: ['1 mA', '2 mA', '3 mA', '4 mA'],
        quizAnswer: 1,
      },
    ],
  },

  // ══════════════════════════════════════════════════════════
  // Lesson 6: Capacitors & Inductors
  // ══════════════════════════════════════════════════════════
  {
    id: 'capacitors-inductors',
    title: 'Capacitors & Inductors',
    description: 'Components that store energy and change behavior with frequency. Learn RC circuits and time constants.',
    estimatedMinutes: 7,
    steps: [
      {
        type: 'text',
        title: 'Capacitors: The Water Tank',
        content:
          'So far, all our components have been resistors — they oppose current and dissipate energy as heat. Now we introduce the capacitor, which does something fundamentally different: it stores energy. Think of a capacitor as a water tank connected to a pipe. When water flows in, the tank fills up and the water level (voltage) rises. When you stop pushing water, the tank holds its level. If you then open a drain, the water flows back out.\n\n' +
          'Physically, a capacitor is two conductive plates separated by an insulating gap. When you apply a voltage, charge accumulates on the plates — positive charge on one side, negative on the other. The capacitor "stores" this charge, and the voltage across it is proportional to the stored charge: V = Q / C, where Q is charge and C is capacitance (measured in Farads, abbreviated F).\n\n' +
          'The key property of a capacitor is that it resists changes in voltage. It takes time to charge a capacitor (build up voltage) and time to discharge it (release voltage). You cannot instantly change the voltage across a capacitor — it would require infinite current. This makes capacitors essential for filtering, timing, and energy storage.',
      },
      {
        type: 'text',
        title: 'Inductors: The Heavy Flywheel',
        content:
          'An inductor is the magnetic counterpart to a capacitor. While a capacitor stores energy in an electric field, an inductor stores energy in a magnetic field. Think of an inductor as a heavy flywheel: it resists changes in its rate of spinning (current). Once current is flowing through an inductor, it "wants" to keep flowing. And when no current is flowing, it resists starting.\n\n' +
          'Physically, an inductor is a coil of wire. When current flows through the coil, it creates a magnetic field. If you try to change the current, the magnetic field resists the change by inducing a voltage (this is Faraday\'s law of electromagnetic induction). The voltage across an inductor is proportional to the rate of change of current: V = L x dI/dt, where L is inductance measured in Henrys (H).\n\n' +
          'The key property of an inductor is that it resists changes in current — the exact opposite of a capacitor, which resists changes in voltage. You cannot instantly change the current through an inductor — it would require infinite voltage. Inductors are used in power supplies, filters, radio tuners, and transformers.',
      },
      {
        type: 'text',
        title: 'DC vs AC Behavior',
        content:
          'Capacitors and inductors behave very differently depending on whether the circuit has DC (constant voltage) or AC (alternating voltage). Understanding this difference is crucial.\n\n' +
          'For DC (after the circuit has been on for a while): a capacitor acts like an open circuit — it charges up to the source voltage and then no more current flows (the tank is full). An inductor acts like a short circuit (just a wire) — once the current is steady, there is no change in current, so no voltage drop across the inductor.\n\n' +
          'For AC: a capacitor passes AC signals because the alternating voltage keeps charging and discharging it, so current flows continuously. Higher frequencies flow through more easily. An inductor blocks AC signals because the constantly changing current creates a voltage that opposes the change. Higher frequencies are blocked more effectively. These properties make capacitors and inductors perfect for building frequency filters.',
      },
      {
        type: 'text',
        title: 'Time Constants and RC Circuits',
        content:
          'When you connect a resistor and capacitor in series (an RC circuit), the capacitor charges or discharges over time with an exponential curve. The speed of this process is governed by the "time constant," denoted by the Greek letter tau: tau = R x C.\n\n' +
          '**Time Constant:** tau = R x C\n\n' +
          '**Charging:** V(t) = V_final x (1 - e^(-t/tau))\n\n' +
          '**Discharging:** V(t) = V_initial x e^(-t/tau)\n\n' +
          '**Key Milestones:** 1*tau → 63%, 2*tau → 86%, 3*tau → 95%, 5*tau → 99%\n\n' +
          'For example, with R = 1k and C = 1uF: tau = 1000 x 0.000001 = 1 millisecond. This timing behavior is used everywhere: camera flashes, touch screens, audio equalizers, and debounce circuits. The RC time constant is one of the most useful quantities in practical electronics.',
      },
      {
        type: 'load_circuit',
        title: 'RC Low-Pass Filter',
        content:
          'This circuit is an RC low-pass filter: V1 drives R1 (1k ohm) in series with C1 (1uF). The output voltage is taken across the capacitor.\n\n' +
          '**Cutoff Frequency:** f_c = 1 / (2*pi*R*C)\n\n' +
          'For this circuit: f_c = 1 / (2 x 3.14159 x 1000 x 0.000001) = **159 Hz**\n\n' +
          '**Capacitive Reactance:** X_c = 1 / (2*pi*f*C) — impedance of a capacitor at frequency f\n\n' +
          '**Gain at any frequency:** |H(f)| = 1 / sqrt(1 + (f/f_c)^2)\n\n' +
          '- Below f_c: signals pass with little attenuation (gain near 1)\n\n' +
          '- At f_c: gain = 0.707 (-3 dB)\n\n' +
          '- Above f_c: gain rolls off at -20 dB/decade\n\n' +
          'The source here is 1000 Hz (above cutoff), so the output will be significantly attenuated.',
        circuitToLoad: rcLowPass,
      },
      {
        type: 'highlight',
        title: 'Simulate the RC Filter',
        content:
          'Run the simulation to see how the RC filter behaves. The simulator will compute the output voltage considering the frequency of the source. Since the source frequency (1000 Hz) is well above the cutoff frequency (159 Hz), the output will be significantly attenuated. Try changing the frequency in V1\'s properties — a lower frequency should give a higher output voltage, and a higher frequency should give an even lower output.',
        highlightTarget: 'sim-tab',
        popText: 'Simulate to see how the RC filter affects the signal!',
      },
      {
        type: 'quiz',
        title: 'Capacitors & Inductors Quiz',
        content: 'Test your understanding of capacitor and inductor behavior.',
        quizQuestion: 'After a long time with a constant DC voltage applied, a capacitor behaves like:',
        quizOptions: ['A short circuit (wire)', 'An open circuit (gap)', 'A resistor', 'A voltage source'],
        quizAnswer: 1,
      },
    ],
  },

  // ══════════════════════════════════════════════════════════
  // Lesson 7: Supernodes
  // ══════════════════════════════════════════════════════════
  {
    id: 'supernodes',
    title: 'Supernodes & Voltage Sources',
    description: 'What happens when a voltage source connects two unknown nodes, and how the supernode technique solves it.',
    estimatedMinutes: 5,
    steps: [
      {
        type: 'text',
        title: 'The Problem with Voltage Sources Between Unknown Nodes',
        content:
          'In our standard nodal analysis procedure, we write KCL at each unknown node, expressing currents through resistors using Ohm\'s Law. But what happens when a voltage source connects two nodes that are both unknown? We have a problem: we know the voltage difference between the two nodes (it equals the source voltage), but we do not know the current through the voltage source — an ideal voltage source can carry any current needed to maintain its voltage.\n\n' +
          'When a voltage source connects a node to ground, there is no issue — we simply know that node\'s voltage immediately (it equals the source voltage). But when neither end of the source is grounded, we cannot directly write KCL at either node because one of the currents (through the voltage source) is unknown and cannot be expressed in terms of node voltages using Ohm\'s Law.\n\n' +
          'This is where the supernode technique comes in. It is an elegant way to handle this situation without introducing additional unknown variables.',
      },
      {
        type: 'text',
        title: 'The Supernode Technique',
        content:
          'The idea is simple: instead of writing KCL at each node separately, we draw a bubble around both nodes connected by the voltage source and treat them as a single "supernode." We then write a combined KCL for the entire boundary of this supernode — summing all currents that enter or leave the bubble.\n\n' +
          'This gives us one equation (the combined KCL). But we have two unknowns (the voltages at the two nodes). So we need a second equation, and we get it for free: the voltage difference between the two nodes equals the voltage source value. If V_source connects node A (+) to node B (-), then V_A - V_B = V_source.\n\n' +
          'So for a supernode, we always get two equations: (1) the voltage constraint (V_A - V_B = V_source) and (2) the combined KCL, where we sum all currents crossing the supernode boundary through resistors (we deliberately exclude the voltage source current, since that is the unknown we are avoiding). These two equations, combined with KCL at any other nodes, give us enough equations to solve the full circuit.',
      },
      {
        type: 'load_circuit',
        title: 'Supernode Circuit',
        content:
          'This circuit demonstrates the supernode concept. A current source I1 (10mA) provides current to the circuit. A voltage source V1 (5V) connects two non-ground nodes — this creates the supernode. R1 (1k ohm) and R2 (2k ohm) connect these nodes to ground.\n\n' +
          'Without the supernode technique, we would be stuck trying to write KCL at each node individually. But with it, we draw a supernode around both nodes connected by V1 and write: (1) Voltage constraint: V_A - V_B = 5V (where A is the positive end). (2) Combined KCL: current through R1 (V_A / 1000) plus current through R2 (V_B / 2000) equals 10mA (the current from I1 entering the supernode).\n\n' +
          'Solving these two equations simultaneously gives us both node voltages.',
        circuitToLoad: supernodeCircuit,
      },
      {
        type: 'highlight',
        title: 'See the Supernode in the Solution Steps',
        content:
          'Run the simulation and examine the Solution Steps carefully. The solver will identify the supernode, show the voltage constraint equation, write the combined KCL equation, and solve the system. Look for the "Supernode Analysis" step — it makes the technique concrete by showing you exactly which currents cross the supernode boundary and which are excluded.',
        highlightTarget: 'sim-tab',
        popText: 'Look for the "Supernode Analysis" step in the solution!',
      },
      {
        type: 'text',
        title: 'When Supernodes Arise in Practice',
        content:
          'Supernodes come up more often than you might think. Any time a voltage source is not connected to ground, you need the supernode technique. This happens in circuits with multiple voltage sources, floating voltage sources, or dependent voltage sources.\n\n' +
          'A common example is a circuit with two batteries: one connected to ground (easy — it directly sets a node voltage) and another connected between two internal nodes (requires a supernode). Another example is in op-amp circuits, where the op-amp\'s output acts like a voltage source between its output node and ground, but controlled voltage sources between non-ground nodes create supernodes.\n\n' +
          'The key insight is that the supernode technique is not really a separate method — it is just a clever way to apply KCL when a voltage source makes the standard approach inconvenient. The physics is the same; only the bookkeeping changes.',
      },
      {
        type: 'quiz',
        title: 'Supernode Quiz',
        content: 'Test your understanding of the supernode technique.',
        quizQuestion: 'If V_source = 5V connects node A (+) and node B (-), and we define a supernode, which equation is always true?',
        quizOptions: ['V_A + V_B = 5', 'V_A - V_B = 5', 'V_A = 5', 'V_B = 5'],
        quizAnswer: 1,
      },
    ],
  },

  // ══════════════════════════════════════════════════════════
  // Lesson 8: Thevenin Equivalents
  // ══════════════════════════════════════════════════════════
  {
    id: 'thevenin',
    title: 'Thevenin Equivalents',
    description: 'Simplify any linear circuit down to a single voltage source and a single resistor.',
    estimatedMinutes: 6,
    steps: [
      {
        type: 'text',
        title: "Thevenin's Theorem: The Big Idea",
        content:
          'Imagine you have a complicated circuit with many resistors, voltage sources, and current sources, and you want to know what happens when you connect a load to two specific terminals. Thevenin\'s theorem says something remarkable: from the perspective of those two terminals, the entire complicated circuit behaves identically to a single voltage source (called Vth) in series with a single resistor (called Rth).\n\n' +
          'This means you can replace the entire circuit with just Vth and Rth, and anything you connect to the terminals will see exactly the same voltage and current as it would from the original circuit. This simplification is incredibly powerful — it reduces complex analysis to a trivial voltage divider problem.\n\n' +
          'Thevenin\'s theorem applies to any linear circuit (one containing only resistors, independent sources, and linear dependent sources). It does not matter how many components the original circuit has — the equivalent at any two terminals is always just one voltage source and one resistor.',
      },
      {
        type: 'text',
        title: 'Finding Vth and Rth',
        content:
          'To find the Thevenin equivalent, you need two quantities: **Vth** (Thevenin voltage) and **Rth** (Thevenin resistance).\n\n' +
          '**Method 1 — Voc/Isc Method:**\n\n' +
          '**Step 1:** Leave terminals open. Calculate voltage across them → **Vth = Voc**\n\n' +
          '**Step 2:** Short the terminals. Calculate short-circuit current → **Isc**\n\n' +
          '**Step 3:** **Rth = Vth / Isc**\n\n' +
          '**Method 2 — Source Deactivation:**\n\n' +
          '**Step 1:** Find Voc (same as Method 1)\n\n' +
          '**Step 2:** Turn off all independent sources (voltage sources → short circuit, current sources → open circuit)\n\n' +
          '**Step 3:** Calculate equivalent resistance looking into the terminals → **Rth**\n\n' +
          '**Maximum Power Transfer:** P_max occurs when R_load = Rth, delivering P = Vth^2 / (4*Rth)',
      },
      {
        type: 'load_circuit',
        title: 'Wheatstone Bridge',
        content:
          'This is a Wheatstone bridge — a classic circuit often used to demonstrate Thevenin analysis. It has a 10V source and four resistors (R1=1k, R2=2k, R3=1.5k, R4=3k) arranged in a diamond/bridge configuration. The Wheatstone bridge is used in practice for precision measurements of resistance, strain gauges, and temperature sensors.\n\n' +
          'Finding the Thevenin equivalent across the middle nodes (between R1-R2 junction and R3-R4 junction) is a classic exercise. The open-circuit voltage depends on how the bridge is balanced — if R1/R2 = R3/R4, the bridge is balanced and Vth = 0. If the ratios are unequal (as in this circuit), there is a nonzero Thevenin voltage.\n\n' +
          'For this bridge: the voltage at the R1-R2 junction is 10V x 2000/(1000+2000) = 6.67V. The voltage at the R3-R4 junction is 10V x 3000/(1500+3000) = 6.67V. These are actually equal, so this bridge is nearly balanced, making Vth very small.',
        circuitToLoad: wheatstoneBridge,
      },
      {
        type: 'highlight',
        title: 'Run Thevenin Analysis',
        content:
          'Run the simulation and look for the Thevenin Analysis section on the Simulate tab. You can enter two node IDs and click "Run Thevenin" to compute the full Thevenin equivalent: Voc (open-circuit voltage), Isc (short-circuit current), and Rth (Thevenin resistance). The simulator computes these by actually solving the circuit twice — once with the port open and once with it shorted — then divides to get Rth.',
        highlightTarget: 'sim-tab',
        popText: 'Try the Thevenin Analysis section in the Simulate tab!',
      },
      {
        type: 'text',
        title: 'Why Thevenin Equivalents Matter in Practice',
        content:
          'Thevenin equivalents are not just a textbook exercise — they are used constantly in real engineering. When you design a circuit that connects to another circuit (say, an amplifier driving a speaker), you need to know how the source circuit will behave under load. The Thevenin equivalent tells you everything: Vth is the maximum voltage the source can provide, and Rth tells you how much that voltage will drop under load.\n\n' +
          'Maximum power transfer occurs when the load resistance equals Rth. If the load is much larger than Rth, you get maximum voltage but low current (and low power). If the load is much smaller than Rth, you get maximum current but most of the voltage drops across Rth (and again low power to the load). The sweet spot is Rload = Rth.\n\n' +
          'This concept appears in audio engineering (impedance matching speakers to amplifiers), radio engineering (matching antennas to transmitters), and power engineering (matching solar panels to inverters). Whenever two circuits connect, Thevenin equivalents tell you how they will interact.',
      },
      {
        type: 'quiz',
        title: 'Thevenin Quiz',
        content: 'Apply the Thevenin equivalent concept.',
        quizQuestion: 'If the open-circuit voltage is 10V and the short-circuit current is 5mA, what is Rth?',
        quizOptions: ['500 ohm', '2k ohm', '50 ohm', '200 ohm'],
        quizAnswer: 1,
      },
    ],
  },

  // ══════════════════════════════════════════════════════════
  // Lesson 9: Diodes
  // ══════════════════════════════════════════════════════════
  {
    id: 'diodes',
    title: 'Diodes',
    description: 'The one-way valve for current. Learn forward bias, reverse bias, and rectification.',
    estimatedMinutes: 6,
    steps: [
      {
        type: 'text',
        title: 'What is a Diode?',
        content:
          'A diode is the simplest semiconductor device, and it does something no combination of resistors can do: it allows current to flow in only one direction. Think of it as a one-way valve in a water pipe — water can flow freely in one direction, but the valve blocks flow in the other direction.\n\n' +
          'A diode has two terminals: the anode (positive side, marked with a triangle in the schematic symbol) and the cathode (negative side, marked with a bar). When the anode is at a higher voltage than the cathode, the diode is "forward biased" and current flows through it. When the cathode is at a higher voltage, the diode is "reverse biased" and it blocks current.\n\n' +
          'Diodes are made from semiconductor materials (usually silicon) that have been specially treated ("doped") to create a junction between two types of material. The physics of this junction is what gives the diode its one-way behavior. You do not need to understand semiconductor physics to use diodes effectively — just remember: current flows from anode to cathode, never the other way.',
      },
      {
        type: 'text',
        title: 'Forward Bias and the 0.7V Drop',
        content:
          'When a diode is forward biased (anode voltage higher than cathode), it does not conduct perfectly like a wire. Instead, it requires a minimum voltage difference of about 0.7V (for silicon diodes) before it starts conducting. This is called the "forward voltage drop" or "turn-on voltage." Below 0.7V, the diode is essentially off. Above 0.7V, it conducts freely and maintains approximately 0.7V across itself regardless of how much current flows.\n\n' +
          'This 0.7V drop is a key number to memorize. In circuit analysis, we often model a forward-biased silicon diode as simply a 0.7V voltage drop — like a tiny battery that always maintains 0.7V with the positive side at the anode. This simplified model works well for most practical calculations.\n\n' +
          'Different diode types have different forward voltages: silicon diodes are about 0.7V, LEDs (light-emitting diodes) range from 1.8V (red) to 3.3V (blue/white), Schottky diodes are about 0.3V, and germanium diodes are about 0.3V. The specific value depends on the semiconductor material.',
      },
      {
        type: 'text',
        title: 'Reverse Bias and Practical Uses',
        content:
          'When a diode is reverse biased (cathode voltage higher than anode), it blocks current flow almost completely. Only a tiny "leakage current" (typically nanoamps) flows, which we can usually ignore. The diode acts like an open circuit.\n\n' +
          'Diodes have many practical uses beyond their educational value. Rectification is the most important: converting AC (alternating current that flows back and forth) into DC (direct current that flows in one direction). This is how your phone charger works — it takes AC from the wall outlet and uses diodes to produce DC for your phone. Protection diodes are placed in circuits to prevent damage from reversed power connections or voltage spikes. LED circuits use the forward voltage drop to produce light.\n\n' +
          'There is a limit to reverse voltage — if you apply too much reverse voltage, the diode "breaks down" and starts conducting in reverse. For standard diodes, this breakdown voltage is typically 50V to 1000V. Zener diodes are designed to exploit this breakdown for voltage regulation, operating at a precise, controlled breakdown voltage.',
      },
      {
        type: 'load_circuit',
        title: 'Half-Wave Rectifier',
        content:
          'This circuit is a half-wave rectifier — the simplest form of AC-to-DC conversion. An AC voltage source (10V peak, 60Hz — similar to a wall outlet transformer) drives a diode D1 in series with a load resistor Rload (1k ohm).\n\n' +
          'During the positive half of the AC cycle, the diode is forward biased and conducts. Current flows through Rload, and the output voltage is approximately Vin - 0.7V (the source voltage minus the diode\'s forward drop). During the negative half of the cycle, the diode is reverse biased and blocks current. No current flows, and the output voltage is 0V.\n\n' +
          'The result is that only the positive halves of the AC wave appear across Rload — hence the name "half-wave rectifier." The output is pulsing DC, not smooth DC. In a real power supply, you would add a large capacitor across the output to smooth the pulses into a steady DC voltage.',
        circuitToLoad: halfWaveRectifier,
      },
      {
        type: 'highlight',
        title: 'Simulate the Rectifier',
        content:
          'Run the simulation to see how the diode circuit behaves. The simulator will show you the operating point of the diode — whether it is forward biased or reverse biased at the DC operating point. Since the voltage source has a frequency component, the actual rectification behavior happens over time, but the DC analysis will show you the circuit\'s steady-state bias conditions.',
        highlightTarget: 'sim-tab',
        popText: 'Simulate to see the diode operating point!',
      },
      {
        type: 'quiz',
        title: 'Diode Quiz',
        content: 'Test your understanding of diode behavior.',
        quizQuestion: 'A silicon diode is forward biased. Approximately what voltage drop appears across it?',
        quizOptions: ['0V', '0.3V', '0.7V', '1.5V'],
        quizAnswer: 2,
      },
    ],
  },

  // ══════════════════════════════════════════════════════════
  // Lesson 10: BJT Basics
  // ══════════════════════════════════════════════════════════
  {
    id: 'bjt-basics',
    title: 'BJT Transistor Basics',
    description: 'Introduction to bipolar junction transistors — the current-controlled switch that changed the world.',
    estimatedMinutes: 7,
    steps: [
      {
        type: 'text',
        title: 'What is a Transistor?',
        content:
          'The transistor is arguably the most important invention of the 20th century. Every computer, phone, TV, and radio depends on transistors. At its core, a transistor is a device where a small signal controls a much larger signal — it can act as an amplifier (making weak signals stronger) or as a switch (turning things on and off).\n\n' +
          'Think of a transistor like a water faucet. A small turn of the handle (the control signal) controls a large flow of water (the main current). You do not need much force to turn the handle, but it governs a lot of water flow. Similarly, a transistor uses a small current or voltage to control a much larger current.\n\n' +
          'There are two main families of transistors: BJTs (Bipolar Junction Transistors), which are current-controlled, and MOSFETs (Metal-Oxide-Semiconductor Field-Effect Transistors), which are voltage-controlled. In this lesson, we focus on BJTs. We will cover MOSFETs in a later lesson.',
      },
      {
        type: 'text',
        title: 'BJT NPN: Base, Collector, Emitter',
        content:
          'A BJT has three terminals: the Base (B), the Collector (C), and the Emitter (E). For an NPN transistor (the most common type), here is how they work: the Base is the control terminal — a small current flowing into the base allows a much larger current to flow from the Collector to the Emitter. The Collector is where the main current enters the transistor. The Emitter is where the main current exits.\n\n' +
          'The water faucet analogy works well here. The base current is like turning the faucet handle. The collector-to-emitter current is like the water flowing through the faucet. A tiny base current (microamps) controls a collector current that can be hundreds of times larger (milliamps).\n\n' +
          'The base-emitter junction of a BJT behaves like a diode — it has a forward voltage drop of about 0.7V. This means the base must be about 0.7V higher than the emitter for the transistor to turn on. If Vbe is less than 0.7V, the transistor is off and no collector current flows.',
      },
      {
        type: 'text',
        title: 'The Current Gain: Beta',
        content:
          '**Key BJT Formulas:**\n\n' +
          '- **Ic = beta x Ib** — collector current = gain x base current\n\n' +
          '- **Ie = Ic + Ib** — emitter current = collector + base (KCL)\n\n' +
          '- **Vbe = 0.7V** (silicon) — base-emitter forward voltage\n\n' +
          '- **beta (hFE)** = 50 to 300 — current gain (device-dependent)\n\n' +
          '**DC Bias Example:** VCC = 12V, RB = 100k, beta = 100:\n\n' +
          'Ib = (VCC - Vbe) / RB = (12 - 0.7) / 100k = **113 uA**\n\n' +
          'Ic = beta x Ib = 100 x 113uA = **11.3 mA**\n\n' +
          'From a tiny 113uA control current, we get 11.3mA of useful current — a 100x amplification.',
      },
      {
        type: 'text',
        title: 'BJT Operating Regions',
        content:
          '**BJT Operating Regions:**\n\n' +
          '**Active (amplifying):** Vbe = 0.7V, Vce > 0.2V → **Ic = beta x Ib**. Used for linear amplification.\n\n' +
          '**Saturation (fully ON):** Both junctions forward biased → **Vce_sat = 0.2V**. Ic limited by external circuit, not beta x Ib. Used for switching (logic LOW).\n\n' +
          '**Cutoff (fully OFF):** Vbe < 0.7V → **Ic = 0, Vce = VCC**. Used for switching (logic HIGH).\n\n' +
          '**DC Analysis Procedure:**\n\n' +
          '1. Assume active region, set Vbe = 0.7V\n\n' +
          '2. Calculate Ib from the base circuit\n\n' +
          '3. Calculate Ic = beta x Ib\n\n' +
          '4. Calculate Vce = VCC - Ic*(RC + RE)\n\n' +
          '5. Check: if Vce > 0.2V → active (done). If Vce < 0.2V → saturated (recalculate with Vce = 0.2V)',
      },
      {
        type: 'load_circuit',
        title: 'Common-Emitter Amplifier',
        content:
          'This is the most fundamental BJT circuit: the common-emitter amplifier. VCC = 12V provides power. RB (100k ohm) sets the base current. RC (2k ohm) is the collector load, and RE (500 ohm) provides emitter stabilization. Q1 is an NPN transistor with beta = 100.\n\n' +
          'Let us analyze the DC bias point. Ib = (VCC - Vbe) / RB = (12 - 0.7) / 100000 = 113uA. Ic = beta x Ib = 100 x 113uA = 11.3mA. Ie = Ic + Ib = 11.4mA. The voltage across RC: V_RC = Ic x RC = 11.3mA x 2000 = 22.6V. Wait — that is more than VCC! That means the transistor cannot be in the active region — it must be in saturation.\n\n' +
          'When the calculation gives a voltage drop larger than VCC, it means the transistor is saturated. In saturation, Vce = 0.2V, and the actual collector current is limited to: Ic_sat = (VCC - Vce_sat - Ie x RE) / RC, which is less than beta x Ib. The simulator will find the correct operating point.',
        circuitToLoad: bjtCommonEmitter,
      },
      {
        type: 'text',
        title: 'DC Bias Analysis Procedure',
        content:
          'Here is the general procedure for DC bias analysis of a BJT circuit: (1) Assume the transistor is in the active region. (2) Set Vbe = 0.7V. (3) Calculate Ib from the base circuit. (4) Calculate Ic = beta x Ib. (5) Calculate Vce = VCC - Ic x (RC + RE). (6) Check: if Vce > 0.2V, the transistor is indeed in the active region and your answer is correct. If Vce < 0.2V, the transistor is in saturation, and you need to recalculate with Vce = 0.2V.\n\n' +
          'The emitter resistor RE provides "negative feedback" that stabilizes the operating point. Without RE, the bias point is very sensitive to beta, which varies from transistor to transistor. With RE, if Ic tries to increase, the voltage across RE increases, which reduces Vbe, which reduces Ib, which reduces Ic — a self-correcting mechanism.\n\n' +
          'Try changing the value of RB in the circuit. A larger RB means less base current, which moves the transistor from saturation toward the active region (and eventually into cutoff if RB is too large). A smaller RB drives more base current, pushing the transistor deeper into saturation.',
      },
      {
        type: 'quiz',
        title: 'BJT Quiz',
        content: 'Test your understanding of BJT operation.',
        quizQuestion: 'A BJT has beta = 200 and Ib = 50uA. What is Ic?',
        quizOptions: ['1 mA', '5 mA', '10 mA', '100 mA'],
        quizAnswer: 2,
      },
    ],
  },

  // ══════════════════════════════════════════════════════════
  // Lesson 11: Common Transistor Circuits
  // ══════════════════════════════════════════════════════════
  {
    id: 'bjt-circuits',
    title: 'Common Transistor Circuits',
    description: 'Explore the emitter follower, current mirrors, and other essential BJT building blocks.',
    estimatedMinutes: 6,
    steps: [
      {
        type: 'text',
        title: 'Beyond the Common Emitter',
        content:
          'In the previous lesson, we studied the common-emitter amplifier, which is the workhorse of analog electronics. It provides voltage gain (the output voltage swing is larger than the input voltage swing) and inverts the signal (when the input goes up, the output goes down). But the common-emitter configuration is not the only way to use a BJT.\n\n' +
          'There are three fundamental BJT configurations, named after which terminal is "common" to both input and output: Common Emitter (CE) — the emitter is shared between input and output circuits. It provides both voltage and current gain. Common Collector (CC), also called the emitter follower — the collector is shared. It provides current gain but approximately unity voltage gain. Common Base (CB) — the base is shared. It provides voltage gain but approximately unity current gain.\n\n' +
          'Each configuration has distinct strengths, and real circuits often combine multiple configurations to achieve the desired performance. In this lesson, we will focus on the emitter follower and current mirrors — two of the most commonly used BJT building blocks.',
      },
      {
        type: 'text',
        title: 'The Emitter Follower (Common Collector)',
        content:
          'The emitter follower is a BJT circuit where the input signal is applied to the base, the collector is connected directly to VCC, and the output is taken from the emitter (across RE to ground). The name "emitter follower" comes from the fact that the emitter voltage "follows" the base voltage — if the base goes up by 1V, the emitter goes up by approximately 1V too.\n\n' +
          'The voltage gain is approximately 1 (unity), which might seem useless — why build an amplifier with no gain? The answer is impedance transformation. The emitter follower has very high input impedance (it draws very little current from the source) and very low output impedance (it can drive heavy loads). It acts as a "buffer" between a weak source and a demanding load.\n\n' +
          'Think of it like a relay in a bucket brigade: the person receiving the bucket (input) barely has to lift it, but the person passing it on (output) can hand it off with great force. The water level (voltage) does not change, but the ability to deliver (current) is greatly enhanced. The output voltage is Vout = Vin - 0.7V (the base-emitter drop subtracts from the input).',
      },
      {
        type: 'load_circuit',
        title: 'Emitter Follower Circuit',
        content:
          'This circuit is an emitter follower. VCC (12V) connects directly to the collector of Q1. RB (100k ohm) biases the base from VCC, and RE (1k ohm) is the emitter resistor where the output is taken. The output voltage at the emitter will be approximately VCC x RE/(RB + RE) - 0.7V, adjusted for the transistor\'s current gain.\n\n' +
          'In a more complete design, the base would be driven by a signal source rather than biased from VCC through a simple resistor. But even in this simple bias configuration, you can see the essential property: the emitter voltage follows the base voltage, offset by about 0.7V.\n\n' +
          'Run the simulation to see the DC operating point. Notice that the emitter voltage is about 0.7V below the base voltage, confirming the "follower" behavior. The collector is at VCC (12V) since it is directly connected.',
        circuitToLoad: emitterFollower,
      },
      {
        type: 'highlight',
        title: 'Simulate the Emitter Follower',
        content:
          'Run the simulation and verify the bias point. Check that Vbe is approximately 0.7V and that the emitter voltage is 0.7V below the base voltage. The Solution Steps will show the KCL analysis with the BJT model, including how the transistor\'s exponential I-V relationship is handled by the simulator.',
        highlightTarget: 'sim-tab',
        popText: 'Simulate to see the emitter follower operating point!',
      },
      {
        type: 'text',
        title: 'Current Mirrors',
        content:
          'A current mirror is a circuit that copies a current from one branch to another. It is one of the most important building blocks in integrated circuit (IC) design — almost every analog IC uses current mirrors extensively.\n\n' +
          'The basic BJT current mirror works like this: transistor Q1 is "diode-connected" (its base is connected to its collector), which forces it into the active region and sets Vbe based on the current flowing through it. Transistor Q2 has the same Vbe (because the bases are connected together), so it conducts the same collector current. The result: Ic2 = Ic1, regardless of what circuit Q2\'s collector is connected to.\n\n' +
          'A reference current Iref is set by a resistor: Iref = (VCC - Vbe) / Rref. Q1 converts this current into a Vbe voltage. Q2 converts that same Vbe back into a current. As long as Q1 and Q2 are matched (identical transistors — easy to achieve on an IC), the output current precisely mirrors the reference current. This allows designers to set one reference current and then "mirror" it to many places in the circuit.',
      },
      {
        type: 'text',
        title: 'Choosing the Right Configuration',
        content:
          'When designing with BJTs, choosing the right configuration depends on what you need. If you need voltage gain and the output phase does not matter, use a common-emitter amplifier. If you need to buffer a signal (high input impedance, low output impedance, unity voltage gain), use an emitter follower. If you need a precise, stable current source, use a current mirror.\n\n' +
          'In practice, real amplifier circuits often cascade multiple stages. A typical design might use: a common-emitter stage for voltage gain, followed by an emitter follower stage to drive a low-impedance load. The emitter follower isolates the high-gain stage from the load, preventing the load from degrading the gain.\n\n' +
          'Modern integrated circuits like op-amps contain dozens or hundreds of transistors internally, arranged in carefully designed configurations. The input stage is often a differential pair (two transistors), the gain stage is a common-emitter amplifier with a current mirror load, and the output stage is an emitter follower. Understanding these building blocks is the key to understanding more complex circuits.',
      },
      {
        type: 'quiz',
        title: 'BJT Circuits Quiz',
        content: 'Test your understanding of common BJT circuit configurations.',
        quizQuestion: 'What is the approximate voltage gain of an emitter follower (common collector)?',
        quizOptions: ['10', '100', '1 (unity)', '-1 (inverting unity)'],
        quizAnswer: 2,
      },
    ],
  },

  // ══════════════════════════════════════════════════════════
  // Lesson 12: MOSFET Basics
  // ══════════════════════════════════════════════════════════
  {
    id: 'mosfet-basics',
    title: 'MOSFET Basics',
    description: 'Voltage-controlled transistors that power everything from phone processors to electric cars.',
    estimatedMinutes: 7,
    steps: [
      {
        type: 'text',
        title: 'What is a MOSFET?',
        content:
          'A MOSFET (Metal-Oxide-Semiconductor Field-Effect Transistor) is the other major type of transistor, and it is by far the most commonly used transistor in the world. Every digital chip — from the processor in your computer to the controller in your microwave — is built almost entirely from MOSFETs. A modern CPU contains billions of them.\n\n' +
          'Like a BJT, a MOSFET can amplify signals and act as a switch. But it works differently. While a BJT is controlled by base current (you must push current into the base to turn it on), a MOSFET is controlled by gate voltage (you only need to apply a voltage, and essentially zero current flows into the gate). This makes MOSFETs much easier to drive and much more power-efficient, especially in digital circuits.\n\n' +
          'Think of a MOSFET like a light switch controlled by static electricity. Just bringing a charged object near the switch (applying a voltage to the gate) flips it on or off. You do not need to physically push anything (no gate current). This property is what allows billions of MOSFETs to operate on a single chip without generating excessive heat from gate drive currents.',
      },
      {
        type: 'text',
        title: 'Gate, Drain, Source',
        content:
          'A MOSFET has three terminals: Gate (G), Drain (D), and Source (S). The Gate is the control terminal — applying a voltage here turns the transistor on or off. The Drain is where current enters (for NMOS). The Source is where current exits (for NMOS).\n\n' +
          'For an NMOS (N-channel MOSFET): when the gate-to-source voltage (Vgs) exceeds a threshold voltage (Vth, typically 0.5V to 2V), the transistor turns on and current flows from drain to source. When Vgs is below Vth, the transistor is off. Increasing Vgs above Vth increases the drain current — the higher the gate voltage, the more current flows.\n\n' +
          'Comparing to a BJT: the gate is like the base (control terminal), the drain is like the collector (current enters), and the source is like the emitter (current exits). But the critical difference is that no current flows into the gate (the gate is insulated from the channel by a thin oxide layer). This means the gate does not load the driving circuit, which is a major advantage.',
      },
      {
        type: 'text',
        title: 'NMOS and PMOS',
        content:
          'Just as BJTs come in NPN and PNP varieties, MOSFETs come in two types: NMOS and PMOS.\n\n' +
          'NMOS (N-channel): Current flows from Drain to Source. Turns ON when Vgs > Vth (the gate voltage is high enough above the source). In digital logic, NMOS transistors are used to pull outputs to ground (logic 0).\n\n' +
          'PMOS (P-channel): Current flows from Source to Drain. Turns ON when Vsg > |Vth| — that is, when the gate is pulled low enough below the source. In digital logic, PMOS transistors are used to pull outputs to VDD (logic 1).\n\n' +
          'CMOS (Complementary MOS) technology uses both NMOS and PMOS together. The classic CMOS inverter has a PMOS on top and an NMOS on the bottom. When the input is high, the NMOS turns on (pulling output low) and the PMOS turns off. When the input is low, the PMOS turns on (pulling output high) and the NMOS turns off. In steady state, one transistor is always off, so almost no current flows — this is why CMOS is so power-efficient.',
      },
      {
        type: 'text',
        title: 'MOSFET Operating Regions',
        content:
          '**MOSFET Operating Regions:**\n\n' +
          '**Cutoff:** Vgs < Vth → **Id = 0** (transistor OFF)\n\n' +
          '**Triode (linear):** Vgs > Vth AND Vds < (Vgs - Vth) → **Id = Kn x [2(Vgs-Vth)Vds - Vds^2]**. Behaves like a variable resistor. Used in analog switches.\n\n' +
          '**Saturation:** Vgs > Vth AND Vds >= (Vgs - Vth) → **Id = Kn x (Vgs - Vth)^2**. Current controlled by Vgs only. Used for amplification.\n\n' +
          '**MOSFET DC Analysis Procedure:**\n\n' +
          '1. Determine Vgs from the gate circuit (no gate current!)\n\n' +
          '2. If Vgs < Vth → cutoff (Id = 0, done)\n\n' +
          '3. Assume saturation: Id = Kn*(Vgs - Vth)^2\n\n' +
          '4. Calculate Vds = VDD - Id*RD\n\n' +
          '5. Check: if Vds >= (Vgs - Vth) → saturation (done). If Vds < (Vgs - Vth) → triode (recalculate)',
      },
      {
        type: 'load_circuit',
        title: 'NMOS Common-Source Amplifier',
        content:
          'This is a common-source amplifier — the MOSFET equivalent of the BJT common-emitter amplifier. VDD (5V) powers the circuit. RD (2k ohm) is the drain load resistor. RG (100k ohm) biases the gate from VDD. M1 is an NMOS with Kn = 1mA/V^2 and Vth = 1V.\n\n' +
          'The gate voltage is set by the RG voltage divider (in this simple circuit, since no gate current flows, the gate voltage equals VDD = 5V). With Vgs = 5V and Vth = 1V, if the transistor is in saturation: Id = Kn x (Vgs - Vth)^2 = 0.001 x (5 - 1)^2 = 0.001 x 16 = 16mA.\n\n' +
          'The voltage drop across RD would be Id x RD = 16mA x 2000 = 32V. But VDD is only 5V, so the transistor cannot be in saturation — it must be in the triode region. The simulator will find the correct operating point.',
        circuitToLoad: mosfetCommonSource,
      },
      {
        type: 'highlight',
        title: 'Simulate the MOSFET Circuit',
        content:
          'Run the simulation to find the correct operating point. The simulator solves the nonlinear MOSFET equations to determine whether the transistor is in cutoff, triode, or saturation, and calculates the exact drain current and voltages. Compare the result to our hand analysis and see which region the transistor actually operates in.',
        highlightTarget: 'sim-tab',
        popText: 'Simulate to find the MOSFET operating point!',
      },
      {
        type: 'quiz',
        title: 'MOSFET Quiz',
        content: 'Test your understanding of MOSFET operation.',
        quizQuestion: 'An NMOS has Vth = 1V and Kn = 2mA/V^2. If Vgs = 3V and the device is in saturation, what is Id?',
        quizOptions: ['2 mA', '4 mA', '8 mA', '16 mA'],
        quizAnswer: 2,
      },
    ],
  },

  // ══════════════════════════════════════════════════════════
  // Lesson 13: Op-Amps
  // ══════════════════════════════════════════════════════════
  {
    id: 'opamps',
    title: 'Op-Amps',
    description: 'The ideal operational amplifier — master the golden rules and build inverting, non-inverting, and follower circuits.',
    estimatedMinutes: 7,
    steps: [
      {
        type: 'text',
        title: 'What is an Op-Amp?',
        content:
          'An operational amplifier (op-amp) is an integrated circuit that contains dozens of transistors internally, but from the outside it behaves as a single, very powerful amplifier. It has two inputs — the non-inverting input (marked +, or in+) and the inverting input (marked -, or in-) — and one output. The op-amp amplifies the difference between these two inputs by a huge factor (typically 100,000 to 1,000,000).\n\n' +
          'The output voltage is: Vout = A x (V+ - V-), where A is the open-loop gain (that huge number like 100,000). Because the gain is so large, even a tiny difference between the inputs (a fraction of a millivolt) drives the output to its maximum or minimum value. This makes the op-amp nearly useless by itself — but incredibly useful with feedback.\n\n' +
          'When we connect part of the output back to the inverting input (negative feedback), something magical happens: the op-amp adjusts its output to make V+ and V- nearly equal. This self-correcting behavior is the foundation of all op-amp circuits. With feedback, the ridiculously high gain becomes a feature, not a bug.',
      },
      {
        type: 'text',
        title: 'The Two Golden Rules',
        content:
          '**The Two Golden Rules (Ideal Op-Amp with Negative Feedback):**\n\n' +
          '**Rule 1:** No current flows into the op-amp inputs: **i+ = i- = 0** (infinite input impedance)\n\n' +
          '**Rule 2:** The op-amp adjusts its output so that **V+ = V-** ("virtual short")\n\n' +
          '**Op-Amp Analysis Procedure:**\n\n' +
          '1. Write V+ in terms of the input signal\n\n' +
          '2. Apply Rule 2: set V- = V+\n\n' +
          '3. Apply Rule 1: write KCL at the V- node (no current into the op-amp)\n\n' +
          '4. Solve for Vout in terms of Vin and resistor values\n\n' +
          'These two rules are all you need to analyze most op-amp circuits. When an analysis gives an impossible result, it usually means the op-amp has hit its supply rail limits (Vout clamped between VEE and VCC).',
      },
      {
        type: 'load_circuit',
        title: 'Inverting Amplifier',
        content:
          'This is the classic inverting amplifier: Vin (1V) connects through Rin (1k ohm) to the inverting input. Rf (10k ohm) provides feedback from the output to the inverting input. The non-inverting input is connected to ground.\n\n' +
          'Applying the golden rules: V+ = 0V (connected to ground), and by Rule 2, V- = V+ = 0V (the inverting input is at "virtual ground"). By Rule 1, no current enters the op-amp, so the current through Rin must equal the current through Rf. Current through Rin: Iin = (Vin - V-) / Rin = (1 - 0) / 1000 = 1mA. This same 1mA flows through Rf: Vout - V- = -Iin x Rf, so Vout = 0 - 1mA x 10000 = -10V.\n\n' +
          'The voltage gain is: Av = -Rf / Rin = -10000 / 1000 = -10. The output is -10 times the input. The negative sign means the output is inverted — when the input goes positive, the output goes negative. This is why it is called an "inverting" amplifier. The gain depends only on the resistor ratio, not on the op-amp\'s own gain (as long as it is large enough).',
        circuitToLoad: opampInverting,
      },
      {
        type: 'highlight',
        title: 'Simulate the Inverting Amplifier',
        content:
          'Run the simulation to verify our analysis. You should see Vout at approximately -10V (or limited by the op-amp supply rails if they are set lower). Check that the inverting input is at virtual ground (approximately 0V). The Solution Steps will show you how the simulator handles the op-amp — it applies the gain equation and the feedback network analysis.',
        highlightTarget: 'sim-tab',
        popText: 'Simulate to verify the inverting amplifier gain!',
      },
      {
        type: 'text',
        title: 'Non-Inverting Amplifier and Voltage Follower',
        content:
          'The non-inverting amplifier connects the input signal to V+ (the non-inverting input). A resistor divider (R1 and R2) from the output to ground provides feedback to V-. By the golden rules: V- = V+ = Vin (Rule 2). The feedback divider gives V- = Vout x R1 / (R1 + R2). Setting these equal: Vin = Vout x R1 / (R1 + R2), so Vout = Vin x (1 + R2/R1). The gain is always >= 1 and is non-inverting.\n\n' +
          'A special case of the non-inverting amplifier is the voltage follower (also called a unity-gain buffer). If you connect the output directly to V- with no resistors (Rf = 0, Rin = infinity), the gain is exactly 1: Vout = Vin. This seems pointless — why amplify by 1? The answer is impedance: the voltage follower has extremely high input impedance and very low output impedance, making it perfect for buffering weak signals.\n\n' +
          'For example, a sensor might produce 2V but can only supply 1uA of current. If you connect a 1k load directly, V = IR says you need 2mA, which the sensor cannot provide. But if you put a voltage follower between the sensor and the load, the follower draws almost zero current from the sensor and can supply as much current as the load needs — all at the same 2V.',
      },
      {
        type: 'text',
        title: 'Op-Amp Design Summary',
        content:
          '**Op-Amp Circuit Reference:**\n\n' +
          '**Inverting Amplifier:** Av = -Rf/Rin, Zin = Rin\n\n' +
          '**Non-Inverting Amplifier:** Av = 1 + Rf/R1, Zin = very high\n\n' +
          '**Voltage Follower:** Av = 1, Zin = very high, Zout = very low\n\n' +
          '**Summing Amplifier:** Vout = -Rf*(V1/R1 + V2/R2 + V3/R3)\n\n' +
          '**Difference Amplifier:** Vout = (Rf/R1)*(V2 - V1) when R1=R2 and Rf=Rg\n\n' +
          '**Integrator:** Vout = -(1/RC) x integral(Vin dt), C(s) = -1/(RCs)\n\n' +
          '**Differentiator:** Vout = -RC x dVin/dt, C(s) = -RCs\n\n' +
          'In all cases, the analysis follows the same two golden rules: no input current (i+ = i- = 0) and virtual short (V+ = V-). Master these rules and you can analyze any op-amp circuit.',
      },
      {
        type: 'quiz',
        title: 'Op-Amp Quiz',
        content: 'Apply the op-amp golden rules to determine the gain.',
        quizQuestion: 'An inverting amplifier has Rin = 2k ohm and Rf = 20k ohm. What is the voltage gain?',
        quizOptions: ['-10', '10', '-20', '11'],
        quizAnswer: 0,
      },
    ],
  },

  // ══════════════════════════════════════════════════════════
  // Lesson 14: Radio Circuits — Fundamentals
  // ══════════════════════════════════════════════════════════
  {
    id: 'radio-fundamentals',
    title: 'Radio Circuits — Fundamentals',
    description: 'Electromagnetic waves, frequency, resonance, and the LC tank circuits that make radio possible.',
    estimatedMinutes: 7,
    steps: [
      {
        type: 'text',
        title: 'What is Radio?',
        content:
          'Radio is the transmission of information using electromagnetic waves — invisible waves of energy that travel through space at the speed of light. When you tune your car radio, stream music over WiFi, or talk on a cell phone, you are using radio waves. They are the same fundamental phenomenon as light, just at a much lower frequency.\n\n' +
          'A radio transmitter converts electrical signals (like audio from a microphone) into electromagnetic waves that radiate from an antenna. A radio receiver captures those waves with its own antenna and converts them back into electrical signals. The entire process relies on the circuits we have been studying — amplifiers, filters, and oscillators — combined in clever ways.\n\n' +
          'Radio was one of the first practical applications of electronics, and the circuits developed for radio in the early 1900s form the foundation of all modern communication technology. Understanding radio circuits gives you deep insight into how signals, frequencies, and filters work together in any electronic system.',
      },
      {
        type: 'text',
        title: 'Frequency, Wavelength, and the Electromagnetic Spectrum',
        content:
          'Every radio wave has a frequency — the number of times the wave oscillates per second, measured in Hertz (Hz). AM radio stations broadcast around 1 MHz (1 million Hz). FM stations broadcast around 100 MHz. WiFi uses 2.4 GHz or 5 GHz (billions of Hz). Cell phones use frequencies ranging from 700 MHz to several GHz.\n\n' +
          'Wavelength is the physical distance between wave peaks. It is related to frequency by: wavelength = speed of light / frequency. At 1 MHz (AM radio), the wavelength is about 300 meters — which is why AM radio antennas are very tall. At 2.4 GHz (WiFi), the wavelength is about 12.5 centimeters — which is why a WiFi antenna can fit inside your laptop.\n\n' +
          'The key challenge in radio is selectivity — your antenna picks up waves from every station and device at once, all mixed together. The receiver must select just the frequency it wants and reject all the others. This is where resonant circuits come in.',
      },
      {
        type: 'text',
        title: 'AM vs FM Modulation',
        content:
          'To transmit information (like voice or music) by radio, you must "modulate" a carrier wave — that is, vary some property of the wave in proportion to the signal you want to send. The two classic methods are AM (Amplitude Modulation) and FM (Frequency Modulation).\n\n' +
          'In AM, the strength (amplitude) of the carrier wave is varied. When the audio signal is loud, the wave gets stronger; when quiet, it gets weaker. AM is simple to implement — early radios could demodulate AM with just a diode and a capacitor. However, AM is susceptible to noise, because any interference that changes the wave amplitude (like lightning or electric motors) corrupts the signal.\n\n' +
          'In FM, the frequency of the carrier wave is varied. When the audio signal is high, the carrier frequency increases slightly; when low, it decreases. FM is more complex to implement but much more resistant to noise, because noise mostly affects amplitude, not frequency. This is why FM radio sounds cleaner than AM. FM is also used for the audio in analog TV broadcasts.',
      },
      {
        type: 'text',
        title: 'LC Tank Circuits and Resonance',
        content:
          'The heart of a radio tuner is the LC tank circuit — an inductor (L) and capacitor (C) connected together. When energy is put into an LC circuit, it oscillates back and forth between the inductor (storing energy in its magnetic field) and the capacitor (storing energy in its electric field), like a pendulum swinging back and forth.\n\n' +
          'This oscillation happens at a specific frequency called the resonant frequency: f_0 = 1 / (2 x pi x sqrt(L x C)). At this frequency, the LC circuit has a very strong response — it readily absorbs and passes energy. At other frequencies, the response is weak. This frequency selectivity is exactly what a radio tuner needs.\n\n' +
          'By adjusting the value of C (using a variable capacitor, historically a knob you turn), you change the resonant frequency and "tune" to a different radio station. Old radios had a large variable capacitor connected to the tuning dial. When you turned the dial, you physically changed the capacitance, shifting the resonant frequency to match the desired station.',
      },
      {
        type: 'load_circuit',
        title: 'RLC Series Circuit',
        content:
          'This is a series RLC circuit — R1 = 100 ohm, L1 = 10mH, C1 = 1uF — driven by an AC source. It demonstrates resonance.\n\n' +
          '**Resonant Frequency:** f_0 = 1 / (2*pi*sqrt(L*C))\n\n' +
          'For this circuit: f_0 = 1 / (2*pi*sqrt(0.01 x 0.000001)) = **1592 Hz**\n\n' +
          '**Impedance Formulas:**\n\n' +
          '- Inductive reactance: **X_L = 2*pi*f*L** (increases with frequency)\n\n' +
          '- Capacitive reactance: **X_C = 1/(2*pi*f*C)** (decreases with frequency)\n\n' +
          '- At resonance: X_L = X_C, they cancel → Z = R only → maximum current\n\n' +
          '**Quality Factor:** Q = (1/R)*sqrt(L/C) — higher Q = sharper tuning\n\n' +
          '**Bandwidth:** BW = f_0 / Q — the range of frequencies that pass through',
        circuitToLoad: rlcSeries,
      },
      {
        type: 'highlight',
        title: 'Simulate the Resonant Circuit',
        content:
          'Run the simulation to see the AC response of the RLC circuit. The source is set to 1000 Hz, which is below the resonant frequency of about 1592 Hz. Try changing the source frequency to 1592 Hz and re-simulating — you should see the current increase to its maximum value. Then try frequencies above and below resonance to see how the current decreases.',
        highlightTarget: 'sim-tab',
        popText: 'Simulate to explore resonance in the RLC circuit!',
      },
      {
        type: 'quiz',
        title: 'Radio Fundamentals Quiz',
        content: 'Test your understanding of radio and resonance concepts.',
        quizQuestion: 'What determines the resonant frequency of an LC circuit?',
        quizOptions: [
          'Only the inductance',
          'Only the capacitance',
          'Both the inductance and capacitance',
          'The resistance in the circuit',
        ],
        quizAnswer: 2,
      },
    ],
  },

  // ══════════════════════════════════════════════════════════
  // Lesson 15: Radio Circuits — Receivers
  // ══════════════════════════════════════════════════════════
  {
    id: 'radio-receivers',
    title: 'Radio Circuits — Receivers',
    description: 'How a simple AM receiver works: antenna, tuning, detection, and amplification.',
    estimatedMinutes: 7,
    steps: [
      {
        type: 'text',
        title: 'How a Simple AM Receiver Works',
        content:
          'A basic AM radio receiver needs only four stages to convert electromagnetic waves into audible sound: an antenna to capture the radio waves, a tuner (LC circuit) to select the desired station, a detector (diode circuit) to extract the audio signal from the carrier wave, and an amplifier to boost the audio signal loud enough to drive a speaker.\n\n' +
          'The simplest possible AM radio — called a "crystal radio" — uses just an antenna, a tuned LC circuit, a diode, and a high-impedance earphone. It does not even need a battery. The energy to drive the earphone comes entirely from the radio waves captured by the antenna. Crystal radios were among the first radio receivers built in the early 1900s, and they are still used as educational projects today.\n\n' +
          'More practical receivers add amplification stages before and after the detector to improve sensitivity (ability to receive weak stations) and to drive loudspeakers instead of earphones. But the fundamental principle remains the same: tune, detect, amplify.',
      },
      {
        type: 'text',
        title: 'The Antenna and Tuner',
        content:
          'The antenna is a wire or metal rod that captures electromagnetic waves from the air. As radio waves pass over the antenna, they induce a tiny alternating voltage in it — typically just a few microvolts to millivolts. This voltage contains signals from every radio station within range, all mixed together at their respective frequencies.\n\n' +
          'The tuner is the LC circuit we studied in the previous lesson. It is connected to the antenna, and its resonant frequency is adjusted (by changing the capacitance) to match the frequency of the desired station. The tuner\'s frequency selectivity allows the desired station\'s signal through while rejecting all others. The quality factor (Q) of the tuner determines how well it separates stations that are close in frequency.\n\n' +
          'After the tuner, the signal is still an AM-modulated carrier wave — a high-frequency oscillation (say, 1 MHz) whose amplitude varies with the audio signal (say, 20 Hz to 15 kHz). We need to extract the audio from this carrier. That is the job of the detector.',
      },
      {
        type: 'text',
        title: 'The Diode Envelope Detector',
        content:
          'The detector in a simple AM receiver is a circuit we already know: a diode followed by a low-pass filter (a resistor and capacitor). This is called an "envelope detector" because it extracts the envelope (the shape of the amplitude variations) from the modulated carrier.\n\n' +
          'Here is how it works: the diode rectifies the AM signal, passing only the positive half-cycles (just like the half-wave rectifier from our diodes lesson). The RC filter then smooths these half-cycles, filtering out the high-frequency carrier and leaving only the slowly-varying audio signal. The time constant of the RC filter must be chosen carefully — fast enough to follow the audio frequencies, but slow enough to smooth out the carrier frequency.\n\n' +
          'This is beautifully simple: a single diode and a capacitor-resistor pair are enough to demodulate an AM radio signal. The diode converts "carrier with varying amplitude" into "pulsing DC with varying amplitude," and the RC filter converts that into a smooth audio waveform. The circuit we built in the diodes lesson (the half-wave rectifier) is essentially an AM detector.',
      },
      {
        type: 'load_circuit',
        title: 'AM Receiver Circuit',
        content:
          'This circuit models a basic AM receiver. An LC tank circuit (inductor and capacitor in parallel) acts as the tuning stage — it resonates at a specific frequency determined by L and C, selecting one station from the many signals picked up by the antenna. The voltage source represents the received RF signal.\n\n' +
          'After tuning, a diode detector (envelope detector) rectifies the AM signal, extracting the audio information from the carrier. The capacitor across the load resistor smooths the rectified waveform into a clean audio signal. This is exactly how the earliest crystal radios worked — no batteries or active components required.\n\n' +
          'The detected audio signal is very weak (millivolts). A transistor amplifier (like the common-emitter stage from our earlier lessons) would boost it to a level that can drive a speaker. Run the simulation to see how each stage processes the signal.',
        circuitToLoad: amReceiver,
      },
      {
        type: 'highlight',
        title: 'Simulate the Detector',
        content:
          'Run the simulation to see the detector circuit in action. The diode will rectify the signal, allowing current to flow through the load only during positive half-cycles. In a complete AM receiver, the smoothed output would be fed to an audio amplifier (like the common-emitter amplifier from our transistor lessons) and then to a speaker.',
        highlightTarget: 'sim-tab',
        popText: 'Simulate to see how the detector diode rectifies the signal!',
      },
      {
        type: 'text',
        title: 'Filtering and Amplification Stages',
        content:
          'A practical AM receiver adds several stages beyond the basic crystal radio design. A radio-frequency (RF) amplifier before the tuner boosts the weak antenna signal, improving sensitivity. An intermediate-frequency (IF) stage converts the tuned signal to a fixed intermediate frequency (typically 455 kHz for AM), which allows the use of high-quality fixed-frequency filters regardless of which station is tuned.\n\n' +
          'After detection, an audio preamplifier boosts the millivolt-level audio signal to a few hundred millivolts. A tone control circuit (using RC filters) allows the user to adjust bass and treble. Finally, a power amplifier drives the speaker with enough current to produce audible sound — typically a push-pull emitter follower stage for efficiency.\n\n' +
          'Every stage in this chain uses the circuit building blocks we have studied: LC tuning circuits for frequency selection, transistor amplifiers for gain, RC filters for frequency shaping, and diodes for detection. Understanding how these blocks combine in a real receiver ties together everything in this course. The principles are the same whether the radio uses discrete transistors from the 1960s or a modern integrated circuit chip — only the implementation details change.',
      },
      {
        type: 'text',
        title: 'From Radio to Modern Communications',
        content:
          'The principles of radio receiver design extend far beyond AM radio. FM receivers use a different detection method (frequency discrimination instead of amplitude detection), but the same tuning and amplification principles apply. Digital receivers (used in WiFi, Bluetooth, cell phones) use analog-to-digital converters and digital signal processing, but they still need analog front-end circuits for antenna matching, low-noise amplification, and frequency conversion.\n\n' +
          'Every modern smartphone contains several radio receivers and transmitters: cellular (4G/5G), WiFi, Bluetooth, GPS, and NFC. Each one uses the same fundamental concepts — antennas, tuning, filtering, amplification, and detection — implemented with increasingly sophisticated circuits and algorithms.\n\n' +
          'The journey from a simple crystal radio to a modern 5G receiver is one of increasing complexity, but the underlying physics never changes. Electromagnetic waves carry information, LC circuits select frequencies, diodes detect signals, and transistors amplify them. Master these building blocks, and you hold the key to understanding all of electronic communications.',
      },
      {
        type: 'quiz',
        title: 'Radio Receivers Quiz',
        content: 'Test your understanding of how AM receivers work.',
        quizQuestion: 'In a simple AM receiver, what component extracts the audio signal from the carrier wave?',
        quizOptions: [
          'The antenna',
          'The LC tuner',
          'A diode (envelope detector)',
          'The speaker',
        ],
        quizAnswer: 2,
      },
    ],
  },
];

// Import lessons from other domains
import { digitalLessons } from './digitalLessons';
import { controlsLessons } from './controlsLessons';
import { advancedLessons } from './advancedLessons';

// Merge all lessons, then sort each domain into a logical pedagogical order.
lessons.push(...advancedLessons, ...digitalLessons, ...controlsLessons);

// Desired ordering by domain — topics flow from fundamentals to advanced.
const analogOrder = [
  // Foundations
  'what-is-electricity',
  'first-circuit',
  'ohms-law',
  'series-parallel',
  'kvl-kcl',
  // Reactive components
  'capacitors-inductors',
  // Analysis techniques
  'supernodes',
  'thevenin',
  // Semiconductors
  'diodes',
  'ac-dc-rectifiers',       // builds directly on diodes
  'bjt-basics',
  'bjt-circuits',
  'mosfet-basics',
  // Op-amps
  'opamps',
  'opamp-internals',         // deep dive right after op-amps
  // Power electronics
  'power-factor',
  'capacitor-banks',
  'motors-generators',
  // RF & communications
  'radio-fundamentals',
  'radio-receivers',
  'antennas',
  'transmission-lines',
  // Meta-skills
  'reading-schematics',
];

const digitalOrder = [
  'digital-fundamentals',
  'logic-gates-basics',
  'combinational-logic',
  'karnaugh-maps',
  'latches-flipflops',
  'sequential-logic',
  'memory-buses',
  'simple-cpu',
];

const controlsOrder = [
  'feedback-intro',
  'transfer-functions',
  'pid-controllers',
  'stability-analysis',
  'bode-plots',
  'practical-control-design',
];

function orderIndex(id: string): number {
  const ai = analogOrder.indexOf(id);
  if (ai >= 0) return ai;
  const di = digitalOrder.indexOf(id);
  if (di >= 0) return di;
  const ci = controlsOrder.indexOf(id);
  if (ci >= 0) return ci;
  return 9999; // unlisted lessons go last
}

lessons.sort((a, b) => orderIndex(a.id) - orderIndex(b.id));

/** Get a lesson by ID */
export function getLessonById(id: string): Lesson | undefined {
  return lessons.find(l => l.id === id);
}
