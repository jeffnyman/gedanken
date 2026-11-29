import type { KeplerSnapshot } from "../../physics/kepler/orbit";
import { TYCHO_ACCURACY_ARCMIN } from "../../physics/kepler/orbit";
import type { ConicsSnapshot } from "../../math-forge/conics/conics";
import type { MathForgeConfig, ModuleConfig } from "../schema";
import deepDive from "./kepler.deep-dive.md?raw";
import conicsDeepDive from "./conics.deep-dive.md?raw";

export const kepler: ModuleConfig<KeplerSnapshot> = {
  kind: "module",
  id: "kepler",
  era: "kepler",
  thinker: "Johannes Kepler",
  title: "Tycho's Data, Breaking the Circle & Elliptical Orbits",
  years: { start: 1609, end: 1619 },
  status: "complete",
  nextModuleId: "newton",

  takeaway: "Mars travels on an ellipse with the Sun at one focus, moving fastest when it is closest to the Sun.",
  recap: "Kepler showed, from Tycho Brahe's data, that planets move on ellipses and sweep out equal areas in equal times.",
  steps: {
    puzzle:
      "Tycho Brahe measured Mars more precisely than anyone before him, and no circle, however cleverly placed, would fit his numbers.",
    experiment: "Try to fit an orbit through Mars's positions: first with circles, then with a stretched shape.",
    breakthrough:
      "Only an ellipse with the Sun at one focus fits, and Mars sweeps out equal areas in equal times, speeding up near the Sun.",
  },
  challenges: [
    {
      id: "fit-tycho",
      goal: `Shape the orbit so that every one of Mars's positions is within ${TYCHO_ACCURACY_ARCMIN} arcminutes of it, Tycho's accuracy.`,
      step: "experiment",
      isComplete: (snapshot) => snapshot.largestMissArcmin <= TYCHO_ACCURACY_ARCMIN,
    },
    {
      id: "equal-areas",
      goal: "Turn on the equal-time wedges and compare a wedge near the Sun with one far away.",
      step: "breakthrough",
      isComplete: (snapshot) => snapshot.showWedges,
    },
  ],
  mathForgeTriggers: [
    {
      sideQuestId: "conics",
      step: "experiment",
      bottleneck: "If no circle will do, what other closed curves are there, and where could the Sun sit inside one?",
    },
  ],
  cliffhangerPrompt:
    "Kepler's laws describe how the planets move, but not why: what invisible pull from the Sun could bend them into ellipses?",
  cliffhangerResolvedBy: "newton",
  deepDive,
  mythVsRecord: [
    {
      myth: "Kepler built on Galileo's telescope discoveries.",
      record:
        "Kepler's New Astronomy (1609) appeared before Galileo's Starry Messenger (1610) and rests on Tycho Brahe's naked-eye observations. Galileo never accepted Kepler's ellipses.",
      sources: [
        "Caspar, M. (1959). Kepler. Trans. C. D. Hellman. Abelard-Schuman. Reprinted Dover (1993).",
        "Drake, S. (1978). Galileo at Work: His Scientific Biography. University of Chicago Press.",
      ],
    },
    {
      myth: "Kepler discovered his three laws together.",
      record:
        "The equal-areas law came first, then the ellipse; both appeared in the New Astronomy (1609). The third law, linking a planet's period to its distance, came a decade later in The Harmony of the World (1619).",
      sources: [
        "Caspar, M. (1959). Kepler. Trans. C. D. Hellman. Abelard-Schuman. Reprinted Dover (1993).",
        "Stephenson, B. (1987). Kepler's Physical Astronomy. Springer.",
      ],
    },
    {
      myth: "Kepler simply fitted an ellipse to Tycho's data.",
      record:
        "The New Astronomy tells of years of wrong turns, including an egg-shaped oval. Historian William Donahue showed that one of its key tables was calculated from Kepler's theory rather than taken directly from observations.",
      sources: [
        "Donahue, W. H. (1988). Kepler's Fabricated Figures: Covering Up the Mess in the New Astronomy. Journal for the History of Astronomy 19: 217–237.",
        "Kepler, J. (1609). Astronomia Nova. Trans. W. H. Donahue (1992), New Astronomy. Cambridge University Press.",
      ],
    },
    {
      myth: "Kepler was a purely modern scientist who had left mysticism behind.",
      record:
        "His first book explained the planets' spacing with nested geometric solids, and he searched for musical harmonies in their motions. He also imagined the Sun pushing the planets with a magnet-like force, which led him to ask physical questions about orbits.",
      sources: [
        "Kepler, J. (1596). Mysterium Cosmographicum. Tübingen.",
        "Stephenson, B. (1987). Kepler's Physical Astronomy. Springer.",
      ],
    },
  ],
};

export const conics: MathForgeConfig<ConicsSnapshot> = {
  kind: "math-forge",
  id: "conics",
  title: "Conic Sections & Area Slicing",
  moduleId: "kepler",
  status: "complete",
  takeaway: "Every slice of a cone is a circle, ellipse, parabola, or hyperbola, and an orbit sweeps equal slices of area in equal times.",
  challenges: [
    {
      id: "parabola",
      goal: "Tilt the cut until the closed ellipse just breaks open into a parabola.",
      step: "experiment",
      isComplete: (snapshot) => Math.abs(snapshot.eccentricity - 1) <= 0.01,
    },
    {
      id: "fastest-stretch",
      goal: "Slide the equal-time window to where the planet covers the most ground.",
      step: "experiment",
      isComplete: (snapshot) => {
        const distanceFromPerihelion = Math.abs(snapshot.windowCenter - Math.round(snapshot.windowCenter));
        return distanceFromPerihelion <= 0.03;
      },
    },
  ],
  deepDive: conicsDeepDive,
};
