import { useId, useMemo, useRef, useState } from "react";
import { kepler } from "../../content/kepler";
import {
  MARS,
  TYCHO_ACCURACY_ARCMIN,
  largestMissArcmin,
  tychoPositions,
  type KeplerSnapshot,
  type ShapeKind,
} from "../../physics/kepler/orbit";
import { UnderTheHoodMath } from "../../components/story/UnderTheHoodMath";
import { useCanvasLoop } from "../shared/useCanvasLoop";
import { useChallengeTracker } from "../shared/useChallengeTracker";
import type { SimulationProps } from "../types";
import { drawKepler } from "./drawKepler";

const YEARS_PER_SECOND = 0.25;
const MAX_OFFSET = 0.25;
const SHAPE_LABELS: Readonly<Record<ShapeKind, string>> = {
  circle: "Circle",
  ellipse: "Ellipse with the Sun at a focus",
};

function describeMiss(arcmin: number): string {
  return arcmin >= 120 ? `${(arcmin / 60).toFixed(1)} degrees` : `${arcmin.toFixed(1)} arcminutes`;
}

export function KeplerSimulation({ showFormulas, onToggleFormulas }: SimulationProps) {
  const [shape, setShape] = useState<ShapeKind>("circle");
  const [offset, setOffset] = useState(0);
  const [showWedges, setShowWedges] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const timeRef = useRef(0);
  const offsetId = useId();

  const points = useMemo(() => tychoPositions(), []);
  const orbit = useMemo(() => ({ kind: shape, a: MARS.a, offset }), [shape, offset]);
  const miss = useMemo(() => largestMissArcmin(points, orbit), [points, orbit]);
  const snapshot: KeplerSnapshot = useMemo(
    () => ({ shape, largestMissArcmin: miss, showWedges }),
    [shape, miss, showWedges],
  );
  useChallengeTracker(kepler.id, kepler.challenges, snapshot);

  useCanvasLoop(canvasRef, (ctx, size, simSeconds) => {
    timeRef.current += simSeconds * YEARS_PER_SECOND;
    drawKepler(ctx, size, points, orbit, miss, showWedges, timeRef.current);
  });

  const fits = miss <= TYCHO_ACCURACY_ARCMIN;
  const offsetText = `${offset.toFixed(4)} AU (${((offset / MARS.a) * 100).toFixed(1)}% of the way to the edge)`;
  return (
    <div className="flex flex-col gap-3">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={`Mars's observed positions around the Sun with a trial ${SHAPE_LABELS[shape].toLowerCase()} orbit. Largest miss: ${describeMiss(miss)}.`}
        className="h-[28rem] w-full rounded-xl border border-observatory-800 bg-observatory-900"
      />
      <p className="text-xs text-slate-500">
        The positions are computed from Kepler's ellipse, standing in for those Kepler reconstructed from Tycho's
        records. The orbit is so nearly round that misses are drawn magnified.
      </p>
      <p aria-live="polite" className="text-slate-200">
        Largest miss:{" "}
        {fits ? (
          <span className="text-light">
            <span aria-hidden="true">✓ </span>
            {describeMiss(miss)}, within Tycho's accuracy of about {TYCHO_ACCURACY_ARCMIN}.
          </span>
        ) : (
          <span className="text-failure">
            <span aria-hidden="true">⚠ </span>
            {describeMiss(miss)}; Tycho's positions were good to about {TYCHO_ACCURACY_ARCMIN} arcminutes.
          </span>
        )}
      </p>
      <div className="flex flex-wrap items-end gap-6">
        <fieldset className="flex gap-4 text-sm text-slate-300">
          <legend className="sr-only">Orbit shape</legend>
          {(Object.keys(SHAPE_LABELS) as ShapeKind[]).map((id) => (
            <label key={id} className="flex items-center gap-2">
              <input type="radio" name="kepler-shape" checked={shape === id} onChange={() => setShape(id)} />
              {SHAPE_LABELS[id]}
            </label>
          ))}
        </fieldset>
        <div className="flex min-w-64 flex-1 flex-col gap-1">
          <label htmlFor={offsetId} className="flex flex-wrap justify-between gap-2 text-sm">
            <span className="text-slate-300">Sun's distance from the orbit's center (arrow keys fine-tune)</span>
            <output htmlFor={offsetId} className="text-moving">{offsetText}</output>
          </label>
          <input
            id={offsetId}
            type="range"
            min={0}
            max={MAX_OFFSET}
            step={0.0005}
            value={offset}
            aria-valuetext={offsetText}
            onChange={(event) => setOffset(Number(event.target.value))}
            className="accent-moving"
          />
        </div>
      </div>
      <label className="flex items-center gap-2 text-sm text-slate-300">
        <input type="checkbox" checked={showWedges} onChange={(event) => setShowWedges(event.target.checked)} />
        Show equal-time wedges (each covers the same stretch of time)
      </label>
      <UnderTheHoodMath show={showFormulas} onToggle={onToggleFormulas}>
        <div className="space-y-2 text-slate-300">
          <p>
            Ellipse with the Sun at a focus: <span className="font-mono text-slate-100">r = a(1 − e²) / (1 + e·cos θ)</span>,
            where the eccentricity <span className="font-mono">e = offset / a</span>. Mars: a = {MARS.a} AU, e ≈ {MARS.e}.
          </p>
          <p>
            Second law: the Sun–planet line sweeps area at a steady rate,{" "}
            <span className="font-mono">dA/dt = πab / T</span>. Third law: <span className="font-mono">T² ∝ a³</span>.
          </p>
          <p>
            A miss in arcminutes is the gap seen from the Sun: <span className="font-mono">(gap / distance) × (180/π) × 60</span>.
          </p>
        </div>
      </UnderTheHoodMath>
    </div>
  );
}
