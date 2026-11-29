import type { GravitySnapshot } from "../../physics/einstein/gravity";
import type { CurvatureSnapshot } from "../../math-forge/curvature/sphere";
import type { MathForgeConfig, ModuleConfig } from "../schema";
import deepDive from "./general-relativity.deep-dive.md?raw";
import curvatureDeepDive from "./curvature.deep-dive.md?raw";

export const einsteinGeneralRelativity: ModuleConfig<GravitySnapshot> = {
  kind: "module",
  id: "einstein-general-relativity",
  era: "einstein",
  thinker: "Albert Einstein",
  title: "Gravity as Curved Spacetime",
  years: { start: 1915 },
  status: "complete",
  nextModuleId: null,

  takeaway: "Mass curves space and time, and everything, light included, follows the straightest path through that curved spacetime.",
  steps: {
    puzzle:
      "Someone falling freely feels no weight at all, and every object falls the same way whatever it is made of, so is gravity really a force?",
    experiment:
      "Send light rays and a planet past a dense star, and compare Newton's predictions with Einstein's.",
    breakthrough:
      "Gravity is the shape of spacetime: light bends twice as much as Newton expected, and orbits slowly turn, just as Mercury's does.",
  },
  challenges: [
    {
      id: "bend-light",
      goal: "Aim a light ray within 8 star-widths of the center and compare Einstein's bend with Newton's.",
      step: "experiment",
      isComplete: (snapshot) => snapshot.closestRay !== undefined && snapshot.closestRay <= 8 * 3,
    },
    {
      id: "precession",
      goal: "Switch on Einstein's correction and watch the orbit's closest point creep around for two full orbits.",
      step: "breakthrough",
      isComplete: (snapshot) => snapshot.einsteinOrbits >= 2,
    },
  ],
  mathForgeTriggers: [
    {
      sideQuestId: "curvature",
      step: "experiment",
      bottleneck: "If space itself can be curved, what can \"curved\" even mean to someone who can never step outside it?",
    },
  ],
  cliffhangerPrompt:
    "General relativity predicts black holes and an expanding universe, yet it refuses to merge with quantum theory, so what happens where both matter at once?",
  deepDive,
  mythVsRecord: [
    {
      myth: "The 1919 eclipse clearly proved Einstein right.",
      record:
        "The measurements were difficult and uncertain. One set of plates gave a value closer to Newton's and was set aside because of instrument problems. Historians have debated whether that was justified; later reanalysis supports Eddington and Dyson's choice, and many later measurements confirmed Einstein.",
      sources: [
        "Earman, J. & Glymour, C. (1980). Relativity and Eclipses: The British Eclipse Expeditions of 1919 and Their Predecessors. Historical Studies in the Physical Sciences 11(1): 49–85.",
        "Kennefick, D. (2009). Testing Relativity from the 1919 Eclipse: A Question of Bias. Physics Today 62(3): 37–42.",
      ],
    },
    {
      myth: "Einstein predicted the right bending of light from the start.",
      record:
        "His 1911 calculation, based only on the equivalence principle, gave half the correct value. An expedition to test it in 1914 was stopped by the outbreak of the First World War. The full theory of 1915 doubled the prediction.",
      sources: [
        "Einstein, A. (1911). Über den Einfluß der Schwerkraft auf die Ausbreitung des Lichtes. Annalen der Physik 35: 898–908.",
        "Pais, A. (1982). Subtle Is the Lord: The Science and the Life of Albert Einstein. Oxford University Press.",
      ],
    },
    {
      myth: "Einstein worked out general relativity alone.",
      record:
        "His friend Marcel Grossmann introduced him to the geometry of curved spaces, and they published a first version together in 1913. David Hilbert reached the field equations in November 1915 at nearly the same time; historians now credit Einstein with the final equations.",
      sources: [
        "Corry, L., Renn, J. & Stachel, J. (1997). Belated Decision in the Hilbert-Einstein Priority Dispute. Science 278: 1270–1273.",
        "Pais, A. (1982). Subtle Is the Lord: The Science and the Life of Albert Einstein. Oxford University Press.",
      ],
    },
    {
      myth: "A ball rolling on a stretched rubber sheet shows how gravity works.",
      record:
        "The sheet uses gravity to explain gravity, and it shows only curved space. For slow objects like falling apples and orbiting planets, the curving of time does most of the work.",
      sources: ["Hartle, J. B. (2003). Gravity: An Introduction to Einstein's General Relativity. Addison-Wesley."],
    },
  ],
};

export const curvature: MathForgeConfig<CurvatureSnapshot> = {
  kind: "math-forge",
  id: "curvature",
  title: "Curved Space: Triangles on a Sphere",
  moduleId: "einstein-general-relativity",
  status: "complete",
  takeaway: "On a curved surface the angles of a triangle add up to more than 180°, so you can detect curvature without ever leaving the surface.",
  challenges: [
    {
      id: "three-right-angles",
      goal: "Make a triangle with three right angles, whose angles add up to 270°.",
      step: "experiment",
      isComplete: (snapshot) => Math.abs(snapshot.angleSum - 270) <= 2,
    },
    {
      id: "flat-up-close",
      goal: "Shrink the triangle until its angles add up to within 1° of 180°: up close, curved space looks flat.",
      step: "experiment",
      isComplete: (snapshot) => Math.abs(snapshot.angleSum - 180) <= 1,
    },
  ],
  deepDive: curvatureDeepDive,
};
