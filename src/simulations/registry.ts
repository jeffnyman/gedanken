import type { ComponentType } from "react";
import type { MathForgeId, ModuleId } from "../content/schema";
import { LightClockSimulation } from "./einstein/LightClockSimulation";
import { LorentzTriangleSimulation } from "./math-forge/LorentzTriangleSimulation";
import { RiemannSimulation } from "./math-forge/RiemannSimulation";
import { SecantZoomSimulation } from "./math-forge/SecantZoomSimulation";
import { CannonballSimulation } from "./newton/CannonballSimulation";
import type { SimulationProps } from "./types";

/** Simulations that exist so far, keyed by module or Math Forge id. */
export const simulations: Partial<Record<ModuleId | MathForgeId, ComponentType<SimulationProps>>> = {
  newton: CannonballSimulation,
  derivatives: SecantZoomSimulation,
  integrals: RiemannSimulation,
  "einstein-special-relativity": LightClockSimulation,
  "lorentz-geometry": LorentzTriangleSimulation,
};

export const hasSimulation = (id: ModuleId | MathForgeId): boolean => simulations[id] !== undefined;
