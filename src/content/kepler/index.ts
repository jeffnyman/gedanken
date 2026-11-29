import type { MathForgeConfig, ModuleConfig } from "../schema";

export const kepler: ModuleConfig = {
  kind: "module",
  id: "kepler",
  era: "kepler",
  thinker: "Johannes Kepler",
  title: "Tycho's Data, Breaking the Circle & Elliptical Orbits",
  years: { start: 1609, end: 1619 },
  status: "draft",
  nextModuleId: "newton",
};

export const conics: MathForgeConfig = {
  kind: "math-forge",
  id: "conics",
  title: "Conic Sections & Area Slicing",
  moduleId: "kepler",
  status: "draft",
};
