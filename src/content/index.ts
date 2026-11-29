import type { ContentGraph, MathForgeConfig, MathForgeId, ModuleConfig, ModuleId } from "./schema";
import { resolveChain } from "./validate";
import { circleGeometry, copernicus } from "./copernicus";
import { galileo, vectors } from "./galileo";
import { conics, kepler } from "./kepler";
import { derivatives, integrals, newton } from "./newton";
import { maxwell, waves } from "./maxwell";
import { discreteSums, planck } from "./planck";
import { einsteinSpecialRelativity, lorentzGeometry } from "./einstein/special-relativity";
import { curvature, einsteinGeneralRelativity } from "./einstein/general-relativity";

export const content: ContentGraph = {
  modules: [
    copernicus,
    galileo,
    kepler,
    newton,
    maxwell,
    planck,
    einsteinSpecialRelativity,
    einsteinGeneralRelativity,
  ],
  mathForges: [
    circleGeometry,
    vectors,
    conics,
    derivatives,
    integrals,
    waves,
    discreteSums,
    lorentzGeometry,
    curvature,
  ],
};

/** Modules in chain order (first to last). */
export const timeline: readonly ModuleConfig[] = resolveChain(content.modules).order;

export function getModule(id: ModuleId): ModuleConfig | undefined {
  return content.modules.find((m) => m.id === id);
}

export function getMathForge(id: MathForgeId): MathForgeConfig | undefined {
  return content.mathForges.find((f) => f.id === id);
}
