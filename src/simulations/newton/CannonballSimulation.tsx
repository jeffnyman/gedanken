import { useMemo, useRef, useState } from "react";
import { newton } from "../../content/newton";
import {
  EARTH_RADIUS,
  MAX_LAUNCH_SPEED,
  MOON_DISTANCE,
  MOUNTAIN_HEIGHT,
  SURFACE_ORBIT_KM_S,
  advanceShot,
  cannonballSnapshot,
  circularSpeed,
  escapeSpeed,
  fire,
  moonTestRatio,
  orbitalPeriod,
  type Outcome,
} from "../../physics/newton/cannonball";
import { UnderTheHoodMath } from "../../components/story/UnderTheHoodMath";
import { SpeedSlider } from "../shared/SpeedSlider";
import { useCanvasLoop } from "../shared/useCanvasLoop";
import { useChallengeTracker } from "../shared/useChallengeTracker";
import type { SimulationProps } from "../types";
import { MAX_TRAIL_POINTS, drawCannonball, type TracedShot } from "./drawCannonball";
import { describeLaunchSpeed, describeOutcome } from "./labels";

/** Normalized time units per real second (a low orbit takes about 6 seconds). */
const TIME_SCALE = 1.2;
const KEPT_SHOTS = 5;
const launchRadius = EARTH_RADIUS + MOUNTAIN_HEIGHT;

interface Result {
  readonly speed: number;
  readonly outcome: Outcome;
}

export function CannonballSimulation({ showFormulas, onToggleFormulas }: SimulationProps) {
  const [speed, setSpeed] = useState(0.4);
  const [result, setResult] = useState<Result | undefined>(undefined);
  const [inFlight, setInFlight] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const shotsRef = useRef<TracedShot[]>([]);

  const snapshot = useMemo(() => (result ? cannonballSnapshot(result.speed) : undefined), [result]);
  useChallengeTracker(newton.id, newton.challenges, snapshot);

  const report = (traced: TracedShot, outcome: Outcome) => {
    traced.reported = true;
    setInFlight(false);
    setResult({ speed: traced.launchSpeed, outcome });
  };

  useCanvasLoop(canvasRef, (ctx, size, simSeconds) => {
    const current = shotsRef.current.at(-1);
    if (current && current.shot.status === "flying" && simSeconds > 0) {
      current.shot = advanceShot(current.shot, simSeconds * TIME_SCALE);
      const p = current.shot.body.position;
      const last = current.trail.at(-1);
      if (!last || Math.hypot(p.x - last.x, p.y - last.y) > 0.004) {
        current.trail.push(p);
        if (current.trail.length > MAX_TRAIL_POINTS) current.trail.shift();
      }
      if (!current.reported) {
        if (current.shot.status === "landed") report(current, "lands");
        else if (current.shot.status === "escaped") report(current, "escapes");
        else if (current.shot.time >= orbitalPeriod(current.shot.body)) report(current, "orbits");
      }
    }
    drawCannonball(ctx, size, shotsRef.current);
  });

  const fireCannon = () => {
    const shot = fire(speed);
    shotsRef.current = [
      ...shotsRef.current.slice(-(KEPT_SHOTS - 1)),
      { shot, launchSpeed: shot.body.velocity.x, trail: [shot.body.position], reported: false },
    ];
    setResult(undefined);
    setInFlight(true);
  };

  const km = (v: number) => (v * SURFACE_ORBIT_KM_S).toFixed(1);

  return (
    <div className="flex flex-col gap-3">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={`Newton's cannon on a mountaintop above the Earth, set to fire at ${describeLaunchSpeed(speed)}.${
          result ? ` Last shot: ${describeOutcome(result.outcome)}` : ""
        }`}
        className="h-[26rem] w-full rounded-xl border border-observatory-800 bg-observatory-900"
      />
      <p className="text-xs text-slate-500">
        The mountain is hugely exaggerated, as in Newton's own drawing, and air resistance is ignored.
      </p>
      <div className="flex flex-wrap items-end gap-4">
        <SpeedSlider
          label="Launch speed"
          value={speed}
          max={MAX_LAUNCH_SPEED}
          onChange={setSpeed}
          describe={describeLaunchSpeed}
        />
        <button
          type="button"
          onClick={fireCannon}
          className="rounded-md bg-moving px-4 py-1.5 text-sm font-medium text-observatory-950 hover:brightness-110"
        >
          Fire the cannon
        </button>
        <button
          type="button"
          onClick={() => {
            shotsRef.current = shotsRef.current.slice(-1);
          }}
          className="rounded-md border border-observatory-700 px-3 py-1.5 text-sm text-slate-300 hover:bg-observatory-800"
        >
          Clear old paths
        </button>
      </div>
      <p aria-live="polite" className="min-h-6 text-slate-200">
        {inFlight ? "In flight…" : result ? describeOutcome(result.outcome) : null}
      </p>
      <UnderTheHoodMath show={showFormulas} onToggle={onToggleFormulas}>
        <div className="space-y-2 text-slate-300">
          <p>
            Gravity weakens with the square of distance: <span className="font-mono text-slate-100">a = GM / r²</span>
          </p>
          <p>
            Circular orbit from the mountaintop: <span className="font-mono">v = √(GM / r)</span> ≈{" "}
            {km(circularSpeed(launchRadius))} km/s. Escape: <span className="font-mono">v = √(2GM / r)</span> ≈{" "}
            {km(escapeSpeed(launchRadius))} km/s.
          </p>
          <p>
            Moon test: at {MOON_DISTANCE} Earth radii, gravity is <span className="font-mono">1 / {MOON_DISTANCE}²</span> ={" "}
            1/{Math.round(1 / moonTestRatio())} as strong, so the Moon falls 1/3,600 as far in a second as an apple.
          </p>
        </div>
      </UnderTheHoodMath>
    </div>
  );
}
