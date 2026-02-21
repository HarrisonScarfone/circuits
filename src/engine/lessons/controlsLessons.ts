import type { Lesson } from './lessonData';
import {
  openLoopSystem,
  closedLoopBasic,
  pidControlLoop,
  cascadeControl,
  feedforwardControl,
  systemWithDelay,
  systemWithSaturation,
  firstOrderSystem,
  secondOrderSystem,
  proportionalOnly,
} from '../examples/controlsExamples';

// ═══════════════════════════════════════════════════════════════════════
// Control Systems Lessons
// ═══════════════════════════════════════════════════════════════════════
// Six comprehensive lessons covering feedback control, transfer functions,
// PID controllers, stability analysis, Bode plots, and practical design.
// ═══════════════════════════════════════════════════════════════════════

export const controlsLessons: Lesson[] = [
  // ══════════════════════════════════════════════════════════════════════
  // Lesson 1: Introduction to Feedback Control
  // ══════════════════════════════════════════════════════════════════════
  {
    id: 'feedback-intro',
    title: 'Introduction to Feedback Control',
    description:
      'Discover what control systems are, why feedback is powerful, and how block diagrams describe the flow of signals from reference to output.',
    estimatedMinutes: 15,
    domain: 'controls',
    steps: [
      {
        type: 'text',
        title: 'What Is a Control System?',
        content:
          'A control system is anything that manages, commands, directs, or regulates the behavior of another system. That sounds abstract, so let us ground it with three examples you already know. A thermostat keeps your house at a comfortable temperature: you set a desired temperature, the thermostat measures the actual temperature, and it turns the furnace on or off to close the gap. Cruise control in your car maintains a set speed: you choose 65 mph, sensors measure the actual speed, and the engine throttle adjusts to match. Even adjusting your shower temperature is a control problem: you have a desired warmth in mind, your skin senses the actual warmth, and your hand turns the knob to correct any difference.\n\n' +
          'In every one of these examples, the same pattern appears. There is a desired value (called the "reference" or "setpoint"), a real-world process that we want to influence (called the "plant"), a measurement of the actual output, and some decision-making logic (the "controller") that computes a corrective action. Control engineering is the discipline of designing that decision-making logic so the output tracks the reference as closely as possible, even when the real world throws disturbances at us.\n\n' +
          'Control systems are everywhere. Your body uses control to regulate blood sugar, body temperature, and blood pressure. Factories use control to keep chemical reactors at the right temperature and pressure. Smartphones use control to stabilize camera images. Understanding control systems gives you a universal language for describing how systems self-correct.',
      },
      {
        type: 'load_circuit',
        title: 'Open-Loop vs Closed-Loop Control',
        circuitToLoad: openLoopSystem,
        content:
          'There are two fundamentally different ways to control something. In open-loop control, the controller sends a command and hopes for the best -- it never checks whether the output actually reached the desired value. A simple toaster is open-loop: you set a timer for three minutes, and the heating element runs for exactly three minutes regardless of how toasted the bread actually is. If the bread is thicker or the element is aging, you get inconsistent results.\n\n' +
          'In closed-loop (feedback) control, the controller measures the actual output and compares it to the desired value, then adjusts its command based on the difference. A modern toaster oven with a temperature sensor is closed-loop: it measures the internal temperature and adjusts the heating element to maintain the target temperature, regardless of bread thickness or ambient conditions. The key difference is the feedback path -- a measurement flowing back from the output to the controller.\n\n' +
          'Why would anyone use open-loop control at all? Because it is simpler and cheaper. If your process is very predictable and disturbances are negligible, open-loop can work fine. But the moment uncertainty creeps in -- a gust of wind, a heavier load, a component aging -- open-loop control cannot compensate. Closed-loop control handles uncertainty gracefully because it continuously measures and corrects. Almost every important engineering system uses closed-loop control, and that is the focus of this course.',
      },
      {
        type: 'load_circuit',
        title: 'The Feedback Loop',
        circuitToLoad: closedLoopBasic,
        content:
          'Let us trace through a feedback loop step by step, using cruise control as our running example. You set a reference speed of 65 mph. The system subtracts the measured speed from the reference to compute the "error" -- the gap between where you want to be and where you actually are. If you are going 60 mph, the error is +5 mph (you are too slow). If you are going 70 mph, the error is -5 mph (you are too fast).\n\n' +
          'This error signal feeds into the controller, which decides how to respond. A simple controller might say "apply throttle proportional to the error." The controller sends a command to the plant -- in this case, the engine and car dynamics. The plant responds physically: the engine produces torque, the car accelerates or decelerates. Finally, a sensor (the speedometer) measures the actual speed and sends it back to the subtraction point, closing the loop.\n\n' +
          'The loop runs continuously: reference minus measurement equals error, controller processes error to produce a command, plant responds to the command, sensor measures the result, and the cycle repeats. This is the fundamental architecture of virtually all feedback control systems. Every concept we study in this course -- PID controllers, stability, frequency response -- is about making this loop work better.',
      },
      {
        type: 'text',
        title: 'Block Diagrams: The Language of Control',
        content:
          'Control engineers communicate using block diagrams, and learning to read them is essential. A block diagram is a visual representation of how signals flow through a system. Each rectangular block represents a mathematical operation (a transfer function) that transforms its input into its output. Arrows show the direction of signal flow. A circle with a plus and minus sign is a "summing junction" where signals are added or subtracted.\n\n' +
          'The standard feedback block diagram has this structure: the reference signal r(t) enters a summing junction, where the measured output is subtracted to form the error e(t). The error enters the controller block C(s), which produces a control signal u(t). The control signal enters the plant block G(s), which produces the output y(t). The output passes through the sensor block H(s) and feeds back to the summing junction. If the sensor is perfect (H(s) = 1), we call it "unity feedback."\n\n' +
          'Block diagrams are powerful because they let us analyze complex systems by breaking them into simple, connected blocks. We can rearrange them, simplify them, and compute the overall transfer function from input to output. For a unity-feedback system, the closed-loop transfer function is T(s) = C(s)G(s) / (1 + C(s)G(s)). We will derive this later, but for now, just notice the beautiful structure: the controller and plant appear in the numerator, and the "1 + loop gain" appears in the denominator. That denominator is where all the interesting behavior -- stability, oscillation, damping -- lives.',
      },
      {
        type: 'interact',
        title: 'Explore: Feedback in Action',
        content:
          'Think about your everyday interactions with feedback control. When you walk in a straight line, your eyes and inner ear measure your position and balance (sensors), your brain computes corrections (controller), and your muscles execute the corrections (actuators acting on the plant -- your body). When you pour water into a glass, your eyes measure the water level, your brain decides when to stop, and your hand tilts the pitcher accordingly.\n\n' +
          'Consider what happens when feedback is taken away. Try closing your eyes and walking in a straight line -- you will drift because you have lost the measurement. Try filling a glass with your eyes closed -- you will overshoot. This is the difference between closed-loop and open-loop control experienced firsthand.\n\n' +
          'As an exercise, identify three control systems in your daily life. For each one, name the reference (setpoint), the plant (process being controlled), the sensor (measurement), and the controller (decision-maker). You might consider a refrigerator, a toilet fill valve, or even the act of catching a ball.',
        requiredAction: 'Think of three everyday feedback control systems and identify their components',
      },
      {
        type: 'text',
        title: 'Why Feedback Is Powerful',
        content:
          'Feedback gives control systems two superpowers: disturbance rejection and reference tracking. Disturbance rejection means the system can counteract unexpected disruptions. When cruise control encounters a hill, the car slows down, the error increases, the controller applies more throttle, and the car returns to the set speed -- all without the driver doing anything. An open-loop system would simply slow down and stay slow.\n\n' +
          'Reference tracking means the system can follow a changing setpoint. If you gradually increase the thermostat from 68 to 72 degrees, the feedback loop ensures the house temperature follows. A robot arm tracking a moving target uses feedback to continuously adjust its trajectory. Without feedback, the robot would follow a pre-programmed path and miss the target if it moved.\n\n' +
          'Feedback also provides robustness to model uncertainty. We never know the exact mathematical model of our plant. The car might be heavier than expected, the motor might be weaker, or the friction might change with temperature. Feedback compensates for these uncertainties because it responds to the actual measured error, not to a predicted error from a model. This is perhaps the deepest reason feedback is so valuable: it works even when our understanding of the plant is imperfect.',
      },
      {
        type: 'text',
        title: 'The Downside: Feedback Can Cause Instability',
        content:
          'Feedback is not a free lunch. The same mechanism that makes feedback powerful -- feeding the output back to correct errors -- can cause the system to oscillate wildly or even blow up if designed poorly. You have experienced this: stand in a shower and turn the hot water knob. The water takes a few seconds to change temperature (this delay is called "lag"). If you are impatient and keep turning the knob, you overshoot -- the water becomes scalding. You yank the knob back, overshoot again to freezing, and oscillate between extremes. The delay in the system combined with your aggressive corrections creates instability.\n\n' +
          'This is not just an annoyance -- in engineering it can be catastrophic. An unstable autopilot could crash an airplane. An unstable power grid controller could cause blackouts. An unstable chemical reactor controller could cause an explosion. Understanding when and why feedback systems become unstable, and how to design controllers that maintain stability, is the central challenge of control engineering.\n\n' +
          'The key factors that drive instability are excessive gain (correcting too aggressively), excessive delay (measurements arriving too late), and poor controller design. In later lessons, we will develop precise mathematical tools -- Routh-Hurwitz criterion, Nyquist plots, Bode plots, gain margin, phase margin -- to analyze stability and ensure our controllers are safe. For now, just remember: feedback is powerful, but it must be designed carefully.',
      },
      {
        type: 'text',
        title: 'Real-World Control Examples',
        content:
          'Let us survey some real-world control systems to appreciate the breadth of this field. Airplane autopilots use multiple nested feedback loops: an inner loop stabilizes the aircraft attitude (pitch, roll, yaw), a middle loop controls altitude and heading, and an outer loop follows a planned route. Each loop operates on a different time scale, from milliseconds for attitude to minutes for route following.\n\n' +
          'Industrial robot arms use control to move with sub-millimeter precision. Each joint has a motor, a position sensor (encoder), and a controller that tracks a desired trajectory. The controller must handle the complex dynamics of a multi-link mechanical arm, including coupling between joints -- moving one joint creates forces on all the others. Modern robots use sophisticated model-based controllers that predict and compensate for these interactions.\n\n' +
          'Chemical plants use control to maintain temperatures, pressures, flow rates, and chemical concentrations within tight tolerances. A single petrochemical refinery might have thousands of control loops running simultaneously, all coordinated by a distributed control system (DCS). Process control is one of the oldest and most economically important applications of control theory. In all these examples, the fundamental ideas are the same: measure, compare to a reference, compute an error, apply a correction. The math and tools we will develop in this course apply to all of them.',
      },
      {
        type: 'quiz',
        title: 'Feedback Control Quiz',
        content: 'Let us check your understanding of the fundamental concepts of feedback control.',
        quizQuestion:
          'In a closed-loop feedback system, what is the "error signal"?',
        quizOptions: [
          'The output of the plant',
          'The difference between the reference and the measured output',
          'The command sent from the controller to the plant',
          'The noise in the sensor measurement',
        ],
        quizAnswer: 1,
      },
    ],
  },

  // ══════════════════════════════════════════════════════════════════════
  // Lesson 2: Transfer Functions and System Modeling
  // ══════════════════════════════════════════════════════════════════════
  {
    id: 'transfer-functions',
    title: 'Transfer Functions and System Modeling',
    description:
      'Learn how engineers represent physical systems mathematically using transfer functions, and understand the behavior of first-order and second-order systems.',
    estimatedMinutes: 20,
    domain: 'controls',
    steps: [
      {
        type: 'text',
        title: 'What Is a Transfer Function?',
        content:
          'A transfer function is the mathematical relationship between a system\'s input and its output, expressed in a special form that makes analysis much easier. Think of it as a "recipe" that tells you: if you put this signal in, here is what comes out. For a simple amplifier with gain 5, the transfer function is just G(s) = 5 -- any input gets multiplied by 5. For more complex systems, the transfer function captures how the system filters, delays, and reshapes signals.\n\n' +
          'Transfer functions are written as ratios of polynomials in the variable "s." You might see something like G(s) = 10 / (s + 2). The variable s is a complex frequency variable from the Laplace transform -- but do not panic about the math yet. The key idea is that s represents frequency and dynamics. The transfer function tells us how the system responds to signals at different frequencies and how it behaves over time.\n\n' +
          'Why not just use differential equations? Because transfer functions turn calculus into algebra. A differential equation like dy/dt + 2y = 10x is hard to manipulate, but its transfer function G(s) = 10 / (s + 2) is just a fraction you can multiply, divide, and combine with other fractions. This is the genius of the Laplace transform: it converts the complicated world of differential equations into the simple world of polynomial fractions.',
      },
      {
        type: 'text',
        title: 'Laplace Transform Intuition',
        content:
          'The Laplace transform is a mathematical tool that converts functions of time into functions of the complex variable s. You do not need to memorize integral formulas to use it effectively in control engineering. Here is the essential intuition: the variable s represents complex frequency, where s = sigma + j*omega. The real part sigma captures exponential growth or decay, and the imaginary part omega captures oscillation frequency.\n\n' +
          'The most important thing the Laplace transform does for us is turn derivatives into multiplication by s. If you have a differential equation with dy/dt, the Laplace transform turns that into s*Y(s). A second derivative d^2y/dt^2 becomes s^2*Y(s). This is why transfer functions are polynomials in s: each power of s represents a higher derivative. So when you see G(s) = 1/(s^2 + 3s + 2), you are really looking at a second-order differential equation in disguise.\n\n' +
          'For frequency response analysis, we substitute s = j*omega (where j is the imaginary unit and omega is the angular frequency in rad/s). This tells us how the system responds to pure sinusoidal inputs at frequency omega. We will use this extensively when we study Bode plots in Lesson 5. For now, just remember: s is the "frequency domain variable," multiplication by s means differentiation, and division by s means integration.',
      },
      {
        type: 'load_circuit',
        title: 'First-Order Systems: The RC Circuit',
        content:
          'The simplest dynamic system has a transfer function of the form **G(s) = K / (tau*s + 1)**, where K is the DC gain and tau is the time constant. This system has one energy storage element and one source of dissipation.\n\n' +
          '**Key Formula:** G(s) = 1 / (tau*s + 1), where tau = R*C is the time constant\n\n' +
          'This first-order system block represents an RC circuit with tau = R*C. The step response rises exponentially: **y(t) = K * (1 - e^(-t/tau))**. At t=tau, the output reaches 63.2% of its final value. At t=5*tau, it reaches 99.3% — essentially settled.\n\n' +
          'First-order systems appear everywhere: RC filters, room temperature dynamics, car acceleration against drag, mixing tanks. Whenever you have one energy storage mechanism and one dissipation mechanism, you get first-order behavior. Run the simulation to see the characteristic exponential step response.',
        circuitToLoad: firstOrderSystem,
      },
      {
        type: 'text',
        title: 'Step Response of a First-Order System',
        content:
          'The step response is what happens when you suddenly apply a constant input to a system -- like flipping a switch from 0V to 5V. For a first-order system, the output rises exponentially from its initial value to its final value. The equation is y(t) = K * (1 - e^(-t/tau)), where K is the DC gain and tau is the time constant.\n\n' +
          'The time constant tau has a beautiful physical interpretation. At time t = tau, the output has reached 63.2% of its final value. At t = 2*tau, it has reached 86.5%. At t = 3*tau, 95.0%. At t = 4*tau, 98.2%. At t = 5*tau, 99.3%. The "rule of thumb" is that a first-order system is essentially at its final value after about 5 time constants. So if tau = 1 second, the system settles in about 5 seconds.\n\n' +
          'This exponential rise is the signature of a first-order system. If you apply a step input to a physical system and the response looks like a smooth exponential curve with no overshoot and no oscillation, you are almost certainly looking at a first-order (or approximately first-order) system. The time constant can be read directly from the curve: find the time at which the output reaches 63% of its final value, and that is tau. This gives you the transfer function without any complex math.',
      },
      {
        type: 'load_circuit',
        title: 'Second-Order Systems: Mass-Spring-Damper',
        content:
          'Many real systems are second-order, meaning they have two energy storage elements. The classic mechanical example is a mass on a spring with a damper (shock absorber). The governing equation is **m*x" + b*x\' + k*x = F**.\n\n' +
          '**Standard Form:** G(s) = omega_n^2 / (s^2 + 2*zeta*omega_n*s + omega_n^2)\n\n' +
          '**Key Parameters:**\n\n' +
          '- omega_n = sqrt(k/m) — natural frequency (speed of response)\n\n' +
          '- zeta = b / (2*sqrt(k*m)) — damping ratio (oscillation decay rate)\n\n' +
          '**Damping Cases:** zeta < 1 → underdamped (oscillates), zeta = 1 → critically damped (fastest without overshoot), zeta > 1 → overdamped (slow, no oscillation)\n\n' +
          'This second-order system block models an RLC-type circuit. Run the simulation to observe the characteristic overshoot and ringing of an underdamped second-order response.',
        circuitToLoad: secondOrderSystem,
      },
      {
        type: 'text',
        title: 'Underdamped, Critically Damped, and Overdamped',
        content:
          'The damping ratio zeta determines the character of a second-order system\'s response, and there are three fundamentally different behaviors. When zeta < 1 (underdamped), the system oscillates as it approaches the final value. Think of a car hitting a bump with worn-out shock absorbers -- it bounces up and down several times before settling. The lower the damping ratio, the more oscillatory the response. At zeta = 0, there is no damping at all, and the system oscillates forever.\n\n' +
          'When zeta = 1 (critically damped), the system returns to its final value as fast as possible without any oscillation. This is the ideal behavior for many applications -- fast response with no overshoot. Think of a well-designed door closer that swings the door shut quickly without bouncing. In practice, achieving exactly critical damping is difficult because it requires precise knowledge of system parameters.\n\n' +
          'When zeta > 1 (overdamped), the system returns to its final value without oscillating, but slower than the critically damped case. It is like a door closer with too much damping -- the door creeps shut very slowly. Overdamped systems are sluggish but very stable. In control design, we typically aim for a damping ratio between 0.4 and 0.8, which gives a good compromise between speed and overshoot. A damping ratio of about 0.7 produces approximately 5% overshoot, which is acceptable in many applications.',
      },
      {
        type: 'text',
        title: 'Natural Frequency and Damping Ratio',
        content:
          'The natural frequency omega_n (measured in radians per second) determines the speed of the response. A higher natural frequency means the system responds faster -- it oscillates faster (if underdamped) or reaches its final value sooner (if overdamped). For our mass-spring-damper, a stiffer spring (larger k) or a lighter mass (smaller m) increases omega_n. This makes physical sense: a stiff spring on a light mass vibrates quickly.\n\n' +
          'The damping ratio zeta (dimensionless, no units) determines the shape of the response. It controls how much oscillation there is and how quickly it dies out. For the mass-spring-damper, more friction (larger b) increases zeta. Again, this makes physical sense: more friction damps out vibrations faster. The damping ratio also determines the amount of overshoot in the step response. With zeta = 0.5, the overshoot is about 16%. With zeta = 0.7, it is about 5%. With zeta = 1.0, it is 0%.\n\n' +
          'Together, omega_n and zeta give you a complete picture of a second-order system. In control design, you will often specify desired values of omega_n and zeta, then design a controller to achieve them. For example, you might require omega_n = 10 rad/s (settles in about 0.5 seconds) and zeta = 0.7 (about 5% overshoot). These become your design specifications, and the controller is the means to achieve them. This approach -- specifying desired dynamics, then designing to achieve them -- is the essence of control engineering.',
      },
      {
        type: 'text',
        title: 'Poles and Zeros',
        content:
          'The transfer function G(s) = N(s)/D(s) is a ratio of two polynomials. The "poles" are the values of s where the denominator D(s) = 0, and the "zeros" are the values of s where the numerator N(s) = 0. Poles and zeros are the DNA of a system -- they completely determine its behavior. For example, G(s) = 10 / (s + 2) has one pole at s = -2 and no finite zeros. G(s) = (s + 1) / (s^2 + 3s + 2) has one zero at s = -1 and two poles at s = -1 and s = -2.\n\n' +
          'Poles determine stability and the natural modes of the system. Each pole corresponds to a term in the time response. A pole at s = -a produces an exponential decay e^(-a*t). A pair of complex poles at s = -sigma +/- j*omega produces a damped oscillation e^(-sigma*t) * sin(omega*t). If any pole has a positive real part (lies in the right half of the complex plane), that term grows without bound, and the system is unstable. This is the fundamental connection between poles and stability.\n\n' +
          'Zeros shape the response by determining the relative amplitudes and phases of the natural modes. A zero near a pole partially cancels its effect. Zeros in the right half plane (called "non-minimum phase zeros") cause peculiar behavior: the system initially moves in the wrong direction before correcting itself. For example, some aircraft have non-minimum phase dynamics -- when you push the nose up, the plane briefly dips before climbing. Understanding poles and zeros gives you deep insight into why systems behave the way they do.',
      },
      {
        type: 'quiz',
        title: 'Transfer Functions Quiz',
        content: 'Test your understanding of transfer functions and system modeling.',
        quizQuestion:
          'A first-order system with time constant tau = 2 seconds receives a step input. Approximately what percentage of the final value has the output reached at t = 2 seconds?',
        quizOptions: [
          '50%',
          '63%',
          '86%',
          '95%',
        ],
        quizAnswer: 1,
      },
    ],
  },

  // ══════════════════════════════════════════════════════════════════════
  // Lesson 3: PID Controllers
  // ══════════════════════════════════════════════════════════════════════
  {
    id: 'pid-controllers',
    title: 'PID Controllers',
    description:
      'Master the most widely used controller in industry: the Proportional-Integral-Derivative (PID) controller, and learn practical tuning methods.',
    estimatedMinutes: 25,
    domain: 'controls',
    steps: [
      {
        type: 'text',
        title: 'The PID Equation',
        content:
          'The PID controller is the workhorse of industrial control. Over 90% of all control loops in factories, power plants, and process industries use some form of PID control. The controller output u(t) is computed from the error signal e(t) using three terms: u(t) = Kp * e(t) + Ki * integral(e(t) dt) + Kd * de(t)/dt. Each term contributes something different, and the three gains Kp, Ki, and Kd are the "knobs" you turn to tune the controller.\n\n' +
          'In the Laplace domain (transfer function form), the PID controller is C(s) = Kp + Ki/s + Kd*s. Notice how the integral term becomes division by s (integration in the time domain is division by s in the frequency domain) and the derivative term becomes multiplication by s (differentiation becomes multiplication by s). This compact form makes it easy to analyze the PID controller using all the transfer function tools we learned.\n\n' +
          'The beauty of PID is that each of the three terms has a clear physical interpretation, and you can understand their effects independently before combining them. Let us explore each term in detail over the next few steps. By the end of this lesson, you will understand not just what each term does, but why it does it, and how to choose the gains for a real system.',
      },
      {
        type: 'load_circuit',
        title: 'P (Proportional) Control: Bigger Error, Bigger Correction',
        content:
          'The proportional term is the simplest: **u_P(t) = Kp * e(t)**. The controller output is directly proportional to the error.\n\n' +
          '**Key Formula:** C(s) = Kp (proportional-only transfer function)\n\n' +
          'A high Kp means aggressive corrections (fast but potentially oscillatory). A low Kp means gentle corrections (smooth but slow). The fundamental limitation is **steady-state error**: P-control needs a nonzero error to produce any output, so the output can never quite reach the setpoint under load. This persistent offset is called "droop."\n\n' +
          '**Steady-State Error:** e_ss = 1 / (1 + Kp*K_plant) for a step input to a type-0 system\n\n' +
          'Observe this proportional-only controller. Notice how increasing Kp reduces steady-state error but increases oscillation, and there is always some remaining offset.',
        circuitToLoad: proportionalOnly,
      },
      {
        type: 'text',
        title: 'I (Integral) Control: Eliminating Steady-State Error',
        content:
          'The integral term accumulates the error over time: u_I(t) = Ki * integral(e(t) dt). Even if the error is tiny, the integral keeps adding it up, and the accumulated correction grows until the error is driven to zero. It is like frustration building up. Imagine you set your thermostat to 72 degrees, but the temperature is stuck at 71. A proportional-only controller would be satisfied with "close enough." But the integral term is not satisfied -- it keeps accumulating that 1-degree error, gradually increasing the heating power until the temperature finally reaches exactly 72.\n\n' +
          'The integral term guarantees zero steady-state error for constant setpoints and constant disturbances. This is a fundamental result in control theory. Mathematically, if the loop is stable and there is an integrator in the forward path, the steady-state error to a step input is zero. This is why virtually all industrial controllers include an integral term -- eliminating offset is critically important in process control.\n\n' +
          'However, the integral term comes with a downside: it tends to cause overshoot and oscillation. Because the integrator accumulates error while the system is responding, it "winds up" and pushes the output past the setpoint before it can unwind. This is like a boat: once you have built up momentum, you cannot stop instantly. The more integral gain (higher Ki), the faster the error is eliminated, but the more the system overshoots. Tuning Ki is always a tradeoff between eliminating error quickly and avoiding excessive overshoot.',
      },
      {
        type: 'text',
        title: 'D (Derivative) Control: Anticipating the Future',
        content:
          'The derivative term responds to the rate of change of the error: u_D(t) = Kd * de(t)/dt. If the error is changing rapidly (getting worse fast), the derivative term applies a large correction. If the error is changing slowly or not at all, the derivative term contributes nothing. It acts like a prediction of where the error is heading.\n\n' +
          'Think of driving a car toward a curve. You do not wait until you are in the curve to start turning -- you see the curve approaching (the rate of change of your heading error is increasing) and start turning in advance. That is derivative action. Another analogy: imagine a ball rolling toward the edge of a table. Proportional control only cares about how close the ball is to the edge. Derivative control also cares about how fast the ball is approaching the edge. A fast-approaching ball triggers a stronger response, even if it is still far from the edge.\n\n' +
          'Derivative control improves transient response by reducing overshoot and improving damping. It effectively adds "braking" to the system. When the error is decreasing (the system is approaching the setpoint), the derivative of the error is negative, so the derivative term opposes the controller output, slowing the system down as it approaches the target. This is exactly the braking action that prevents overshoot. However, derivative control amplifies high-frequency noise (since noise has rapid changes), so it must be used with caution and often includes a low-pass filter in practice.',
      },
      {
        type: 'load_circuit',
        title: 'Full PID Control Loop',
        content:
          'The full PID combines all three terms: **u(t) = Kp*e(t) + Ki*integral(e) + Kd*de/dt**\n\n' +
          '**Transfer Function:** C(s) = Kp + Ki/s + Kd*s = (Kd*s^2 + Kp*s + Ki) / s\n\n' +
          '**Controller Variants:**\n\n' +
          '- **P only:** C(s) = Kp — fast, but steady-state error\n\n' +
          '- **PI:** C(s) = Kp + Ki/s — eliminates steady-state error, most common in industry\n\n' +
          '- **PD:** C(s) = Kp + Kd*s — reduces overshoot, no integral windup\n\n' +
          '- **PID:** C(s) = Kp + Ki/s + Kd*s — full flexibility, best performance when tuned well\n\n' +
          'This circuit shows a complete PID feedback loop. The P term drives initial response, I eliminates offset, and D provides damping. Over 90% of industrial controllers use some form of PID.',
        circuitToLoad: pidControlLoop,
      },
      {
        type: 'interact',
        title: 'Explore: PID Effects on Step Response',
        content:
          'To build intuition for PID tuning, consider the following thought experiments. Start with a system controlled by P-only with Kp = 1. The step response settles quickly but with a steady-state error. Now mentally increase Kp: the error gets smaller, but at some point the response starts to oscillate. There is a maximum Kp beyond which the system becomes unstable.\n\n' +
          'Now add integral action (switch to PI). With a small Ki, the steady-state error slowly disappears, but the transient gets a bit more oscillatory. Increase Ki, and the error goes away faster, but the overshoot increases. There is a sweet spot where the error is eliminated in a reasonable time without excessive overshoot.\n\n' +
          'Finally, add derivative action (full PID). The derivative term acts like a brake, reducing the overshoot caused by the integral term. With good Kd, you can increase Ki further (for faster error elimination) while the derivative term keeps the overshoot in check. This is the synergy of PID: each term compensates for the weaknesses of the others. Try adjusting the PID gains in the simulator and observe these effects.',
        requiredAction: 'Experiment with different PID gain values and observe the step response changes',
      },
      {
        type: 'text',
        title: 'Ziegler-Nichols Tuning',
        content:
          'The Ziegler-Nichols method is a practical, hands-on approach to PID tuning that does not require a mathematical model of the plant. It was developed in 1942 and is still widely used today because of its simplicity. The method comes in two flavors: the "step response method" and the "ultimate gain method." We will focus on the ultimate gain method because it is more intuitive.\n\n' +
          'Here is the procedure: First, set Ki = 0 and Kd = 0 (P-only control). Gradually increase Kp until the system reaches the verge of sustained oscillation -- the output oscillates at a constant amplitude that neither grows nor decays. Record this "ultimate gain" Ku and the "ultimate period" Tu (the period of the oscillation). Then set the PID gains according to the Ziegler-Nichols table: Kp = 0.6*Ku, Ki = 2*Kp/Tu (or equivalently Ti = Tu/2), and Kd = Kp*Tu/8 (or equivalently Td = Tu/8).\n\n' +
          'The Ziegler-Nichols tuning is a starting point, not a final answer. It tends to produce aggressive tuning with about 25% overshoot, which is too much for some applications. Many practitioners use Ziegler-Nichols as a first guess and then manually adjust the gains to meet specific requirements. Some common refinements include reducing Kp by 10-20% for less overshoot, or increasing Td for more damping. The key value of Ziegler-Nichols is that it gives you a reasonable ballpark without any mathematical modeling.',
      },
      {
        type: 'load_circuit',
        title: 'Anti-Windup: When Actuators Saturate',
        content:
          'Every real actuator has limits. When the controller output exceeds these limits, the actuator "saturates" and the integral term suffers from **integrator windup** — it accumulates a huge error that causes massive overshoot.\n\n' +
          '**The Windup Problem:**\n\n' +
          '1. Large setpoint change → large error → integrator accumulates rapidly\n\n' +
          '2. Controller output exceeds actuator limit, but integrator keeps growing\n\n' +
          '3. When output approaches setpoint, integrator must "unwind" → massive overshoot\n\n' +
          '**Anti-Windup Solutions:**\n\n' +
          '- **Clamping:** Stop integrating when output is saturated: if |u| >= u_max, then Ki*integral = 0\n\n' +
          '- **Back-calculation:** Discharge integrator at rate (1/Tt)*(u_saturated - u_desired)\n\n' +
          'This circuit shows a system with actuator saturation. Observe how the output overshoots dramatically when the integrator winds up, and how anti-windup techniques mitigate this.',
        circuitToLoad: systemWithSaturation,
      },
      {
        type: 'quiz',
        title: 'PID Controllers Quiz',
        content: 'Test your understanding of PID controller terms and tuning.',
        quizQuestion:
          'Which PID term is primarily responsible for eliminating steady-state error?',
        quizOptions: [
          'Proportional (P) -- it corrects in proportion to the error',
          'Integral (I) -- it accumulates error until it is driven to zero',
          'Derivative (D) -- it predicts future error',
          'All three terms contribute equally to eliminating steady-state error',
        ],
        quizAnswer: 1,
      },
      {
        type: 'quiz',
        title: 'PID Tuning Quiz',
        content: 'Let us check your understanding of the practical aspects of PID control.',
        quizQuestion:
          'In the Ziegler-Nichols ultimate gain method, what do you do first?',
        quizOptions: [
          'Set all three gains to 1 and observe the response',
          'Set Ki and Kd to zero, then increase Kp until sustained oscillation occurs',
          'Apply a step input and measure the rise time and overshoot',
          'Compute the plant transfer function and solve for optimal gains',
        ],
        quizAnswer: 1,
      },
    ],
  },

  // ══════════════════════════════════════════════════════════════════════
  // Lesson 4: Stability Analysis
  // ══════════════════════════════════════════════════════════════════════
  {
    id: 'stability-analysis',
    title: 'Stability Analysis',
    description:
      'Learn how to determine whether a feedback system is stable, and develop tools to quantify how close a system is to the edge of instability.',
    estimatedMinutes: 20,
    domain: 'controls',
    steps: [
      {
        type: 'text',
        title: 'What Is Stability?',
        content:
          'Stability is the most fundamental requirement of any control system. Before worrying about performance, speed, accuracy, or any other metric, you must first ensure the system is stable. An unstable system is not just "poor performing" -- it can be destructive, dangerous, or catastrophic. An unstable aircraft control system means a crash. An unstable chemical reactor means a runaway reaction. An unstable power grid means a blackout.\n\n' +
          'Intuitively, a stable system is one where the output stays bounded when the input is bounded. If you give a stable system a gentle push (a bounded input), it might oscillate or overshoot, but it will eventually settle down to some finite value. An unstable system, given the same gentle push, produces an output that grows without limit -- it "blows up." This concept is formally called BIBO stability: Bounded Input, Bounded Output.\n\n' +
          'Think of a ball on different surfaces. A ball at the bottom of a bowl is stable: push it, and it rolls back to the center. A ball balanced on top of a hill is unstable: push it even slightly, and it rolls away forever. A ball on a flat table is "marginally stable": push it, and it stays wherever it ends up, neither returning nor running away. These three cases correspond exactly to the three types of stability we will study: stable, unstable, and marginally stable.',
      },
      {
        type: 'text',
        title: 'Pole Locations and Stability',
        content:
          'Here is the single most important fact in control theory: a linear time-invariant (LTI) system is stable if and only if all of its poles have negative real parts. In the complex s-plane (where the horizontal axis is the real part and the vertical axis is the imaginary part), the left half is the stable region and the right half is the unstable region.\n\n' +
          'Why? Because each pole at s = sigma + j*omega corresponds to a time-domain term of the form e^(sigma*t) * sin(omega*t + phi). If sigma is negative (pole in the left half plane), the exponential decays to zero over time -- the response dies out. If sigma is positive (pole in the right half plane), the exponential grows without bound -- the response blows up. If sigma is exactly zero (pole on the imaginary axis), the exponential neither grows nor decays, and you get sustained oscillation -- marginal stability.\n\n' +
          'This gives us a crystal-clear recipe for checking stability: find all the poles of the closed-loop transfer function, and check their real parts. All negative? Stable. Any positive? Unstable. Any exactly zero? Marginally stable (and in practice, marginally stable systems are considered unstable because any perturbation pushes them one way or the other). The challenge is that finding the poles of a high-order polynomial can be difficult, which is why we need tools like the Routh-Hurwitz criterion.',
      },
      {
        type: 'text',
        title: 'The Routh-Hurwitz Criterion',
        content:
          'The Routh-Hurwitz criterion is a clever algebraic test that tells you whether all roots of a polynomial are in the left half plane, without actually finding the roots. This is incredibly useful because finding the roots of a polynomial of degree 5 or higher is generally impossible in closed form, and even numerical methods can be tricky.\n\n' +
          'Here is how it works for a polynomial like s^3 + 6s^2 + 11s + 6 = 0. You construct a table (called the Routh array) from the coefficients. The first row is the odd-position coefficients [1, 11], and the second row is the even-position coefficients [6, 6]. Then you compute subsequent rows using cross-multiplication. The criterion says: the system is stable if and only if all entries in the first column of the Routh array are positive. If any entry changes sign, the number of sign changes equals the number of poles in the right half plane.\n\n' +
          'You do not need to memorize the construction procedure for this course, but understanding the concept is valuable. The Routh-Hurwitz criterion lets you answer the stability question analytically, even when the polynomial coefficients contain unknown parameters like controller gains. For example, you can determine the range of gain K for which the closed-loop system is stable, without ever computing the actual pole locations. This makes it a powerful design tool.',
      },
      {
        type: 'text',
        title: 'Gain Margin and Phase Margin',
        content:
          'Knowing that a system is stable is important, but it is not enough. You also want to know how stable it is -- how much margin you have before the system becomes unstable. This is where gain margin and phase margin come in. They quantify the "distance" from the current operating point to the edge of instability.\n\n' +
          'Gain margin answers the question: by how much can I increase the loop gain before the system becomes unstable? If the gain margin is 6 dB (a factor of 2), it means you could double the controller gain and the system would still be stable. If the gain margin is 1 dB, you are dangerously close to instability -- a small change in plant parameters could push you over the edge. Typical design specifications require a gain margin of at least 6 dB.\n\n' +
          'Phase margin answers a related but different question: how much additional phase lag can the system tolerate before becoming unstable? Phase lag accumulates due to delays, slow dynamics, and filtering. If your phase margin is 45 degrees, the system can tolerate 45 degrees of additional phase lag (from modeling errors, unmodeled delays, etc.) before going unstable. Typical specifications require a phase margin of at least 30-60 degrees. A phase margin of 60 degrees corresponds to a damping ratio of approximately 0.6, which gives well-damped response with minimal overshoot.',
      },
      {
        type: 'load_circuit',
        title: 'What Makes a System Go Unstable?',
        content:
          'The three main causes of instability:\n\n' +
          '**1. Excessive Gain:** Corrections become so aggressive that overshoot triggers even bigger corrections. The system oscillates with growing amplitude.\n\n' +
          '**2. Time Delay:** The controller corrects based on old information. A delay of T seconds adds phase lag of **phi = -omega*T radians** at frequency omega. This directly reduces phase margin.\n\n' +
          '**3. Unmodeled Dynamics:** High-frequency resonances and nonlinearities that the model ignores can amplify at frequencies where the controller has high gain.\n\n' +
          '**Delay Stability Rule:** For a first-order plant with time constant tau, a proportional controller goes unstable when delay T exceeds approximately **T_max = tau / K** (where K is the loop gain).\n\n' +
          'This circuit demonstrates a system with transport delay. Run the simulation to see how delay degrades performance and can cause instability when gain is too high.',
        circuitToLoad: systemWithDelay,
      },
      {
        type: 'text',
        title: 'The Nyquist Criterion',
        content:
          'The Nyquist criterion is a powerful graphical method for determining the stability of a closed-loop system by examining the open-loop frequency response. Instead of finding the closed-loop poles (which can be difficult), you plot the open-loop transfer function L(jw) = C(jw)*G(jw) as a curve in the complex plane as w varies from 0 to infinity. This curve is called the Nyquist plot.\n\n' +
          'The key idea is beautifully intuitive: the closed-loop system is unstable if the Nyquist plot encircles the critical point -1 + 0j (the point at -1 on the real axis). Why -1? Because the closed-loop transfer function has 1 + L(s) in the denominator, and instability occurs when 1 + L(s) = 0, which means L(s) = -1. So the question "is the closed-loop system stable?" reduces to "does the open-loop frequency response ever reach -1?"\n\n' +
          'The formal Nyquist criterion counts the number of encirclements of -1 and relates them to the number of open-loop and closed-loop poles in the right half plane. For most practical systems (with a stable open-loop plant), the simple rule is: if the Nyquist plot does not encircle -1, the closed-loop system is stable. The gain margin and phase margin can be read directly from the Nyquist plot as the distances from the curve to the -1 point. The further the curve stays from -1, the more robust the system is.',
      },
      {
        type: 'interact',
        title: 'Explore: Stability and Gain',
        content:
          'Consider a simple feedback system with plant G(s) = 1 / (s * (s+1) * (s+2)) and proportional controller C(s) = K. As you increase K from 0, the closed-loop poles move from their open-loop locations toward each other and eventually into the right half plane. Your task is to think about this relationship between gain and stability.\n\n' +
          'At K = 0, the closed-loop poles are the same as the open-loop poles: at s = 0, s = -1, and s = -2. As K increases, the poles move. Using Routh-Hurwitz or the Nyquist criterion, you can show that the system becomes unstable when K exceeds 6. This is the "ultimate gain" -- the same value used in Ziegler-Nichols tuning.\n\n' +
          'Try to reason about why this happens. With low gain, the corrections are gentle, and the system settles smoothly. As gain increases, the corrections become stronger, the response speeds up, but overshoot appears. At the critical gain, the corrections are perfectly timed to reinforce the oscillations instead of damping them, and you get sustained oscillation. Beyond the critical gain, each correction overshoots more than the last, and the system is unstable.',
        requiredAction: 'Think through how increasing gain affects closed-loop pole locations and stability',
      },
      {
        type: 'text',
        title: 'Stability in Practice',
        content:
          'In real engineering practice, you never design a system to be "just barely stable." You always include safety margins. Typical requirements are a gain margin of at least 6 dB (meaning the gain could double before instability) and a phase margin of at least 30-60 degrees (meaning the system can tolerate significant additional delay or lag).\n\n' +
          'These margins account for the fact that your plant model is never exact. Components age, operating conditions change (temperature, load, wear), and there are always dynamics you did not model. A system with generous stability margins will remain stable despite these variations. A system with thin margins might work perfectly in the lab but fail in the field when conditions change.\n\n' +
          'Modern control design tools allow you to compute stability margins automatically and visualize them on Bode plots and Nyquist plots. But the underlying concepts are what matter: poles determine stability, gain and delay are the enemies of stability, and margins quantify your safety buffer. With these concepts firmly in place, you can analyze and design stable control systems for virtually any application.',
      },
      {
        type: 'quiz',
        title: 'Stability Analysis Quiz',
        content: 'Test your understanding of stability concepts.',
        quizQuestion:
          'A closed-loop system has poles at s = -3, s = -1 + 2j, and s = -1 - 2j. Is this system stable?',
        quizOptions: [
          'No, because it has complex poles',
          'Yes, because all poles have negative real parts',
          'No, because it has three poles',
          'Cannot determine without knowing the zeros',
        ],
        quizAnswer: 1,
      },
    ],
  },

  // ══════════════════════════════════════════════════════════════════════
  // Lesson 5: Frequency Response and Bode Plots
  // ══════════════════════════════════════════════════════════════════════
  {
    id: 'bode-plots',
    title: 'Frequency Response and Bode Plots',
    description:
      'Understand how systems respond to sinusoidal inputs at different frequencies, and learn to read and design with Bode plots.',
    estimatedMinutes: 25,
    domain: 'controls',
    steps: [
      {
        type: 'text',
        title: 'What Is Frequency Response?',
        content:
          'Frequency response describes how a system responds to sinusoidal inputs at different frequencies. Here is the key fact: if you put a sinusoid into a linear system, the output is also a sinusoid at the same frequency, but with a different amplitude and a different phase. The frequency response tells you, for each frequency, how much the amplitude changes (the gain) and how much the phase shifts (the phase lag or lead).\n\n' +
          'Why does this matter? Because any signal can be decomposed into a sum of sinusoids at different frequencies (this is the Fourier transform). So if you know how the system responds to each individual frequency, you know how it responds to any signal. Frequency response is a complete description of a linear system\'s behavior.\n\n' +
          'Here is a concrete example. Suppose you push a swing with a slow, steady rhythm. The swing follows your pushes easily -- it swings back and forth with nearly the same amplitude as your pushing force, and nearly in phase. Now push faster and faster. At some frequency (the natural frequency), the swing resonates -- it swings with a much larger amplitude than your pushing force. Push even faster, and the swing cannot keep up -- the amplitude drops, and the response lags behind your pushes. This frequency-dependent behavior is exactly what frequency response describes.',
      },
      {
        type: 'text',
        title: 'Magnitude and Phase',
        content:
          'At each frequency omega, the frequency response has two numbers: the magnitude (how much the amplitude is scaled) and the phase (how much the output is shifted in time relative to the input). The magnitude is |G(j*omega)|, computed by substituting s = j*omega into the transfer function. The phase is angle(G(j*omega)).\n\n' +
          'If the magnitude at a certain frequency is 2 (or +6 dB), it means a sinusoidal input at that frequency gets amplified by a factor of 2. If the magnitude is 0.5 (or -6 dB), the input is attenuated by half. If the magnitude is 1 (or 0 dB), the input passes through unchanged. The decibel (dB) scale is defined as magnitude_dB = 20 * log10(|G|). We use dB because it converts multiplication into addition, making it easier to combine systems in series.\n\n' +
          'If the phase at a certain frequency is -90 degrees, it means the output sinusoid is delayed by a quarter of a cycle relative to the input. Phase lag (negative phase) is caused by energy storage elements like capacitors and inductors that introduce delays. Phase lead (positive phase) can be introduced by certain controller designs to improve stability. The relationship between phase and stability margins is crucial: a system becomes unstable when the total phase lag reaches -180 degrees at a frequency where the gain is still above 1.',
      },
      {
        type: 'text',
        title: 'Bode Plots: The Control Engineer\'s Swiss Army Knife',
        content:
          'A Bode plot presents the frequency response as two separate graphs stacked vertically: magnitude (in dB) vs. frequency on top, and phase (in degrees) vs. frequency on the bottom. Both graphs use a logarithmic frequency axis. The magnitude plot uses a linear dB scale (which is effectively logarithmic in the actual magnitude). This log-log representation makes Bode plots extraordinarily useful because the plots of simple systems become straight lines.\n\n' +
          'Why logarithmic scales? Three reasons. First, real systems operate over huge frequency ranges (from 0.001 Hz to 1,000,000 Hz), and log scales compress this range into a manageable plot. Second, multiplying transfer functions (connecting systems in series) becomes addition on a dB scale, so you can literally add the Bode plots of individual blocks to get the overall Bode plot. Third, the slopes of the magnitude plot have simple, standardized values that correspond to the system\'s order.\n\n' +
          'Learning to read Bode plots is a critical skill. At a glance, you can determine the system\'s DC gain (the magnitude at low frequency), its bandwidth (the frequency range where the gain is close to its maximum), any resonance peaks (where the magnitude spikes up), the roll-off rate (how quickly the gain drops at high frequency), and the stability margins. All of this information is visible directly on the plot, without any computation.',
      },
      {
        type: 'text',
        title: 'Reading Bode Plots: Bandwidth, Resonance, Roll-off',
        content:
          'The bandwidth of a system is the range of frequencies over which the system responds effectively. Formally, it is the frequency at which the magnitude drops to -3 dB (approximately 70.7%) below its low-frequency value. A wider bandwidth means the system can respond to faster changes. For a closed-loop control system, bandwidth is roughly related to speed of response: a bandwidth of 10 rad/s means the system can track setpoint changes with frequency content up to about 10 rad/s.\n\n' +
          'A resonance peak appears on the Bode plot as a sharp spike in the magnitude at a particular frequency. This occurs in underdamped second-order systems and indicates that the system amplifies inputs near the resonant frequency. The height of the resonance peak is directly related to the damping ratio: lower damping means a taller peak. A peak of +20 dB means the system amplifies inputs at the resonant frequency by a factor of 10 -- this could be dangerous if disturbances happen to occur near that frequency.\n\n' +
          'Roll-off describes how the magnitude decreases at high frequencies. A first-order system rolls off at -20 dB per decade (the magnitude decreases by a factor of 10 for every tenfold increase in frequency). A second-order system rolls off at -40 dB per decade. A third-order at -60 dB per decade. This steep roll-off at high frequencies is why real systems cannot respond to very fast inputs -- the system acts as a natural low-pass filter. The roll-off rate tells you the system\'s order: count the slope of the high-frequency asymptote in multiples of -20 dB/decade.',
      },
      {
        type: 'text',
        title: 'First-Order System Bode Plot',
        content:
          'Let us trace through the Bode plot of a first-order system G(s) = 1 / (tau*s + 1) in detail, because it is the building block for understanding all Bode plots. At low frequencies (omega much less than 1/tau), the s term is negligible, so |G| is approximately 1 (0 dB) and the phase is approximately 0 degrees. The system passes low-frequency signals unchanged.\n\n' +
          'At the "corner frequency" or "break frequency" omega = 1/tau, the magnitude is -3 dB (about 0.707) and the phase is -45 degrees. This frequency marks the transition between the low-frequency pass-through region and the high-frequency attenuation region.\n\n' +
          'At high frequencies (omega much greater than 1/tau), the magnitude decreases at -20 dB per decade (a straight line with slope -1 on the log-log plot) and the phase approaches -90 degrees. The "straight-line approximation" of the Bode plot is: flat at 0 dB for omega < 1/tau, then a straight line sloping down at -20 dB/decade for omega > 1/tau. The phase is approximately 0 degrees for omega < 0.1/tau, -45 degrees at omega = 1/tau, and -90 degrees for omega > 10/tau. This simple picture -- a flat region, a corner, and a slope -- is the template for reading any Bode plot. Complex systems are just combinations of multiple first-order terms.',
      },
      {
        type: 'text',
        title: 'Second-Order System Bode Plot',
        content:
          'The Bode plot of a second-order system G(s) = omega_n^2 / (s^2 + 2*zeta*omega_n*s + omega_n^2) has the same general structure as the first-order case -- flat at low frequency, rolling off at high frequency -- but with a crucial difference: the behavior near the natural frequency omega_n depends strongly on the damping ratio zeta.\n\n' +
          'At low frequencies, the magnitude is 0 dB (for the standard form with unity DC gain) and the phase is 0 degrees. At high frequencies, the magnitude rolls off at -40 dB per decade (twice as steep as first-order) and the phase approaches -180 degrees. At the natural frequency omega_n, the phase is always -90 degrees regardless of damping.\n\n' +
          'The exciting part is what happens near omega_n. For a heavily damped system (zeta > 0.707), the magnitude transitions smoothly from 0 dB to the -40 dB/decade roll-off, with no peak. For a lightly damped system (zeta < 0.707), a resonance peak appears near omega_n. The peak magnitude is approximately 1/(2*zeta) or equivalently -20*log10(2*zeta) dB. So zeta = 0.1 gives a peak of +14 dB (the system amplifies by a factor of 5 at resonance), while zeta = 0.5 gives a peak of 0 dB (no amplification). This resonance peak is important because it can amplify noise or disturbances at the resonant frequency, causing vibrations or poor performance.',
      },
      {
        type: 'text',
        title: 'Stability Margins on the Bode Plot',
        content:
          'One of the most valuable uses of Bode plots is determining stability margins. Two frequencies are critical: the "gain crossover frequency" omega_gc (where the magnitude plot crosses 0 dB) and the "phase crossover frequency" omega_pc (where the phase plot crosses -180 degrees).\n\n' +
          'The phase margin is the amount of additional phase lag needed at the gain crossover frequency to reach -180 degrees. On the Bode plot, it is the vertical distance between the phase curve and the -180 degree line at omega_gc. If the phase at omega_gc is -135 degrees, the phase margin is 180 - 135 = 45 degrees. A positive phase margin means the system is stable; a negative phase margin means unstable. More margin means more robustness.\n\n' +
          'The gain margin is the amount of additional gain (in dB) needed at the phase crossover frequency to bring the magnitude up to 0 dB. On the Bode plot, it is the vertical distance between the magnitude curve and the 0 dB line at omega_pc. If the magnitude at omega_pc is -10 dB, the gain margin is 10 dB. This means you could increase the loop gain by a factor of about 3.16 before the system becomes unstable. Reading stability margins directly from the Bode plot is one of the most practical skills in control engineering.',
      },
      {
        type: 'text',
        title: 'Lead and Lag Compensators',
        content:
          'Bode plots are not just for analysis -- they are also a powerful design tool. If your system does not have enough phase margin, you can add a "lead compensator" to inject positive phase at the gain crossover frequency. A lead compensator has the transfer function C(s) = (s + z) / (s + p), where p > z (the pole is at a higher frequency than the zero). On the Bode plot, a lead compensator adds a bump of positive phase centered geometrically between the zero and pole frequencies. The maximum phase lead is arctan((p/z - 1) / (2*sqrt(p/z))).\n\n' +
          'Think of a lead compensator as adding "anticipation" to the controller. It looks at how fast the error is changing and adds a correction based on the trend, similar to derivative action. Lead compensation increases bandwidth and speeds up the response, at the cost of amplifying high-frequency noise.\n\n' +
          'A lag compensator has the opposite structure: C(s) = (s + z) / (s + p), where z > p (the zero is at a higher frequency than the pole). On the Bode plot, a lag compensator adds gain at low frequencies (improving steady-state accuracy) while leaving the high-frequency behavior largely unchanged. It is like adding integral action. Lag compensation improves steady-state performance without significantly affecting the transient response or stability margins. Many practical controllers combine lead and lag compensation (called "lead-lag") to get the benefits of both: fast transient response, good steady-state accuracy, and adequate stability margins.',
      },
      {
        type: 'quiz',
        title: 'Bode Plot Quiz',
        content: 'Test your understanding of frequency response and Bode plots.',
        quizQuestion:
          'On a Bode plot, a first-order system has a high-frequency magnitude roll-off of:',
        quizOptions: [
          '-10 dB per decade',
          '-20 dB per decade',
          '-40 dB per decade',
          '-60 dB per decade',
        ],
        quizAnswer: 1,
      },
      {
        type: 'quiz',
        title: 'Stability Margins Quiz',
        content: 'Check your understanding of how stability margins appear on Bode plots.',
        quizQuestion:
          'If the open-loop phase at the gain crossover frequency is -150 degrees, what is the phase margin?',
        quizOptions: [
          '150 degrees',
          '30 degrees',
          '-150 degrees',
          '210 degrees',
        ],
        quizAnswer: 1,
      },
    ],
  },

  // ══════════════════════════════════════════════════════════════════════
  // Lesson 6: Practical Control Design
  // ══════════════════════════════════════════════════════════════════════
  {
    id: 'practical-control-design',
    title: 'Practical Control Design',
    description:
      'Bring everything together with root locus, step response specifications, cascade and feedforward control, digital implementation, and real-world robustness considerations.',
    estimatedMinutes: 25,
    domain: 'controls',
    steps: [
      {
        type: 'text',
        title: 'Root Locus: Watching Poles Move',
        content:
          'The root locus is a plot that shows how the closed-loop poles move in the complex plane as you vary a parameter, typically the controller gain K. Starting from the open-loop pole locations (at K = 0), the poles trace out paths (the "loci") as K increases from 0 to infinity. Some poles move toward the zeros of the open-loop transfer function, and others head off to infinity along asymptotes.\n\n' +
          'The root locus is an incredibly powerful visualization tool because it directly shows the connection between gain and stability. You can see the poles moving from the stable left half plane toward the imaginary axis and potentially into the unstable right half plane as gain increases. The value of K where the loci cross the imaginary axis is the ultimate gain -- the maximum gain for stability. You can also see how the poles become complex (indicating oscillatory behavior) as they move off the real axis.\n\n' +
          'For control design, the root locus shows you what closed-loop pole locations are achievable by adjusting gain alone. If the desired pole location (based on your performance specifications) lies on the root locus, you simply choose the corresponding gain. If it does not lie on the root locus, you need to reshape the locus by adding a compensator (lead, lag, or PID). The compensator adds poles and zeros that change the shape of the root locus so that it passes through your desired location.',
      },
      {
        type: 'text',
        title: 'Step Response Specifications',
        content:
          'When designing a controller, you need concrete performance specifications. The most common specifications are expressed in terms of the step response -- the system\'s output when the reference suddenly changes from 0 to 1. Four key metrics define the quality of the step response.\n\n' +
          'Rise time (t_r) is the time for the output to go from 10% to 90% of its final value. It measures how fast the system responds. Rise time is inversely related to bandwidth: a wider bandwidth gives a shorter rise time. For a second-order system, t_r is approximately 1.8 / omega_n. Overshoot (Mp) is the maximum amount the output exceeds its final value, expressed as a percentage. For a second-order system, overshoot depends only on the damping ratio: Mp = exp(-pi*zeta / sqrt(1-zeta^2)) * 100%. A damping ratio of 0.7 gives about 5% overshoot.\n\n' +
          'Settling time (t_s) is the time for the output to stay within a specified band (usually 2% or 5%) of its final value. It measures how long the transient oscillations take to die out. For a second-order system, the 2% settling time is approximately 4 / (zeta * omega_n). Steady-state error (e_ss) is the persistent difference between the reference and the output after all transients have died out. It depends on the system type (number of integrators) and the type of input. These four specifications -- rise time, overshoot, settling time, and steady-state error -- are the vocabulary for describing control system performance.',
      },
      {
        type: 'text',
        title: 'Designing a Controller for a DC Motor',
        content:
          'Let us walk through a practical design example: controlling the speed of a DC motor. The motor is a common control target because its dynamics are well understood. A simplified model has the transfer function G(s) = Km / (tau_m * s + 1), where Km is the motor gain (speed per volt) and tau_m is the motor time constant (determined by the motor\'s inertia and friction).\n\n' +
          'Suppose Km = 10 rad/s per volt and tau_m = 0.5 seconds. Our specifications are: zero steady-state error to a constant speed reference, less than 10% overshoot, and settling time less than 1 second. Zero steady-state error requires integral action, so we need at least a PI controller. The overshoot requirement maps to a damping ratio of at least 0.59 (from the overshoot formula). The settling time requirement, combined with the damping ratio, gives us a minimum omega_n of about 13.5 rad/s.\n\n' +
          'With a PI controller C(s) = Kp + Ki/s = Kp*(s + Ki/Kp)/s, we have a zero at s = -Ki/Kp and a pole at s = 0 (the integrator). We can use root locus or frequency response methods to choose Kp and Ki so the closed-loop poles have the desired damping ratio and natural frequency. This is the standard workflow: specify performance, translate to pole locations or frequency domain requirements, then design the compensator. With practice, this process becomes systematic and reliable.',
      },
      {
        type: 'load_circuit',
        title: 'Cascade Control: Nested Loops',
        content:
          'When a single feedback loop is not enough, **cascade control** uses nested loops. A fast inner loop stabilizes quick dynamics, while a slower outer loop handles the primary objective.\n\n' +
          '**Cascade Design Rules:**\n\n' +
          '- Inner loop must be 3-10x faster than outer loop\n\n' +
          '- Inner loop rejects local disturbances before they propagate\n\n' +
          '- Outer loop sets the setpoint for the inner loop\n\n' +
          '**Example:** Chemical reactor temperature control — outer loop (temperature, minutes) sets desired steam flow → inner loop (flow, seconds) tracks that setpoint and rejects pressure disturbances.\n\n' +
          'This cascade control circuit shows two nested controllers. The inner loop responds quickly to disturbances while the outer loop maintains the overall setpoint.',
        circuitToLoad: cascadeControl,
      },
      {
        type: 'load_circuit',
        title: 'Feedforward Control: Anticipating Disturbances',
        content:
          'Feedforward control measures disturbances directly and applies preemptive corrections, rather than waiting for the error to appear.\n\n' +
          '**Feedforward Transfer Function:** C_ff(s) = -G_d(s) / G_p(s), where G_d is the disturbance-to-output path and G_p is the control-to-output path\n\n' +
          '**Advantages:** Instantaneous disturbance rejection (no waiting for error to build), works even with large delays\n\n' +
          '**Limitations:** Requires measurable disturbance and accurate model — cannot handle unmeasured disturbances\n\n' +
          '**Best Practice:** Combine feedforward (for known disturbances) with feedback (for everything else): **u(t) = u_feedback(t) + u_feedforward(t)**\n\n' +
          'This circuit demonstrates feedforward combined with feedback. Compare the disturbance rejection with and without the feedforward path.',
        circuitToLoad: feedforwardControl,
      },
      {
        type: 'text',
        title: 'Digital Control: From Continuous to Discrete',
        content:
          'Almost all modern controllers are implemented digitally: a microprocessor reads sensor data at regular intervals (sampling), computes the control law, and sends a command to the actuator. This introduces considerations that do not exist in continuous (analog) control. The most fundamental is the sampling rate: how frequently does the controller read the sensors and update the output?\n\n' +
          'The Nyquist sampling theorem tells us that we must sample at least twice the highest frequency of interest to avoid losing information (aliasing). In practice, control engineers sample at 5 to 20 times the system bandwidth. If your closed-loop bandwidth is 10 Hz, you might sample at 100 Hz. Sampling too slowly causes performance degradation and can even cause instability, because the delay introduced by sampling reduces phase margin. Sampling too quickly wastes computing resources and can amplify sensor noise.\n\n' +
          'The Z-transform is the discrete-time equivalent of the Laplace transform. It converts discrete-time difference equations into transfer functions in the variable z. A digital PID controller computes: u[k] = u[k-1] + Kp*(e[k] - e[k-1]) + Ki*T*e[k] + Kd*(e[k] - 2*e[k-1] + e[k-2])/T, where T is the sampling period and k is the sample index. This "velocity form" of the PID is preferred in practice because it avoids integral windup and is easy to implement. The continuous design tools (Bode, root locus) can be used if the sampling rate is fast enough, but for slower sampling rates, direct discrete-time design using the Z-transform is more accurate.',
      },
      {
        type: 'text',
        title: 'Real-World Considerations',
        content:
          'Textbook control theory assumes perfect sensors, unlimited actuators, and exact models. Reality is messier. Sensors have noise, limited resolution, bias, and delay. A temperature sensor might have a resolution of 0.1 degrees, a noise level of 0.5 degrees, and a response time of 2 seconds. All of these degrade the control performance. Sensor noise is particularly problematic for derivative action, which amplifies high-frequency signals -- this is why practical PID controllers always filter the derivative term with a low-pass filter.\n\n' +
          'Actuators have saturation limits (a motor cannot produce infinite torque), rate limits (a valve cannot open instantaneously), dead zones (a motor needs a minimum voltage to start moving), backlash (gears have play), and hysteresis (the response differs depending on the direction of change). These nonlinearities can cause surprising behavior. Saturation causes integrator windup. Dead zones cause limit cycles (small persistent oscillations). Backlash causes chattering.\n\n' +
          'Model uncertainty is unavoidable. The actual plant always differs from the mathematical model used for controller design. Parameters change with temperature, wear, and operating conditions. There are dynamics that the model ignores -- high-frequency resonances, parasitic elements, nonlinearities. A well-designed controller must work not just for the nominal model, but for the entire range of possible plant behaviors. This requirement for robustness is what distinguishes practical control design from academic exercises.',
      },
      {
        type: 'text',
        title: 'Robustness: Designing for Uncertainty',
        content:
          'Robustness is the ability of a controller to maintain stability and acceptable performance despite uncertainties in the plant model. A robust controller works not just for one specific plant, but for a family of plants that includes all the possible variations of the real system. This is arguably the most important concept in practical control design.\n\n' +
          'Gain margin and phase margin are the simplest measures of robustness. They tell you how much the loop gain or phase can change before the system goes unstable. But real uncertainty is more complex -- the plant transfer function might change shape, not just gain or phase. More advanced robustness analysis uses structured singular value (mu) analysis or H-infinity methods, but these are beyond our scope.\n\n' +
          'Practical rules for robust design include: keep the bandwidth well below any unmodeled resonance frequencies, use integral action with moderate gains (avoid very aggressive integral tuning), roll off the loop gain at high frequencies (where the model is least accurate), and always test the controller with perturbed plant models. A simple but effective approach is to design the controller for the nominal plant, then simulate it with the plant parameters varied by +/- 20-50% to verify that stability and performance are maintained. If the system works across this range, it will likely work in the real world. Remember: a controller that is optimal for one specific model but fragile to perturbations is worse than a moderately performing controller that works reliably under all conditions.',
      },
      {
        type: 'interact',
        title: 'Explore: Putting It All Together',
        content:
          'You have now covered the core concepts of control systems: feedback loops, transfer functions, PID controllers, stability analysis, Bode plots, and practical design. Let us reflect on how these pieces fit together into a design workflow.\n\n' +
          'The typical control design process goes like this: (1) Model the plant -- derive or identify the transfer function from experiments. (2) Specify performance requirements -- rise time, overshoot, settling time, steady-state error, stability margins. (3) Choose a controller structure -- P, PI, PD, PID, lead-lag, or something more advanced. (4) Design the controller gains using root locus, Bode plots, or analytical methods. (5) Verify by simulation -- test the step response, disturbance rejection, and robustness to parameter variations. (6) Implement and tune in the real system -- adjust gains to account for unmodeled dynamics and practical constraints.\n\n' +
          'As a final exercise, think about a system you would like to control: it could be a room temperature, the water level in a tank, the position of a robotic arm, or the brightness of an LED. Sketch the block diagram: what is the reference, the sensor, the controller, the actuator, and the plant? What kind of disturbances would affect it? What specifications would you set? This kind of thinking -- framing real problems in the language of control -- is the ultimate skill this course aims to develop.',
        requiredAction: 'Design a block diagram for a control system of your choice and identify all components',
      },
      {
        type: 'quiz',
        title: 'Practical Control Design Quiz',
        content: 'Test your understanding of the practical aspects of control system design.',
        quizQuestion:
          'In cascade control, what is the relationship between the inner and outer loops?',
        quizOptions: [
          'The inner loop operates at the same speed as the outer loop',
          'The inner loop is slower than the outer loop to avoid interference',
          'The inner loop is faster and stabilizes fast dynamics while the outer loop handles the primary objective',
          'The inner and outer loops operate independently with no interaction',
        ],
        quizAnswer: 2,
      },
      {
        type: 'quiz',
        title: 'Digital Control Quiz',
        content: 'Check your understanding of digital control implementation.',
        quizQuestion:
          'If your closed-loop control bandwidth is 20 Hz, a practical sampling rate would be approximately:',
        quizOptions: [
          '10 Hz (half the bandwidth)',
          '40 Hz (twice the bandwidth)',
          '200 Hz (ten times the bandwidth)',
          '2 Hz (one tenth the bandwidth)',
        ],
        quizAnswer: 2,
      },
    ],
  },
];
