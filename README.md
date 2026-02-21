# Circuit Simulator

An interactive circuit simulator built with React and TypeScript. Design, simulate, and learn about analog, digital, and control system circuits — all in the browser.

**Live demo:** [https://harrisonscarfone.github.io/circuits/](https://harrisonscarfone.github.io/circuits/)

## Features

- **Schematic editor** — drag-and-drop components onto a grid canvas, wire them together with auto-connecting Manhattan routing
- **Analog simulation** — MNA (Modified Nodal Analysis) solver for resistors, capacitors, inductors, diodes, BJTs, MOSFETs, op-amps, and more
- **Digital simulation** — combinational and sequential logic with AND, OR, NAND, XOR, flip-flops, latches, counters, registers, ROM, muxes, decoders, and encoders
- **Control systems** — block-diagram simulation with PID controllers, transfer functions, summing junctions, delays, and saturation blocks
- **Step-by-step solver** — walks through circuit analysis showing intermediate equations and Thevenin equivalents
- **Guided lessons** — interactive lessons covering analog fundamentals, digital logic, and control theory with formulas, quizzes, and working circuits
- **Practice problems** — auto-generated problems with solution checking
- **Oscilloscope** — time-domain waveform display for transient and digital simulations
- **Prebuilt circuits** — 40+ example circuits across all three domains ready to load and explore

## Tech Stack

- React 19 + TypeScript 5.9
- Vite 7
- Zustand for state management
- Plotly.js for waveform plotting

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Deployment

The app auto-deploys to GitHub Pages on every push to `main` via the workflow in `.github/workflows/deploy.yml`.

To enable GitHub Pages for your fork:

1. Go to **Settings → Pages**
2. Set **Source** to **GitHub Actions**
