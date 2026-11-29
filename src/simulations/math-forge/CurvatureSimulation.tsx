import { useId, useMemo, useRef, useState } from "react";
import { curvature } from "../../content/einstein/general-relativity";
import {
  MAX_LATITUDE,
  MAX_SPREAD,
  MIN_SPREAD,
  angleSum,
  poleTriangle,
  type CurvatureSnapshot,
} from "../../math-forge/curvature/sphere";
import { UnderTheHoodMath } from "../../components/story/UnderTheHoodMath";
import { useCanvasLoop } from "../shared/useCanvasLoop";
import { useChallengeTracker } from "../shared/useChallengeTracker";
import type { SimulationProps } from "../types";
import { drawSphere } from "./drawSphere";

export function CurvatureSimulation({ showFormulas, onToggleFormulas }: SimulationProps) {
  const [reach, setReach] = useState(45);
  const [spread, setSpread] = useState(60);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reachId = useId();
  const spreadId = useId();

  const baseLatitude = 90 - reach;
  const triangle = useMemo(() => poleTriangle(baseLatitude, spread), [baseLatitude, spread]);
  const sum = angleSum(triangle.a, triangle.b, triangle.c);
  const snapshot: CurvatureSnapshot = useMemo(() => ({ angleSum: sum }), [sum]);
  useChallengeTracker(curvature.id, curvature.challenges, snapshot);

  useCanvasLoop(canvasRef, (ctx, size) => drawSphere(ctx, size, triangle, spread));

  const reachText = reach >= 90 ? "all the way to the equator" : `${reach}° down from the pole`;
  const spreadText = `${spread}° apart`;
  return (
    <div className="flex flex-col gap-3">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={`A triangle on a sphere with one corner at the north pole. Its angles add up to ${sum.toFixed(1)} degrees.`}
        className="h-[24rem] w-full rounded-xl border border-observatory-800 bg-observatory-900"
      />
      <p aria-live="polite" className="text-slate-200">
        The three angles add up to <span className="text-moving">{sum.toFixed(1)}°</span>
        {sum - 180 < 1 ? ", almost exactly a flat triangle's 180°." : `, ${(sum - 180).toFixed(1)}° more than any flat triangle.`}
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1">
          <label htmlFor={reachId} className="flex flex-wrap justify-between gap-2 text-sm">
            <span className="text-slate-300">How far the lower corners are from the pole</span>
            <output htmlFor={reachId} className="text-moving">{reachText}</output>
          </label>
          <input
            id={reachId}
            type="range"
            min={90 - MAX_LATITUDE}
            max={90}
            step={1}
            value={reach}
            aria-valuetext={reachText}
            onChange={(event) => setReach(Number(event.target.value))}
            className="accent-moving"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor={spreadId} className="flex flex-wrap justify-between gap-2 text-sm">
            <span className="text-slate-300">How far apart the lower corners are</span>
            <output htmlFor={spreadId} className="text-moving">{spreadText}</output>
          </label>
          <input
            id={spreadId}
            type="range"
            min={MIN_SPREAD}
            max={MAX_SPREAD}
            step={1}
            value={spread}
            aria-valuetext={spreadText}
            onChange={(event) => setSpread(Number(event.target.value))}
            className="accent-moving"
          />
        </div>
      </div>
      <UnderTheHoodMath show={showFormulas} onToggle={onToggleFormulas}>
        <div className="space-y-2 text-slate-300">
          <p>
            Girard's theorem: <span className="font-mono text-slate-100">angle sum − 180° = area ÷ R²</span> (angles in
            radians on the right). This triangle's area is {(((sum - 180) * Math.PI) / 180).toFixed(3)} R².
          </p>
          <p>
            Gauss's curvature K = 1/R² can be measured from inside the surface. Einstein's equations relate the curvature of
            spacetime to the mass and energy within it.
          </p>
        </div>
      </UnderTheHoodMath>
    </div>
  );
}
