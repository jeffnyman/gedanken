# Gedanken

_Frames of Reference_

**Try it:** [jeffnyman.github.io/gedanken](https://jeffnyman.github.io/gedanken/)

**Gedanken** is German for "thoughts," as in _Gedankenexperiment_: the thought experiment. Physicists such as Ernst Mach wrote about thought experiments in the 1890s, and Einstein made the word famous by thinking his way to relativity, imagining himself riding alongside a beam of light, or falling freely from a rooftop.

The subtitle has two meanings. A **frame of reference** is a core idea in physics, from Galileo's ship to Einstein's moving clocks. It is also what this project offers: a chance to see the world the way each thinker saw it, from inside their own moment in history.

## What it is

An interactive way to discover physics and the math behind it by retracing the puzzles that stumped history's great thinkers, in the order they happened. No math background needed.

- **History forward.** Every era runs in three steps: **the puzzle** that stumped its time, **the thought experiment** you can play with, and **the breakthrough**, which ends on the question that leads to the next thinker.
- **Visual first.** Each era opens straight into a live simulation with one plain sentence. The full story and the formulas are there when you want them, never in the way.
- **Math when you need it.** Optional _Math Forge_ side quests appear at the moment a puzzle needs a new tool, so you invent the math before you see its notation.
- **Honest history.** Each era includes _Myth vs. Record_ notes, with sources. No apple on Newton's head.

## The thinkers

| Era  | Thinker    | The puzzle                                                 | Math Forge                     |
| ---- | ---------- | ---------------------------------------------------------- | ------------------------------ |
| 1543 | Copernicus | Why does Mars seem to loop backward?                       | Circle geometry & angle ratios |
| 1609 | Galileo    | If Earth moves, why don't we feel it?                      | Graphs, vectors & parabolas    |
| 1609 | Kepler     | Why won't any circle fit Mars?                             | Conic sections & area slicing  |
| 1687 | Newton     | Why does the apple fall but not the Moon?                  | Derivatives and integrals      |
| 1831 | Maxwell    | What carries a force across empty space?                   | Waves, frequency & wavelength  |
| 1900 | Planck     | Why don't hot objects glow with endless ultraviolet light? | Discrete sums & Boltzmann      |
| 1905 | Einstein   | Light moves at one speed, but relative to what?            | The light-clock triangle       |
| 1915 | Einstein   | Is gravity really a force?                                 | Triangles on a sphere          |

Start anywhere: every era stands on its own, and your progress is saved in your browser.

## Running it locally

```sh
npm install
npm run dev        # start the app
npm test           # run the test suite
npm run build      # type-check and build for production
npm run preview    # serve the production build locally, at /gedanken/
```

Every merge to `main` is tested, built, and published to GitHub Pages automatically.

Built with React, TypeScript, Vite, and Tailwind CSS. The simulations are drawn on HTML canvas, with Three.js for the final era.
