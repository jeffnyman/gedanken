import { useMemo, useRef, useState, type PointerEvent } from "react";
import { lorentzGeometry } from "../../content/einstein/special-relativity";
import { MAX_SPEED, solveTriangle, speedForBase, triangleSnapshot } from "../../math-forge/lorentz-geometry/triangle";
import { UnderTheHoodMath } from "../../components/story/UnderTheHoodMath";
import { describeSpeed } from "../einstein/labels";
import { SpeedSlider } from "../shared/SpeedSlider";
import { useCanvasLoop } from "../shared/useCanvasLoop";
import { useChallengeTracker } from "../shared/useChallengeTracker";
import type { SimulationProps } from "../types";
import { DRAG_RANGE, drawLorentzTriangle, triangleLayout } from "./drawLorentzTriangle";

/** Natural time units per real second while light traces the long side. */
const TIME_SCALE = 1.2;
/** Pause at the top corner before the trace repeats, in natural time units. */
const HOLD = 0.8;

export function LorentzTriangleSimulation({ showFormulas, onToggleFormulas }: SimulationProps) {
  const [speed, setSpeed] = useState(0.5);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const clockRef = useRef(0);
  const dragging = useRef(false);

  const triangle = useMemo(() => solveTriangle(speed), [speed]);
  const snapshot = useMemo(() => triangleSnapshot(speed), [speed]);
  useChallengeTracker(lorentzGeometry.id, lorentzGeometry.challenges, snapshot);

  useCanvasLoop(canvasRef, (ctx, size, simSeconds) => {
    const cycle = triangle.long + HOLD;
    clockRef.current = (clockRef.current + simSeconds * TIME_SCALE) % cycle;
    drawLorentzTriangle(ctx, size, triangle, clockRef.current / triangle.long);
  });

  const dragTo = (event: PointerEvent<HTMLCanvasElement>) => {
    const canvas = event.currentTarget;
    const rect = canvas.getBoundingClientRect();
    const size = { width: canvas.clientWidth, height: canvas.clientHeight };
    const { originX, scale } = triangleLayout(size, Math.min(triangle.base, DRAG_RANGE));
    const base = Math.min((event.clientX - rect.left - originX) / scale, DRAG_RANGE);
    setSpeed(Math.round(speedForBase(base) * 1000) / 1000);
  };

  return (
    <div className="flex flex-col gap-3">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={`A right triangle. Light's slanted path is ${triangle.stretch.toFixed(2)} times the clock's height at ${describeSpeed(speed)}.`}
        className="h-[24rem] w-full cursor-ew-resize touch-none rounded-xl border border-observatory-800 bg-observatory-900"
        onPointerDown={(event) => {
          dragging.current = true;
          event.currentTarget.setPointerCapture(event.pointerId);
          dragTo(event);
        }}
        onPointerMove={(event) => {
          if (dragging.current) dragTo(event);
        }}
        onPointerUp={() => {
          dragging.current = false;
        }}
        onPointerCancel={() => {
          dragging.current = false;
        }}
      />
      <p className="text-slate-200" aria-live="polite">
        Light's path is <span className="text-light">{triangle.stretch.toFixed(2)}×</span> as long as the clock is tall,
        so each tick takes {triangle.stretch.toFixed(2)}× as long.
      </p>
      <SpeedSlider value={speed} max={MAX_SPEED} onChange={setSpeed} describe={describeSpeed} />
      <UnderTheHoodMath show={showFormulas} onToggle={onToggleFormulas}>
        <div className="space-y-2 text-slate-300">
          <p>
            Pythagoras: <span className="font-mono text-slate-100">(light's path)² = (clock height)² + (ship moves)²</span>
          </p>
          <p className="font-mono">
            {triangle.long.toFixed(2)}² = {triangle.tall.toFixed(2)}² + {triangle.base.toFixed(2)}²
          </p>
          <p>
            With light speed c = 1 and crossing time t: light's path = t, ship moves = v·t, clock height = 1, so{" "}
            <span className="font-mono text-slate-100">t² = 1 + v²t²</span>, giving{" "}
            <span className="font-mono text-slate-100">t = 1 / √(1 − v²) = γ</span>, the Lorentz factor.
          </p>
        </div>
      </UnderTheHoodMath>
    </div>
  );
}
