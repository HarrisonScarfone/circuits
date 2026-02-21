import { voltageDivider } from '../../engine/examples/prebuiltCircuits';
import type { CircuitState } from '../../types';

export interface TutorialStep {
  target?: string;           // data-tutorial attribute value to highlight
  title: string;
  content: string;
  position?: 'top' | 'bottom' | 'left' | 'right';
  action: 'next' | 'click' | 'place_component' | 'run_simulation';
  circuitToLoad?: CircuitState;
}

export const tutorialSteps: TutorialStep[] = [
  {
    title: 'Welcome to Circuit Simulator!',
    content: 'This is your circuit workspace. You can build circuits, simulate them, and learn how they work step-by-step. Let\'s take a quick tour!',
    position: 'bottom',
    action: 'next',
  },
  {
    target: 'sidebar',
    title: 'Component Library',
    content: 'This sidebar has all your components — resistors, capacitors, voltage sources, and more. Click one to start placing it on the canvas.',
    position: 'right',
    action: 'next',
  },
  {
    target: 'canvas',
    title: 'The Schematic Canvas',
    content: 'This is where you build your circuit. Click to place components, press W to draw wires between pins, and press R to rotate. Use the scroll wheel to zoom.',
    position: 'bottom',
    action: 'next',
  },
  {
    target: 'toolbar-wire',
    title: 'Drawing Wires',
    content: 'Press W or click this button to enter wire mode. Click pins to connect them. Wires turn green when properly connected. Double-click to finish a wire.',
    position: 'bottom',
    action: 'next',
  },
  {
    target: 'right-panel',
    title: 'Properties & Settings',
    content: 'Click any component to see its properties here. You can change values using engineering notation: 1k = 1000, 4.7u = 0.0000047, 10M = 10000000.',
    position: 'left',
    action: 'next',
  },
  {
    target: 'sim-tab',
    title: 'Let\'s Simulate!',
    content: 'Here\'s a prebuilt voltage divider circuit. Click "Run Simulation" on the Simulate tab to solve it!',
    position: 'left',
    action: 'next',
    circuitToLoad: voltageDivider,
  },
  {
    target: 'bottom-panel-area',
    title: 'Solution Steps',
    content: 'After running a DC simulation, the Solution Steps tab shows you how to solve the circuit by hand — using KVL, KCL, nodal analysis, and more. This is a great way to learn!',
    position: 'top',
    action: 'next',
  },
  {
    title: 'You\'re Ready!',
    content: 'Try the Practice tab for auto-generated problems, or the Learn tab for structured lessons covering Ohm\'s Law through Thevenin equivalents. The "Mark ?" button lets you mark unknowns on your schematic. Have fun exploring!',
    position: 'bottom',
    action: 'next',
  },
];
