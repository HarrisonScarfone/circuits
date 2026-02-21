import type { Lesson } from './lessonData';
import {
  rlcSeries,
  halfWaveRectifier,
  fullWaveRectifier,
  rcLowPass,
  pwmMotorDriver,
  dipoleAntennaEquiv,
  antennaMatchingNetwork,
  quarterWaveMatch,
  bjtDiffPair,
  bjtCurrentMirror,
  emitterFollower,
  opampInverting,
} from '../examples/prebuiltCircuits';

// ─── Advanced Analog / Power Electronics Lessons ──────────────────
//
// These lessons assume the learner has completed the basic analog
// curriculum and is comfortable with Ohm's law, capacitors,
// inductors, diodes, transistors, and op-amps.
// ──────────────────────────────────────────────────────────────────

export const advancedLessons: Lesson[] = [
  // ══════════════════════════════════════════════════════════
  // Lesson 1: Power Factor and AC Power
  // ══════════════════════════════════════════════════════════
  {
    id: 'power-factor',
    title: 'Power Factor and AC Power',
    description:
      'Understand the difference between real, reactive, and apparent power. Learn why power factor matters for efficiency and how engineers correct it.',
    estimatedMinutes: 20,
    domain: 'analog',
    steps: [
      {
        type: 'text',
        title: 'Real Power — The Power That Does Work',
        content:
          'When you plug in a toaster, it converts electrical energy into heat. The rate at which it does this — measured in Watts (W) — is called real power, sometimes called active power or true power. Real power is the portion of electrical energy that actually performs useful work: heating an element, spinning a motor shaft, or illuminating a light bulb.\n\n' +
          'In a purely resistive circuit (like our toaster), all the power delivered by the source is real power. The voltage and current waveforms are perfectly in phase — they rise and fall together. When you multiply instantaneous voltage by instantaneous current, you get a power waveform that is always positive, meaning energy is always flowing from the source to the load.\n\n' +
          'Real power is calculated as P = V_rms * I_rms * cos(phi), where phi is the phase angle between voltage and current. For a pure resistor, phi is zero and cos(0) = 1, so P = V * I — exactly what you would expect from Ohm\'s law.',
      },
      {
        type: 'text',
        title: 'Reactive Power — Energy That Sloshes Back and Forth',
        content:
          'Now consider a pure inductor or a pure capacitor connected to an AC source. These components store energy temporarily — an inductor stores it in a magnetic field, a capacitor in an electric field — and then return it to the source. Energy sloshes back and forth between the source and the component, but no net work is done over a full cycle.\n\n' +
          'This oscillating energy exchange is called reactive power, measured in Volt-Amperes Reactive (VAR). Think of it like a pendulum: energy converts between kinetic and potential forms, constantly moving but never being "used up." Similarly, reactive power shuttles between the source and reactive components without producing heat, motion, or light.\n\n' +
          'In an inductor, current lags voltage by 90 degrees. In a capacitor, current leads voltage by 90 degrees. In both cases, the power waveform alternates equally between positive and negative, and its average over a full cycle is zero. The reactive power is calculated as Q = V_rms * I_rms * sin(phi).',
      },
      {
        type: 'text',
        title: 'Apparent Power and the Power Triangle',
        content:
          '**AC Power Formulas:**\n\n' +
          '- **Real Power:** P = V_rms * I_rms * cos(phi) [Watts]\n\n' +
          '- **Reactive Power:** Q = V_rms * I_rms * sin(phi) [VAR]\n\n' +
          '- **Apparent Power:** S = V_rms * I_rms [VA]\n\n' +
          '**Power Triangle:** S^2 = P^2 + Q^2\n\n' +
          '**Power Factor:** PF = P / S = cos(phi), ranges from 0 to 1\n\n' +
          'Real power (P), reactive power (Q), and apparent power (S) form a right triangle. Real power is the horizontal leg, reactive power is the vertical leg, and apparent power is the hypotenuse. A load with a large reactive component has a "tall" triangle — lots of apparent power, but much of it is reactive and does no work.',
      },
      {
        type: 'text',
        title: 'Power Factor — The Efficiency Ratio',
        content:
          'Power factor is defined as the ratio of real power to apparent power: PF = P / S = cos(phi). It ranges from 0 to 1. A power factor of 1 (or "unity") means all the power drawn from the source is doing useful work. A power factor of 0.5 means only half the apparent power is real — the rest is reactive power bouncing back and forth.\n\n' +
          'Why does this matter? Imagine you are a power utility. You must supply enough current to cover the apparent power, even though only real power earns you revenue (your electric meter measures real power in kWh). A factory with a power factor of 0.7 draws 43% more current than necessary to do the same amount of work compared to a factory with unity power factor. That extra current means larger transformers, thicker cables, and more resistive losses in the distribution system.\n\n' +
          'This is why utilities charge industrial customers a penalty for low power factor — typically anything below 0.9. Residential customers are not usually penalized because their loads are relatively small and mostly resistive (heaters, incandescent bulbs, kettles).',
      },
      {
        type: 'text',
        title: 'Leading vs Lagging Power Factor',
        content:
          'Power factor is described as "leading" or "lagging" depending on the relationship between current and voltage. An inductive load (motors, transformers, solenoids) causes current to lag behind voltage — this is a lagging power factor. A capacitive load causes current to lead voltage — this is a leading power factor.\n\n' +
          'In practice, the vast majority of industrial loads are inductive because electric motors dominate factory power consumption. This means industrial power systems almost always have a lagging power factor. The current waveform trails behind the voltage waveform, and the phase angle phi is positive.\n\n' +
          'Think of it this way: an inductor resists changes in current, so the current takes time to "catch up" to the voltage — it lags. A capacitor resists changes in voltage, so the current rushes in before the voltage changes — it leads. The mnemonic "ELI the ICE man" can help: in an inductor (L), voltage (E) leads current (I); in a capacitor (C), current (I) leads voltage (E).',
      },
      {
        type: 'interact',
        title: 'Power Factor Correction with Capacitors',
        content:
          'Since most loads are inductive (lagging), engineers correct the power factor by adding capacitors in parallel with the load. The capacitor provides reactive power locally, so the utility does not have to supply it over long transmission lines. The capacitor\'s leading current partially or fully cancels the inductor\'s lagging current, bringing the net phase angle closer to zero.\n\n' +
          'To calculate the required correction capacitance, you find the reactive power you need to cancel. Suppose a motor draws 10 kW at a power factor of 0.7 lagging. The apparent power is S = 10 / 0.7 = 14.3 kVA. The reactive power is Q = sqrt(S^2 - P^2) = sqrt(14.3^2 - 10^2) = 10.2 kVAR. To correct to PF = 0.95, you need Q_new = P * tan(arccos(0.95)) = 10 * 0.329 = 3.29 kVAR. So the capacitor must supply Q_cap = 10.2 - 3.29 = 6.91 kVAR.\n\n' +
          'This RLC series circuit demonstrates the interaction between resistance, inductance, and capacitance. Run an AC analysis and observe how the impedance changes with frequency — at resonance, the reactive components cancel out and the power factor approaches unity.',
        circuitToLoad: rlcSeries,
        requiredAction: 'Run AC analysis on this RLC circuit and observe the impedance vs frequency behavior.',
      },
      {
        type: 'text',
        title: 'Measuring Power Factor and Industrial Applications',
        content:
          'Power factor can be measured with a power analyzer, which simultaneously samples voltage and current and computes the phase angle between them. Simpler instruments, like a clamp meter with a power factor display, also exist. In large facilities, power factor is monitored continuously by the building management system.\n\n' +
          'Industrial power factor correction is a big business. Factories install capacitor banks — arrays of large capacitors mounted in switchgear cabinets — that can be switched in and out automatically as the load changes throughout the day. These automatic power factor correction (APFC) controllers monitor the phase angle and engage capacitor stages to keep PF above 0.95.\n\n' +
          'The payoff is significant. A factory might reduce its electricity bill by 10-15% just by correcting power factor, because the utility penalty disappears and resistive losses in the plant wiring decrease. Additionally, correcting power factor frees up capacity in transformers and cables, potentially delaying expensive infrastructure upgrades.',
      },
      {
        type: 'quiz',
        title: 'Power Factor Quiz',
        content:
          'Let us test your understanding of AC power and power factor. Think carefully about the power triangle and the relationship between real, reactive, and apparent power.',
        quizQuestion:
          'A motor draws 5 kW of real power at a power factor of 0.6 lagging. What is the apparent power (S) the utility must supply?',
        quizOptions: [
          '3.0 kVA',
          '5.0 kVA',
          '8.33 kVA',
          '12.0 kVA',
        ],
        quizAnswer: 2,
      },
    ],
  },

  // ══════════════════════════════════════════════════════════
  // Lesson 2: AC/DC Conversion — Rectifiers
  // ══════════════════════════════════════════════════════════
  {
    id: 'ac-dc-rectifiers',
    title: 'AC/DC Conversion — Rectifiers',
    description:
      'Learn how diodes convert AC to DC, from the simple half-wave rectifier to the full bridge, and how smoothing capacitors and voltage regulators produce a clean DC supply.',
    estimatedMinutes: 25,
    domain: 'analog',
    steps: [
      {
        type: 'interact',
        title: 'Half-Wave Rectifier — The Simplest Converter',
        content:
          'The most basic AC-to-DC converter uses a single diode. During the positive half-cycle of the AC waveform, the diode is forward-biased and conducts, passing current to the load. During the negative half-cycle, the diode is reverse-biased and blocks current entirely. The result is a pulsating DC waveform that contains only the positive halves of the original sine wave.\n\n' +
          'While simple, the half-wave rectifier is quite wasteful — it literally throws away half the input power by blocking the entire negative cycle. The output has a very high ripple content, meaning it fluctuates wildly between zero and the peak voltage. The ripple frequency equals the input AC frequency (60 Hz in North America, 50 Hz in most of the world).\n\n' +
          'You will also lose about 0.7V across the diode\'s forward voltage drop (for a silicon diode). This loss is insignificant for high-voltage applications but becomes problematic when rectifying low voltages. For a 5V signal, losing 0.7V to the diode is a 14% efficiency hit right off the bat.',
        circuitToLoad: halfWaveRectifier,
        requiredAction: 'Run a transient simulation to see the pulsating DC output of the half-wave rectifier.',
      },
      {
        type: 'text',
        title: 'Full-Wave Rectifier — Using Both Halves',
        content:
          'A full-wave rectifier uses a center-tapped transformer and two diodes. The transformer secondary has a center tap that serves as the ground reference. During each half-cycle, one diode conducts and the other blocks, so current always flows through the load in the same direction. Both halves of the AC waveform are utilized, doubling the ripple frequency to 120 Hz (for a 60 Hz input).\n\n' +
          'Higher ripple frequency is actually good news — it is much easier to smooth out with a capacitor. The output voltage is also higher on average compared to a half-wave rectifier. However, this topology requires a center-tapped transformer, which is bulkier and more expensive than a standard transformer. Also, only half the secondary winding is active at any given time, meaning you effectively use only half the transformer\'s capacity.\n\n' +
          'Each diode in this circuit must withstand a peak inverse voltage (PIV) of twice the peak secondary voltage, because when one diode conducts, the full secondary voltage appears across the reverse-biased diode. This is an important consideration when selecting diode ratings.',
      },
      {
        type: 'interact',
        title: 'Bridge Rectifier — The Industry Standard',
        content:
          'The bridge rectifier uses four diodes arranged in a diamond (bridge) configuration. It achieves full-wave rectification without needing a center-tapped transformer. During the positive half-cycle, two diagonally opposite diodes conduct; during the negative half-cycle, the other two conduct. Current always flows through the load in the same direction regardless of which half-cycle is active.\n\n' +
          'This is by far the most common rectifier topology in power supplies. It makes full use of the transformer secondary, the PIV requirement is only the peak voltage (half of the center-tap topology), and bridge rectifier modules are cheaply available as single four-terminal packages. You can buy a bridge rectifier for pennies.\n\n' +
          'The trade-off is that two diodes are always in the current path (one on the "high side" and one on the "low side"), so you lose about 1.4V instead of 0.7V. For high-current applications, this 1.4V drop translates to significant power dissipation in the diodes, which is why Schottky diodes (with drops around 0.3V each) are sometimes used in low-voltage, high-current designs.',
        circuitToLoad: fullWaveRectifier,
        requiredAction: 'Run a transient simulation to see the full-wave rectified output. Compare the ripple frequency to the half-wave circuit.',
      },
      {
        type: 'text',
        title: 'Ripple Voltage — The Bumpy Road',
        content:
          'The output of any rectifier is not smooth DC — it is a pulsating waveform that rises to the peak voltage and then drops back toward zero (or toward the next peak). This fluctuation is called ripple voltage. Ripple is a problem because most electronic circuits need a stable, constant DC voltage to operate correctly. A microcontroller powered by un-smoothed rectified AC would malfunction or refuse to start.\n\n' +
          'The amount of ripple depends on the load current and the rectifier type. A full-wave or bridge rectifier has twice the ripple frequency of a half-wave, which means the voltage does not drop as far between peaks — each "valley" is shorter. Under no load (no current drawn), the ripple essentially disappears because there is nothing to discharge the waveform between peaks.\n\n' +
          'Ripple voltage is usually specified as a peak-to-peak value (V_pp) or as an RMS value. For most applications, you want ripple to be less than a few percent of the DC output voltage. Achieving this requires a smoothing capacitor, which we will discuss next.',
      },
      {
        type: 'text',
        title: 'Smoothing Capacitors — Filling In the Valleys',
        content:
          'A large capacitor placed across the rectifier output acts as an energy reservoir. When the rectified voltage is near its peak, the capacitor charges up. When the rectified voltage drops between peaks, the capacitor discharges through the load, "filling in" the valleys and keeping the output voltage relatively constant. The result is a much smoother DC voltage with only a small residual ripple.\n\n' +
          'The ripple voltage is approximately V_ripple = I_load / (f * C), where I_load is the DC current drawn by the load, f is the ripple frequency (120 Hz for a full-wave rectifier on 60 Hz mains), and C is the capacitance. This formula tells you that larger capacitance and lower load current both reduce ripple. For example, with I = 1A, f = 120 Hz, and C = 1000 uF, the ripple is about 8.3V — still quite large. You might need 10,000 uF or more for demanding applications.\n\n' +
          'Electrolytic capacitors are the standard choice for smoothing because they offer high capacitance in a compact package. However, they are polarized — connecting them backwards will destroy them (sometimes violently). Always ensure the positive terminal of the cap connects to the positive rail.',
      },
      {
        type: 'text',
        title: 'Capacitor Selection — Bigger Is Not Always Better',
        content:
          'While a larger smoothing capacitor reduces ripple, there are practical limits. A very large capacitor has a very low impedance at the ripple frequency, which means it draws enormous current during the brief moments when the rectified voltage exceeds the capacitor voltage. These short, high-amplitude current pulses are called inrush current.\n\n' +
          'Inrush current stresses the diodes (which must handle the peak current, not just the average), heats up the capacitor\'s Equivalent Series Resistance (ESR), and distorts the current waveform drawn from the mains. In extreme cases, the inrush current at power-on can trip circuit breakers or blow fuses. Power supplies often include an inrush current limiter — a thermistor (NTC) whose resistance is high when cold and drops as it heats up.\n\n' +
          'Capacitor voltage rating is another critical parameter. The smoothing capacitor sees a voltage equal to the peak of the AC voltage. For a 120V RMS mains supply, the peak is about 170V. With some margin, you would choose a capacitor rated for at least 200V. Using an under-rated capacitor risks a spectacular and dangerous failure.',
      },
      {
        type: 'text',
        title: 'Voltage Regulators — Clean, Stable Output',
        content:
          'Even with a smoothing capacitor, the DC output voltage varies with load current and input AC voltage fluctuations. A voltage regulator maintains a constant output voltage regardless of these variations. The classic example is the 7805 — a three-terminal linear regulator that produces a steady 5V output from an input of roughly 7-35V.\n\n' +
          'Linear regulators work by acting as a variable resistor. They continuously adjust their internal resistance to drop whatever excess voltage exists between input and output. The downside is that this excess voltage is dissipated as heat: P_waste = (V_in - V_out) * I_load. If you are dropping 12V to 5V at 1A, the regulator wastes 7W as heat — more than the load consumes! This is why linear regulators are only practical when the voltage difference is small or the current is low.\n\n' +
          'Switching regulators (like buck converters) solve this efficiency problem by rapidly switching the input on and off and using an inductor and capacitor to smooth the output. They can achieve 85-95% efficiency, which is why modern USB chargers and laptop adapters use switching designs rather than heavy, inefficient linear supplies.',
      },
      {
        type: 'text',
        title: 'From Wall Outlet to USB Charger — The Full Chain',
        content:
          'Let us trace the full journey from a wall outlet to the 5V powering your phone. First, mains AC (120V or 230V, depending on your country) enters the charger and hits a small EMI filter that prevents high-frequency noise from escaping back into the mains. Next, a bridge rectifier and smoothing capacitor convert the AC to rough DC — about 170V DC for a 120V mains input.\n\n' +
          'This high-voltage DC feeds a switching converter (typically a flyback topology for small chargers). A control IC rapidly switches a MOSFET transistor on and off at a frequency of 50-200 kHz, driving a small high-frequency transformer. The transformer steps down the voltage, and a secondary-side rectifier and filter produce the final 5V DC output. A feedback loop (often using an optocoupler to bridge the safety isolation barrier) keeps the output at exactly 5V.\n\n' +
          'Modern fast chargers (USB-PD, Qualcomm Quick Charge) add intelligence — a microcontroller in the charger communicates with your phone over the USB data lines to negotiate a higher voltage (9V, 12V, or even 20V) for faster charging. The switching converter adjusts its feedback reference to deliver the negotiated voltage. What seems like a simple "wall wart" is actually a sophisticated piece of power electronics.',
      },
      {
        type: 'quiz',
        title: 'Rectifier Quiz',
        content:
          'Let us check your understanding of rectifier circuits and power supply design.',
        quizQuestion:
          'A bridge rectifier powered by a 60 Hz AC mains supply feeds a smoothing capacitor. What is the ripple frequency at the capacitor?',
        quizOptions: [
          '30 Hz',
          '60 Hz',
          '120 Hz',
          '240 Hz',
        ],
        quizAnswer: 2,
      },
    ],
  },

  // ══════════════════════════════════════════════════════════
  // Lesson 3: Capacitor Banks and Energy Storage
  // ══════════════════════════════════════════════════════════
  {
    id: 'capacitor-banks',
    title: 'Capacitor Banks and Energy Storage',
    description:
      'Explore how capacitors are combined and selected for real power supply designs, from tiny decoupling caps to massive supercapacitor banks.',
    estimatedMinutes: 22,
    domain: 'analog',
    steps: [
      {
        type: 'text',
        title: 'Capacitors in Parallel — Building a Bigger Reservoir',
        content:
          'When you connect capacitors in parallel, their capacitances add directly: C_total = C1 + C2 + C3 + ... This is because parallel connection effectively increases the total plate area available to store charge. Think of it as widening a reservoir — more surface area means more water (charge) can be stored at the same depth (voltage).\n\n' +
          'In power supply design, paralleling capacitors is extremely common. You might see a bank of ten 1000 uF electrolytic capacitors in parallel to create a 10,000 uF energy reservoir for an audio amplifier. Each capacitor also shares the ripple current, reducing the thermal stress on any single component.\n\n' +
          'The energy stored in a capacitor is E = 0.5 * C * V^2. This means doubling the capacitance doubles the stored energy, but doubling the voltage quadruples it. This is why high-voltage capacitor banks store enormous amounts of energy and must be treated with extreme respect — a charged 400V, 10,000 uF capacitor bank stores 800 joules, enough to cause serious injury or death.',
      },
      {
        type: 'text',
        title: 'ESR — The Hidden Resistance Inside Every Capacitor',
        content:
          'An ideal capacitor has zero resistance, but real capacitors have a small internal resistance called Equivalent Series Resistance (ESR). ESR comes from the resistance of the lead wires, the foil electrodes, and the electrolyte (in electrolytic caps). It is typically measured in milliohms to a few ohms, depending on the capacitor type and value.\n\n' +
          'ESR matters because current flowing through a capacitor must pass through this resistance, generating heat. In a power supply smoothing capacitor, the ripple current can be several amps, and even a small ESR can cause significant heating. For example, 2A of ripple current through an ESR of 0.1 ohm generates P = I^2 * R = 0.4W of heat inside the capacitor. That does not sound like much, but capacitors are small and cannot dissipate heat easily.\n\n' +
          'Excessive heating from ESR is the number one killer of electrolytic capacitors. Every 10 degrees Celsius above the rated temperature roughly halves the capacitor\'s lifespan. This is why power supply designers obsess over ESR specifications and why "low-ESR" capacitors command a premium price. In critical applications, multiple capacitors are paralleled not for more capacitance, but to reduce the effective ESR.',
      },
      {
        type: 'text',
        title: 'Ripple Current Ratings — Why Capacitors Get Hot',
        content:
          'Every capacitor has a maximum ripple current rating, specified in its datasheet. This is the maximum AC current that can flow through the capacitor without exceeding its internal temperature limits. Exceeding this rating does not cause immediate failure, but it dramatically shortens the capacitor\'s life.\n\n' +
          'Ripple current heating is entirely caused by ESR. The power dissipated is P = I_ripple_rms^2 * ESR. Capacitor manufacturers specify the ripple current rating at a particular frequency (usually 100 or 120 Hz) and ambient temperature (usually 85 or 105 degrees Celsius). At higher frequencies, the ESR of electrolytic capacitors actually decreases, so the same cap can handle more ripple current at higher frequencies.\n\n' +
          'In a switching power supply operating at 100 kHz or more, the ripple current has high-frequency components that electrolytic capacitors handle poorly (they still have significant ESR at these frequencies). This is why switching supplies use ceramic capacitors in addition to electrolytics — ceramics have extremely low ESR at high frequencies and can handle the high-frequency ripple component that would cook an electrolytic.',
      },
      {
        type: 'text',
        title: 'Electrolytic vs Ceramic vs Film — Choosing the Right Type',
        content:
          'Electrolytic capacitors offer the highest capacitance per unit volume, ranging from 1 uF to tens of thousands of uF. They use a thin oxide layer as the dielectric and a liquid or solid electrolyte. Their weaknesses are relatively high ESR, limited lifespan (2000-10,000 hours at rated temperature), polarity sensitivity, and poor high-frequency performance. Use them for bulk energy storage and low-frequency filtering.\n\n' +
          'Ceramic capacitors are small, cheap, and have excellent high-frequency performance with very low ESR. They range from a few picofarads to about 100 uF (in the largest packages). However, some types (Class 2 ceramics like X7R and Y5V) lose significant capacitance at higher voltages and temperatures — a "10 uF" X7R ceramic at its rated voltage might actually provide only 3-4 uF. Use ceramics for decoupling, high-frequency filtering, and timing circuits.\n\n' +
          'Film capacitors use a thin plastic film as the dielectric. They offer excellent stability, very low ESR, high voltage ratings, and virtually unlimited lifespan. Their downside is larger physical size per unit capacitance. They are the preferred choice for power factor correction, audio signal coupling, and any application where precision and reliability matter more than size. The WIMA, Panasonic, and Vishay brands are well-known in this space.',
      },
      {
        type: 'interact',
        title: 'Decoupling Capacitors — Keeping Power Clean at IC Pins',
        content:
          'Every digital IC switches internal transistors millions or billions of times per second. Each switching event draws a tiny burst of current from the power supply. These rapid current spikes create voltage dips on the power rail — noise that can cause neighboring circuits to malfunction. A decoupling capacitor placed close to the IC\'s power pin acts as a local energy reservoir, providing the instantaneous current the IC needs without disturbing the main power rail.\n\n' +
          'The standard practice is to place a 100 nF (0.1 uF) ceramic capacitor as close as physically possible to each IC\'s VCC and GND pins. For higher-speed ICs, you might add a second, smaller capacitor (10 nF or 1 nF) in parallel to handle the highest-frequency transients. The trace length between the capacitor and the IC pins should be minimized — even a few millimeters of extra trace adds inductance that degrades the capacitor\'s effectiveness at high frequencies.\n\n' +
          'This RC low-pass filter demonstrates how a capacitor filters high-frequency noise. Run an AC analysis and observe how higher frequencies are attenuated — this is the same principle behind decoupling capacitors.',
        circuitToLoad: rcLowPass,
        requiredAction: 'Run AC analysis on the RC filter and observe high-frequency attenuation.',
      },
      {
        type: 'text',
        title: 'Bulk Capacitors — Energy Reservoir for Load Transients',
        content:
          'While decoupling caps handle fast, small current spikes, bulk capacitors address slower, larger load changes. When a processor suddenly wakes up from sleep mode and demands several amps of current, the voltage regulator needs time to ramp up its output. During that brief delay (microseconds to milliseconds), bulk capacitors supply the extra current, preventing the voltage from drooping below the processor\'s minimum operating voltage.\n\n' +
          'Bulk capacitors are typically large electrolytic or tantalum capacitors in the range of 10-1000 uF, placed near the voltage regulator output. They work in concert with the smaller ceramic decoupling caps: the bulk caps handle low-frequency transients (kHz range), while the ceramics handle high-frequency transients (MHz range). Together, they form a multi-tier energy storage system.\n\n' +
          'The total capacitance needed depends on the maximum load step, the allowable voltage droop, and the regulator\'s response time. A rough formula is C >= I_step * t_response / V_droop. If a load can suddenly demand 2A extra, the regulator responds in 10 microseconds, and you allow 50 mV of droop, you need C >= 2 * 10e-6 / 0.05 = 400 uF.',
      },
      {
        type: 'text',
        title: 'Supercapacitors — Bridging Batteries and Capacitors',
        content:
          'Supercapacitors (also called ultracapacitors or EDLCs — Electric Double-Layer Capacitors) blur the line between capacitors and batteries. They offer capacitances from 1 Farad to several thousand Farads — millions of times larger than conventional capacitors. They achieve this by using an electrochemical double layer at the interface between a high-surface-area carbon electrode and an electrolyte.\n\n' +
          'Unlike batteries, supercapacitors charge and discharge in seconds rather than hours, can handle hundreds of thousands of charge-discharge cycles without degradation, and work over a wide temperature range. However, their energy density (Wh/kg) is much lower than batteries — roughly 5-10% of a lithium-ion cell. They also have a low voltage per cell (2.5-2.7V) and a relatively high self-discharge rate.\n\n' +
          'Supercapacitors excel in applications that need short bursts of high power: regenerative braking in electric buses, backup power for memory in electronics (replacing coin cell batteries), peak power assist for wireless IoT sensors, and grid-scale frequency regulation. A supercapacitor bank in an electric bus can capture braking energy and release it during acceleration, improving fuel efficiency by 20-30%.',
      },
      {
        type: 'text',
        title: 'Practical Design — Selecting Caps for a Power Supply',
        content:
          'Let us walk through capacitor selection for a 5V, 3A switching power supply. The design uses a buck converter switching at 500 kHz. At the output, we need capacitors to filter the switching ripple and handle load transients.\n\n' +
          'First, the bulk capacitance: we want to handle a 3A load step with less than 100 mV of voltage droop while the control loop responds (approximately 20 microseconds). C >= 3 * 20e-6 / 0.1 = 600 uF. We choose two 330 uF, 10V, low-ESR electrolytic capacitors in parallel, giving 660 uF total and sharing the ripple current.\n\n' +
          'Next, the high-frequency filtering: the buck converter\'s switching ripple at 500 kHz needs low-ESR ceramics to absorb it. We place four 22 uF X7R ceramic capacitors (derated to about 15 uF each at 5V) in parallel, providing 60 uF of high-frequency capacitance with ESR well under 5 milliohms. We also add two 100 nF ceramics for very high-frequency noise. On the input side, similar logic applies — ceramic caps to handle the pulsing input current and an electrolytic for bulk storage. The result is a robust, multi-tier capacitor network that keeps the output clean under all operating conditions.',
      },
      {
        type: 'quiz',
        title: 'Capacitor Banks Quiz',
        content:
          'Test your understanding of capacitor selection and energy storage.',
        quizQuestion:
          'Why are ceramic capacitors placed in parallel with electrolytic capacitors in switching power supplies?',
        quizOptions: [
          'Ceramics are cheaper, so they reduce total cost',
          'Ceramics have low ESR at high frequencies and handle switching ripple that would overheat electrolytics',
          'Ceramics have higher capacitance than electrolytics',
          'Ceramics provide the bulk energy storage while electrolytics handle high-frequency noise',
        ],
        quizAnswer: 1,
      },
    ],
  },

  // ══════════════════════════════════════════════════════════
  // Lesson 4: Motors and Generators
  // ══════════════════════════════════════════════════════════
  {
    id: 'motors-generators',
    title: 'Motors and Generators',
    description:
      'Discover how electricity and magnetism work together to create motion and generate power. From simple DC motors to H-bridges and stepper motors.',
    estimatedMinutes: 25,
    domain: 'analog',
    steps: [
      {
        type: 'text',
        title: 'Electromagnetism — Current Creates a Magnetic Field',
        content:
          'One of the most fundamental discoveries in physics is that electric current creates a magnetic field around the wire carrying it. Wrap that wire into a coil, and the magnetic fields from each turn reinforce each other, creating an electromagnet. The more turns and the more current, the stronger the magnetic field.\n\n' +
          'This relationship works both ways: a changing magnetic field creates an electric field (and therefore a voltage) in a nearby conductor. This two-way interaction between electricity and magnetism — called electromagnetism — is the foundation of motors, generators, transformers, inductors, and even radio antennas. James Clerk Maxwell unified these phenomena mathematically in the 1860s, and his equations remain the bedrock of electrical engineering.\n\n' +
          'Think of an electromagnet as a "switchable" magnet. Unlike a permanent magnet, you can turn it on and off by controlling the current, reverse its polarity by reversing the current direction, and vary its strength by changing the current amplitude. This controllability is what makes electric motors possible.',
      },
      {
        type: 'text',
        title: 'The Motor Principle — Force on a Current-Carrying Wire',
        content:
          'Place a current-carrying wire inside a magnetic field, and it experiences a force. This is the motor principle, also known as the Lorentz force. The force is perpendicular to both the current direction and the magnetic field direction — you can use the "right-hand rule" to determine which way the wire will be pushed.\n\n' +
          'The magnitude of the force is F = B * I * L, where B is the magnetic field strength (in Tesla), I is the current (in Amps), and L is the length of wire inside the field (in meters). This force is what makes a motor spin. By arranging a coil of wire inside a magnetic field and passing current through it, the forces on opposite sides of the coil create a torque that rotates the coil.\n\n' +
          'Here is a concrete analogy: imagine holding a garden hose between two strong magnets. When you turn on the water (current), the hose (wire) gets pushed sideways. The stronger the water flow or the stronger the magnets, the harder the push. Now imagine bending that hose into a loop — the push on each side creates a twisting force (torque) that spins the loop. That is a motor.',
      },
      {
        type: 'text',
        title: 'DC Motors — Commutator, Brushes, and Back-EMF',
        content:
          'A basic DC motor has a coil of wire (the rotor or armature) spinning inside a permanent magnet (the stator). The key problem is that as the coil rotates, the direction of the force reverses every half turn, which would cause the motor to oscillate rather than spin continuously. The commutator solves this — it is a split ring that reverses the current direction in the coil every half turn, ensuring the torque always pushes in the same rotational direction.\n\n' +
          'Carbon brushes press against the commutator to make electrical contact with the spinning rotor. This brush-commutator interface is the Achilles heel of DC motors — it causes electrical noise (sparking), mechanical wear, and limits the maximum speed. Brushless DC (BLDC) motors eliminate this problem by using electronic switching instead of a mechanical commutator, which is why they dominate in modern applications like drones, electric vehicles, and computer fans.\n\n' +
          'As a DC motor spins, it also acts as a generator — the rotating coil in the magnetic field generates a voltage that opposes the applied voltage. This is called back-EMF (Electromotive Force). Back-EMF increases with speed: V_back = k * omega, where k is a motor constant and omega is the rotational speed. At no load, the motor speeds up until back-EMF nearly equals the supply voltage and almost no current flows. Under load, the motor slows down, back-EMF decreases, more current flows, and more torque is produced.',
      },
      {
        type: 'interact',
        title: 'DC Motor Speed Control with PWM',
        content:
          'You could control a DC motor\'s speed by varying the supply voltage, but this is inefficient. Instead, we use Pulse Width Modulation (PWM): rapidly switching the full supply voltage on and off. The motor\'s mechanical inertia and inductance smooth out the pulses, so it responds to the average voltage. By varying the duty cycle (the percentage of time the switch is "on"), you control the average voltage and therefore the speed.\n\n' +
          'At 50% duty cycle, the motor sees half the average voltage and spins at roughly half speed. At 25%, it spins slower; at 75%, faster. The switching frequency is typically 10-50 kHz — fast enough that the motor cannot respond to individual pulses, but not so fast that switching losses in the transistor become significant.\n\n' +
          'PWM is incredibly efficient because the switching transistor (usually a MOSFET) is either fully on (very low resistance, very little power dissipated) or fully off (no current, no power dissipated). The only losses occur during the brief transition between on and off states. A PWM motor controller can achieve 95%+ efficiency, compared to perhaps 50% for a simple variable resistor speed control. This circuit demonstrates a MOSFET-based PWM driver.',
        circuitToLoad: pwmMotorDriver,
        requiredAction: 'Run a transient simulation to see the PWM switching waveform and observe the MOSFET gate and drain voltages.',
      },
      {
        type: 'text',
        title: 'The Generator Principle — Motion Creates Voltage',
        content:
          'The generator principle is the motor principle in reverse. When you move a conductor through a magnetic field (or equivalently, when a changing magnetic field passes through a conductor), a voltage is induced in the conductor. This is Faraday\'s law of electromagnetic induction, and it is the basis of all electrical power generation.\n\n' +
          'The induced voltage is proportional to the rate at which the magnetic flux through the conductor changes: V = -N * d(phi)/dt, where N is the number of turns and phi is the magnetic flux. Spin a coil of wire inside a magnetic field, and you generate an alternating voltage — positive on one half of the rotation, negative on the other. This is the fundamental operating principle of every generator at every power plant in the world.\n\n' +
          'The same principle explains why a transformer works: AC current in the primary coil creates a changing magnetic field, which induces a voltage in the secondary coil. No moving parts needed — the "motion" is the alternating magnetic field itself. This is also why transformers do not work with DC: a steady magnetic field does not change, so no voltage is induced.',
      },
      {
        type: 'text',
        title: 'AC Generators and Motor-Generator Duality',
        content:
          'An AC generator (alternator) uses slip rings instead of a commutator. Slip rings are continuous rings (not split), so they do not reverse the current direction. The output is a natural sinusoidal AC voltage whose frequency depends on the rotational speed: f = (N_poles * RPM) / 120. A two-pole generator spinning at 3600 RPM produces 60 Hz, which is the standard frequency in North America.\n\n' +
          'Here is a beautiful fact about motors and generators: they are the same machine. A motor converts electrical energy to mechanical energy; a generator converts mechanical energy to electrical energy. If you spin a motor\'s shaft with an external force, it generates electricity. If you apply electricity to a generator, it spins as a motor. This duality is not just theoretical — it is exploited constantly in engineering.\n\n' +
          'Electric vehicles use this duality for regenerative braking. When you lift your foot off the accelerator, the motor controller reconfigures the drive motor as a generator. The car\'s momentum spins the motor, which generates electricity that charges the battery. The electromagnetic resistance to spinning (Lenz\'s law) slows the car down, recovering energy that would otherwise be lost as heat in the brake pads.',
      },
      {
        type: 'text',
        title: 'H-Bridge — Controlling Motor Direction',
        content:
          'To reverse a DC motor, you need to reverse the polarity of the voltage across it. An H-bridge circuit uses four switches (typically MOSFETs) arranged in an H pattern around the motor. By activating the top-left and bottom-right switches, current flows one way through the motor. By activating the top-right and bottom-left switches, current flows the other way, reversing the motor direction.\n\n' +
          'The name "H-bridge" comes from the circuit diagram\'s shape: the motor forms the crossbar of the H, and the four switches form the vertical legs. You must never activate both switches on the same side simultaneously — this creates a short circuit from the power supply directly to ground (called "shoot-through"), which can destroy the switches instantly. H-bridge driver ICs include dead-time logic to prevent this.\n\n' +
          'By combining PWM with an H-bridge, you get full four-quadrant control of a DC motor: forward at variable speed, reverse at variable speed, braking (shorting the motor terminals through the bridge), and coasting (all switches off). H-bridge ICs like the L298N (for hobby projects) and DRV8833 (for more efficient applications) are ubiquitous in robotics.',
      },
      {
        type: 'text',
        title: 'Stepper Motors and Servo Motors',
        content:
          'A stepper motor divides a full rotation into a fixed number of discrete steps — typically 200 steps per revolution (1.8 degrees per step). It has multiple coils that are energized in sequence by a driver circuit. Each pulse advances the motor by exactly one step, so you can achieve precise position control without a feedback sensor. Stepper motors are the workhorses of 3D printers, CNC machines, and any application requiring precise, repeatable positioning.\n\n' +
          'The trade-off is that steppers are relatively inefficient, generate heat even when stationary (because the coils must stay energized to hold position), and lose torque at high speeds. They can also "miss steps" under excessive load, losing position without the controller knowing — there is no feedback to detect this.\n\n' +
          'Servo motors solve the feedback problem by combining a motor (often brushless DC) with a position encoder and a closed-loop controller. The encoder continuously reports the actual shaft position, and the controller adjusts the motor drive to minimize the error between the desired and actual positions. Industrial servo systems can achieve extraordinary precision (micron-level) and dynamic response. RC hobby servos are a simplified version: a small DC motor with a potentiometer for position feedback and a built-in control circuit, all in a compact package.',
      },
      {
        type: 'quiz',
        title: 'Motors and Generators Quiz',
        content:
          'Test your understanding of electric motors and generators.',
        quizQuestion:
          'What is back-EMF in a DC motor, and what happens to it as the motor speeds up?',
        quizOptions: [
          'Back-EMF is the voltage drop across the brushes. It decreases as the motor speeds up.',
          'Back-EMF is a voltage generated by the spinning rotor that opposes the supply voltage. It increases with motor speed.',
          'Back-EMF is the inductive kickback when the motor is turned off. It is independent of speed.',
          'Back-EMF is the resistance of the motor windings. It stays constant regardless of speed.',
        ],
        quizAnswer: 1,
      },
      {
        type: 'quiz',
        title: 'H-Bridge Quiz',
        content:
          'One more question on motor control circuits.',
        quizQuestion:
          'In an H-bridge motor driver, what happens if both switches on the same side are turned on simultaneously?',
        quizOptions: [
          'The motor spins at maximum speed',
          'The motor brakes and stops quickly',
          'A short circuit occurs from power supply to ground, potentially destroying the switches',
          'The motor reverses direction immediately',
        ],
        quizAnswer: 2,
      },
    ],
  },

  // ══════════════════════════════════════════════════════════
  // Lesson 5: Antennas and Electromagnetic Radiation
  // ══════════════════════════════════════════════════════════
  {
    id: 'antennas',
    title: 'Antennas and Electromagnetic Radiation',
    description:
      'Learn how electrical signals become radio waves, how antennas work, and why impedance matching is crucial for efficient wireless communication.',
    estimatedMinutes: 25,
    domain: 'analog',
    steps: [
      {
        type: 'text',
        title: 'Electromagnetic Waves — Signals Through the Air',
        content:
          'Maxwell\'s equations predict that a changing electric field creates a magnetic field, and a changing magnetic field creates an electric field. When these changes happen rapidly enough, the fields detach from the wire and propagate outward through space as an electromagnetic (EM) wave, traveling at the speed of light — approximately 300 million meters per second.\n\n' +
          'EM waves are everywhere. Radio signals, Wi-Fi, Bluetooth, cell phone signals, microwave oven radiation, infrared heat, visible light, ultraviolet, X-rays, and gamma rays are all electromagnetic waves — they differ only in frequency. Radio waves (used for communication) occupy frequencies from roughly 3 kHz to 300 GHz, with wavelengths ranging from 100 kilometers down to 1 millimeter.\n\n' +
          'The key insight is that to launch an EM wave into space, you need an alternating current at the desired frequency flowing through a conductor of the right size. That conductor is an antenna. Similarly, an EM wave passing by a conductor induces a tiny alternating current in it — that is how a receiving antenna works. The antenna is a transducer: it converts between guided electrical signals on a wire and radiated electromagnetic waves in free space.',
      },
      {
        type: 'text',
        title: 'What Is an Antenna? — The Transducer Between Wire and Air',
        content:
          'An antenna is simply a conductor shaped and sized to efficiently convert electrical current into radiated electromagnetic waves (transmission) or to capture radiated waves and convert them back into electrical current (reception). The same antenna works equally well for both — this is the principle of reciprocity.\n\n' +
          'Not every piece of wire is a good antenna. For efficient radiation, the antenna\'s dimensions must be a significant fraction of the wavelength of the signal. A piece of wire that is far shorter than the wavelength is a terrible antenna — almost all the energy is reflected back to the source instead of being radiated. This is why you never worry about your household wiring radiating 60 Hz energy: the wavelength at 60 Hz is 5000 kilometers, and your wiring is far too short to act as an antenna.\n\n' +
          'Conversely, at 2.4 GHz (Wi-Fi), the wavelength is only about 12.5 cm, so a 6 cm piece of wire (a quarter-wavelength monopole) makes a perfectly adequate antenna. This is why your Wi-Fi router has those short stubby antennas, while AM radio stations use towers hundreds of meters tall (the wavelength at 1 MHz is 300 meters).',
      },
      {
        type: 'interact',
        title: 'The Dipole Antenna — Simple and Fundamental',
        content:
          'The dipole antenna is the most fundamental antenna type. It consists of two conductive elements (rods or wires) of equal length, fed at the center by a transmission line. The most common variant is the half-wave dipole, where the total length is approximately half the wavelength (lambda/2). Each arm is therefore a quarter wavelength long.\n\n' +
          'When an AC signal is applied to the center of a dipole, current flows outward along both arms and reflects at the ends. This creates a standing wave pattern with maximum current at the center and zero current at the tips. The oscillating current distribution creates the radiating electromagnetic field. The radiation pattern of a half-wave dipole is doughnut-shaped: maximum radiation broadside to the antenna (perpendicular to the wire) and no radiation off the ends.\n\n' +
          'This circuit models a dipole antenna as its equivalent RLC circuit: a radiation resistance in series with the antenna\'s natural inductance and capacitance. At resonance, the reactive components cancel and the impedance is purely resistive at about 73 ohms.',
        circuitToLoad: dipoleAntennaEquiv,
        requiredAction: 'Run AC analysis to see the impedance vs frequency of the dipole antenna model. Note the resonant frequency where impedance is minimum.',
      },
      {
        type: 'text',
        title: 'Wavelength, Frequency, and Antenna Size',
        content:
          'The relationship between frequency and wavelength is: lambda = c / f, where c is the speed of light (3 x 10^8 m/s) and f is the frequency in Hz. Higher frequency means shorter wavelength, which means smaller antennas. This is one of the driving forces behind the push to higher frequencies in wireless communication: smaller antennas enable smaller devices.\n\n' +
          'A half-wave dipole for FM radio at 100 MHz is about 1.5 meters long — feasible for a car antenna. A half-wave dipole for a 900 MHz cell phone signal is about 16.7 cm — it fits inside the phone (as a printed trace on the circuit board). At 5.8 GHz (Wi-Fi 6E), a half-wave dipole is only 2.6 cm — tiny enough to fit several in a single router.\n\n' +
          'At the other extreme, submarine communications use Extremely Low Frequency (ELF) signals around 76 Hz, where the wavelength is about 3950 km. Building a traditional antenna is impossible at these frequencies, so the transmitting antenna is literally tens of kilometers of wire laid across the ground in Wisconsin and Michigan, and the submarines trail long wire antennas behind them underwater.',
      },
      {
        type: 'text',
        title: 'Antenna Impedance and Why 50 Ohms Is Standard',
        content:
          'Like any electrical component, an antenna has an impedance — a combination of resistance and reactance. The resistive part represents the power actually radiated into space (radiation resistance) plus any power lost as heat in the conductor (loss resistance). The reactive part represents energy stored in the near field that does not radiate.\n\n' +
          'At resonance (when the antenna length is properly matched to the frequency), the reactive part vanishes, and the impedance is purely resistive. The radiation resistance of a half-wave dipole at resonance is about 73 ohms. A quarter-wave monopole over a ground plane has about 36 ohms. Other antenna types have different impedances.\n\n' +
          'So why is 50 ohms the standard? It is a practical compromise. The impedance that minimizes loss in a coaxial cable is around 77 ohms, while the impedance that maximizes power handling is around 30 ohms. The geometric mean is about 50 ohms, and it turns out to be a good match for many common antenna types. The 75-ohm standard used in television and cable systems was chosen to minimize cable loss (more important for long runs of coax), while 50 ohms dominates in radio, cellular, and test equipment.',
      },
      {
        type: 'interact',
        title: 'Impedance Matching — Maximum Power Transfer',
        content:
          'For maximum power transfer from a transmitter to an antenna (or from an antenna to a receiver), the impedances must match. If a 50-ohm transmitter feeds a 50-ohm antenna through a 50-ohm cable, all the power flows smoothly from source to antenna and is radiated. If the impedances do not match, some power is reflected back toward the source, reducing efficiency and potentially damaging the transmitter.\n\n' +
          'Think of it like pushing a child on a swing. If you push at the right moment (impedance match), all your energy goes into making the swing go higher. If you push at the wrong moment (impedance mismatch), you waste energy or even slow the swing down. In electrical terms, the reflected power is wasted as heat in the transmission line or must be absorbed by the transmitter.\n\n' +
          'This circuit shows an L-network matching circuit that transforms antenna impedance to match the 50-ohm source. Run an AC analysis to see how the matching network maximizes power transfer at the design frequency.',
        circuitToLoad: antennaMatchingNetwork,
        requiredAction: 'Run AC analysis and observe how the matching network optimizes power transfer at the target frequency.',
      },
      {
        type: 'text',
        title: 'Antenna Patterns — Directional vs Omnidirectional',
        content:
          'An antenna does not necessarily radiate equally in all directions. The radiation pattern describes how the radiated power varies with direction. An omnidirectional antenna (like a vertical monopole) radiates equally in all horizontal directions but not vertically — its pattern looks like a doughnut. This is ideal for broadcast stations and base stations that need to cover all directions.\n\n' +
          'A directional antenna concentrates its radiation in a preferred direction, like a flashlight focuses light into a beam. The Yagi-Uda antenna (the classic TV antenna with a boom and multiple elements) is a common directional antenna. By focusing energy in one direction, it achieves higher "gain" — the signal is stronger in the preferred direction than it would be from an omnidirectional antenna using the same power.\n\n' +
          'Antenna gain is measured in dBi (decibels relative to an isotropic radiator — a hypothetical point source that radiates equally in all directions). A half-wave dipole has a gain of 2.15 dBi. A typical Yagi antenna might have 10-15 dBi of gain. A large parabolic dish antenna (like a satellite dish) might achieve 30-40 dBi. Remember, gain does not mean the antenna creates power — it redistributes the available power, concentrating it in certain directions at the expense of others.',
      },
      {
        type: 'text',
        title: 'Practical Antenna Types',
        content:
          'The Yagi-Uda antenna is the classic rooftop TV antenna: a driven element (a dipole), a reflector element behind it, and one or more director elements in front. Each added director increases gain and narrows the beam. Yagis are used for TV reception, amateur radio, and point-to-point links.\n\n' +
          'Patch (microstrip) antennas are flat, rectangular patches of copper on a circuit board. They are low-profile, easy to manufacture, and can be integrated directly into a product\'s PCB. Your smartphone has multiple patch antennas for cellular, Wi-Fi, Bluetooth, GPS, and NFC — all printed on the phone\'s internal circuit board. Their bandwidth is relatively narrow, so wideband applications may need creative design techniques.\n\n' +
          'Parabolic dish antennas use a curved reflector to focus all incoming waves onto a small feed antenna at the focal point, achieving extremely high gain. Your satellite TV dish, deep-space communication antennas, and radio telescopes all use this principle. The larger the dish relative to the wavelength, the higher the gain and the narrower the beam. The Arecibo telescope (before its collapse) had a 305-meter dish, and the FAST telescope in China has a 500-meter dish — achieving phenomenal sensitivity for detecting faint signals from across the universe.',
      },
      {
        type: 'quiz',
        title: 'Antennas Quiz',
        content:
          'Test your understanding of antennas and electromagnetic radiation.',
        quizQuestion:
          'A Wi-Fi signal operates at 2.4 GHz. Approximately how long is a half-wave dipole antenna for this frequency? (Speed of light = 3 x 10^8 m/s)',
        quizOptions: [
          '1.25 meters',
          '12.5 centimeters',
          '62.5 centimeters',
          '6.25 centimeters',
        ],
        quizAnswer: 3,
      },
    ],
  },

  // ══════════════════════════════════════════════════════════
  // Lesson 6: Transmission Lines
  // ══════════════════════════════════════════════════════════
  {
    id: 'transmission-lines',
    title: 'Transmission Lines',
    description:
      'Learn when a wire stops being "just a wire" and becomes a transmission line, and why impedance matching and controlled impedance matter for high-speed signals.',
    estimatedMinutes: 22,
    domain: 'analog',
    steps: [
      {
        type: 'text',
        title: 'What Is a Transmission Line? Not Just a Wire!',
        content:
          'In basic circuit theory, we assume that a wire is a perfect conductor: zero resistance, zero delay, and the voltage at one end is instantly the same as the voltage at the other end. This works fine for low-frequency circuits where the wavelength of the signal is much larger than the physical dimensions of the circuit. But when frequencies get high enough (or wires get long enough), this assumption breaks down dramatically.\n\n' +
          'A transmission line is any structure that guides electromagnetic energy from one point to another. At high frequencies, the wire itself has distributed inductance and capacitance along its length. A signal launched at one end does not appear instantly at the other end — it propagates as a wave, bouncing back and forth if the impedances are not matched. A pair of wires, a coaxial cable, a PCB trace over a ground plane — these are all transmission lines.\n\n' +
          'The crucial mindset shift is this: at high frequencies, you cannot think of wires as simple connections. You must think of them as waveguides with characteristic impedance, propagation delay, and the potential for reflections. This is the domain of transmission line theory, and it is essential for anyone working with RF circuits, high-speed digital design, or signal integrity.',
      },
      {
        type: 'text',
        title: 'When Does a Wire Become a Transmission Line? The Lambda/10 Rule',
        content:
          'The rule of thumb is: when the length of the wire exceeds about one-tenth of the signal\'s wavelength (lambda/10), you must treat it as a transmission line. Below this length, lumped-circuit analysis (treating the wire as an ideal connection) is usually adequate. Above it, wave effects become significant.\n\n' +
          'Let us apply this rule. At 60 Hz (power line frequency), the wavelength is 5000 km. Lambda/10 is 500 km — so for ordinary building wiring (even a few hundred meters), lumped analysis is fine. At 100 MHz (FM radio or a fast digital clock), the wavelength is 3 meters, and lambda/10 is 30 cm. A PCB trace longer than 30 cm at 100 MHz must be treated as a transmission line. At 1 GHz, lambda/10 is only 3 cm — even a short trace between two chips on a circuit board needs transmission line treatment.\n\n' +
          'This is why high-speed digital design is so challenging. A modern processor clock running at 3 GHz has a wavelength of 10 cm, and lambda/10 is just 1 cm. Every PCB trace carrying this clock signal must be carefully designed as a controlled-impedance transmission line, or the signal will be distorted by reflections and ringing.',
      },
      {
        type: 'interact',
        title: 'Characteristic Impedance Z0 and Wave Propagation',
        content:
          'Every transmission line has a characteristic impedance, Z0, determined by its physical geometry and the materials used. For a coaxial cable, Z0 depends on the ratio of the outer conductor\'s inner diameter to the inner conductor\'s outer diameter, and on the dielectric constant of the insulator between them. For a PCB trace, Z0 depends on the trace width, the distance to the ground plane, and the PCB material\'s dielectric constant.\n\n' +
          'Z0 is not a resistance you can measure with a multimeter — it is a property of the transmission line\'s geometry. It describes the ratio of voltage to current for a wave traveling along the line. A 50-ohm coaxial cable means that a signal propagating along it has a voltage-to-current ratio of 50 ohms at every point. This is true regardless of the cable\'s length.\n\n' +
          'This circuit models a quarter-wave matching section using lumped elements. Run an AC analysis to observe how the impedance transformation works across frequency.',
        circuitToLoad: quarterWaveMatch,
        requiredAction: 'Run AC analysis and observe the impedance matching behavior across frequency.',
      },
      {
        type: 'text',
        title: 'Reflections — What Happens When Impedance Does Not Match',
        content:
          'When a wave traveling along a transmission line hits a point where the impedance changes (called a discontinuity), part of the wave\'s energy continues forward and part is reflected back toward the source. This is exactly analogous to a sound wave hitting a wall, or light reflecting off a glass surface — any impedance change causes reflections.\n\n' +
          'The reflection coefficient, Gamma, describes how much is reflected: Gamma = (Z_L - Z0) / (Z_L + Z0), where Z_L is the load impedance and Z0 is the line\'s characteristic impedance. If Z_L = Z0, Gamma = 0 — no reflection, perfect match. If the line is open (Z_L = infinity), Gamma = +1 — total reflection with the same polarity. If the line is shorted (Z_L = 0), Gamma = -1 — total reflection with inverted polarity.\n\n' +
          'In a digital circuit, reflections cause ringing: the signal oscillates around its final value before settling. On an oscilloscope, this looks like a damped oscillation after each rising or falling edge. Severe ringing can cause a receiver to see multiple transitions for a single edge, leading to data errors. This is why high-speed buses like DDR memory require carefully controlled impedance traces with termination resistors at each end.',
      },
      {
        type: 'text',
        title: 'Standing Waves and VSWR',
        content:
          'When reflections occur on a transmission line, the forward and reflected waves combine to create a standing wave pattern. At some points along the line, the waves add constructively (voltage maxima), and at other points they add destructively (voltage minima). The ratio of maximum to minimum voltage along the line is called the Voltage Standing Wave Ratio: VSWR = V_max / V_min.\n\n' +
          'A perfect impedance match gives VSWR = 1:1 (no standing waves). A total mismatch gives VSWR = infinity:1. In practice, a VSWR of 1.5:1 or less is considered a good match for most applications. A VSWR of 2:1 means about 11% of the power is reflected — often acceptable but not ideal. A VSWR above 3:1 usually indicates a problem that needs attention.\n\n' +
          'VSWR is the standard metric used by RF engineers to evaluate antenna connections and cable assemblies. You measure it with an instrument called an SWR meter or a network analyzer. In the amateur radio world, checking the SWR of your antenna system is the first step before transmitting — high SWR means wasted power and potential damage to your transmitter.',
      },
      {
        type: 'text',
        title: 'The Smith Chart — A Conceptual Overview',
        content:
          'The Smith chart is a graphical tool used by RF engineers to visualize impedance and solve matching problems. It maps all possible impedances onto a circular chart using normalized coordinates. The center of the chart represents a perfect 50-ohm match (for a 50-ohm system), the right edge represents an open circuit, and the left edge represents a short circuit.\n\n' +
          'While it looks intimidating at first, the Smith chart is incredibly powerful. Moving along a transmission line corresponds to rotating around the chart. Adding a series inductor moves you clockwise along a constant resistance circle. Adding a shunt capacitor moves you along a constant conductance circle. Designing a matching network becomes a matter of finding a path from your starting impedance (the load) to the center of the chart (the perfect match).\n\n' +
          'Modern network analyzers display measurements directly on a Smith chart, and RF simulation software uses it extensively. You do not need to master the Smith chart to understand transmission lines, but knowing that it exists and what it represents is important context. Many RF engineers consider it the single most useful tool in their discipline — some even have it tattooed on their arms.',
      },
      {
        type: 'text',
        title: 'Practical Transmission Line Types',
        content:
          'Coaxial cable (coax) is the most common transmission line. It has a center conductor surrounded by a dielectric insulator, a braided or solid outer shield, and a protective jacket. The shield confines the electromagnetic field between the inner and outer conductors, preventing radiation and providing excellent noise immunity. Common types include RG-58 (50 ohm, thin), RG-213 (50 ohm, thick), and RG-6 (75 ohm, used for cable TV).\n\n' +
          'Microstrip is a PCB trace running over a ground plane on the other side of the board. It is the most common transmission line in PCB design because it is easy to manufacture and accessible for probing and debugging. The characteristic impedance depends on trace width, board thickness, and dielectric constant. A typical 50-ohm microstrip on standard FR-4 is about 12 mils wide on a 6.7 mil thick substrate.\n\n' +
          'Stripline is a trace sandwiched between two ground planes inside the PCB stackup. It is completely shielded by the ground planes, giving better noise immunity and lower radiation than microstrip. However, it is harder to probe and has higher losses. High-speed buses in modern computers often use stripline for critical signals like DDR memory interfaces, PCIe lanes, and USB 3.0+ connections.',
      },
      {
        type: 'text',
        title: 'PCB Trace Design — Controlled Impedance for High-Speed Signals',
        content:
          'When designing a PCB for high-speed signals, you must specify controlled impedance traces. This means telling the PCB fabricator exactly what trace width and dielectric thickness you need to achieve a target impedance (usually 50 ohms for single-ended signals or 100 ohms differential). The fabricator adjusts the manufacturing process to hit these targets and verifies them with a Time Domain Reflectometer (TDR) — an instrument that sends a fast pulse down the trace and analyzes the reflections.\n\n' +
          'Beyond impedance, high-speed PCB design requires attention to trace routing rules: keep differential pairs closely spaced and matched in length; avoid sharp corners (use 45-degree bends or arcs); minimize via transitions (each via is an impedance discontinuity); provide continuous ground plane under signal traces (gaps in the ground plane cause impedance changes); and add proper termination (resistors at the end of transmission lines to absorb reflections).\n\n' +
          'These constraints might seem extreme, but they are essential. A modern DDR4 memory bus runs at 2400 MHz with sub-nanosecond rise times. At these speeds, every millimeter of trace matters. A single poorly routed signal can cause intermittent memory errors that are nearly impossible to debug. Signal integrity is where analog electronics meets digital design, and transmission line theory is the bridge between them.',
      },
      {
        type: 'quiz',
        title: 'Transmission Lines Quiz',
        content:
          'Test your understanding of transmission line theory.',
        quizQuestion:
          'A 50-ohm transmission line is terminated with a 150-ohm load. What is the reflection coefficient?',
        quizOptions: [
          '0.0 (no reflection)',
          '0.5 (half the signal is reflected)',
          '1.0 (total reflection)',
          '0.33 (one-third of the signal is reflected)',
        ],
        quizAnswer: 1,
      },
    ],
  },

  // ══════════════════════════════════════════════════════════
  // Lesson 7: Op-Amp Internals
  // ══════════════════════════════════════════════════════════
  {
    id: 'opamp-internals',
    title: 'Op-Amp Internals',
    description:
      'Peek inside the operational amplifier. Understand the differential pair, current mirrors, gain stages, and why real op-amps deviate from the ideal.',
    estimatedMinutes: 25,
    domain: 'analog',
    steps: [
      {
        type: 'text',
        title: 'Inside the Op-Amp — Transistors All the Way Down',
        content:
          'You have learned to use op-amps as "black boxes" with rules like virtual short and infinite input impedance. Now it is time to look inside. An op-amp is an integrated circuit containing dozens of transistors, resistors, and capacitors, all fabricated on a single silicon chip. Understanding how they work together gives you deeper insight into op-amp behavior and helps you understand the limitations of real devices.\n\n' +
          'A typical op-amp has three main stages: (1) a differential input stage that amplifies the difference between the two input pins while rejecting signals common to both; (2) a high-gain intermediate stage (the voltage amplifier) that provides the bulk of the open-loop gain; and (3) an output stage that can drive external loads with low output impedance. Additionally, bias circuitry (current sources and mirrors) establishes the operating points for all transistors.\n\n' +
          'The beauty of the op-amp is that these stages work together to approximate the ideal: infinite gain, infinite input impedance, zero output impedance, infinite bandwidth, and zero offset. No real op-amp achieves any of these perfectly, but understanding the internal architecture explains both the extraordinary capabilities and the practical limitations.',
      },
      {
        type: 'load_circuit',
        title: 'Differential Pair Input Stage',
        circuitToLoad: bjtDiffPair,
        content:
          'The heart of every op-amp is the differential pair — two matched transistors (either BJTs or MOSFETs) whose emitters (or sources) are tied together and connected to a constant current source. The two bases (or gates) are the op-amp\'s inverting and non-inverting inputs.\n\n' +
          'Here is how it works: the constant current source forces a fixed total current to flow through the pair. If both inputs are at the same voltage, the current splits equally between the two transistors. If one input rises slightly, that transistor conducts more current and the other conducts less — the current "steers" from one side to the other. The difference in collector (or drain) currents is proportional to the voltage difference between the inputs.\n\n' +
          'The differential pair naturally rejects common-mode signals — if both inputs rise by the same amount, the current split does not change, so the output does not change. This common-mode rejection is one of the op-amp\'s most important properties. It allows the op-amp to amplify tiny differential signals (millivolts) while ignoring large common-mode signals (volts) that are present on both inputs. The ability to reject common mode improves with better transistor matching, which is why op-amp input transistors are fabricated side-by-side on the same silicon die.',
      },
      {
        type: 'load_circuit',
        title: 'Current Mirror — The Biasing Workhorse',
        circuitToLoad: bjtCurrentMirror,
        content:
          'Current mirrors are fundamental building blocks inside op-amps. A basic current mirror uses two matched transistors: one is "diode-connected" (collector tied to base in a BJT) to set a reference current, and the other copies that current to its collector. The mirror works because matched transistors with the same base-emitter voltage (V_BE) conduct the same collector current.\n\n' +
          'Current mirrors serve multiple roles inside an op-amp. They act as constant current sources to bias the differential pair. They serve as active loads (replacing resistors) in the gain stages — active loads provide much higher impedance than resistors, which is how op-amps achieve such enormous gain (100,000 or more). They also convert the differential pair\'s differential output into a single-ended signal.\n\n' +
          'Think of a current mirror as a "current copying machine." Whatever current you force through the reference transistor, the mirror transistor copies. Need a precise 100 uA bias current? Set the reference with a resistor from the supply, and the mirror copies it wherever you need it. Modern op-amps use sophisticated mirror designs (Wilson mirror, cascode mirror) that improve accuracy and output impedance far beyond the basic two-transistor version.',
      },
      {
        type: 'text',
        title: 'Gain Stage — Common-Emitter Amplifier with Active Load',
        content:
          'The intermediate gain stage is typically a common-emitter (or common-source) amplifier with a current-mirror active load. The voltage gain of a common-emitter stage is approximately A_v = -g_m * R_out, where g_m is the transistor\'s transconductance and R_out is the output impedance. With a resistor load, R_out is limited to a few kilohms. With an active load (current mirror), R_out can be megohms, yielding voltage gains of 1000 or more from a single stage.\n\n' +
          'This is the key insight: the enormous open-loop gain of an op-amp (often 100,000 to 1,000,000) comes from using active loads everywhere instead of resistors. Resistors would need to be impractically large (hundreds of megohms) to achieve the same gain, and they would consume enormous chip area. Current mirrors and active loads are compact and provide the high impedance needed for high gain.\n\n' +
          'The gain stage also often includes a "Miller compensation" capacitor — a small capacitor connected from the output of the gain stage back to its input. This capacitor is deliberately added to control the op-amp\'s frequency response, as we will discuss in the next step.',
      },
      {
        type: 'load_circuit',
        title: 'Output Stage — Push-Pull Emitter Follower',
        circuitToLoad: emitterFollower,
        content:
          'The output stage must be able to source and sink current to drive external loads. A push-pull output stage uses two complementary transistors: an NPN (or N-channel MOSFET) to source current and a PNP (or P-channel MOSFET) to sink current. When the output needs to go high, the NPN conducts and "pushes" current out. When the output needs to go low, the PNP conducts and "pulls" current in.\n\n' +
          'Each transistor operates as an emitter follower (common-collector configuration), which provides high current gain (so the output can drive heavy loads) but only unity voltage gain. The voltage amplification has already been accomplished by the previous stages — the output stage\'s job is purely to provide current drive capability and low output impedance.\n\n' +
          'A subtle issue with push-pull stages is crossover distortion. There is a small range of output voltage (around zero crossing) where neither transistor is fully conducting, creating a "dead zone" that distorts the signal. Op-amps solve this with Class AB biasing: a small quiescent current keeps both output transistors slightly turned on at all times, eliminating the dead zone at the cost of a small amount of continuous power dissipation.',
      },
      {
        type: 'text',
        title: 'Frequency Compensation — The Dominant Pole',
        content:
          'An op-amp with extremely high gain at all frequencies would be unstable — it would oscillate when used in a feedback circuit. To prevent this, op-amps include internal frequency compensation that deliberately rolls off the gain at higher frequencies. The most common technique is Miller compensation: a small capacitor (typically 10-30 pF) across the gain stage creates a "dominant pole" in the frequency response.\n\n' +
          'The dominant pole is a frequency above which the gain drops at 20 dB per decade (a factor of 10 for every 10x increase in frequency). For the classic 741 op-amp, this pole is at about 5 Hz — yes, the gain starts rolling off at just 5 Hz! By the time you reach 1 MHz, the gain has dropped to unity (0 dB). This frequency — where the open-loop gain equals 1 — is called the gain-bandwidth product (GBW) or unity-gain frequency.\n\n' +
          'The compensation ensures that the op-amp is stable (will not oscillate) when used in any feedback configuration, even unity gain. This is called "unity-gain stable." Some high-speed op-amps sacrifice this by using less compensation, achieving higher bandwidth but requiring a minimum closed-loop gain (often 5 or 10) to remain stable. Understanding this trade-off is essential for selecting the right op-amp for your application.',
      },
      {
        type: 'text',
        title: 'Slew Rate — How Fast the Output Can Change',
        content:
          'Slew rate is the maximum rate at which the op-amp\'s output voltage can change, expressed in volts per microsecond (V/us). It is limited by the ability of internal current sources to charge and discharge the compensation capacitor. When the input changes faster than the slew rate allows, the output "slews" — it ramps linearly at the maximum rate rather than following the input faithfully.\n\n' +
          'The classic 741 op-amp has a slew rate of only 0.5 V/us. If you try to output a 10V step, it takes 20 microseconds for the output to reach its final value — an eternity in modern electronics. High-speed op-amps can have slew rates of 1000 V/us or more, but these require faster (and more power-hungry) internal circuitry.\n\n' +
          'Slew rate limits the maximum frequency at which an op-amp can produce a full-amplitude sinusoidal output. The maximum frequency for a sine wave of amplitude V_peak without slewing is f_max = SR / (2 * pi * V_peak). For the 741 producing a 10V peak sine wave, f_max = 0.5e6 / (2 * 3.14 * 10) = about 8 kHz. Above this frequency, the output sine wave becomes distorted — its peaks are "clipped" into triangles as the output slews at its maximum rate.',
      },
      {
        type: 'text',
        title: 'Real vs Ideal — Practical Op-Amp Limitations',
        content:
          'Now let us catalog the differences between a real op-amp and the ideal model. Input offset voltage is a small DC voltage (typically 1-5 mV, or microvolts for precision types) that appears across the inputs due to slight transistor mismatches. It causes the output to be offset from zero even when the inputs are shorted together. You can null this with an external trimmer potentiometer or use a chopper-stabilized op-amp that auto-corrects the offset.\n\n' +
          'Input bias current is the small DC current that flows into (or out of) the input pins, needed to bias the input transistors. For BJT-input op-amps, this is typically 50-500 nA. For JFET or CMOS input op-amps, it can be as low as femtoamps (10^-15 A). Bias current flowing through source resistances creates additional offset voltages, which is why high-impedance circuits need FET-input op-amps.\n\n' +
          'Common-Mode Rejection Ratio (CMRR) quantifies how well the op-amp rejects signals common to both inputs. A CMRR of 100 dB means a 1V common-mode signal appears as only 10 uV of differential error. Other specs to consider include power supply rejection ratio (PSRR), input voltage range, output voltage swing, noise voltage, and temperature drift. The datasheet is your guide — learning to read and interpret it is a critical engineering skill.',
      },
      {
        type: 'text',
        title: 'The 741 — A Legendary Op-Amp',
        content:
          'The uA741, designed by Dave Fullagar at Fairchild Semiconductor in 1968, is arguably the most famous integrated circuit ever made. It was not the first op-amp IC (that honor goes to the uA702 and uA709 by Bob Widlar), but it was the first that was easy to use. The 741 included internal frequency compensation (the 709 required external components and was prone to oscillation) and short-circuit protection, making it robust enough for beginners.\n\n' +
          'The 741\'s internal schematic contains about 20 transistors, 11 resistors, and 1 capacitor — a remarkably elegant design that became the template for an entire industry. Its architecture (differential pair input, current mirror load, gain stage with Miller compensation, push-pull output) is still used in modern op-amps, just with better transistors and tighter matching.\n\n' +
          'By today\'s standards, the 741\'s specifications are mediocre: 0.5 V/us slew rate, 1 MHz GBW, 2 mV offset, 80 nA bias current, 90 dB CMRR. Modern op-amps improve on every one of these specs by orders of magnitude. But the 741 remains in production after more than 55 years, is used in countless educational curricula, and has sold billions of units. Its legacy is not its performance — it is the fact that it made analog circuit design accessible to everyone.',
      },
      {
        type: 'quiz',
        title: 'Op-Amp Internals Quiz',
        content:
          'Let us verify your understanding of what happens inside an op-amp.',
        quizQuestion:
          'What is the primary purpose of the Miller compensation capacitor inside an op-amp?',
        quizOptions: [
          'To increase the open-loop gain at high frequencies',
          'To eliminate input offset voltage',
          'To deliberately roll off the gain at higher frequencies, ensuring stability in feedback circuits',
          'To provide energy storage for the output stage',
        ],
        quizAnswer: 2,
      },
    ],
  },

  // ══════════════════════════════════════════════════════════
  // Lesson 8: Reading Real Circuit Schematics
  // ══════════════════════════════════════════════════════════
  {
    id: 'reading-schematics',
    title: 'Reading Real Circuit Schematics',
    description:
      'Develop the practical skill of reading and understanding real-world circuit schematics. Learn to identify functional blocks, follow signal flow, and recognize common patterns.',
    estimatedMinutes: 30,
    domain: 'analog',
    steps: [
      {
        type: 'text',
        title: 'Schematic Conventions — The Language of Circuit Diagrams',
        content:
          'A schematic diagram is a roadmap of a circuit, and like any map, it follows conventions that make it readable. The most important convention is the power rail layout: positive supply voltages are drawn at the top of the page, and ground (and negative supplies) at the bottom. This means that current generally flows from top to bottom, which aligns with our intuition of "high" voltage being "above" low voltage.\n\n' +
          'Net labels and power symbols are used to connect distant parts of the schematic without drawing long, tangled wires. When you see "VCC" or "+5V" on multiple parts of the schematic, all those points are electrically connected, even though no wire is drawn between them. Similarly, all ground symbols are connected together. This keeps the schematic clean and readable.\n\n' +
          'Another convention: inputs are generally on the left, and outputs on the right. Signal flows left to right, just like reading text in English. This is not a rigid rule — complex schematics often deviate — but it is the default orientation. When you first encounter a schematic, orient yourself by finding the power supply section, the inputs, and the outputs. Everything else is the processing in between.',
      },
      {
        type: 'text',
        title: 'Following Signal Flow — Left to Right',
        content:
          'When facing a complex schematic, do not try to understand every component at once. Instead, trace the signal flow from input to output, one path at a time. Start at the input connector (often labeled "IN" or "J1") and follow the signal through each stage.\n\n' +
          'At each stage, ask yourself: what is this block doing to the signal? Is it amplifying it (transistor or op-amp with gain)? Filtering it (RC or LC network)? Shifting its level (coupling capacitor, voltage divider)? Protecting it (TVS diode, fuse, series resistor)? Converting it (rectifier, ADC, DAC)? Each functional block typically has 2-10 components and performs one clear function.\n\n' +
          'As you trace the signal, note where the path branches. A single input signal might be split into multiple paths (one for the left channel and one for the right in a stereo system), or a feedback path might branch off from the output back to an earlier stage. Mark up a printed copy of the schematic with colored pencils — different colors for signal flow, power distribution, and feedback paths. Experienced engineers do this routinely when analyzing unfamiliar circuits.',
      },
      {
        type: 'text',
        title: 'Identifying Functional Blocks',
        content:
          'Real schematics are often divided into functional blocks, sometimes with dashed-line boxes drawn around them, sometimes just with labels or section headers. Even when they are not explicitly marked, you can learn to identify them by recognizing the component patterns within each block.\n\n' +
          'A power supply block typically contains a transformer, rectifier diodes, large filter capacitors, and a voltage regulator. An amplifier block has transistors or op-amps with feedback resistors. A filter block has networks of resistors, capacitors, and inductors. A protection block has fuses, TVS diodes, varistors, and current-limiting resistors. A microcontroller block has the chip, its decoupling capacitors, a crystal oscillator, and programming/debug headers.\n\n' +
          'Once you identify the blocks, the schematic transforms from an intimidating maze of components into a clear system of interconnected functions. You can then analyze each block independently, understanding its inputs, outputs, and purpose. This divide-and-conquer approach is how every experienced engineer reads schematics.',
      },
      {
        type: 'text',
        title: 'Power Supply Section — Regulators and Filters',
        content:
          'Almost every electronic product has a power supply section, and finding it first gives you context for everything else. Look for the power input connector (barrel jack, USB connector, or battery terminals), then trace the power through protection circuits (fuse, reverse-polarity diode), filtering (bulk capacitors, ferrite beads), and regulation (voltage regulator IC) to the power rails that feed the rest of the circuit.\n\n' +
          'Common voltage regulator ICs to recognize: the 78xx family (7805 for 5V, 7812 for 12V) are three-pin linear regulators with a characteristic capacitor on input and output. Switching regulators like the LM2596 or MP2307 have inductors and diodes nearby — the presence of an inductor near a regulator is a dead giveaway that it is a switcher, not a linear regulator.\n\n' +
          'Many circuits have multiple power rails: 3.3V for the microcontroller, 5V for sensors, 12V for motors. Each rail has its own regulator and filter capacitors. Trace each rail to understand which sections of the circuit it powers. If a section of the circuit is not working, checking its power rail with a multimeter is always step one of debugging.',
      },
      {
        type: 'text',
        title: 'Signal Path and Feedback Paths',
        content:
          'The signal path is the route that the main signal takes from input to output. In an audio amplifier, it flows from the input jack through a preamp, tone controls, volume control, power amplifier, and out to the speaker. In a radio receiver, it flows from the antenna through filters, mixers, IF amplifiers, detectors, and audio amplifiers to the speaker.\n\n' +
          'Feedback paths are connections that route a portion of the output signal back to an earlier stage. Negative feedback (the most common type) stabilizes gain, reduces distortion, and improves bandwidth. Look for resistors connecting the output of an op-amp or amplifier stage back to its inverting input — that is the feedback network. The ratio of the feedback resistor to the input resistor determines the closed-loop gain.\n\n' +
          'Positive feedback is less common but equally important to recognize. It appears in oscillators (where you want instability to generate a signal), comparators with hysteresis (Schmitt triggers), and latching circuits. Positive feedback routes the output back to the non-inverting input of an amplifier. Recognizing whether feedback is positive or negative tells you immediately whether a circuit is meant to be stable (negative) or to oscillate or latch (positive).',
      },
      {
        type: 'text',
        title: 'Component Designators — R, C, L, U, Q, D',
        content:
          'Every component on a schematic has a unique designator: a letter prefix identifying the type, followed by a number. Learning these prefixes lets you quickly scan a schematic and count components of each type. The standard designators are: R = resistor, C = capacitor, L = inductor, D = diode (including LEDs and Zeners), Q = transistor (BJT, MOSFET, JFET), U = integrated circuit, J = connector, SW = switch, F = fuse, T = transformer, Y = crystal oscillator.\n\n' +
          'The numbering usually follows the order in which the designer placed the components, or the signal flow through the circuit. R1 might be the first resistor in the input stage, R23 might be deep in the output stage. Some designers use systematic numbering: power supply components are in the 100s (R101, C103), analog section in the 200s, digital section in the 300s, etc.\n\n' +
          'Component values are either printed next to the symbol on the schematic or listed in a separate Bill of Materials (BOM). Resistor values use the standard notation: 1k = 1000 ohms, 4.7k = 4700 ohms, 10M = 10 megohms. Capacitor values often use picofarads or microfarads: 100p = 100 pF, 100n = 100 nF = 0.1 uF, 10u = 10 uF. Learning to read these quickly becomes second nature.',
      },
      {
        type: 'text',
        title: 'Reading Datasheets — The Key Specs to Look For',
        content:
          'The datasheet is the definitive document for any electronic component. It can be 2 pages (for a simple resistor) or 200 pages (for a complex microcontroller). Learning which sections to focus on is a critical skill. Start with the first page — it usually contains the part number, description, key features, and a pinout diagram.\n\n' +
          'For active components (transistors, ICs), the "Absolute Maximum Ratings" table tells you what will destroy the device — maximum voltage, current, power dissipation, and temperature. Never exceed these. The "Electrical Characteristics" table lists the typical performance: gain, bandwidth, noise, accuracy, etc. Pay attention to the conditions column — specs are valid only under the stated conditions (supply voltage, temperature, load).\n\n' +
          'The "Application Information" or "Typical Application" section is gold for beginners — it shows how to use the part in a real circuit, with component values and layout recommendations. The "Package Information" section gives you the physical dimensions for PCB layout. For voltage regulators, always check the recommended input/output capacitor values and types. For op-amps, check the supply voltage range, input/output swing, and whether it is unity-gain stable. The datasheet is your best friend — learn to read it fluently.',
      },
      {
        type: 'text',
        title: 'Common Circuit Patterns to Recognize',
        content:
          'Experienced engineers recognize circuit patterns instantly, just like a chess master recognizes board positions. Here are the essential patterns to learn. The voltage divider: two resistors in series from a supply to ground, with the output taken from the junction. It scales a voltage down by the ratio R2/(R1+R2). You see it everywhere — setting reference voltages, biasing transistors, reading sensors.\n\n' +
          'RC filter: a resistor and capacitor forming either a low-pass filter (R in series, C to ground — passes DC and low frequencies, blocks high frequencies) or a high-pass filter (C in series, R to ground — blocks DC, passes high frequencies). The cutoff frequency is f_c = 1/(2*pi*R*C). LC filter: inductor and capacitor forming a resonant circuit with a sharper cutoff than RC. Used in radio receivers and power supply EMI filters.\n\n' +
          'Common-emitter amplifier: a transistor with the input at the base, output at the collector, and a resistor from collector to supply (the load resistor). It provides voltage gain and inverts the signal. Emitter follower: input at base, output at emitter — unity voltage gain but high current gain, used as a buffer. Differential pair: two matched transistors with shared emitter current source — the input stage of every op-amp. Recognizing these patterns turns schematic reading from slow deciphering into rapid comprehension.',
      },
      {
        type: 'load_circuit',
        title: 'Practice — Walking Through an Audio Amplifier Schematic',
        circuitToLoad: opampInverting,
        content:
          'Let us apply everything we have learned by mentally walking through a typical audio amplifier. The signal enters through an input jack (J1) with a series resistor (R1, typically 10k-47k) for impedance matching and a coupling capacitor (C1, typically 1-10 uF) to block DC. This is the input protection and coupling stage.\n\n' +
          'Next, the signal hits the preamp stage: an op-amp (U1) configured as a non-inverting amplifier with a gain of 1 + R3/R2 (typically 10-20 for a preamp). The op-amp has decoupling capacitors on its power pins (C3 and C4, both 100 nF). The preamp output feeds a volume potentiometer (VR1, typically 10k-100k logarithmic taper) that attenuates the signal. From there, the signal enters the power amplifier stage — perhaps a chip amplifier (like the LM386 or TDA2030) with its own feedback and output coupling network, ending at the speaker output jack.\n\n' +
          'Try building a simple amplifier circuit in the simulator using an op-amp with input coupling, gain-setting resistors, and an output stage. Notice how each component serves a specific purpose in the signal chain. This is how all real amplifiers are structured, from guitar pedals to concert PA systems.',
        requiredAction: 'Build or examine an amplifier circuit, identifying the input coupling, gain stage, and output sections.',
      },
      {
        type: 'quiz',
        title: 'Schematic Reading Quiz',
        content:
          'Test your ability to read and interpret circuit schematics.',
        quizQuestion:
          'On a schematic, you see a component labeled "Q3" connected in a common-emitter configuration with a resistor from collector to VCC. What type of component is Q3, and what is this circuit likely doing?',
        quizOptions: [
          'Q3 is a capacitor, and this circuit is filtering high-frequency noise.',
          'Q3 is a transistor, and this circuit is amplifying a signal (common-emitter amplifier).',
          'Q3 is an integrated circuit, and this circuit is a voltage regulator.',
          'Q3 is a diode, and this circuit is a half-wave rectifier.',
        ],
        quizAnswer: 1,
      },
    ],
  },
];
