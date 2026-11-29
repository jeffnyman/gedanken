import { useId, useMemo, useRef, useState } from "react";
import { integrals } from "../../content/newton";
import {
  DURATION,
  MAX_SLICES,
  MIN_SLICES,
  TERMINAL_SPEED,
  curves,
  relativeShortfall,
  riemannSnapshot,
  slicesFor,
  type CurveId,
} from "../../math-forge/integrals/riemann";
import { UnderTheHoodMath } from "../../components/story/UnderTheHoodMath";
import { useCanvasLoop } from "../shared/useCanvasLoop";
import { useChallengeTracker } from "../shared/useChallengeTracker";
import type { SimulationProps } from "../types";
import { drawRiemann } from "./drawRiemann";

/** Seconds (at 1x playback) for the slices to sweep across the graph. */
const SWEEP_SECONDS = 1.5;

const CURVE_LABELS: Readonly<Record<CurveId, string>> = {
  "free-fall": "Free fall (no air)",
  air: "Falling through air",
};

export function RiemannSimulation({ showFormulas, onToggleFormulas }: SimulationProps) {
  const [curveId, setCurveId] = useState<CurveId>("free-fall");
  const [count, setCount] = useState(5);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progressRef = useRef(0);
  const slicesId = useId();

  const curve = curves[curveId];
  const slices = useMemo(() => slicesFor(curve, count), [curve, count]);
  const snapshot = useMemo(() => riemannSnapshot(curveId, count), [curveId, count]);
  useChallengeTracker(integrals.id, integrals.challenges, snapshot);

  const restartSweep = () => {
    progressRef.current = 0;
  };

  useCanvasLoop(canvasRef, (ctx, size, simSeconds) => {
    progressRef.current = Math.min(1, progressRef.current + simSeconds / SWEEP_SECONDS);
    drawRiemann(ctx, size, curve, slices, progressRef.current);
  });

  const shortfall = relativeShortfall(snapshot);
  const slicesText = `${count} ${count === 1 ? "slice" : "slices"}, each ${(DURATION / count).toFixed(count > 30 ? 3 : 2)} seconds wide`;

  return (
    <div className="flex flex-col gap-3">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={`Graph of speed against time for ${CURVE_LABELS[curveId].toLowerCase()}, split into ${slicesText}.`}
        className="h-[24rem] w-full rounded-xl border border-observatory-800 bg-observatory-900"
      />
      <p aria-live="polite" className="text-slate-200">
        The slices add up to{" "}
        <span className="text-light">
          <span aria-hidden="true">● </span>
          {snapshot.estimate.toFixed(2)} m
        </span>
        . The true distance is {snapshot.exact.toFixed(2)} m, so the slices fall {(shortfall * 100).toFixed(1)}% short.
      </p>
      <div className="flex flex-wrap items-end gap-6">
        <fieldset className="flex gap-4 text-sm text-slate-300">
          <legend className="sr-only">Which fall</legend>
          {(Object.keys(CURVE_LABELS) as CurveId[]).map((id) => (
            <label key={id} className="flex items-center gap-2">
              <input
                type="radio"
                name="riemann-curve"
                checked={curveId === id}
                onChange={() => {
                  setCurveId(id);
                  restartSweep();
                }}
              />
              {CURVE_LABELS[id]}
            </label>
          ))}
        </fieldset>
        <div className="flex min-w-64 flex-1 flex-col gap-1">
          <label htmlFor={slicesId} className="flex justify-between gap-2 text-sm">
            <span className="text-slate-300">Number of slices</span>
            <output htmlFor={slicesId} className="text-light">{slicesText}</output>
          </label>
          <input
            id={slicesId}
            type="range"
            min={MIN_SLICES}
            max={MAX_SLICES}
            step={1}
            value={count}
            aria-valuetext={slicesText}
            onChange={(event) => {
              setCount(Number(event.target.value));
              restartSweep();
            }}
            className="accent-light"
          />
        </div>
      </div>
      {curveId === "air" ? (
        <p className="text-xs text-slate-500">
          Air resistance is simplified here: drag grows in step with speed, leveling off near {TERMINAL_SPEED} m/s.
        </p>
      ) : null}
      <UnderTheHoodMath show={showFormulas} onToggle={onToggleFormulas}>
        <div className="space-y-2 text-slate-300">
          <p>
            Each slice is speed × time: <span className="font-mono text-slate-100">v(tᵢ) · Δt</span>. Adding them gives{" "}
            <span className="font-mono text-slate-100">Σ v(tᵢ) · Δt</span>.
          </p>
          <p>
            As the slices get thinner, the sum settles on the area under the curve, written{" "}
            <span className="font-mono text-slate-100">∫₀³ v(t) dt</span>, the integral.
          </p>
          <p>
            {curveId === "free-fall" ? (
              <>
                Free fall: <span className="font-mono">v = g·t</span>, so the area is a triangle:{" "}
                <span className="font-mono">½ g T² = {curves["free-fall"].exactDistance.toFixed(2)} m</span>.
              </>
            ) : (
              <>
                With simplified drag: <span className="font-mono">v = v_T (1 − e^(−t/τ))</span>, where τ = v_T / g, giving{" "}
                <span className="font-mono">{curves.air.exactDistance.toFixed(2)} m</span>.
              </>
            )}
          </p>
        </div>
      </UnderTheHoodMath>
    </div>
  );
}
