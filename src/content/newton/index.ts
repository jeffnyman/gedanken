import type { CannonballSnapshot } from "../../physics/newton/cannonball";
import type { SecantSnapshot } from "../../math-forge/derivatives/secant";
import { slopeError } from "../../math-forge/derivatives/secant";
import type { RiemannSnapshot } from "../../math-forge/integrals/riemann";
import { relativeShortfall } from "../../math-forge/integrals/riemann";
import type { MathForgeConfig, ModuleConfig } from "../schema";
import deepDive from "./newton.deep-dive.md?raw";
import derivativesDeepDive from "./derivatives.deep-dive.md?raw";
import integralsDeepDive from "./integrals.deep-dive.md?raw";

export const newton: ModuleConfig<CannonballSnapshot> = {
  kind: "module",
  id: "newton",
  era: "newton",
  thinker: "Isaac Newton",
  title: "Unifying Earth and Sky",
  years: { start: 1687 },
  status: "complete",
  nextModuleId: "maxwell",

  takeaway: "The same gravity that pulls an apple down keeps the Moon falling around the Earth.",
  recap: "Newton showed that one force of gravity, weakening with distance, rules both falling apples and orbiting moons.",
  steps: {
    puzzle: "An apple falls straight down, yet the Moon never falls to Earth, so does the sky obey different rules than the ground?",
    experiment: "Fire a cannonball sideways from a mountaintop, faster and faster, and watch where it comes down.",
    breakthrough:
      "Fast enough, the cannonball keeps falling but keeps missing the Earth, which is exactly what the Moon is doing.",
  },
  challenges: [
    {
      id: "orbit",
      goal: "Fire the cannonball fast enough that it falls all the way around the Earth without landing.",
      step: "experiment",
      isComplete: (snapshot) => snapshot.outcome === "orbits",
    },
    {
      id: "circle",
      goal: "Find the speed where the cannonball circles at the same height all the way around, like the Moon.",
      step: "breakthrough",
      isComplete: (snapshot) => snapshot.outcome === "orbits" && snapshot.eccentricity <= 0.02,
    },
  ],
  mathForgeTriggers: [
    {
      sideQuestId: "derivatives",
      step: "puzzle",
      bottleneck: "How fast is the falling apple moving at one exact instant, when measuring over zero time means dividing by zero?",
    },
    {
      sideQuestId: "integrals",
      step: "experiment",
      challengeId: "orbit",
      bottleneck: "Its speed changes every instant, so how do you add up the total distance it travels?",
    },
  ],
  cliffhangerPrompt:
    "Newton himself called it absurd that gravity could act across empty space, so what carries a force from one body to another?",
  cliffhangerResolvedBy: "maxwell",
  deepDive,
  mythVsRecord: [
    {
      myth: "An apple fell on Newton's head and gravity came to him in a flash.",
      record:
        "No early source has the apple hitting him. The story comes from Newton's own recollections late in life, recorded by William Stukeley and John Conduitt, of seeing an apple fall decades earlier.",
      sources: [
        "Stukeley, W. (1752). Memoirs of Sir Isaac Newton's Life. Ed. A. Hastings White (1936). London: Taylor & Francis.",
        "Westfall, R. S. (1980). Never at Rest: A Biography of Isaac Newton. Cambridge University Press.",
      ],
    },
    {
      myth: "Newton worked out universal gravitation in 1666.",
      record:
        "His plague-year notes contain early ideas, but universal gravitation took about twenty more years, prompted by correspondence with Robert Hooke (1679–80) and Edmond Halley's question in 1684.",
      sources: ["Westfall, R. S. (1980). Never at Rest: A Biography of Isaac Newton. Cambridge University Press."],
    },
    {
      myth: "Newton invented calculus on his own and the Principia is written in it.",
      record:
        "Leibniz developed calculus independently and published first (1684). The Principia argues mostly with geometry, not with calculus notation.",
      sources: [
        "Hall, A. R. (1980). Philosophers at War: The Quarrel between Newton and Leibniz. Cambridge University Press.",
        "Newton, I. (1999). The Principia: Mathematical Principles of Natural Philosophy. Trans. I. B. Cohen & A. Whitman. University of California Press.",
      ],
    },
  ],
};

export const derivatives: MathForgeConfig<SecantSnapshot> = {
  kind: "math-forge",
  id: "derivatives",
  title: "Visual Calculus: Derivatives (Zooming into Tangents)",
  moduleId: "newton",
  status: "complete",
  takeaway: "Shrink the gap between two moments and the average speed settles on one number: the speed at a single instant.",
  challenges: [
    {
      id: "tangent-match",
      goal: "Close the gap until the average speed is within 2% of the speed at that one instant.",
      step: "experiment",
      isComplete: (snapshot) => {
        const error = slopeError(snapshot);
        return error !== undefined && error <= 0.02;
      },
    },
  ],
  deepDive: derivativesDeepDive,
};

export const integrals: MathForgeConfig<RiemannSnapshot> = {
  kind: "math-forge",
  id: "integrals",
  title: "Visual Calculus: Integrals (Slicing Areas)",
  moduleId: "newton",
  status: "complete",
  takeaway: "Slice a changing speed into thin strips, and their areas add up to the total distance traveled.",
  challenges: [
    {
      id: "air-slices",
      goal: "With air resistance on, use enough slices to get within 1% of the true distance.",
      step: "experiment",
      isComplete: (snapshot) => snapshot.curve === "air" && relativeShortfall(snapshot) <= 0.01,
    },
  ],
  deepDive: integralsDeepDive,
};
