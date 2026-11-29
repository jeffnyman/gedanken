import type { LightClockSnapshot } from "../../physics/einstein/light-clock";
import type { LorentzTriangleSnapshot } from "../../math-forge/lorentz-geometry/triangle";
import type { MathForgeConfig, ModuleConfig } from "../schema";
import deepDive from "./special-relativity.deep-dive.md?raw";
import lorentzDeepDive from "./lorentz-geometry.deep-dive.md?raw";

/** Within 2% of a target, the tolerance used across challenges. */
const within2Percent = (value: number, target: number) => Math.abs(value - target) / target <= 0.02;

export const einsteinSpecialRelativity: ModuleConfig<LightClockSnapshot> = {
  kind: "module",
  id: "einstein-special-relativity",
  era: "einstein",
  thinker: "Albert Einstein",
  title: "Constant Light Speed & Spacetime",
  years: { start: 1905 },
  status: "complete",
  nextModuleId: "einstein-general-relativity",

  takeaway: "If light moves at the same speed for everyone, a moving clock must tick slower.",
  recap: "Einstein showed that if light's speed is the same for every observer, moving clocks must tick slower.",
  opening:
    "In 1905, months after answering Planck's question (yes, light comes in packets), Einstein turned to Maxwell's.",
  steps: {
    puzzle:
      "Maxwell says light has one fixed speed, but Galileo says speeds add, so how can everyone measure the same speed for light?",
    experiment:
      "Bounce light between two mirrors, then put the clock on a ship and watch the light trace a longer, slanted path.",
    breakthrough:
      "Light can't speed up to cover the longer path, so each tick of the moving clock takes longer: its time runs slow.",
  },
  challenges: [
    {
      id: "half-rate",
      goal: "Set the ship's speed so its clock ticks half as fast as the clock at rest.",
      step: "experiment",
      isComplete: (snapshot) => within2Percent(snapshot.lorentzFactor, 2),
    },
    {
      id: "near-light",
      goal: "Push the ship as close to light speed as it will go, until its clock ticks about 10 times slower.",
      step: "breakthrough",
      isComplete: (snapshot) => snapshot.lorentzFactor >= 10 * 0.98,
    },
  ],
  mathForgeTriggers: [
    {
      sideQuestId: "lorentz-geometry",
      step: "experiment",
      challengeId: "half-rate",
      bottleneck: "Exactly how much slower does the clock tick at a given speed?",
    },
  ],
  cliffhangerPrompt: "A falling person feels no weight at all, so is gravity really a force?",
  cliffhangerResolvedBy: "einstein-general-relativity",
  deepDive,
  mythVsRecord: [
    {
      myth: "The Michelson–Morley experiment led Einstein straight to relativity.",
      record:
        "The 1905 paper never names Michelson and Morley and mentions failed ether experiments only in passing; it opens with an asymmetry in Maxwell's theory, and Einstein's later accounts of the experiment's influence are inconsistent.",
      sources: [
        "Einstein, A. (1905). Zur Elektrodynamik bewegter Körper. Annalen der Physik 17: 891–921.",
        "Holton, G. (1969). Einstein, Michelson, and the 'Crucial' Experiment. Isis 60(2): 133–197.",
      ],
    },
    {
      myth: "Einstein imagined the light clock.",
      record:
        "The 1905 paper reasons with synchronized clocks and light signals; the mirror-bouncing light clock is a later teaching device, appearing in Lewis and Tolman's 1909 paper.",
      sources: [
        "Lewis, G. N. & Tolman, R. C. (1909). The Principle of Relativity, and Non-Newtonian Mechanics. Proceedings of the American Academy of Arts and Sciences 44: 711–724.",
      ],
    },
    {
      myth: "Einstein won the Nobel Prize for relativity.",
      record:
        "The 1921 Nobel Prize in Physics (awarded in 1922) cited his services to theoretical physics and especially his discovery of the law of the photoelectric effect.",
      sources: ["The Nobel Prize in Physics 1921, nobelprize.org."],
    },
    {
      myth: "Einstein invented the equations of time dilation from nothing.",
      record:
        "Lorentz (1904) and Poincaré (1905) had already written the transformation equations; Einstein's step was to derive them from two simple principles and read them as facts about space and time themselves.",
      sources: [
        "Lorentz, H. A. (1904). Electromagnetic phenomena in a system moving with any velocity smaller than that of light. Proceedings of the Royal Netherlands Academy of Arts and Sciences 6: 809–831.",
        "Pais, A. (1982). Subtle Is the Lord: The Science and the Life of Albert Einstein. Oxford University Press.",
      ],
    },
  ],
};

export const lorentzGeometry: MathForgeConfig<LorentzTriangleSnapshot> = {
  kind: "math-forge",
  id: "lorentz-geometry",
  title: "Pythagorean Light-Clock Triangle & Lorentz Factor",
  moduleId: "einstein-special-relativity",
  status: "complete",
  takeaway: "Light's slanted path is the long side of a right triangle, so Pythagoras tells you exactly how much the clock slows.",
  challenges: [
    {
      id: "double-stretch",
      goal: "Drag the corner until light's slanted path is twice as long as the clock is tall.",
      step: "experiment",
      isComplete: (snapshot) => within2Percent(snapshot.stretch, 2),
    },
  ],
  deepDive: lorentzDeepDive,
};
