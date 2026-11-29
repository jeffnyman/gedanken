import { useMemo, useRef, useState } from "react";
import { vectors } from "../../content/galileo";
import {
  MAX_SIDEWAYS_SPEED,
  TARGET_DISTANCE,
  flightTime,
  landingDistance,
  projectileSnapshot,
} from "../../math-forge/vectors/projectile";
import { UnderTheHoodMath } from "../../components/story/UnderTheHoodMath";
import { SpeedSlider } from "../shared/SpeedSlider";
import { useCanvasLoop } from "../shared/useCanvasLoop";
import { useChallengeTracker } from "../shared/useChallengeTracker";
import type { SimulationProps } from "../types";
import { drawProjectile } from "./drawProjectile";

/** Pause on the ground before the throw repeats, in seconds. */
const HOLD = 1;

function describeSideways(speed: number): string {
  return speed < 0.05 ? "0 m/s (dropped straight down)" : `${speed.toFixed(1)} m/s sideways`;
}

export function ProjectileSimulation({ showFormulas, onToggleFormulas }: SimulationProps) {
  const [speed, setSpeed] = useState(5);
  const [showSteps, setShowSteps] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const clockRef = useRef(0);

  const snapshot = useMemo(() => projectileSnapshot(speed), [speed]);
  useChallengeTracker(vectors.id, vectors.challenges, snapshot);

  useCanvasLoop(canvasRef, (ctx, size, simSeconds) => {
    clockRef.current = (clockRef.current + simSeconds) % (flightTime() + HOLD);
    drawProjectile(ctx, size, speed, clockRef.current, showSteps);
  });

  const landing = landingDistance(speed);
  const miss = landing - TARGET_DISTANCE;
  return (
    <div className="flex flex-col gap-3">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={`A stone launched sideways at ${describeSideways(speed)} from ${20} meters up, landing ${landing.toFixed(1)} meters away. The target is ${TARGET_DISTANCE} meters away.`}
        className="h-[24rem] w-full rounded-xl border border-observatory-800 bg-observatory-900"
      />
      <p aria-live="polite" className="text-slate-200">
        It lands <span className="text-light">{landing.toFixed(1)} m</span> away,{" "}
        {Math.abs(miss) / TARGET_DISTANCE <= 0.02
          ? "right on the target."
          : `${Math.abs(miss).toFixed(1)} m ${miss < 0 ? "short of" : "past"} the target.`}{" "}
        Every throw takes {flightTime().toFixed(2)} s to land, whatever the sideways speed.
      </p>
      <div className="flex flex-wrap items-end gap-6">
        <SpeedSlider
          label="Sideways speed"
          value={speed}
          max={MAX_SIDEWAYS_SPEED}
          onChange={(v) => setSpeed(Math.round(v * 10) / 10)}
          describe={describeSideways}
        />
        <label className="flex items-center gap-2 text-sm text-slate-300">
          <input type="checkbox" checked={showSteps} onChange={(event) => setShowSteps(event.target.checked)} />
          Show the steps between equal moments
        </label>
      </div>
      <UnderTheHoodMath show={showFormulas} onToggle={onToggleFormulas}>
        <div className="space-y-2 text-slate-300">
          <p>
            Two motions, added as arrows: <span className="font-mono text-slate-100">velocity = (v, −g·t)</span>.
          </p>
          <p>
            Position: <span className="font-mono text-slate-100">x = v·t</span>,{" "}
            <span className="font-mono text-slate-100">y = h − ½ g t²</span>. Eliminate t and{" "}
            <span className="font-mono">y = h − (g / 2v²)·x²</span>: a parabola.
          </p>
          <p>
            Landing distance: <span className="font-mono">v · √(2h / g)</span>, so the target needs{" "}
            <span className="font-mono">v = {TARGET_DISTANCE} / {flightTime().toFixed(2)} ≈ {(TARGET_DISTANCE / flightTime()).toFixed(1)} m/s</span>.
          </p>
        </div>
      </UnderTheHoodMath>
    </div>
  );
}
