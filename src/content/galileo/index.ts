import type { ShipSnapshot } from "../../physics/galileo/ship";
import type { ProjectileSnapshot } from "../../math-forge/vectors/projectile";
import type { MathForgeConfig, ModuleConfig } from "../schema";
import deepDive from "./galileo.deep-dive.md?raw";
import vectorsDeepDive from "./vectors.deep-dive.md?raw";

export const galileo: ModuleConfig<ShipSnapshot> = {
  kind: "module",
  id: "galileo",
  era: "galileo",
  thinker: "Galileo Galilei",
  title: "Telescopic Evidence & Galilean Relativity",
  years: { start: 1609, end: 1638 },
  status: "complete",
  nextModuleId: "kepler",

  takeaway: "Everything on a smoothly moving ship shares its motion, so no experiment on board can tell you that you are moving.",
  recap: "Galileo showed that steady motion cannot be felt, because everything moving together keeps moving together.",
  steps: {
    puzzle:
      "If Earth really speeds around the Sun, shouldn't a stone dropped from a tower be left behind and land far to the west?",
    experiment:
      "Drop a stone from the top of a ship's mast while the ship glides along, and watch where it lands from the shore and from the deck.",
    breakthrough:
      "The stone keeps the ship's forward motion as it falls, so it lands at the foot of the mast, and the sailors can't tell they are moving.",
  },
  challenges: [
    {
      id: "shore-drop",
      goal: "Drop the stone while the ship is moving and watch where it lands from the shore.",
      step: "experiment",
      isComplete: (snapshot) => snapshot.framesWatched.includes("shore"),
    },
    {
      id: "sailor-view",
      goal: "Ride along on the deck and drop it again: what path does the stone take now?",
      step: "breakthrough",
      isComplete: (snapshot) => snapshot.framesWatched.includes("ship"),
    },
  ],
  mathForgeTriggers: [
    {
      sideQuestId: "vectors",
      step: "experiment",
      challengeId: "shore-drop",
      bottleneck: "The stone moves forward and falls at the same time, so what shape is its path, and why?",
    },
  ],
  cliffhangerPrompt:
    "Galileo never gave up perfect circles for the planets, but Tycho Brahe's careful records of Mars refused to fit any circle, so what shape is a planet's path?",
  cliffhangerResolvedBy: "kepler",
  deepDive,
  mythVsRecord: [
    {
      myth: "Galileo dropped two balls from the Leaning Tower of Pisa to disprove Aristotle.",
      record:
        "The story comes from a biography by his student Vincenzo Viviani, written after Galileo's death; Galileo's own writings never describe it, and most historians consider it unlikely or at least unconfirmed.",
      sources: [
        "Segre, M. (1989). Galileo, Viviani and the Tower of Pisa. Studies in History and Philosophy of Science 20(4): 435–451.",
        "Drake, S. (1978). Galileo at Work: His Scientific Biography. University of Chicago Press.",
      ],
    },
    {
      myth: "Galileo invented the telescope.",
      record:
        "Spectacle makers in the Netherlands made the first telescopes; Hans Lipperhey applied for a patent in 1608. Hearing of it in 1609, Galileo built much stronger ones himself and was the first to publish what they revealed in the sky.",
      sources: [
        "Van Helden, A. (1977). The Invention of the Telescope. Transactions of the American Philosophical Society 67(4).",
      ],
    },
    {
      myth: "Galileo's telescope proved that Earth goes around the Sun.",
      record:
        "The phases of Venus ruled out Ptolemy's arrangement, but they fit Tycho Brahe's system, in which the planets circle the Sun while the Sun circles a fixed Earth, just as well. Galileo's favorite proof, from the tides, was wrong.",
      sources: ["Kuhn, T. S. (1957). The Copernican Revolution. Harvard University Press."],
    },
    {
      myth: "At his 1633 trial Galileo muttered \"And yet it moves.\"",
      record:
        "The phrase first appears in print more than a century later, in Giuseppe Baretti's The Italian Library (1757); there is no record of Galileo saying it.",
      sources: ["Drake, S. (1978). Galileo at Work: His Scientific Biography. University of Chicago Press."],
    },
  ],
};

export const vectors: MathForgeConfig<ProjectileSnapshot> = {
  kind: "math-forge",
  id: "vectors",
  title: "Coordinate Graphs, Vectors & Parabolas",
  moduleId: "galileo",
  status: "complete",
  takeaway: "Add a steady sideways motion to a fall that speeds up, and the path is always a parabola.",
  challenges: [
    {
      id: "hit-target",
      goal: "Choose a sideways speed that lands the stone on the target, 18 meters away.",
      step: "experiment",
      isComplete: (snapshot) => Math.abs(snapshot.landing - snapshot.target) / snapshot.target <= 0.02,
    },
  ],
  deepDive: vectorsDeepDive,
};
