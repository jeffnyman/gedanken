import { useId, useMemo, useRef, useState } from "react";
import { conics } from "../../content/kepler";
import {
  CONE_HALF_ANGLE,
  MAX_TILT,
  conicKind,
  eccentricityForTilt,
  windowArc,
  type ConicsSnapshot,
} from "../../math-forge/conics/conics";
import { UnderTheHoodMath } from "../../components/story/UnderTheHoodMath";
import { useCanvasLoop } from "../shared/useCanvasLoop";
import { useChallengeTracker } from "../shared/useChallengeTracker";
import type { SimulationProps } from "../types";
import { DEMO_ECCENTRICITY, WINDOW_WIDTH, drawConics } from "./drawConics";

const KIND_TEXT = { circle: "a circle", ellipse: "an ellipse", parabola: "a parabola", hyperbola: "a hyperbola" } as const;

function describeWindow(center: number): string {
  const wrapped = ((center % 1) + 1) % 1;
  const fromNear = Math.min(wrapped, 1 - wrapped);
  if (fromNear <= 0.03) return "centered on the closest approach to the Sun";
  if (Math.abs(wrapped - 0.5) <= 0.03) return "centered on the farthest point from the Sun";
  return `${Math.round(wrapped * 100)}% of the way around from the closest approach`;
}

export function ConicsSimulation({ showFormulas, onToggleFormulas }: SimulationProps) {
  const [tilt, setTilt] = useState(20);
  const [windowCenter, setWindowCenter] = useState(0.5);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tiltId = useId();
  const windowId = useId();

  const e = eccentricityForTilt(tilt);
  const snapshot: ConicsSnapshot = useMemo(() => ({ eccentricity: e, windowCenter }), [e, windowCenter]);
  useChallengeTracker(conics.id, conics.challenges, snapshot);

  useCanvasLoop(canvasRef, (ctx, size) => drawConics(ctx, size, tilt, windowCenter));

  const arc = windowArc(DEMO_ECCENTRICITY, windowCenter - WINDOW_WIDTH / 2, WINDOW_WIDTH);
  const slowest = windowArc(DEMO_ECCENTRICITY, 0.5 - WINDOW_WIDTH / 2, WINDOW_WIDTH);
  const tiltText = `${tilt.toFixed(1)}°, making ${KIND_TEXT[conicKind(e)]}`;
  const windowText = describeWindow(windowCenter);

  return (
    <div className="flex flex-col gap-3">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={`A cone cut by a plane tilted ${tilt.toFixed(1)} degrees, giving ${KIND_TEXT[conicKind(e)]}, and an orbit with a time window ${windowText}.`}
        className="h-[24rem] w-full rounded-xl border border-observatory-800 bg-observatory-900"
      />
      <p aria-live="polite" className="text-slate-200">
        The cut makes {KIND_TEXT[conicKind(e)]}. In the same tenth of an orbit, the planet covers{" "}
        <span className="text-moving">{(arc / slowest).toFixed(1)}×</span> the distance it covers at its slowest, while
        the shaded area stays the same.
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1">
          <label htmlFor={tiltId} className="flex flex-wrap justify-between gap-2 text-sm">
            <span className="text-slate-300">Tilt of the cut</span>
            <output htmlFor={tiltId} className="text-moving">{tiltText}</output>
          </label>
          <input
            id={tiltId}
            type="range"
            min={0}
            max={MAX_TILT}
            step={0.5}
            value={tilt}
            aria-valuetext={tiltText}
            onChange={(event) => setTilt(Number(event.target.value))}
            className="accent-moving"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor={windowId} className="flex flex-wrap justify-between gap-2 text-sm">
            <span className="text-slate-300">Equal-time window</span>
            <output htmlFor={windowId} className="text-light">{windowText}</output>
          </label>
          <input
            id={windowId}
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={windowCenter}
            aria-valuetext={windowText}
            onChange={(event) => setWindowCenter(Number(event.target.value))}
            className="accent-light"
          />
        </div>
      </div>
      <UnderTheHoodMath show={showFormulas} onToggle={onToggleFormulas}>
        <div className="space-y-2 text-slate-300">
          <p>
            For a cone whose sides make {CONE_HALF_ANGLE}° with its axis, a cut tilted β gives eccentricity{" "}
            <span className="font-mono text-slate-100">e = sin β / cos {CONE_HALF_ANGLE}°</span> ={" "}
            <span className="font-mono">{e.toFixed(3)}</span>. The parabola (e = 1) comes at β = {90 - CONE_HALF_ANGLE}°.
          </p>
          <p>
            Every conic, measured from a focus: <span className="font-mono text-slate-100">r = p / (1 + e·cos θ)</span>.
          </p>
          <p>
            Equal areas in equal times: <span className="font-mono">½ r² · (dθ/dt) = constant</span>, so a planet close to the
            Sun (small r) must swing around faster.
          </p>
        </div>
      </UnderTheHoodMath>
    </div>
  );
}
