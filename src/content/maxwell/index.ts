import type { MathForgeConfig, ModuleConfig } from "../schema";

export const maxwell: ModuleConfig = {
  kind: "module",
  id: "maxwell",
  era: "maxwell",
  thinker: "James Clerk Maxwell",
  title: "Faraday's Fields & Light as an Electromagnetic Wave",
  years: { start: 1831, end: 1865 },
  status: "draft",
  nextModuleId: "planck",
};

export const waves: MathForgeConfig = {
  kind: "math-forge",
  id: "waves",
  title: "Waves, Frequency & Wavelength",
  moduleId: "maxwell",
  status: "draft",
};
