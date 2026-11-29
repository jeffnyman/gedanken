import type { MathForgeConfig, ModuleConfig } from "../schema";

export const planck: ModuleConfig = {
  kind: "module",
  id: "planck",
  era: "planck",
  thinker: "Max Planck",
  title: "The Ultraviolet Catastrophe & Energy Quanta",
  years: { start: 1900 },
  status: "draft",
  nextModuleId: "einstein-special-relativity",
};

export const discreteSums: MathForgeConfig = {
  kind: "math-forge",
  id: "discrete-sums",
  title: "Discrete Sums, Boltzmann Weighting & Average Energy",
  moduleId: "planck",
  status: "draft",
};
