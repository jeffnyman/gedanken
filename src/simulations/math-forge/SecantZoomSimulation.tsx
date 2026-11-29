import { useId, useMemo, useRef, useState } from "react";
import { derivatives } from "../../content/newton";
import {
  MAX_GAP,
  T_MAX,
  gapFromSlider,
  instantSpeed,
  secantSnapshot,
  slopeError,
} from "../../math-forge/derivatives/secant";
import { UnderTheHoodMath } from "../../components/story/UnderTheHoodMath";
import { useCanvasLoop } from "../shared/useCanvasLoop";
import { useChallengeTracker } from "../shared/useChallengeTracker";
import type { SimulationProps } from "../types";
import { drawSecant } from "./drawSecant";

function describeGap(gap: number): string {
  if (gap === 0) return "no gap at all (0 seconds)";
  if (gap >= 0.1) return `${gap.toFixed(2)} seconds`;
  if (gap >= 0.01) return `${gap.toFixed(3)} seconds`;
  return `${(gap * 1000).toFixed(1)} thousandths of a second`;
}

export function SecantZoomSimulation({ showFormulas, onToggleFormulas }: SimulationProps) {
  const [moment, setMoment] = useState(1.5);
  const [gapPosition, setGapPosition] = useState(100);
  const [autoZoom, setAutoZoom] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const momentId = useId();
  const gapId = useId();

  const gap = gapFromSlider(gapPosition);
  const snapshot = useMemo(() => secantSnapshot(moment, gap), [moment, gap]);
  useChallengeTracker(derivatives.id, derivatives.challenges, snapshot);
  const error = slopeError(snapshot);
  const matched = error !== undefined && error <= 0.02;

  useCanvasLoop(canvasRef, (ctx, size) => drawSecant(ctx, size, snapshot, autoZoom, matched));

  const momentText = `${moment.toFixed(2)} seconds after letting go`;
  const gapText = describeGap(gap);
  return (
    <div className="flex flex-col gap-3">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={`Graph of distance fallen against time, with a secant line from ${momentText} across a gap of ${gapText}.`}
        className="h-[24rem] w-full rounded-xl border border-observatory-800 bg-observatory-900"
      />
      <p aria-live="polite" className="text-slate-200">
        {snapshot.secantSlope === undefined ? (
          <>
            <span aria-hidden="true" className="text-failure">⚠ </span>
            With no gap there is no distance and no time, so there is no average speed to compute.
          </>
        ) : (
          <>
            Average speed across the gap:{" "}
            <span className="text-stationary">
              <span aria-hidden="true">■ </span>
              {snapshot.secantSlope.toFixed(snapshot.gap < 0.01 ? 3 : 2)} m/s
            </span>
            {matched ? (
              <>
                {" "}
                — settling on the speed at that instant:{" "}
                <span className="text-moving">
                  <span aria-hidden="true">▲ </span>
                  {instantSpeed(snapshot.moment).toFixed(2)} m/s
                </span>
              </>
            ) : null}
          </>
        )}
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1">
          <label htmlFor={momentId} className="flex justify-between gap-2 text-sm">
            <span className="text-slate-300">The moment</span>
            <output htmlFor={momentId} className="text-stationary">{momentText}</output>
          </label>
          <input
            id={momentId}
            type="range"
            min={0}
            max={T_MAX - MAX_GAP}
            step={0.05}
            value={moment}
            aria-valuetext={momentText}
            onChange={(event) => setMoment(Number(event.target.value))}
            className="accent-stationary"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor={gapId} className="flex justify-between gap-2 text-sm">
            <span className="text-slate-300">Gap to the second point</span>
            <output htmlFor={gapId} className={gap === 0 ? "text-failure" : "text-stationary"}>
              {gap === 0 ? <span aria-hidden="true">⚠ </span> : null}
              {gapText}
            </output>
          </label>
          <input
            id={gapId}
            type="range"
            min={0}
            max={100}
            step={1}
            value={gapPosition}
            aria-valuetext={gapText}
            onChange={(event) => setGapPosition(Number(event.target.value))}
            className="accent-stationary"
          />
        </div>
      </div>
      <label className="flex items-center gap-2 text-sm text-slate-300">
        <input type="checkbox" checked={autoZoom} onChange={(event) => setAutoZoom(event.target.checked)} />
        Zoom in as the gap shrinks
      </label>
      <UnderTheHoodMath show={showFormulas} onToggle={onToggleFormulas}>
        <div className="space-y-2 text-slate-300">
          <p>
            Average speed (secant slope): <span className="font-mono text-slate-100">Δd / Δt = (d(t + Δt) − d(t)) / Δt</span>
          </p>
          <p>
            For a dropped apple, <span className="font-mono">d = ½ g t²</span>, so the average works out to{" "}
            <span className="font-mono">g·t + ½ g·Δt</span>. As Δt shrinks toward 0 (never reaching it), that settles on{" "}
            <span className="font-mono text-slate-100">dd/dt = g·t</span>, the derivative.
          </p>
        </div>
      </UnderTheHoodMath>
    </div>
  );
}
