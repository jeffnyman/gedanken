import type { MathForgeConfig, ModuleConfig } from "../schema";

export const galileo: ModuleConfig = {
  kind: "module",
  id: "galileo",
  era: "galileo",
  thinker: "Galileo Galilei",
  title: "Telescopic Evidence & Galilean Relativity",
  years: { start: 1609, end: 1638 },
  status: "draft",
  nextModuleId: "kepler",
};

export const vectors: MathForgeConfig = {
  kind: "math-forge",
  id: "vectors",
  title: "Coordinate Graphs, Vectors & Parabolas",
  moduleId: "galileo",
  status: "draft",
};
