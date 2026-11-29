import type { MathForgeConfig, ModuleConfig } from "../schema";

export const newton: ModuleConfig = {
  kind: "module",
  id: "newton",
  era: "newton",
  thinker: "Isaac Newton",
  title: "Unifying Earth and Sky",
  years: { start: 1687 },
  status: "draft",
  nextModuleId: "maxwell",
};

export const derivatives: MathForgeConfig = {
  kind: "math-forge",
  id: "derivatives",
  title: "Visual Calculus: Derivatives (Zooming into Tangents)",
  moduleId: "newton",
  status: "draft",
};

export const integrals: MathForgeConfig = {
  kind: "math-forge",
  id: "integrals",
  title: "Visual Calculus: Integrals (Slicing Areas)",
  moduleId: "newton",
  status: "draft",
};
