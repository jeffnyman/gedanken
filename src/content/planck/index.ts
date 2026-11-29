import type { PlanckSnapshot } from "../../physics/planck/blackbody";
import type { DiscreteSumsSnapshot } from "../../math-forge/discrete-sums/boltzmann";
import type { MathForgeConfig, ModuleConfig } from "../schema";
import deepDive from "./planck.deep-dive.md?raw";
import discreteSumsDeepDive from "./discrete-sums.deep-dive.md?raw";

export const planck: ModuleConfig<PlanckSnapshot> = {
  kind: "module",
  id: "planck",
  era: "planck",
  thinker: "Max Planck",
  title: "The Ultraviolet Catastrophe & Energy Quanta",
  years: { start: 1900 },
  status: "complete",
  nextModuleId: "einstein-special-relativity",

  takeaway:
    "When energy comes in chunks that cost more at higher frequencies, high-frequency waves can rarely afford even one, so a hot object's glow stays finite.",
  recap: "Planck found that if energy is traded in chunks that grow with frequency, the glow of hot objects comes out right.",
  steps: {
    puzzle:
      "Heat an iron bar and it glows red, then yellow, then white, yet the best physics of 1900 said it should blaze with endless ultraviolet light.",
    experiment:
      "Share the heat inside a hot oven among all the waves that fit in it, first in any amounts, then only in chunks whose size grows with frequency.",
    breakthrough:
      "High-frequency chunks cost far more than the heat can usually supply, so those waves stay nearly empty and the glow fades out instead of running away.",
  },
  challenges: [
    {
      id: "packets",
      goal: "Switch from smooth energy to energy chunks and stop the ultraviolet catastrophe.",
      step: "experiment",
      isComplete: (snapshot) => snapshot.quantized,
    },
    {
      id: "starved-wave",
      goal: "With chunks on, move the probe to a frequency where a wave holds less than a tenth of its classical share.",
      step: "breakthrough",
      isComplete: (snapshot) => snapshot.quantized && snapshot.probeShare <= 0.1,
    },
  ],
  mathForgeTriggers: [
    {
      sideQuestId: "discrete-sums",
      step: "experiment",
      challengeId: "packets",
      bottleneck: "Why should splitting energy into chunks change how much energy each wave holds on average?",
    },
  ],
  cliffhangerPrompt:
    "Planck treated the chunks as a property of the oven's walls, a mathematical step he hoped to explain away, but is light itself made of packets?",
  cliffhangerResolvedBy: "einstein-special-relativity",
  deepDive,
  mythVsRecord: [
    {
      myth: "The ultraviolet catastrophe drove Planck to invent the quantum.",
      record:
        "Planck was fitting new infrared measurements by Heinrich Rubens and Ferdinand Kurlbaum, not answering the classical prediction. The divergence was spelled out by Rayleigh and Jeans and named the \"ultraviolet catastrophe\" by Paul Ehrenfest only in 1911.",
      sources: [
        "Kuhn, T. S. (1978). Black-Body Theory and the Quantum Discontinuity, 1894–1912. Oxford University Press.",
        "Kragh, H. (2000). Max Planck: The Reluctant Revolutionary. Physics World 13(12): 31–35.",
      ],
    },
    {
      myth: "Planck set out to overthrow classical physics.",
      record:
        "He introduced energy elements as a calculating step and later called it \"an act of desperation.\" For years he tried to fit them back into classical physics.",
      sources: [
        "Hermann, A. (1971). The Genesis of Quantum Theory (1899–1913). MIT Press.",
        "Kuhn, T. S. (1978). Black-Body Theory and the Quantum Discontinuity, 1894–1912. Oxford University Press.",
      ],
    },
    {
      myth: "Planck discovered that light is made of particles.",
      record:
        "Planck applied the chunks to the energy of the vibrating charges in the oven's walls, not to light itself. Einstein proposed light quanta in 1905, and Planck resisted the idea for years.",
      sources: [
        "Einstein, A. (1905). Über einen die Erzeugung und Verwandlung des Lichtes betreffenden heuristischen Gesichtspunkt. Annalen der Physik 17: 132–148.",
        "Kuhn, T. S. (1978). Black-Body Theory and the Quantum Discontinuity, 1894–1912. Oxford University Press.",
      ],
    },
  ],
};

export const discreteSums: MathForgeConfig<DiscreteSumsSnapshot> = {
  kind: "math-forge",
  id: "discrete-sums",
  title: "Discrete Sums, Boltzmann Weighting & Average Energy",
  moduleId: "planck",
  status: "complete",
  takeaway:
    "Costly energies are exponentially rare, so when the smallest step costs far more than the typical energy, the average collapses toward zero.",
  challenges: [
    {
      id: "tiny-chunks",
      goal: "Make the chunks tiny and watch the chunked average match the smooth one (within 5%).",
      step: "experiment",
      isComplete: (snapshot) => snapshot.averageShare >= 0.95,
    },
    {
      id: "costly-chunks",
      goal: "Make one chunk cost several times the typical energy, until the average falls below a twentieth of the smooth one.",
      step: "experiment",
      isComplete: (snapshot) => snapshot.averageShare <= 0.05,
    },
  ],
  deepDive: discreteSumsDeepDive,
};
