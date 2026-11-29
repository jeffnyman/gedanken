import type { CopernicusSnapshot } from "../../physics/copernicus/sky";
import type { ElongationSnapshot } from "../../math-forge/circle-geometry/elongation";
import type { MathForgeConfig, ModuleConfig } from "../schema";
import deepDive from "./copernicus.deep-dive.md?raw";
import circleGeometryDeepDive from "./circle-geometry.deep-dive.md?raw";

export const copernicus: ModuleConfig<CopernicusSnapshot> = {
  kind: "module",
  id: "copernicus",
  era: "copernicus",
  thinker: "Nicolaus Copernicus",
  title: "Shifting the Center & Retrograde Motion",
  years: { start: 1543 },
  status: "complete",
  nextModuleId: "galileo",

  takeaway: "Put the Sun at the center, and Mars's backward loops become a trick of perspective as Earth overtakes it.",
  recap: "Copernicus showed that a Sun-centered system explains why planets seem to loop backward across the sky.",
  steps: {
    puzzle:
      "Night after night Mars drifts east against the stars, then stops, backs up, and moves on again, so what is it doing?",
    experiment: "Put the Sun in the middle, let Earth and Mars circle it, and watch Mars against the stars from Earth.",
    breakthrough:
      "Mars never really reverses: Earth, on a faster inside track, overtakes it, so it only seems to slide backward.",
  },
  challenges: [
    {
      id: "catch-retrograde",
      goal: "Pause the sky while Mars is drifting backward against the stars.",
      step: "experiment",
      isComplete: (snapshot) => snapshot.paused && snapshot.retrograde,
    },
    {
      id: "earth-view",
      goal: "Switch to the Earth-centered view and watch the same motion turn into loops like Ptolemy's epicycles.",
      step: "breakthrough",
      isComplete: (snapshot) => snapshot.view === "earth",
    },
  ],
  mathForgeTriggers: [
    {
      sideQuestId: "circle-geometry",
      step: "breakthrough",
      bottleneck: "With the Sun at the center, how could Copernicus work out how far each planet is, using only angles?",
    },
  ],
  cliffhangerPrompt:
    "If Earth really races around the Sun, why don't we feel it moving, and why don't falling stones get left behind?",
  cliffhangerResolvedBy: "galileo",
  deepDive,
  mythVsRecord: [
    {
      myth: "Copernicus got rid of epicycles.",
      record:
        "Because he kept perfectly circular orbits at steady speeds, De revolutionibus still needed small epicycles to match the observations.",
      sources: [
        "Kuhn, T. S. (1957). The Copernican Revolution. Harvard University Press.",
        "Gingerich, O. (2004). The Book Nobody Read. Walker & Company.",
      ],
    },
    {
      myth: "The Sun-centered system predicted planetary positions far better than Ptolemy's.",
      record:
        "Its predictions were about as accurate as the Ptolemaic tables of the day. Its advantages were explanatory: retrograde motion, the planets' order, and their relative distances followed naturally.",
      sources: [
        "Kuhn, T. S. (1957). The Copernican Revolution. Harvard University Press.",
        "Gingerich, O. (2004). The Book Nobody Read. Walker & Company.",
      ],
    },
    {
      myth: "Copernicus was persecuted by the Church for his book.",
      record:
        "De revolutionibus appeared in 1543, as Copernicus was dying, dedicated to Pope Paul III. It was suspended pending correction only in 1616, during the controversy around Galileo.",
      sources: ["Gingerich, O. (2004). The Book Nobody Read. Walker & Company."],
    },
  ],
};

export const circleGeometry: MathForgeConfig<ElongationSnapshot> = {
  kind: "math-forge",
  id: "circle-geometry",
  title: "Circle Geometry & Angle Ratios",
  moduleId: "copernicus",
  status: "complete",
  takeaway: "At Venus's greatest angle from the Sun, a right triangle appears, and one ratio of its sides gives Venus's distance.",
  challenges: [
    {
      id: "greatest-elongation",
      goal: "Move Venus until it sits as far from the Sun in Earth's sky as it can get.",
      step: "experiment",
      isComplete: (snapshot) => snapshot.planet === "venus" && snapshot.greatest - snapshot.elongation <= 0.5,
    },
  ],
  deepDive: circleGeometryDeepDive,
};
