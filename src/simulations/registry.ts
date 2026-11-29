import { lazy, type ComponentType } from "react";
import type { MathForgeId, ModuleId } from "../content/schema";
import { CopernicusSimulation } from "./copernicus/CopernicusSimulation";
import { LightClockSimulation } from "./einstein/LightClockSimulation";
import { ShipSimulation } from "./galileo/ShipSimulation";
import { KeplerSimulation } from "./kepler/KeplerSimulation";
import { FieldSimulation } from "./maxwell/FieldSimulation";
import { WavesSimulation } from "./math-forge/WavesSimulation";
import { BlackbodySimulation } from "./planck/BlackbodySimulation";
import { DiscreteSumsSimulation } from "./math-forge/DiscreteSumsSimulation";
import { ConicsSimulation } from "./math-forge/ConicsSimulation";
import { CurvatureSimulation } from "./math-forge/CurvatureSimulation";
import { ProjectileSimulation } from "./math-forge/ProjectileSimulation";
import { ElongationSimulation } from "./math-forge/ElongationSimulation";
import { LorentzTriangleSimulation } from "./math-forge/LorentzTriangleSimulation";
import { RiemannSimulation } from "./math-forge/RiemannSimulation";
import { SecantZoomSimulation } from "./math-forge/SecantZoomSimulation";
import { CannonballSimulation } from "./newton/CannonballSimulation";
import type { SimulationProps } from "./types";

/** Three.js loads only when this era is opened. */
const GravitySimulation = lazy(() => import("./einstein/GravitySimulation"));

/** Simulations that exist so far, keyed by module or Math Forge id. */
export const simulations: Partial<Record<ModuleId | MathForgeId, ComponentType<SimulationProps>>> = {
  copernicus: CopernicusSimulation,
  "circle-geometry": ElongationSimulation,
  galileo: ShipSimulation,
  vectors: ProjectileSimulation,
  kepler: KeplerSimulation,
  conics: ConicsSimulation,
  newton: CannonballSimulation,
  derivatives: SecantZoomSimulation,
  integrals: RiemannSimulation,
  maxwell: FieldSimulation,
  waves: WavesSimulation,
  planck: BlackbodySimulation,
  "discrete-sums": DiscreteSumsSimulation,
  "einstein-special-relativity": LightClockSimulation,
  "lorentz-geometry": LorentzTriangleSimulation,
  "einstein-general-relativity": GravitySimulation,
  curvature: CurvatureSimulation,
};

export const hasSimulation = (id: ModuleId | MathForgeId): boolean => simulations[id] !== undefined;
