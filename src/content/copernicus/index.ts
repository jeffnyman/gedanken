import type { MathForgeConfig, ModuleConfig } from "../schema";

export const copernicus: ModuleConfig = {
  kind: "module",
  id: "copernicus",
  era: "copernicus",
  thinker: "Nicolaus Copernicus",
  title: "Shifting the Center & Retrograde Motion",
  years: { start: 1543 },
  status: "draft",
  nextModuleId: "galileo",
};

export const circleGeometry: MathForgeConfig = {
  kind: "math-forge",
  id: "circle-geometry",
  title: "Circle Geometry & Angle Ratios",
  moduleId: "copernicus",
  status: "draft",
};
