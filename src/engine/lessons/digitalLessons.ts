import type { Lesson } from './lessonData';
import {
  andGateDemo,
  orGateDemo,
  xorFromBasicGates,
  halfAdderCircuit,
  fullAdderCircuit,
  muxDemo,
  srLatchDemo,
  dFlipflopDemo,
  jkFlipflopDemo,
  nandUniversalNot,
  nandUniversalAnd,
  decoderDemo,
  counterDemo,
  romDemo,
} from '../examples/digitalExamples';

// ═══════════════════════════════════════════════════════════════════════
// Digital Logic Lessons
// ═══════════════════════════════════════════════════════════════════════
//
// Eight comprehensive lessons taking the learner from binary basics
// all the way to understanding how a simple CPU works.
// Assumes knowledge of basic electronics (voltage, current, resistance)
// but zero knowledge of digital logic.
// ═══════════════════════════════════════════════════════════════════════

export const digitalLessons: Lesson[] = [
  // ══════════════════════════════════════════════════════════════════════
  // Lesson 1: Digital Fundamentals
  // ══════════════════════════════════════════════════════════════════════
  {
    id: 'digital-fundamentals',
    title: 'Digital Fundamentals',
    description:
      'Understand the difference between analog and digital signals, learn binary representation, and discover why digital electronics dominate modern technology.',
    estimatedMinutes: 12,
    domain: 'digital',
    steps: [
      {
        type: 'load_circuit',
        title: 'Analog vs Digital: The Light Switch Analogy',
        content:
          'You already know analog electronics — voltages that can take any value, currents that flow in continuously varying amounts. A dimmer switch on a light is a perfect analog device: you can set it to any brightness level between fully off and fully on. There are infinite possible positions, and small changes produce small effects.\n\n' +
          'Digital electronics work like a regular light switch instead. There are exactly two positions: ON and OFF. Nothing in between matters. Either the light is on, or it is off. This seems like a huge limitation — why would we throw away all those in-between values? As you will see, this radical simplification is actually what makes modern computers, phones, and nearly all advanced electronics possible.\n\n' +
          'In a digital system, voltages are interpreted as one of just two states. We call these states by many names: ON/OFF, HIGH/LOW, TRUE/FALSE, or simply 1 and 0. The actual voltage does not matter as much as which "bucket" it falls into. A signal at 4.8 volts and one at 3.3 volts might both be considered HIGH. A signal at 0.2 volts and one at 0.8 volts might both be considered LOW. This is the foundational idea of digital electronics.',
        circuitToLoad: andGateDemo,
      },
      {
        type: 'text',
        title: 'Binary: The Language of Two',
        content:
          'Because digital systems use only two states, they speak the language of binary — a number system with just two digits: 0 and 1. Each binary digit is called a "bit" (short for binary digit), and it is the smallest possible unit of information. A single bit can answer exactly one yes-or-no question: Is the light on? Is the door locked? Is the value greater than five?\n\n' +
          'We can represent larger numbers by combining bits, just as we combine decimal digits. In decimal, the number 153 means 1 hundred, 5 tens, and 3 ones. In binary, the number 1011 means 1 eight, 0 fours, 1 two, and 1 one — which adds up to 11 in decimal. Each position represents a power of 2 instead of a power of 10.\n\n' +
          'A group of 8 bits is called a "byte," and it can represent values from 0 (00000000) to 255 (11111111). A group of 4 bits is sometimes called a "nibble." These groupings are fundamental in computing — when someone says a computer is "64-bit," they mean it processes data 64 bits at a time.',
      },
      {
        type: 'text',
        title: 'Why Digital? Noise Immunity',
        content:
          'Imagine whispering a message through a chain of 100 people. By the time it reaches the end, the message is garbled beyond recognition — this is analog signal degradation. Every wire, every amplifier, every connection adds a tiny amount of noise, and these errors accumulate.\n\n' +
          'Now imagine the same chain, but the message is just "thumbs up" or "thumbs down." Even if someone is a little ambiguous in their gesture, the next person can easily tell which one was intended and pass along a clean signal. This is digital noise immunity. Because we only need to distinguish between two states, small amounts of noise cannot corrupt the signal.\n\n' +
          'This is why you can copy a digital file a million times and it remains perfect, but photocopying a photocopy degrades with each generation. Digital signals can be "cleaned up" at every stage simply by deciding whether the voltage is closer to HIGH or LOW, then regenerating a crisp, clean version of the signal. This property is what makes long-distance digital communication, digital storage, and reliable computation possible.',
      },
      {
        type: 'text',
        title: 'Voltage Thresholds: What Counts as HIGH or LOW?',
        content:
          'In a real digital circuit, we need precise rules about what voltage counts as a 1 and what counts as a 0. These rules depend on the "logic family" — the specific technology used to build the circuit. Let us look at two common examples.\n\n' +
          'For classic 5V TTL (Transistor-Transistor Logic): any voltage above 2.0V is guaranteed to be read as HIGH, and any voltage below 0.8V is guaranteed to be read as LOW. The region between 0.8V and 2.0V is the "forbidden zone" — a signal should never be in this range during normal operation because the circuit might interpret it unpredictably.\n\n' +
          'For modern 3.3V CMOS logic: HIGH is typically above about 2.0V, and LOW is below about 0.8V. Notice that even though the supply voltage changed, the thresholds are similar. The important thing is the gap between the LOW ceiling and the HIGH floor. This gap is called the "noise margin," and it represents how much noise the signal can tolerate before being misinterpreted. Larger noise margins make circuits more reliable but typically require more power.',
      },
      {
        type: 'text',
        title: 'Number Systems: Decimal, Binary, and Hexadecimal',
        content:
          'Working with long strings of 1s and 0s gets tedious quickly. Imagine trying to read the binary number 11010110101011110000110100011010 — it is nearly impossible to parse at a glance. This is why digital engineers regularly use hexadecimal (base 16), which provides a compact representation of binary values.\n\n' +
          'Hexadecimal uses 16 digits: 0-9 followed by A-F, where A=10, B=11, C=12, D=13, E=14, and F=15. The beauty of hex is that each hex digit maps to exactly 4 binary digits (one nibble). So binary 1010 = hex A, binary 1111 = hex F, and binary 10110011 = hex B3. That enormous 32-bit binary number above? It is simply D6AF0D1A in hex — much easier to read and remember.\n\n' +
          'To convert binary to hex, group the bits into sets of four starting from the right, then convert each group. To convert hex to binary, replace each hex digit with its 4-bit binary equivalent. For decimal to binary, repeatedly divide by 2 and collect the remainders. For example: 13 / 2 = 6 remainder 1, 6 / 2 = 3 remainder 0, 3 / 2 = 1 remainder 1, 1 / 2 = 0 remainder 1. Reading the remainders bottom to top: 1101. And indeed, 8 + 4 + 0 + 1 = 13.',
      },
      {
        type: 'interact',
        title: 'Try It: Thinking in Binary',
        content:
          'Now that you understand binary and hex, practice converting a few values in your head. Think of your age in binary. Think of the number 42 in binary (hint: 32 + 8 + 2 = 42, so it is 101010 — notice the elegant alternating pattern). Think of 255 in binary (all 1s: 11111111) and in hex (FF).\n\n' +
          'A useful trick: memorize the powers of 2. 1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024. These numbers will appear constantly in digital electronics and computing. Notice that 1024 is very close to 1000, which is why we sometimes loosely say "kilo" when we mean 1024 in computing contexts (though officially a "kibibyte" is 1024 bytes).\n\n' +
          'Another useful pattern: a binary number that is all 1s is always one less than a power of 2. So 1111 (four 1s) = 15 = 2^4 - 1. And 11111111 (eight 1s) = 255 = 2^8 - 1. This pattern shows up everywhere in computing — maximum values, address ranges, subnet masks.',
        requiredAction: 'Practice converting the number 200 to binary and hex. Hint: 200 = 128 + 64 + 8 = 11001000 in binary = C8 in hex.',
      },
      {
        type: 'text',
        title: 'Signed Numbers and Two\'s Complement',
        content:
          'So far we have only considered positive numbers, but computers need to handle negative numbers too. The most common scheme is called "two\'s complement," and it is wonderfully elegant. In an 8-bit two\'s complement system, the values 0 through 127 (00000000 through 01111111) represent positive numbers as normal. The values 128 through 255 (10000000 through 11111111) represent negative numbers -128 through -1.\n\n' +
          'To negate a number in two\'s complement, you flip all the bits and add 1. For example, +5 is 00000101. Flipping gives 11111010. Adding 1 gives 11111011, which represents -5. The beauty of this scheme is that regular binary addition works correctly with both positive and negative numbers — the hardware does not need to know whether a number is signed or unsigned.\n\n' +
          'Notice that the most significant bit (the leftmost one) acts as a sign indicator: 0 means positive, 1 means negative. But it is not just a sign bit — it participates in the arithmetic. This subtle point is what makes two\'s complement superior to simpler schemes like "sign and magnitude," where you just stick a sign bit in front of a positive number.',
      },
      {
        type: 'quiz',
        title: 'Quiz: Digital Fundamentals',
        content:
          'Let us test your understanding of the fundamental concepts of digital electronics. Think carefully about voltage thresholds, binary representation, and the advantages of digital systems.',
        quizQuestion: 'In a 5V TTL logic system, a signal at 1.5V is in what region?',
        quizOptions: [
          'It is a valid HIGH signal',
          'It is a valid LOW signal',
          'It is in the undefined/forbidden zone between valid LOW and valid HIGH',
          'It would damage the circuit',
        ],
        quizAnswer: 2,
      },
      {
        type: 'quiz',
        title: 'Quiz: Binary Conversion',
        content:
          'Converting between number systems is a fundamental skill for working with digital logic. This question tests your ability to convert between binary and hexadecimal.',
        quizQuestion: 'What is the binary number 10110100 in hexadecimal?',
        quizOptions: ['A4', 'B4', '94', 'D4'],
        quizAnswer: 1,
      },
    ],
  },

  // ══════════════════════════════════════════════════════════════════════
  // Lesson 2: Logic Gates
  // ══════════════════════════════════════════════════════════════════════
  {
    id: 'logic-gates-basics',
    title: 'Logic Gates: The Building Blocks',
    description:
      'Learn the fundamental logic gates — AND, OR, NOT, NAND, NOR, XOR — and how they form the basis of all digital computation.',
    estimatedMinutes: 15,
    domain: 'digital',
    steps: [
      {
        type: 'load_circuit',
        title: 'The Three Fundamental Gates: AND, OR, NOT',
        content:
          'Every digital circuit ever built — from a simple calculator to the most powerful supercomputer — is constructed from just a few types of basic building blocks called logic gates. A logic gate takes one or more binary inputs (0s and 1s) and produces a single binary output according to a fixed rule. Let us start with the three fundamental gates.\n\n' +
          'The AND gate outputs 1 only when ALL of its inputs are 1. Think of it as two switches in series: the light turns on only if switch A AND switch B are both closed. If either one is open, no current flows. In everyday language: "I will go to the park if it is sunny AND I have free time." Both conditions must be met.\n\n' +
          'The OR gate outputs 1 when ANY of its inputs is 1. Think of two switches in parallel: the light turns on if switch A OR switch B (or both) are closed. In everyday language: "I will bring an umbrella if it is raining OR the forecast predicts rain." Either condition is sufficient. The NOT gate (also called an inverter) has just one input and flips it: 0 becomes 1, and 1 becomes 0. It is the simplest possible gate, like a "opposite day" button.',
        circuitToLoad: andGateDemo,
      },
      {
        type: 'load_circuit',
        title: 'Truth Tables: The Complete Story',
        content:
          'A truth table is a systematic way of listing every possible combination of inputs and the corresponding output for a logic gate. It is the definitive reference for what a gate does — no ambiguity, no exceptions.\n\n' +
          'For a 2-input AND gate, the truth table has four rows (since 2 inputs can be combined in 2^2 = 4 ways): (0,0)->0, (0,1)->0, (1,0)->0, (1,1)->1. Only the last row produces a 1. For a 2-input OR gate: (0,0)->0, (0,1)->1, (1,0)->1, (1,1)->1. Three of the four rows produce a 1. For a NOT gate with one input, it is trivially simple: 0->1, 1->0.\n\n' +
          'Truth tables scale with the number of inputs: a 3-input gate has 2^3 = 8 rows, a 4-input gate has 16 rows, and so on. To build a truth table, list all input combinations in binary counting order (000, 001, 010, 011, 100, 101, 110, 111 for three inputs), then fill in the output for each row. Truth tables are essential for verifying that a circuit does what you intend and for comparing different implementations of the same function.',
        circuitToLoad: orGateDemo,
      },
      {
        type: 'load_circuit',
        title: 'NAND and NOR: Universal Gates',
        content:
          'The NAND gate is simply an AND gate followed by a NOT gate — its output is the opposite of AND. It produces 0 only when ALL inputs are 1; otherwise it produces 1. The NOR gate is an OR followed by NOT — it produces 1 only when ALL inputs are 0; otherwise it produces 0.\n\n' +
          'Here is the remarkable thing about NAND and NOR: each one is "universal," meaning you can build ANY logic function using only NAND gates (or only NOR gates). This circuit demonstrates building an AND gate from two NAND gates: first NAND the inputs, then NAND the result with itself (inverting it).\n\n' +
          '**NAND Universality:** NOT = NAND(A,A) | AND = NAND(NAND(A,B), NAND(A,B)) | OR = NAND(NAND(A,A), NAND(B,B))\n\n' +
          'This is not just theoretical — it has enormous practical importance. In chip manufacturing, it is cheaper to mass-produce one type of gate. The Apollo Guidance Computer was built entirely from 3-input NOR gates — about 5,600 of them. Toggle the inputs to verify this produces the AND truth table.',
        circuitToLoad: nandUniversalAnd,
      },
      {
        type: 'text',
        title: 'XOR and XNOR: The Odd Ones Out',
        content:
          'The XOR (Exclusive OR) gate outputs 1 when its inputs are DIFFERENT, and 0 when they are the SAME. Think of it as a "disagreement detector." For two inputs: (0,0)->0, (0,1)->1, (1,0)->1, (1,1)->0. Unlike regular OR, XOR excludes the case where both inputs are 1.\n\n' +
          'XOR has several fascinating properties. First, it is its own inverse: if you XOR a value with the same key twice, you get back the original value. This makes XOR fundamental to encryption and error detection. Second, XOR computes single-bit addition: 0+0=0, 0+1=1, 1+0=1, 1+1=0 (with a carry, which we handle separately). Third, XOR detects parity — whether the number of 1s in a set of bits is odd or even.\n\n' +
          'The XNOR gate is the complement of XOR — it outputs 1 when inputs are the SAME, and 0 when they differ. It functions as an "equality comparator." If you want to check whether two bits are identical, XNOR is your gate. These gates are crucial in arithmetic circuits, error-checking codes, and comparison logic.',
      },
      {
        type: 'text',
        title: 'The Buffer: Why "Do Nothing" Matters',
        content:
          'A buffer gate has one input and one output, and the output is exactly the same as the input. It seems utterly pointless — why would you need a gate that does nothing? But buffers are surprisingly important in real circuits.\n\n' +
          'The primary purpose of a buffer is signal restoration. As a digital signal travels through a wire, it weakens and accumulates noise. A buffer takes this degraded signal, decides whether it is HIGH or LOW, and outputs a crisp, full-strength version of the signal. It is like a relay runner: the baton does not change, but the runner carrying it is fresh and fast. Long chains of logic gates or long wire runs need buffers to maintain signal integrity.\n\n' +
          'Buffers also serve as current amplifiers. A single gate output might not have enough current to drive many other gate inputs (a situation called "fan-out"). A buffer can take a weak signal and produce a strong copy capable of driving dozens of other gates. Some buffers have a special "tri-state" feature — a control pin that can disconnect the output entirely, effectively making the gate disappear from the circuit. This is essential for shared communication lines called buses, which we will explore later.',
      },
      {
        type: 'text',
        title: 'Boolean Algebra and DeMorgan\'s Theorem',
        content:
          'Boolean algebra is the mathematical foundation of digital logic. It uses the same variables and operations as our logic gates: AND (written as multiplication: A * B or just AB), OR (written as addition: A + B), and NOT (written as a bar over the variable: A\' or ~A). Boolean algebra follows rules that are mostly intuitive but occasionally surprising.\n\n' +
          'The most important result in Boolean algebra is DeMorgan\'s Theorem, which provides two rules for converting between AND and OR expressions. Rule 1: NOT(A AND B) = (NOT A) OR (NOT B). In words: "it is not the case that both A and B are true" is the same as "at least one of them is false." Rule 2: NOT(A OR B) = (NOT A) AND (NOT B). In words: "it is not the case that either A or B is true" is the same as "both of them are false."\n\n' +
          'DeMorgan\'s Theorem is not just theoretical elegance — it is a practical tool used daily by digital designers. It lets you convert between NAND and NOR implementations, push inversions through gates, and simplify complex expressions. For example, if you have a circuit using AND and NOT gates but your chip only has NOR gates, DeMorgan\'s tells you exactly how to convert. It is the Rosetta Stone of digital logic.',
      },
      {
        type: 'load_circuit',
        title: 'Try It: XOR From Basic Gates',
        content:
          'This circuit builds an XOR gate from basic AND, OR, and NOT gates — proving that complex functions decompose into simple building blocks.\n\n' +
          '**Formula:** XOR(A,B) = (A OR B) AND NOT(A AND B)\n\n' +
          'Trace through with A=1, B=0: The AND gate produces 0 (not both 1), the NOT inverts it to 1. The OR gate produces 1 (at least one is 1). The final AND sees 1 and 1, outputting 1. Now try A=1, B=1: AND produces 1, NOT inverts to 0. OR produces 1. Final AND sees 0 and 1, outputting 0.\n\n' +
          'This circuit outputs 1 when exactly one input is 1 — that is the XOR function! Toggle the inputs to verify all four combinations: (0,0)→0, (0,1)→1, (1,0)→1, (1,1)→0. Any truth table, no matter how complex, can be implemented from AND, OR, and NOT gates.',
        circuitToLoad: xorFromBasicGates,
      },
      {
        type: 'quiz',
        title: 'Quiz: Logic Gates',
        content:
          'Test your understanding of the basic logic gates and their properties.',
        quizQuestion:
          'A NAND gate is called "universal" because:',
        quizOptions: [
          'It is the most commonly used gate in all circuits',
          'Any Boolean function can be implemented using only NAND gates',
          'It uses less power than any other gate',
          'It can handle both analog and digital signals',
        ],
        quizAnswer: 1,
      },
      {
        type: 'quiz',
        title: 'Quiz: DeMorgan\'s Theorem',
        content:
          'DeMorgan\'s Theorem is one of the most important tools for simplifying and transforming digital logic expressions.',
        quizQuestion:
          'According to DeMorgan\'s Theorem, NOT(A OR B) is equivalent to:',
        quizOptions: [
          '(NOT A) OR (NOT B)',
          '(NOT A) AND (NOT B)',
          'A AND B',
          'NOT(A AND B)',
        ],
        quizAnswer: 1,
      },
    ],
  },

  // ══════════════════════════════════════════════════════════════════════
  // Lesson 3: Combinational Logic
  // ══════════════════════════════════════════════════════════════════════
  {
    id: 'combinational-logic',
    title: 'Combinational Logic: Circuits Without Memory',
    description:
      'Build practical circuits — adders, multiplexers, and decoders — where the output depends only on the current inputs, with no memory or state.',
    estimatedMinutes: 15,
    domain: 'digital',
    steps: [
      {
        type: 'text',
        title: 'What Does "Combinational" Mean?',
        content:
          'Digital circuits come in two fundamental flavors: combinational and sequential. A combinational circuit is one where the output depends ONLY on the current values of the inputs — nothing else. There is no memory, no history, no hidden state. If you apply the same inputs at any time, you always get the same output. It is like a vending machine price display: it shows the price based solely on which button you are pressing right now.\n\n' +
          'This is in contrast to sequential circuits (which we will study later), where the output depends on both the current inputs AND the history of past inputs. A combination lock is sequential — the current digit alone does not determine whether it opens; the sequence of previous digits matters too.\n\n' +
          'Combinational circuits are simpler to design and analyze because there is no concept of time or memory. You can fully describe any combinational circuit with a truth table. They are the workhorses of digital systems, handling arithmetic, data routing, encoding, and decoding. Let us build some important ones.',
      },
      {
        type: 'load_circuit',
        title: 'The Half Adder: Adding Two Bits',
        content:
          'The most basic arithmetic operation is adding two single-bit numbers. There are only four possible cases: 0+0=0, 0+1=1, 1+0=1, and 1+1=10 (that is, 0 with a carry of 1). A half adder is a circuit that performs this operation, producing two outputs: the Sum bit and the Carry bit.\n\n' +
          'Look at the Sum output column: 0,1,1,0. That is exactly the XOR function. Now look at the Carry output column: 0,0,0,1. That is exactly the AND function. So a half adder is simply an XOR gate and an AND gate sharing the same two inputs. The XOR gate produces the sum, and the AND gate produces the carry. Two gates — that is all you need to add two bits together.\n\n' +
          '**Truth Table:** A=0 B=0 → Sum=0 Carry=0 | A=0 B=1 → Sum=1 Carry=0 | A=1 B=0 → Sum=1 Carry=0 | A=1 B=1 → Sum=0 Carry=1\n\n' +
          'The half adder is called "half" because it only handles two input bits and cannot accept a carry-in from a previous addition. When adding multi-bit numbers, each column (except the very first) needs to add three bits: the two operand bits plus the carry from the column to the right. For that, we need a full adder. Toggle the inputs to verify the truth table — try all four combinations.',
        circuitToLoad: halfAdderCircuit,
      },
      {
        type: 'load_circuit',
        title: 'The Full Adder: Handling the Carry Chain',
        content:
          'A full adder adds three single-bit inputs: A, B, and Carry-In (Cin). It produces two outputs: Sum and Carry-Out (Cout). Think of adding a column of digits in long addition — you add the two digits plus whatever was carried from the previous column, and you might generate a new carry for the next column.\n\n' +
          'A full adder can be built from two half adders and an OR gate. The first half adder computes A XOR B (partial sum) and A AND B (partial carry). The second half adder adds the partial sum to Cin, producing the final Sum and another partial carry. The OR gate combines both partial carries to produce the final Cout.\n\n' +
          '**Key Formulas:** Sum = A XOR B XOR Cin | Cout = (A AND B) OR (Cin AND (A XOR B))\n\n' +
          'The full adder is arguably the most important combinational building block in all of digital electronics. It is the core of every arithmetic operation a computer performs. Toggle the inputs to verify: with A=1, B=1, Cin=0 you should get Sum=0, Cout=1 (binary: 1+1=10).',
        circuitToLoad: fullAdderCircuit,
      },
      {
        type: 'text',
        title: 'The Ripple Carry Adder: Adding Multi-Bit Numbers',
        content:
          'To add two 4-bit numbers, we chain four full adders together. The Carry-Out of each adder connects to the Carry-In of the next adder to the left, just like carries propagate from right to left in longhand addition. The first adder (least significant bit) has its Carry-In tied to 0 (no initial carry).\n\n' +
          'This arrangement is called a "ripple carry adder" because the carry signal "ripples" through the chain from right to left. Each adder must wait for the carry from the previous one before it can produce its final output. In a 4-bit adder, the leftmost sum bit depends on a carry that has propagated through all four adders. The final carry-out of the last (leftmost) adder indicates overflow — the result is too large to fit in 4 bits.\n\n' +
          'The ripple carry adder is simple and easy to understand, but the serial carry propagation makes it slow for large numbers. In a 64-bit adder, the carry must propagate through 64 stages. Real processors use more sophisticated designs like "carry lookahead adders" that compute all the carries in parallel using extra logic, trading circuit complexity for speed. But the fundamental principle — chaining full adders — remains the same.',
      },
      {
        type: 'load_circuit',
        title: 'Multiplexers: The Universal Data Selector',
        content:
          'A multiplexer (often abbreviated "mux") is a circuit that selects one of several input signals and forwards it to a single output. Think of it as a railway switch that directs one of several incoming tracks onto a single outgoing track. A 2-to-1 mux has two data inputs (A and B), one select input (S), and one output (Y). When S=0, Y=A. When S=1, Y=B.\n\n' +
          '**Key Formula:** Y = (NOT S AND A) OR (S AND B) — for a 2-to-1 mux\n\n' +
          'Larger multiplexers use more select lines: a 4-to-1 mux has 4 data inputs and 2 select lines (since 2^2=4), an 8-to-1 mux has 8 data inputs and 3 select lines, and so on. Multiplexers are used everywhere in digital systems: routing data between components, implementing lookup tables, selecting between different clock sources, and choosing which register to read.\n\n' +
          'Here is a profound insight: a multiplexer can implement ANY Boolean function. For a function of N variables, use a 2^N-to-1 mux. Connect the N variables to the select lines, and hard-wire each data input to the desired output value from the truth table. Try toggling the select and data inputs to see how the output follows.',
        circuitToLoad: muxDemo,
      },
      {
        type: 'text',
        title: 'Decoders and Encoders',
        content:
          'A decoder takes a binary-coded input and activates exactly one of many output lines. A 2-to-4 decoder has 2 inputs and 4 outputs. For input 00, output line 0 goes HIGH and the rest stay LOW. For input 01, output line 1 goes HIGH. For input 10, output line 2. For input 11, output line 3. Only one output is ever active at a time. Think of it as translating a binary number into a "one-hot" code.\n\n' +
          'Decoders are essential for memory addressing. When the CPU wants to read memory address 5 (binary 101), a decoder activates only the chip-select line for memory location 5, leaving all other locations undisturbed. Every memory chip contains decoders to select the right row and column of storage cells.\n\n' +
          'An encoder performs the reverse operation: it takes multiple input lines (where typically only one is active) and produces a binary code identifying which input is active. Priority encoders handle the case where multiple inputs might be active simultaneously by outputting the code for the highest-priority active input. Encoders are used in interrupt controllers (which device needs attention most urgently?), keyboard interfaces (which key is pressed?), and data compression.',
      },
      {
        type: 'interact',
        title: 'Try It: Design a 2-Bit Comparator',
        content:
          'Let us design a combinational circuit that compares two 2-bit numbers, A (A1 A0) and B (B1 B0), and outputs three signals: EQ (A equals B), GT (A is greater than B), and LT (A is less than B). First, think about what gates you would need.\n\n' +
          'Start with the EQ output. Two bits are equal when both corresponding bit pairs match. A0 matches B0 when XNOR(A0, B0) = 1. Similarly for A1 and B1. So EQ = XNOR(A1,B1) AND XNOR(A0,B0). Both bit positions must match for the numbers to be equal.\n\n' +
          'For GT, think about when A > B. Either A1 > B1 (meaning A1=1 and B1=0, regardless of the lower bits), or A1 = B1 and A0 > B0. So GT = (A1 AND NOT B1) OR (XNOR(A1,B1) AND A0 AND NOT B0). And LT is simply the same logic with A and B swapped — or more cleverly, LT = NOT(EQ) AND NOT(GT), since exactly one of the three conditions must be true.',
        requiredAction: 'Verify the comparator by testing with A=10 (2) and B=01 (1). GT should be 1, EQ and LT should be 0.',
      },
      {
        type: 'quiz',
        title: 'Quiz: Combinational Logic',
        content:
          'Test your understanding of combinational building blocks.',
        quizQuestion: 'A half adder computes the sum of two bits using which two gates?',
        quizOptions: [
          'AND and OR',
          'NAND and NOR',
          'XOR and AND',
          'OR and NOT',
        ],
        quizAnswer: 2,
      },
      {
        type: 'quiz',
        title: 'Quiz: Multiplexers',
        content:
          'Multiplexers are one of the most versatile building blocks in digital design. Understanding their select-line addressing is crucial.',
        quizQuestion: 'How many select lines does a 16-to-1 multiplexer require?',
        quizOptions: ['2', '3', '4', '8'],
        quizAnswer: 2,
      },
    ],
  },

  // ══════════════════════════════════════════════════════════════════════
  // Lesson 4: Karnaugh Maps & Simplification
  // ══════════════════════════════════════════════════════════════════════
  {
    id: 'karnaugh-maps',
    title: 'Karnaugh Maps & Logic Simplification',
    description:
      'Learn to simplify Boolean expressions visually using Karnaugh maps, reducing gate count and improving circuit efficiency.',
    estimatedMinutes: 15,
    domain: 'digital',
    steps: [
      {
        type: 'text',
        title: 'Why Simplify? Cost, Speed, and Power',
        content:
          'When you write a Boolean expression from a truth table, the result is often far more complex than necessary. For example, the expression F = A\'B\'C + A\'BC + AB\'C + ABC can be simplified to just F = C. Both expressions produce identical outputs for every input combination, but the simplified version uses zero gates instead of multiple AND, OR, and NOT gates.\n\n' +
          'Simplification matters enormously in practice. Fewer gates mean a smaller chip (lower manufacturing cost), less propagation delay (faster operation), and lower power consumption (longer battery life, less heat). In a modern processor with billions of transistors, even small simplifications applied across the whole design can save significant area, speed, and energy.\n\n' +
          'There are two main approaches to simplification: algebraic manipulation using Boolean algebra rules, and visual methods using Karnaugh maps. Boolean algebra works but is error-prone and requires experience to know which rules to apply. Karnaugh maps provide a systematic, visual approach that is almost foolproof for functions of up to about 6 variables.',
      },
      {
        type: 'text',
        title: 'Minterms and Maxterms',
        content:
          'Before diving into Karnaugh maps, we need two important concepts. A "minterm" is a product (AND) term that includes every variable in the function, either in true or complemented form. For a 3-variable function F(A,B,C), the term A\'BC\' is a minterm — it equals 1 for exactly one input combination (A=0, B=1, C=0). There are 2^N minterms for an N-variable function, one for each row of the truth table.\n\n' +
          'Any Boolean function can be expressed as a sum (OR) of its minterms — specifically, the minterms corresponding to the truth table rows where the output is 1. This is called the "Sum of Products" (SOP) canonical form. For example, if F is 1 for inputs 001, 011, and 111, then F = A\'B\'C + A\'BC + ABC.\n\n' +
          'The dual concept is a "maxterm," which is a sum (OR) term that includes every variable. The "Product of Sums" (POS) form expresses a function as an AND of maxterms corresponding to the rows where the output is 0. Both forms are equivalent and can be converted between each other using DeMorgan\'s Theorem. Karnaugh maps typically work with the SOP form, starting from minterms.',
      },
      {
        type: 'text',
        title: 'Karnaugh Map Layout',
        content:
          'A Karnaugh map (K-map) is a grid where each cell represents one minterm of the truth table. The cells are arranged so that any two adjacent cells (including wrapping around the edges) differ in exactly one variable. This special arrangement, called "Gray code" ordering, is the key to the method.\n\n' +
          'For 2 variables (A, B): the K-map is a simple 2x2 grid with 4 cells. The columns represent B=0 and B=1, and the rows represent A=0 and A=1. For 3 variables (A, B, C): the map is 2x4, with rows for A=0 and A=1, and columns ordered 00, 01, 11, 10 (Gray code, not binary counting order — this is crucial). For 4 variables (A, B, C, D): the map is 4x4, with both rows and columns in Gray code order.\n\n' +
          'To fill in the K-map, write a 1 in each cell where the function output is 1, and a 0 (or leave blank) where the output is 0. The map now contains exactly the same information as the truth table, but the spatial arrangement reveals simplification opportunities that are invisible in the table.',
      },
      {
        type: 'text',
        title: 'Grouping Rules: Finding Simplifications',
        content:
          'The simplification magic happens through grouping. You draw rectangles around groups of adjacent 1s on the K-map, following these rules: (1) Every group must contain a power-of-2 number of cells: 1, 2, 4, 8, or 16. (2) All cells in a group must contain 1s. (3) Groups must be rectangular (not L-shaped or diagonal). (4) The map wraps around — the leftmost column is adjacent to the rightmost, and the top row is adjacent to the bottom.\n\n' +
          'Each group corresponds to a simplified product term. A group of 2 eliminates one variable, a group of 4 eliminates two variables, a group of 8 eliminates three variables. The eliminated variables are the ones that change within the group. For example, if a group of 2 spans B=0 and B=1 while A stays at 1, the group represents just "A" — the B variable has been eliminated.\n\n' +
          'Your goal is to cover every 1 on the map using the fewest, largest possible groups. Groups can overlap (a cell can be in multiple groups). Once you have identified all groups, the simplified expression is the OR of all the product terms corresponding to the groups. Larger groups yield simpler terms, and fewer groups yield fewer terms to OR together.',
      },
      {
        type: 'text',
        title: 'Don\'t-Care Conditions',
        content:
          'In many real-world designs, certain input combinations can never occur, or you genuinely do not care what the output is for certain inputs. For example, a BCD (Binary-Coded Decimal) digit uses 4 bits but only values 0-9 are valid. The combinations 1010 through 1111 will never appear in a properly functioning BCD system, so the output for those inputs is "don\'t care."\n\n' +
          'On a K-map, don\'t-care conditions are marked with an "X" or "d" instead of 0 or 1. The powerful part: when forming groups, you can treat don\'t-care cells as either 1 or 0, whichever helps you make larger groups. This often leads to significant additional simplification.\n\n' +
          'For example, suppose a 4-variable function has three 1s and five don\'t-cares. Without don\'t-cares, you might need three groups of 1, giving a 3-term expression. But by strategically treating some don\'t-cares as 1s, you might form a single group of 8, reducing the expression to a single variable. Always take advantage of don\'t-cares — they are free simplification opportunities.',
      },
      {
        type: 'load_circuit',
        title: 'Simplification in Practice: NAND as Universal Gate',
        content:
          'Before we work through a K-map example, let us see why simplification matters with a real circuit. Remember that NAND gates are universal — you can build ANY logic function from NAND gates alone. This circuit builds a NOT gate from a single NAND gate by tying both inputs together.\n\n' +
          '**Key Insight:** NAND(A, A) = NOT(A AND A) = NOT A. By connecting both inputs of a NAND gate to the same signal, we get an inverter. This is the simplest demonstration of NAND universality — the building block of all CMOS logic.\n\n' +
          'When you simplify a Boolean expression using K-maps, the goal is to find the minimum number of gates needed. Fewer gates mean less chip area, less power, less delay, and lower cost. Try toggling the input to verify that this circuit inverts the signal.',
        circuitToLoad: nandUniversalNot,
      },
      {
        type: 'interact',
        title: 'Try It: Simplify with a K-Map',
        content:
          'Let us work through a complete K-map example step by step.\n\n' +
          '**Problem:** Simplify F(A,B,C) = Sum of minterms(1, 3, 5, 7).\n\n' +
          '**Step 1:** Write out the minterms: m1=A\'B\'C, m3=A\'BC, m5=AB\'C, m7=ABC.\n\n' +
          '**Step 2:** Draw the 2x4 K-map. Rows: A=0, A=1. Columns (Gray code): BC=00, 01, 11, 10. Place 1s in cells 1(001), 3(011), 5(101), 7(111).\n\n' +
          '**Step 3:** Group the 1s. All four 1s are in the C=1 columns, forming one group of 4.\n\n' +
          '**Step 4:** A group of 4 eliminates 2 variables. The only constant variable is C=1.\n\n' +
          '**Result:** F = C. Four minterms reduce to a single variable — no gates needed at all!\n\n' +
          'Now try: F(A,B,C) = Sum of minterms(0, 2, 4, 6). Follow the same four steps.',
        requiredAction: 'Work through the K-map for F = Sum(0,2,4,6). You should find F = C\' (NOT C), since all minterms where C=0 are selected.',
      },
      {
        type: 'text',
        title: 'Practical Example: BCD to Seven-Segment Display',
        content:
          'One of the most common combinational circuits is the BCD-to-seven-segment decoder, which converts a 4-bit binary number (0-9) into the signals needed to display the corresponding digit on a seven-segment LED display. Each of the seven segments (a through g) is a separate Boolean function of the four input bits.\n\n' +
          'Consider segment "a" (the top horizontal bar). It should be ON for digits 0, 2, 3, 5, 6, 7, 8, 9 and OFF for digits 1, 4. That gives us: a = Sum of minterms(0,2,3,5,6,7,8,9) with don\'t-cares for 10-15 (since these are not valid BCD). On a 4-variable K-map, placing the 1s and taking advantage of don\'t-cares, you can group them to get a remarkably simple expression.\n\n' +
          'In practice, this entire decoder circuit (all seven segment functions) is available as a single integrated circuit, the classic 7447 chip. But understanding how to derive each segment\'s logic from a K-map gives you the skill to design any combinational logic function. The same methodology applies whether you are designing a display driver, an address decoder, or a control signal generator.',
      },
      {
        type: 'quiz',
        title: 'Quiz: Karnaugh Maps',
        content:
          'Test your understanding of Karnaugh map simplification rules.',
        quizQuestion:
          'On a Karnaugh map, a group of 4 adjacent cells eliminates how many variables from the product term?',
        quizOptions: ['1 variable', '2 variables', '3 variables', '4 variables'],
        quizAnswer: 1,
      },
      {
        type: 'quiz',
        title: 'Quiz: Don\'t-Care Conditions',
        content:
          'Don\'t-care conditions are a powerful tool for logic simplification.',
        quizQuestion: 'In a K-map, don\'t-care conditions can be treated as:',
        quizOptions: [
          'Only as 0',
          'Only as 1',
          'Either 0 or 1, whichever leads to better simplification',
          'They must be ignored entirely',
        ],
        quizAnswer: 2,
      },
    ],
  },

  // ══════════════════════════════════════════════════════════════════════
  // Lesson 5: Latches and Flip-Flops
  // ══════════════════════════════════════════════════════════════════════
  {
    id: 'latches-flipflops',
    title: 'Latches and Flip-Flops: Digital Memory',
    description:
      'Discover how digital circuits can remember information using cross-coupled gates, and learn the essential building blocks of sequential logic.',
    estimatedMinutes: 18,
    domain: 'digital',
    steps: [
      {
        type: 'text',
        title: 'What Is Memory? Storing a Bit',
        content:
          'Up until now, every circuit we have studied has been combinational — the output is determined entirely by the current inputs. But what if we need a circuit that remembers something? A circuit that, after you set it to 1, stays at 1 even after you remove the input signal? This is digital memory, and it is the foundation of computing.\n\n' +
          'Think of a toggle light switch: you flip it up, the light turns on and stays on. You do not have to keep holding the switch. The switch has two stable states (on and off) and stays in whichever state you put it in. This is called a "bistable" device, and it is exactly what we need for storing one bit of information.\n\n' +
          'The key insight is feedback: to make a circuit "remember," we feed its output back to its input. This creates a loop that sustains itself. Once the circuit enters a state, the feedback loop keeps it there until something explicitly forces it to change. Let us see how to build this from the gates we already know.',
      },
      {
        type: 'load_circuit',
        title: 'The SR Latch: Cross-Coupled NOR Gates',
        content:
          'The simplest memory element is the SR (Set-Reset) latch, built from just two NOR gates with their outputs fed back to each other\'s inputs. Gate 1\'s output (Q) is connected to one input of Gate 2, and Gate 2\'s output (Q\', pronounced "Q-bar" or "Q-not") is connected to one input of Gate 1. The remaining inputs are S (Set) and R (Reset).\n\n' +
          '**Truth Table:** S=0 R=0 → Hold (Q unchanged) | S=1 R=0 → Set (Q=1) | S=0 R=1 → Reset (Q=0) | S=1 R=1 → Invalid!\n\n' +
          'When you pulse S=1 (with R=0), the latch "sets": Q becomes 1 and stays there even after S returns to 0. The feedback loop sustains the state. When you pulse R=1 (with S=0), the latch "resets": Q becomes 0 and stays there. When both S and R are 0, the latch holds its current state — this is the "memory" mode.\n\n' +
          'Try it: Set S=1 to store a 1, then return S to 0 — notice Q stays at 1. Then set R=1 to clear it. This is digital memory in its simplest form.',
        circuitToLoad: srLatchDemo,
      },
      {
        type: 'text',
        title: 'The Forbidden State Problem',
        content:
          'The SR latch has a dangerous condition: what happens when both S and R are 1 simultaneously? For the NOR-based SR latch, both outputs are forced to 0. This violates our assumption that Q and Q\' are always complementary. Worse, when S and R return to 0 simultaneously, the latch enters a race condition — both gates try to go to 1, and the final state depends on tiny differences in gate propagation delays. The result is unpredictable.\n\n' +
          'This S=1, R=1 condition is called the "forbidden state" or "invalid state." It is not that the circuit will explode — it just produces an undefined output that could be either 0 or 1. In a system where reliability matters (which is every system), this ambiguity is unacceptable. We need a way to prevent this condition.\n\n' +
          'The forbidden state problem motivates the development of more sophisticated memory elements. The D latch, which we will see next, eliminates this problem entirely by ensuring that only one of the two internal set/reset signals can be active at a time. It is a beautiful example of how good design removes the possibility of error rather than just hoping the user avoids it.',
      },
      {
        type: 'text',
        title: 'The D Latch: Data and Transparency',
        content:
          'The D (Data) latch solves the forbidden state problem elegantly. It has two inputs: D (data) and EN (enable). Internally, it uses an SR latch with some extra logic: S is connected to D AND EN, and R is connected to (NOT D) AND EN. This guarantees that S and R can never both be 1 — when D is 1, S=EN and R=0; when D is 0, S=0 and R=EN.\n\n' +
          'When EN is HIGH, the D latch is "transparent": the output Q follows the input D in real time, like looking through a window. When EN goes LOW, the latch "closes": Q holds whatever value D had at the moment EN fell, and further changes to D are ignored. This is like taking a photograph — the image is captured at the moment you press the button and does not change afterward.\n\n' +
          'The D latch\'s transparency is both its strength and its weakness. While EN is HIGH, any glitches or changes on D pass straight through to Q. In complex circuits with multiple latches, this transparency can cause timing problems where signals ripple through multiple stages in unpredictable ways. This is why we often prefer edge-triggered flip-flops for synchronous designs.',
      },
      {
        type: 'text',
        title: 'Edge Triggering vs Level Triggering',
        content:
          'The D latch we just discussed is "level-triggered": it responds to the LEVEL (HIGH or LOW) of the enable signal. As long as EN is HIGH, the latch is transparent and responsive to input changes. This is simple but can cause timing hazards in complex systems.\n\n' +
          'An "edge-triggered" device responds only at the MOMENT the clock signal transitions — either on the rising edge (0-to-1 transition) or the falling edge (1-to-0 transition). At all other times, the inputs are ignored. Think of it as a camera with an extremely fast shutter: it captures the scene at one precise instant and ignores everything before and after. This eliminates the transparency problem entirely.\n\n' +
          'Edge triggering is the foundation of synchronous digital design. By having all flip-flops in a system respond to the same clock edge, we create a disciplined, predictable system where all state changes happen simultaneously at each clock tick. Between clock edges, signals can settle and propagate through combinational logic. At the next edge, the new values are captured cleanly. This clock-discipline approach is how modern processors operate at billions of cycles per second.',
      },
      {
        type: 'load_circuit',
        title: 'The D Flip-Flop: Clock-Edge Capture',
        content:
          'A D flip-flop is built from two D latches in a "master-slave" configuration. The first latch (master) is enabled when the clock is LOW, and the second latch (slave) is enabled when the clock is HIGH. When the clock rises, the master closes (capturing D) and the slave opens (passing the captured value to Q). The result: Q changes only at the rising edge of the clock.\n\n' +
          '**Behavior:** On each rising clock edge, Q takes the value of D at that instant. Between edges, Q holds its value regardless of what D does.\n\n' +
          'The D flip-flop is the most commonly used memory element in digital design. Many D flip-flops also have asynchronous Set and Reset inputs that can force Q to 1 or 0 regardless of the clock — useful for initialization at power-up.\n\n' +
          'The D flip-flop is the fundamental building block of registers, counters, state machines, and all synchronous sequential logic. A group of D flip-flops sharing the same clock can store a multi-bit number (forming a register). Run the simulation and toggle D before and after clock edges to see edge-triggered behavior.',
        circuitToLoad: dFlipflopDemo,
      },
      {
        type: 'load_circuit',
        title: 'The JK Flip-Flop: Toggle Mode',
        content:
          'The JK flip-flop is a more versatile variant that adds a "toggle" capability missing from the D flip-flop. It has two data inputs, J and K, plus a clock.\n\n' +
          '**Truth Table:** J=0 K=0 → Hold (no change) | J=1 K=0 → Set (Q=1) | J=0 K=1 → Reset (Q=0) | J=1 K=1 → Toggle (Q flips)\n\n' +
          'The toggle mode (J=K=1) is what makes the JK flip-flop special. A D flip-flop cannot toggle without external logic — you would need to feed Q\' back to D. But a JK flip-flop has toggle built in. This makes it ideal for building binary counters, where each bit must toggle at specific intervals.\n\n' +
          'Try all four input combinations: set J=1, K=0 and clock it to set Q. Then set J=0, K=1 and clock to reset. Finally, set J=1, K=1 and clock repeatedly to see the toggle action — Q alternates between 0 and 1 on each clock edge.',
        circuitToLoad: jkFlipflopDemo,
      },
      {
        type: 'text',
        title: 'Setup and Hold Time: Timing Constraints',
        content:
          'A flip-flop cannot capture data instantaneously — it needs the input to be stable for a brief window around the clock edge. The "setup time" (t_su) is the minimum time the data input must be stable BEFORE the clock edge arrives. The "hold time" (t_h) is the minimum time the data must remain stable AFTER the clock edge.\n\n' +
          'Violating setup time means the data has not settled when the clock edge tries to capture it — the flip-flop might store the wrong value, or worse, enter a "metastable" state where the output hovers between 0 and 1 for an unpredictable amount of time before eventually settling to one value or the other. Metastability is one of the most insidious bugs in digital design because it is intermittent and hard to reproduce.\n\n' +
          'Setup and hold times impose a fundamental speed limit on synchronous circuits. The clock period must be long enough for signals to propagate through the combinational logic between flip-flops AND satisfy the setup time of the receiving flip-flop. This is why increasing clock speed is not free — at some point, the signals simply cannot propagate fast enough. This is one reason modern processors have turned to multi-core designs rather than just increasing clock frequency.',
      },
      {
        type: 'quiz',
        title: 'Quiz: Latches and Flip-Flops',
        content:
          'Test your understanding of digital memory elements and their behavior.',
        quizQuestion:
          'What happens in an SR latch when both S and R are set to 1 simultaneously?',
        quizOptions: [
          'Q is set to 1 and Q\' is set to 0',
          'Q is set to 0 and Q\' is set to 1',
          'The latch toggles to the opposite of its current state',
          'The output enters an invalid/undefined state',
        ],
        quizAnswer: 3,
      },
      {
        type: 'quiz',
        title: 'Quiz: Edge Triggering',
        content:
          'Understanding the difference between level-triggered and edge-triggered devices is crucial for sequential design.',
        quizQuestion:
          'A positive-edge-triggered D flip-flop captures the value of D:',
        quizOptions: [
          'Whenever D changes',
          'While the clock signal is HIGH',
          'Only at the moment the clock transitions from LOW to HIGH',
          'Only at the moment the clock transitions from HIGH to LOW',
        ],
        quizAnswer: 2,
      },
    ],
  },

  // ══════════════════════════════════════════════════════════════════════
  // Lesson 6: Sequential Logic
  // ══════════════════════════════════════════════════════════════════════
  {
    id: 'sequential-logic',
    title: 'Sequential Logic: Circuits with Memory',
    description:
      'Build circuits that remember and evolve over time — registers, counters, and state machines that power everything from traffic lights to processors.',
    estimatedMinutes: 18,
    domain: 'digital',
    steps: [
      {
        type: 'load_circuit',
        title: 'Sequential vs Combinational: Adding Time',
        content:
          'In combinational circuits, the output depends only on the current inputs. Sequential circuits add a revolutionary ingredient: memory. The output depends on both the current inputs AND the current state (which encodes the history of past inputs). This simple addition transforms digital electronics from a calculator into a computer.\n\n' +
          'This D flip-flop is the fundamental building block of all sequential circuits. It captures data on clock edges and holds it between edges — that is digital memory. Every register, counter, and state machine is built from flip-flops like this one.\n\n' +
          '**Key Concept:** Sequential circuit = Combinational logic + Memory (flip-flops) + Clock\n\n' +
          'Sequential circuits have a cycle: at each clock tick, the circuit examines its current state and current inputs, computes the next state and outputs using combinational logic, and then transitions to the next state. This cycle repeats indefinitely. Every digital system that does anything interesting — from a blinking LED to a web server — is sequential at its core.',
        circuitToLoad: dFlipflopDemo,
      },
      {
        type: 'text',
        title: 'Registers: Storing Multi-Bit Values',
        content:
          'A register is simply a group of flip-flops that share the same clock signal, storing a multi-bit value. An 8-bit register contains 8 D flip-flops and can store one byte. A 32-bit register contains 32 flip-flops and can store a 32-bit integer. On each clock edge, all flip-flops capture their inputs simultaneously, updating the stored value.\n\n' +
          'Registers usually have additional control features. An "enable" input determines whether the register updates on the clock edge or retains its current value. A "clear" or "reset" input forces all bits to 0. Some registers have a "load" input for parallel loading (setting all bits at once) versus serial loading (shifting in one bit at a time).\n\n' +
          'In a CPU, registers are the fastest and most precious form of memory. The CPU keeps its most frequently used data in registers because accessing a register takes just one clock cycle, while accessing main memory can take hundreds of cycles. A modern x86 processor has 16 general-purpose 64-bit registers, plus many specialized registers for floating-point, vector operations, and system control. Much of the art of programming in assembly language is about using registers efficiently.',
      },
      {
        type: 'text',
        title: 'Shift Registers: Serial to Parallel Conversion',
        content:
          'A shift register is a chain of flip-flops where each one\'s output connects to the next one\'s input. On each clock edge, every bit shifts one position to the right (or left). New data enters at one end, and data falls off the other end. Think of it as a conveyor belt for bits.\n\n' +
          'Shift registers solve an important practical problem: converting between serial and parallel data. Many communication protocols (UART, SPI, I2C) send data one bit at a time over a single wire (serial). But inside a computer, data is processed multiple bits at a time (parallel). A shift register can accept 8 serial bits one at a time, and after 8 clock cycles, all 8 bits are available simultaneously at the parallel outputs. The reverse operation (parallel to serial) is equally straightforward.\n\n' +
          'Shift registers have other clever applications. Shifting a binary number left by one position is equivalent to multiplying by 2, and shifting right divides by 2. Many arithmetic operations in processors use shift registers for this reason. Ring counters (where the output wraps back to the input) create repeating patterns for timing and sequencing. Linear Feedback Shift Registers (LFSRs), which XOR certain bit positions before feeding back, generate pseudo-random sequences used in encryption, error detection, and testing.',
      },
      {
        type: 'text',
        title: 'Counters: Counting Clock Pulses',
        content:
          'A counter is a sequential circuit that cycles through a sequence of states, typically counting in binary. The simplest is a 4-bit binary up counter that counts 0000, 0001, 0010, ..., 1111, then wraps back to 0000. Each clock pulse advances the count by one.\n\n' +
          'There are two main counter architectures. A "ripple counter" (asynchronous) uses the output of each flip-flop as the clock input of the next. It is simple but slow — each stage must wait for the previous stage to toggle, so the count "ripples" through the chain. A "synchronous counter" clocks all flip-flops simultaneously and uses combinational logic to determine which flip-flops should toggle on each clock edge. Synchronous counters are faster and do not suffer from the accumulated propagation delays of ripple counters.\n\n' +
          'Counters are ubiquitous in digital systems. They divide clock frequencies (a 4-bit counter divides the clock by 16), generate timing sequences, count events, create addresses for scanning through memory, and serve as the basis for digital timers and watchdog circuits. Modified counters can count up, count down, count in BCD (resetting at 9 instead of 15), or count in any arbitrary sequence.',
      },
      {
        type: 'text',
        title: 'State Machines: Moore vs Mealy',
        content:
          'A Finite State Machine (FSM) is the general framework for describing any sequential circuit. An FSM has a finite number of states, and on each clock cycle it transitions from one state to another based on the current inputs. It also produces outputs. There are two flavors, differing in how outputs are determined.\n\n' +
          'In a Moore machine, the output depends ONLY on the current state. The output is "attached to" the state. A traffic light is a natural Moore machine: the lights (output) are determined by which state the controller is in (green, yellow, red), regardless of what the sensors (inputs) are doing. The inputs affect which state comes next, but not the current output.\n\n' +
          'In a Mealy machine, the output depends on BOTH the current state AND the current inputs. A Mealy machine can react faster to input changes because it does not need to wait for a state transition to change its output. However, this means outputs can change asynchronously when inputs change, which can cause glitches. In practice, Moore machines are generally preferred for their cleaner timing behavior, and any Mealy machine can be converted to an equivalent Moore machine (usually with more states).',
      },
      {
        type: 'text',
        title: 'Designing a State Machine: Traffic Light Controller',
        content:
          'Let us design a simple traffic light controller as a Moore FSM. We will have four states: GREEN (cars go for 30 seconds), YELLOW (caution for 5 seconds), RED (cars stop for 30 seconds), and LEFT_ARROW (left turn for 10 seconds). The transitions are straightforward: GREEN -> YELLOW -> RED -> LEFT_ARROW -> GREEN, cycling indefinitely.\n\n' +
          'The design process is systematic. First, draw a state diagram showing each state as a circle and transitions as arrows. Label each state with its outputs (which lights are on). Label each transition with the condition that triggers it (in this case, a timer expiring). Second, assign binary codes to each state: GREEN=00, YELLOW=01, RED=10, LEFT_ARROW=11.\n\n' +
          'Third, write the truth tables for the next-state logic and output logic. The next-state logic takes the current state and inputs (timer expired?) and produces the next state. The output logic takes just the current state (Moore machine) and produces the light signals. Fourth, simplify the logic using K-maps or Boolean algebra. Finally, implement using flip-flops (to hold the state) and combinational gates (for the next-state and output logic). Every sequential circuit, no matter how complex, follows this same design methodology.',
      },
      {
        type: 'interact',
        title: 'Try It: Design a 2-Bit Counter',
        content:
          'Let us design a simple 2-bit synchronous up counter that counts 00, 01, 10, 11, 00, ... The counter has two flip-flops, Q1 (MSB) and Q0 (LSB), and we need to determine the combinational logic that drives each flip-flop\'s D input.\n\n' +
          'For Q0: it toggles on every clock cycle. Its next value is always the opposite of its current value. So D0 = NOT Q0. For Q1: it toggles only when Q0 is 1 (because Q1 changes when the lower bit "overflows" from 1 to 0). So D1 = Q1 XOR Q0 (which means: toggle Q1 when Q0 is 1, hold Q1 when Q0 is 0).\n\n' +
          'That is the entire counter: two D flip-flops, one NOT gate, and one XOR gate. Trace through it: starting at 00, D0=1 and D1=0, so next state is 01. At 01, D0=0 and D1=1, next state is 10. At 10, D0=1 and D1=1, next state is 11. At 11, D0=0 and D1=0, next state is 00. It works! The same methodology scales to counters of any width.',
        requiredAction: 'Verify the counter by tracing from state 10: D0 = NOT 0 = 1, D1 = 1 XOR 0 = 1, so next state = 11. Correct!',
      },
      {
        type: 'quiz',
        title: 'Quiz: Sequential Logic',
        content:
          'Test your understanding of sequential circuits and state machines.',
        quizQuestion:
          'In a Moore state machine, the outputs depend on:',
        quizOptions: [
          'Only the current inputs',
          'Only the current state',
          'Both the current state and the current inputs',
          'The previous state and the current inputs',
        ],
        quizAnswer: 1,
      },
      {
        type: 'quiz',
        title: 'Quiz: Counters',
        content:
          'Understanding counter architecture is important for digital system design.',
        quizQuestion:
          'What is the main disadvantage of a ripple (asynchronous) counter compared to a synchronous counter?',
        quizOptions: [
          'It uses more flip-flops',
          'It cannot count in binary',
          'Accumulated propagation delay causes outputs to change at different times',
          'It requires more complex combinational logic',
        ],
        quizAnswer: 2,
      },
    ],
  },

  // ══════════════════════════════════════════════════════════════════════
  // Lesson 7: Memory and Buses
  // ══════════════════════════════════════════════════════════════════════
  {
    id: 'memory-buses',
    title: 'Memory and Buses: Storing and Moving Data',
    description:
      'Understand how digital systems store large amounts of data in memory and communicate between components using shared buses.',
    estimatedMinutes: 15,
    domain: 'digital',
    steps: [
      {
        type: 'text',
        title: 'Types of Memory: A Taxonomy',
        content:
          'Digital systems need to store data, and different situations call for different types of memory. The two broadest categories are volatile memory (loses its data when power is removed) and non-volatile memory (retains data without power). Within these categories, there are several important technologies, each with distinct trade-offs between speed, density, cost, and functionality.\n\n' +
          'SRAM (Static Random-Access Memory) is the fastest type of volatile memory. It stores each bit using a circuit of 6 transistors that holds its state as long as power is applied. No refresh is needed. SRAM is fast but expensive and takes a lot of chip area. It is used for CPU caches where speed is paramount.\n\n' +
          'DRAM (Dynamic Random-Access Memory) stores each bit as a charge on a tiny capacitor, using just one transistor and one capacitor per bit. This makes it far denser and cheaper than SRAM, but the capacitor charge leaks away and must be "refreshed" thousands of times per second. DRAM is the technology behind your computer\'s main memory (the "8 GB RAM" in your laptop specs). ROM (Read-Only Memory) is non-volatile and comes in several forms: mask ROM (programmed at the factory), EPROM (erasable by UV light), EEPROM (electrically erasable), and Flash (the technology in SSDs, USB drives, and SD cards).',
      },
      {
        type: 'text',
        title: 'Inside an SRAM Cell: Cross-Coupled Inverters',
        content:
          'An SRAM cell stores one bit using two cross-coupled inverters — each inverter\'s output feeds the other\'s input, creating a stable feedback loop with two possible states. This is essentially the same principle as the SR latch we studied earlier, but implemented at the transistor level for maximum speed and minimum size.\n\n' +
          'The two inverters form the core storage element. Two additional transistors, called "access transistors," act as gates that connect the storage cell to the bit lines (the wires used to read or write data). These access transistors are controlled by the "word line." When the word line is activated, the access transistors open, connecting the cell to the bit lines. To read, the circuit senses which bit line is pulled higher; to write, the circuit drives the bit lines to force the cell into the desired state.\n\n' +
          'The 6-transistor SRAM cell (6T cell) is a masterpiece of engineering simplicity. It is fast (sub-nanosecond access), reliable (no refresh needed), and has been scaled down to incredibly small sizes with modern manufacturing processes. However, 6 transistors per bit is still much more than DRAM\'s 1 transistor + 1 capacitor, which is why SRAM is reserved for small, speed-critical memories like CPU caches, while DRAM handles bulk storage.',
      },
      {
        type: 'load_circuit',
        title: 'Address Decoding: Selecting the Right Cell',
        content:
          'A memory chip might contain millions of storage cells. Address decoding translates a binary address into a signal that activates exactly one cell.\n\n' +
          '**Address Decoder Function:** For n address bits, the decoder has 2^n outputs. Exactly one output goes HIGH based on the binary address value.\n\n' +
          '**This 2-to-4 decoder** demonstrates the concept: 2 address bits (A0, A1) select one of 4 outputs (Y0-Y3). The EN (enable) pin must be HIGH for any output to activate. Try toggling the address inputs to see which output goes HIGH.\n\n' +
          '**Real Memory Decoders:** A 1024-cell memory uses 2D addressing: 5 bits for rows, 5 bits for columns. Two 5-to-32 decoders replace one enormous 10-to-1024 decoder, reducing complexity and wiring.',
        circuitToLoad: decoderDemo,
      },
      {
        type: 'text',
        title: 'Buses: Shared Communication Highways',
        content:
          'In a digital system, multiple components (CPU, memory, I/O devices) need to exchange data. Rather than running dedicated wires between every pair of components (which would require an impossible number of connections), components share a common set of wires called a bus. Think of it as a highway that all traffic uses, rather than building a private road between every pair of houses.\n\n' +
          'A typical bus has three groups of signals. The data bus carries the actual information being transferred (8, 16, 32, or 64 bits wide). The address bus specifies WHERE data should be read from or written to (its width determines the maximum addressable memory — a 32-bit address bus can address 2^32 = 4 GB of memory). The control bus carries signals that coordinate the transfer: read/write, clock, interrupt requests, bus request/grant, and so on.\n\n' +
          'Only one device can drive (send data onto) the bus at a time — if two devices try to drive the bus simultaneously, their signals conflict and the data is corrupted. This is similar to two people trying to talk at the same time on a phone call. A "bus arbiter" circuit decides which device gets to use the bus and for how long, ensuring orderly communication.',
      },
      {
        type: 'text',
        title: 'Tri-State Buffers: Sharing the Bus',
        content:
          'How can multiple devices connect to the same bus without interfering with each other? The answer is tri-state buffers. A tri-state buffer has three possible output states: HIGH (1), LOW (0), and HIGH-IMPEDANCE (Hi-Z, effectively disconnected). The Hi-Z state is controlled by an "output enable" (OE) pin. When OE is active, the buffer drives the bus normally. When OE is inactive, the buffer\'s output is effectively disconnected — as if the wire were cut.\n\n' +
          'Each device on the bus connects through tri-state buffers. At any given time, only one device has its buffers enabled (OE active), driving data onto the bus. All other devices have their buffers in Hi-Z state, electrically disconnected from the bus. To transfer data from memory to the CPU, the memory\'s tri-state buffers are enabled while the CPU\'s output buffers are disabled, and the CPU reads the data from the bus.\n\n' +
          'This mechanism is elegantly simple and scales to many devices. Whether you have 2 devices or 20 devices on a bus, the same principle applies: exactly one drives, all others listen (or ignore). The bus arbiter controls the OE signals to ensure only one device drives at a time. This is the foundation of how components communicate in virtually every computer ever built.',
      },
      {
        type: 'load_circuit',
        title: 'ROM: Read-Only Memory Lookup Table',
        content:
          'ROM stores fixed data that can be read but not written. It is used for boot code, lookup tables, character generators, and implementing arbitrary combinational logic.\n\n' +
          '**This 16x4 ROM** is programmed as a square function lookup: address n outputs n^2 mod 16. The 4 address inputs (A0-A3) select one of 16 stored values, and the result appears on the 4 data outputs (D0-D3).\n\n' +
          '**ROM Contents:** [0,1,4,9,0,9,4,1,0,1,4,9,0,9,4,1]\n\n' +
          '**Try it:** Set A0=1, A1=1 (address 3). The output should be 9 (binary 1001): D0=1, D1=0, D2=0, D3=1. This demonstrates how ROM implements an arbitrary function purely through stored data — no gates needed.\n\n' +
          '**Key Insight:** Any combinational logic function with n inputs and m outputs can be implemented as a 2^n x m ROM. This is the foundation of microcode in CPU control units.',
        circuitToLoad: romDemo,
      },
      {
        type: 'interact',
        title: 'Try It: Address Space Design',
        content:
          'Imagine designing a simple computer with a 16-bit address bus (64 KB of addressable space). You need to allocate this space among several components: 32 KB of RAM, 8 KB of ROM (for boot code), and 4 KB for memory-mapped I/O devices.\n\n' +
          'A typical allocation might be: RAM occupies addresses 0x0000 to 0x7FFF (the lower 32 KB), ROM occupies 0xE000 to 0xFFFF (the upper 8 KB), and I/O devices occupy 0xD000 to 0xDFFF (4 KB just below ROM). The remaining space (0x8000 to 0xCFFF) is available for future expansion.\n\n' +
          'To implement this, you need address decoders that examine the upper address bits. The most significant bit (A15) determines if the address is in the lower or upper half. For the upper half, additional bits distinguish between ROM and I/O space. A few gates examining A15, A14, A13, and A12 can generate the chip-select signals for each component. This is combinational logic in action — the same skills from our earlier lessons applied to a practical system design problem.',
        requiredAction: 'Think about what happens if the CPU tries to read from an address that is not assigned to any device (e.g., 0x9000). In most systems, this returns undefined data or triggers a bus error.',
      },
      {
        type: 'quiz',
        title: 'Quiz: Memory and Buses',
        content:
          'Test your understanding of memory technologies and bus architecture.',
        quizQuestion:
          'Why does DRAM require periodic refresh cycles while SRAM does not?',
        quizOptions: [
          'DRAM uses more power than SRAM',
          'DRAM stores data as charge on capacitors that gradually leak away',
          'DRAM is non-volatile and needs refresh to maintain volatility',
          'SRAM uses capacitors that never leak while DRAM uses transistors',
        ],
        quizAnswer: 1,
      },
      {
        type: 'quiz',
        title: 'Quiz: Tri-State Buffers',
        content:
          'Tri-state buffers are essential for bus-based communication in digital systems.',
        quizQuestion:
          'What is the purpose of the high-impedance (Hi-Z) state in a tri-state buffer?',
        quizOptions: [
          'To output a voltage level between HIGH and LOW',
          'To effectively disconnect the device from the bus so other devices can drive it',
          'To reduce power consumption when the device is idle',
          'To signal an error condition to other devices on the bus',
        ],
        quizAnswer: 1,
      },
    ],
  },

  // ══════════════════════════════════════════════════════════════════════
  // Lesson 8: Building a Simple CPU
  // ══════════════════════════════════════════════════════════════════════
  {
    id: 'simple-cpu',
    title: 'Building a Simple CPU: From Gates to Computation',
    description:
      'Bring everything together by understanding how logic gates, memory, and sequential circuits combine to create a working processor — the heart of every computer.',
    estimatedMinutes: 20,
    domain: 'digital',
    steps: [
      {
        type: 'text',
        title: 'What Does a CPU Actually Do?',
        content:
          'A Central Processing Unit (CPU) is nothing more than a machine that reads instructions from memory and executes them, one after another, at tremendous speed. That is it. Every program you have ever used — web browsers, games, operating systems — is ultimately a list of simple instructions that the CPU churns through billions of times per second.\n\n' +
          'The CPU operates in a never-ending loop called the "fetch-decode-execute" cycle. FETCH: read the next instruction from memory. DECODE: figure out what the instruction means (is it an addition? a comparison? a jump to a different part of the program?). EXECUTE: perform the operation (add two numbers, compare values, update the program counter). Then repeat. Every single thing your computer does is accomplished through this three-step loop.\n\n' +
          'What makes this remarkable is that this simple loop, using the digital building blocks we have studied — gates, flip-flops, registers, adders, multiplexers, decoders — can perform ANY computation. Given enough time and memory, this basic mechanism can calculate pi to a million digits, render a 3D movie, or simulate the weather. The power comes not from the complexity of any individual step, but from performing billions of simple steps per second.',
      },
      {
        type: 'load_circuit',
        title: 'The Program Counter: Where Are We?',
        content:
          'The program counter (PC) is a register that holds the memory address of the NEXT instruction to be executed. It is the CPU\'s bookmark.\n\n' +
          '**This 4-bit counter** demonstrates the core concept of a program counter. On each clock edge (with EN=HIGH), it increments: 0000 → 0001 → 0010 → ... → 1111 → 0000. In a real CPU, the PC feeds the address bus to fetch the next instruction from memory.\n\n' +
          '**Key Operations on the PC:**\n\n' +
          '- **Increment:** After each fetch, PC = PC + 1 (normal sequential execution)\n\n' +
          '- **Load:** JUMP instructions write a new value into the PC (branches, loops, function calls)\n\n' +
          '- **Reset:** On power-up, PC is initialized to a fixed address (e.g., 0x0000)\n\n' +
          'Run the simulation and observe the counter incrementing through its 4-bit range. Set CLR=HIGH to reset it to 0000.',
        circuitToLoad: counterDemo,
      },
      {
        type: 'text',
        title: 'The Instruction Register: What Are We Doing?',
        content:
          'Once the CPU fetches an instruction from memory, it stores the instruction in a special register called the Instruction Register (IR). The IR holds the current instruction while the CPU decodes and executes it. Think of it as a chef reading a recipe card — you take the card from the recipe box (memory), hold it in front of you (IR), read what it says (decode), and then follow the instructions (execute).\n\n' +
          'An instruction is just a binary number — a pattern of 1s and 0s with a specific meaning. Part of the instruction specifies the operation (called the "opcode"): add, subtract, load, store, jump, etc. The rest of the instruction specifies the operands: which registers to use, what memory address to access, or what constant value to apply. The format of instructions (how many bits for the opcode, how many for operands, etc.) defines the CPU\'s "instruction set architecture" (ISA).\n\n' +
          'For our simple CPU, let us define an 8-bit instruction format: the upper 4 bits are the opcode (allowing up to 16 different instructions), and the lower 4 bits specify an operand (a register number, a memory address, or a small constant value). This is a very simple ISA, but it is enough to perform real computation.',
      },
      {
        type: 'text',
        title: 'The ALU: The Calculator Inside',
        content:
          'The Arithmetic Logic Unit (ALU) is the circuit that performs mathematical and logical operations. It is a purely combinational circuit (no memory, no state) that takes two input values and an operation selector, and produces a result. Think of it as a super-calculator with a function knob: turn the knob to "ADD" and it adds, turn it to "AND" and it performs a bitwise AND, and so on.\n\n' +
          'Inside, the ALU contains the circuits we have already studied: a ripple carry adder for addition and subtraction (subtraction uses two\'s complement — invert one operand and add 1), AND/OR/XOR gates for bitwise logical operations, a shift register for shift operations, and a comparator for testing equality and ordering. A multiplexer at the output selects which circuit\'s result to pass through, based on the operation selector.\n\n' +
          'The ALU also produces "status flags" — single-bit outputs that provide additional information about the result. Common flags include: Zero (Z) — the result is 0; Carry (C) — the addition produced a carry out; Negative (N) — the result\'s most significant bit is 1; and Overflow (V) — the result overflowed the available bits for signed arithmetic. These flags are stored in a special "flags register" and are used by conditional branch instructions ("jump if zero," "jump if carry," etc.) to make decisions.',
      },
      {
        type: 'text',
        title: 'The Control Unit: Orchestrating Everything',
        content:
          'The control unit is the conductor of the CPU orchestra. It reads the opcode from the instruction register, and based on that opcode, it generates all the control signals needed to execute the instruction. It tells the ALU what operation to perform, tells the register file which registers to read and write, controls the memory bus for loads and stores, and manages the program counter.\n\n' +
          'The control unit is essentially a large combinational circuit (or sometimes a small state machine for multi-cycle instructions). Its input is the opcode bits from the IR, and its outputs are the control signals that drive every other component. For example, if the opcode is ADD, the control unit might assert: ALU_op = "add," reg_write_enable = 1, reg_source = "ALU_output," PC_increment = 1. These signals propagate through the datapath, causing the addition to occur and the result to be stored.\n\n' +
          'In our simple CPU, the control unit can be implemented as a lookup table (a ROM or a multiplexer bank): for each opcode, it outputs a fixed set of control signals. More complex CPUs use microcode — a small program inside the control unit that generates sequences of control signals over multiple clock cycles, allowing complex instructions to be broken into simpler micro-operations.',
      },
      {
        type: 'text',
        title: 'A Simple Instruction Set: LOAD, ADD, STORE, JUMP',
        content:
          'Let us define a minimal but functional instruction set for our simple CPU. With a 4-bit opcode field, we could define up to 16 instructions, but let us start with just six essential ones that are sufficient for general computation.\n\n' +
          'LOAD addr (opcode 0001): Load the value from memory address "addr" into the accumulator register (a special register that holds the current working value). ADD addr (opcode 0010): Add the value at memory address "addr" to the accumulator and store the result back in the accumulator. SUB addr (opcode 0011): Subtract the value at "addr" from the accumulator. STORE addr (opcode 0100): Write the accumulator value to memory address "addr." JUMP addr (opcode 0101): Set the program counter to "addr," causing execution to continue from that address. JUMPZ addr (opcode 0110): Jump to "addr" only if the Zero flag is set (the last ALU result was zero); otherwise continue to the next instruction.\n\n' +
          'With just these six instructions, we can write any program — this minimal set is "Turing complete." Want to multiply? Use a loop that repeatedly adds. Want to compare values? Subtract them and check the Zero flag. Want an if-statement? Use JUMPZ. Want a loop? Use JUMP. Of course, real CPUs have many more instructions for efficiency, but the fundamental capability is present with just these few.',
      },
      {
        type: 'text',
        title: 'A Clock Cycle in Action',
        content:
          'Let us trace through one complete clock cycle of our simple CPU executing the instruction ADD 0x07 (add the value at memory address 7 to the accumulator). Assume the accumulator currently holds the value 3, and memory location 7 contains the value 5.\n\n' +
          'FETCH: The PC holds the address of our ADD instruction. The PC value is placed on the address bus, and the memory returns the instruction byte. This byte is loaded into the Instruction Register. The PC increments to point to the next instruction. DECODE: The control unit examines the opcode bits (0010 = ADD). It generates control signals: send the operand address (0x07) to the memory address bus, tell the ALU to add, enable writing to the accumulator, update the flags register.\n\n' +
          'EXECUTE: The address 0x07 goes out on the address bus. Memory returns the value 5 on the data bus. The ALU receives two inputs: the current accumulator value (3) and the memory data (5). The ALU adds them, producing 8. The control signal enables the accumulator to load this new value. The flags register is updated (Zero flag is clear because the result is not zero). The cycle is complete — the accumulator now holds 8, and the CPU is ready to fetch the next instruction.',
      },
      {
        type: 'text',
        title: 'Pipelining: The Assembly Line of Processors',
        content:
          'In our simple CPU, each instruction goes through fetch, decode, and execute sequentially. The ALU sits idle during fetch and decode, and the memory interface sits idle during execute. This is like a laundry process where you wash a load, then dry it, then fold it, with each machine sitting idle two-thirds of the time.\n\n' +
          'Pipelining is the idea of overlapping these stages: while one instruction is being executed, the next is being decoded, and the one after that is being fetched. Just like running the washing machine, dryer, and folding station simultaneously (each working on a different load), pipelining keeps all parts of the CPU busy. A 3-stage pipeline does not make any single instruction faster, but it triples the throughput — three instructions are in progress at any given time.\n\n' +
          'Modern processors take pipelining much further. The Intel Core architecture uses a pipeline of around 15 stages, and each stage does a smaller amount of work so the clock can run faster. But deep pipelines create complications: what if instruction 2 needs the result of instruction 1, which has not finished executing yet? What if a branch instruction means we fetched the wrong next instruction? These "hazards" require sophisticated solutions like data forwarding, branch prediction, and speculative execution — topics that fill entire computer architecture courses.',
      },
      {
        type: 'text',
        title: 'From Transistors to CPU: The Full Stack',
        content:
          'Let us zoom out and appreciate the incredible tower of abstraction we have built. At the bottom: transistors — tiny electrical switches made of silicon that can be ON or OFF. We have billions of them on a single chip, each smaller than a virus.\n\n' +
          'From transistors, we build logic gates (AND, OR, NOT, NAND). From gates, we build combinational modules (adders, multiplexers, decoders) and sequential elements (flip-flops, registers). From these modules, we build larger subsystems: the ALU, the register file, the control unit, memory arrays, bus interfaces. From these subsystems, we build the CPU — a device that can fetch, decode, and execute instructions from a stored program.\n\n' +
          'And from the CPU, software takes over: machine code, assembly language, operating systems, high-level programming languages, applications. Each layer provides abstractions that let the layer above it work without worrying about the details below. You can write a Python program without knowing about transistors, and a transistor engineer can design circuits without knowing Python. But understanding the full stack — from physics to gates to CPU to software — gives you a unique and powerful perspective on how the digital world actually works. And it all started with a simple question: what if we used only two voltage levels?',
      },
      {
        type: 'quiz',
        title: 'Quiz: CPU Architecture',
        content:
          'Test your understanding of how a simple CPU operates.',
        quizQuestion:
          'During the "fetch" phase of the fetch-decode-execute cycle, the CPU:',
        quizOptions: [
          'Determines what operation the current instruction performs',
          'Performs the arithmetic or logic operation specified by the instruction',
          'Reads the next instruction from the memory address stored in the program counter',
          'Writes the result of the current instruction back to memory',
        ],
        quizAnswer: 2,
      },
      {
        type: 'quiz',
        title: 'Quiz: Pipelining',
        content:
          'Pipelining is one of the most important concepts in modern processor design.',
        quizQuestion:
          'Pipelining improves CPU performance by:',
        quizOptions: [
          'Making each individual instruction execute faster',
          'Overlapping the execution stages of multiple instructions so all CPU components stay busy',
          'Reducing the total number of instructions in a program',
          'Eliminating the need for a program counter',
        ],
        quizAnswer: 1,
      },
    ],
  },
];
