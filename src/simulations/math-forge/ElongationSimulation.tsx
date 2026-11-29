import { useId, useMemo, useRef, useState, type PointerEvent } from "react";
import { circleGeometry } from "../../content/copernicus";
import {
  INNER_PLANETS,
  elongationSnapshot,
  greatestElongation,
  type InnerPlanetId,
} from "../../math-forge/circle-geometry/elongation";
import { UnderTheHoodMath } from "../../components/story/UnderTheHoodMath";
import { useCanvasLoop } from "../shared/useCanvasLoop";
import { useChallengeTracker } from "../shared/useChallengeTracker";
import type { SimulationProps } from "../types";
import { drawElongation, elongationLayout } from "./drawElongation";

/** Within this many degrees of the greatest elongation counts as "there". */
const TOLERANCE = 0.5;

export function ElongationSimulation({ showFormulas, onToggleFormulas }: SimulationProps) {
  const [planetId, setPlanetId] = useState<InnerPlanetId>("venus");
  const [angle, setAngle] = useState(150);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragging = useRef(false);
  const angleId = useId();

  const planet = INNER_PLANETS[planetId];
  const snapshot = useMemo(() => elongationSnapshot(planetId, angle), [planetId, angle]);
  useChallengeTracker(circleGeometry.id, circleGeometry.challenges, snapshot);
  const atGreatest = snapshot.greatest - snapshot.elongation <= TOLERANCE;

  useCanvasLoop(canvasRef, (ctx, size) => drawElongation(ctx, size, planet.name, planet.radius, angle, atGreatest));

  const dragTo = (event: PointerEvent<HTMLCanvasElement>) => {
    const canvas = event.currentTarget;
    const rect = canvas.getBoundingClientRect();
    const { sunX, sunY } = elongationLayout({ width: canvas.clientWidth, height: canvas.clientHeight });
    const deg = (Math.atan2(-(event.clientY - rect.top - sunY), event.clientX - rect.left - sunX) * 180) / Math.PI;
    setAngle(Math.round((deg + 360) % 360));
  };

  const angleText = `${angle}° around its orbit`;
  return (
    <div className="flex flex-col gap-3">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={`The Sun, Earth, and ${planet.name}'s orbit. Seen from Earth, ${planet.name} appears ${snapshot.elongation.toFixed(1)} degrees from the Sun.`}
        className="h-[24rem] w-full cursor-grab touch-none rounded-xl border border-observatory-800 bg-observatory-900"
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
      <p aria-live="polite" className="text-slate-200">
        Seen from Earth, {planet.name} appears{" "}
        <span className="text-light">{snapshot.elongation.toFixed(1)}°</span> from the Sun.
        {atGreatest ? (
          <>
            {" "}
            That's as far as it ever gets, and the sight line now meets {planet.name}'s orbit at a right angle, so{" "}
            {planet.name}'s distance is <span className="text-moving">{planet.radius.toFixed(2)}</span> of Earth's.
          </>
        ) : null}
      </p>
      <div className="flex flex-wrap items-end gap-6">
        <fieldset className="flex gap-4 text-sm text-slate-300">
          <legend className="sr-only">Planet</legend>
          {(Object.keys(INNER_PLANETS) as InnerPlanetId[]).map((id) => (
            <label key={id} className="flex items-center gap-2">
              <input type="radio" name="elongation-planet" checked={planetId === id} onChange={() => setPlanetId(id)} />
              {INNER_PLANETS[id].name}
            </label>
          ))}
        </fieldset>
        <div className="flex min-w-64 flex-1 flex-col gap-1">
          <label htmlFor={angleId} className="flex justify-between gap-2 text-sm">
            <span className="text-slate-300">{planet.name}'s position</span>
            <output htmlFor={angleId} className="text-moving">{angleText}</output>
          </label>
          <input
            id={angleId}
            type="range"
            min={0}
            max={359}
            step={1}
            value={angle}
            aria-valuetext={`${angleText}, ${snapshot.elongation.toFixed(1)} degrees from the Sun`}
            onChange={(event) => setAngle(Number(event.target.value))}
            className="accent-moving"
          />
        </div>
      </div>
      <UnderTheHoodMath show={showFormulas} onToggle={onToggleFormulas}>
        <div className="space-y-2 text-slate-300">
          <p>
            In a right triangle, the side opposite an angle divided by the longest side is the angle's sine:{" "}
            <span className="font-mono text-slate-100">sin(angle) = opposite ÷ longest</span>.
          </p>
          <p className="font-mono">
            sin({greatestElongation(planet.radius).toFixed(1)}°) = {planet.name}–Sun ÷ Earth–Sun ={" "}
            {planet.radius.toFixed(3)}
          </p>
        </div>
      </UnderTheHoodMath>
    </div>
  );
}
