import type { MaxwellSnapshot } from "../../physics/maxwell/field";
import type { WavesSnapshot } from "../../math-forge/waves/waves";
import { TARGET_ROPE_SPEED } from "../../math-forge/waves/waves";
import type { MathForgeConfig, ModuleConfig } from "../schema";
import deepDive from "./maxwell.deep-dive.md?raw";
import wavesDeepDive from "./waves.deep-dive.md?raw";

export const maxwell: ModuleConfig<MaxwellSnapshot> = {
  kind: "module",
  id: "maxwell",
  era: "maxwell",
  thinker: "James Clerk Maxwell",
  title: "Faraday's Fields & Light as an Electromagnetic Wave",
  years: { start: 1831, end: 1865 },
  status: "complete",
  nextModuleId: "planck",

  takeaway: "A jiggled charge sends ripples through its electric and magnetic field at a fixed speed, and that speed is the speed of light.",
  recap: "Maxwell showed that light is a wave of electric and magnetic fields, moving at a speed set by electricity and magnetism.",
  steps: {
    puzzle:
      "Newton's gravity seemed to act instantly across empty space, but Faraday pictured lines of force filling space, so when a charge moves, when does a distant one find out?",
    experiment: "Jolt the charge and watch the bend in its field lines spread outward, then shake it and watch ripples stream away.",
    breakthrough:
      "Worked out from electrical measurements alone, the ripples' speed matched the measured speed of light: light itself is an electromagnetic wave.",
  },
  challenges: [
    {
      id: "detector",
      goal: "Jolt the charge and watch how long the news takes to reach the distant detector.",
      step: "experiment",
      isComplete: (snapshot) => snapshot.detectorReached,
    },
    {
      id: "bunch-ripples",
      goal: "Shake the charge slowly, then at least twice as fast, and compare the spacing of the ripples.",
      step: "breakthrough",
      isComplete: (snapshot) =>
        snapshot.frequencyRange !== undefined && snapshot.frequencyRange[1] >= 2 * snapshot.frequencyRange[0],
    },
  ],
  mathForgeTriggers: [
    {
      sideQuestId: "waves",
      step: "breakthrough",
      challengeId: "bunch-ripples",
      bottleneck: "Faster shaking packs the ripples closer, yet they never speed up, so how are speed, frequency, and wavelength tied together?",
    },
  ],
  cliffhangerPrompt: "Maxwell's equations give light one fixed speed, c, but c relative to what?",
  cliffhangerResolvedBy: "einstein-special-relativity",
  deepDive,
  mythVsRecord: [
    {
      myth: "Maxwell wrote down the four famous \"Maxwell's equations.\"",
      record:
        "Maxwell's 1865 theory used about twenty equations in many variables. Oliver Heaviside, and independently Heinrich Hertz, recast them in the 1880s as the four compact vector equations known today.",
      sources: [
        "Hunt, B. J. (1991). The Maxwellians. Cornell University Press.",
        "Mahon, B. (2003). The Man Who Changed Everything: The Life of James Clerk Maxwell. Wiley.",
      ],
    },
    {
      myth: "Maxwell proved that electromagnetic waves exist.",
      record:
        "He predicted them. Heinrich Hertz first made and detected electromagnetic waves (radio waves) in 1887–88, eight years after Maxwell's death.",
      sources: [
        "Buchwald, J. Z. (1994). The Creation of Scientific Effects: Heinrich Hertz and Electric Waves. University of Chicago Press.",
        "Hunt, B. J. (1991). The Maxwellians. Cornell University Press.",
      ],
    },
    {
      myth: "Faraday's ideas were vague until Maxwell corrected them with mathematics.",
      record:
        "Faraday had little formal mathematics, but his field-line picture was physically deep. Maxwell described his own early work as translating Faraday's ideas into mathematical form.",
      sources: [
        "Maxwell, J. C. (1856). On Faraday's Lines of Force. Transactions of the Cambridge Philosophical Society 10: 27–83.",
        "Forbes, N. & Mahon, B. (2014). Faraday, Maxwell, and the Electromagnetic Field. Prometheus Books.",
      ],
    },
    {
      myth: "Maxwell's theory did away with the ether.",
      record:
        "Maxwell believed in a mechanical ether and first built his theory on a model of spinning vortices in it. The ether was abandoned only after Einstein's 1905 work.",
      sources: [
        "Maxwell, J. C. (1861–62). On Physical Lines of Force. Philosophical Magazine, 4th series, 21–23.",
        "Hunt, B. J. (1991). The Maxwellians. Cornell University Press.",
      ],
    },
  ],
};

export const waves: MathForgeConfig<WavesSnapshot> = {
  kind: "math-forge",
  id: "waves",
  title: "Waves, Frequency & Wavelength",
  moduleId: "maxwell",
  status: "complete",
  takeaway: "A wave's speed is its frequency times its wavelength, so at light's fixed speed, every wavelength has its own frequency.",
  challenges: [
    {
      id: "match-speed",
      goal: `Choose a frequency and wavelength whose crests keep pace with the marker moving at ${TARGET_ROPE_SPEED} meters per second.`,
      step: "experiment",
      isComplete: (snapshot) =>
        snapshot.mode === "rope" && Math.abs(snapshot.ropeSpeed - TARGET_ROPE_SPEED) / TARGET_ROPE_SPEED <= 0.02,
    },
    {
      id: "find-visible",
      goal: "Switch to light, where the speed is fixed, and tune the wavelength into the narrow band our eyes can see.",
      step: "experiment",
      isComplete: (snapshot) => snapshot.mode === "light" && snapshot.lightWavelength >= 380e-9 && snapshot.lightWavelength < 750e-9,
    },
  ],
  deepDive: wavesDeepDive,
};
