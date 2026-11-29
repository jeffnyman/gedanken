import { useRef, useState } from "react";
import { copernicus } from "../../content/copernicus";
import {
  PLANETS,
  isRetrograde,
  orbitalPeriod,
  synodicPeriod,
  type CopernicusSnapshot,
  type OuterPlanetId,
} from "../../physics/copernicus/sky";
import { UnderTheHoodMath } from "../../components/story/UnderTheHoodMath";
import { useAppStore } from "../../state";
import { useCanvasLoop } from "../shared/useCanvasLoop";
import { useChallengeTracker } from "../shared/useChallengeTracker";
import type { SimulationProps } from "../types";
import { drawCopernicus, type View } from "./drawSky";

/** Years of simulated time per real second at 1x playback. */
const YEARS_PER_SECOND = 0.18;
/** Start a little before opposition, so the first backward stretch arrives within seconds. */
const START_TIME = -0.45;

const PLANET_CHOICES: readonly OuterPlanetId[] = ["mars", "jupiter", "saturn"];
const VIEW_LABELS: Readonly<Record<View, string>> = {
  sun: "Sun at the center (Copernicus)",
  earth: "Earth at the center (Ptolemy)",
};

export function CopernicusSimulation({ showFormulas, onToggleFormulas }: SimulationProps) {
  const [planetId, setPlanetId] = useState<OuterPlanetId>("mars");
  const [view, setView] = useState<View>("sun");
  const [motion, setMotion] = useState<{ paused: boolean; retrograde: boolean }>({ paused: false, retrograde: false });
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const timeRef = useRef(START_TIME);

  const snapshot: CopernicusSnapshot = { ...motion, view };
  useChallengeTracker(copernicus.id, copernicus.challenges, snapshot);

  useCanvasLoop(canvasRef, (ctx, size, simSeconds) => {
    timeRef.current += simSeconds * YEARS_PER_SECOND;
    const planet = PLANETS[planetId];
    const paused = useAppStore.getState().playbackMode === "paused";
    const retrograde = isRetrograde(planet, timeRef.current);
    if (paused !== motion.paused || retrograde !== motion.retrograde) setMotion({ paused, retrograde });
    drawCopernicus(ctx, size, planetId, view, timeRef.current);
  });

  const planet = PLANETS[planetId];
  return (
    <div className="flex flex-col gap-3">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={`${VIEW_LABELS[view]}: Earth and ${planet.name} orbiting, with ${planet.name}'s path against the stars below. ${planet.name} is ${
          motion.retrograde ? "moving backward (westward)" : "drifting east"
        }.`}
        className="h-[30rem] w-full rounded-xl border border-observatory-800 bg-observatory-900"
      />
      <p className="text-xs text-slate-500">
        Circular orbits at steady speeds, as Copernicus assumed (without his small corrective epicycles).
      </p>
      <p aria-live="polite" className="text-slate-200">
        {motion.retrograde ? (
          <span className="text-failure">
            <span aria-hidden="true">⚠ </span>
            {planet.name} is moving backward (westward) against the stars.
          </span>
        ) : (
          <span>{planet.name} is drifting east against the stars.</span>
        )}
      </p>
      <div className="flex flex-wrap items-center gap-6 text-sm text-slate-300">
        <fieldset className="flex gap-4">
          <legend className="sr-only">Planet</legend>
          {PLANET_CHOICES.map((id) => (
            <label key={id} className="flex items-center gap-2">
              <input
                type="radio"
                name="copernicus-planet"
                checked={planetId === id}
                onChange={() => {
                  setPlanetId(id);
                  timeRef.current = START_TIME;
                }}
              />
              {PLANETS[id].name}
            </label>
          ))}
        </fieldset>
        <fieldset className="flex gap-4">
          <legend className="sr-only">Point of view</legend>
          {(Object.keys(VIEW_LABELS) as View[]).map((id) => (
            <label key={id} className="flex items-center gap-2">
              <input type="radio" name="copernicus-view" checked={view === id} onChange={() => setView(id)} />
              {VIEW_LABELS[id]}
            </label>
          ))}
        </fieldset>
      </div>
      <UnderTheHoodMath show={showFormulas} onToggle={onToggleFormulas}>
        <div className="space-y-2 text-slate-300">
          <p>
            Earth laps {planet.name} once every synodic period:{" "}
            <span className="font-mono text-slate-100">1 / S = 1 / T_Earth − 1 / T_planet</span>, which gives S ={" "}
            <span className="font-mono">{synodicPeriod(planet).toFixed(2)} years</span>. Each lap brings one backward
            stretch, centered on the night the planet is opposite the Sun.
          </p>
          <p>
            Orbit speeds here use Kepler's later rule <span className="font-mono">T = a^1.5</span> ({planet.name}:{" "}
            {orbitalPeriod(planet).toFixed(2)} years at {planet.radius} AU); Copernicus took his periods from observation.
          </p>
        </div>
      </UnderTheHoodMath>
    </div>
  );
}
