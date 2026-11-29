import type { MathForgeConfig, ModuleConfig } from "../schema";

export const einsteinSpecialRelativity: ModuleConfig = {
  kind: "module",
  id: "einstein-special-relativity",
  era: "einstein",
  thinker: "Albert Einstein",
  title: "Constant Light Speed & Spacetime",
  years: { start: 1905 },
  status: "draft",
  nextModuleId: "einstein-general-relativity",
};

export const lorentzGeometry: MathForgeConfig = {
  kind: "math-forge",
  id: "lorentz-geometry",
  title: "Pythagorean Light-Clock Triangle & Lorentz Factor",
  moduleId: "einstein-special-relativity",
  status: "draft",
};
