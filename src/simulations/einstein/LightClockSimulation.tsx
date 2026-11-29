import { useMemo, useRef, useState } from "react";
import { einsteinSpecialRelativity } from "../../content/einstein/special-relativity";
import {
  MAX_SPEED,
  advanceLightClock,
  classicalPulseSpeed,
  initialLightClockState,
  lightClockSnapshot,
} from "../../physics/einstein/light-clock";
import { UnderTheHoodMath } from "../../components/story/UnderTheHoodMath";
import { SpeedSlider } from "../shared/SpeedSlider";
import { useCanvasLoop } from "../shared/useCanvasLoop";
import { useChallengeTracker } from "../shared/useChallengeTracker";
import type { SimulationProps } from "../types";
import { drawLightClocks } from "./drawLightClock";
import { describeSpeed } from "./labels";

/** Natural time units (light crossing one clock height) per real second at 1x playback. */
const TIME_SCALE = 1.6;

export function LightClockSimulation({ showFormulas, onToggleFormulas }: SimulationProps) {
  const [speed, setSpeed] = useState(0.6);
  const [showClassical, setShowClassical] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef(initialLightClockState);

  const snapshot = useMemo(() => lightClockSnapshot(speed), [speed]);
  useChallengeTracker(einsteinSpecialRelativity.id, einsteinSpecialRelativity.challenges, snapshot);

  useCanvasLoop(canvasRef, (ctx, size, simSeconds) => {
    stateRef.current = advanceLightClock(stateRef.current, simSeconds * TIME_SCALE, speed);
    drawLightClocks(ctx, size, stateRef.current, speed, showClassical);
  });

  const gamma = snapshot.lorentzFactor;
  return (
    <div className="flex flex-col gap-3">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={`Two light clocks. The ship moves at ${describeSpeed(speed)}; its light pulse traces a slanted path.`}
        className="h-[24rem] w-full rounded-xl border border-observatory-800 bg-observatory-900"
      />
      <p className="text-xs text-slate-500">
        An idealized clock: real tests of time dilation use atomic clocks and fast-moving particles.
      </p>
      <div className="flex flex-wrap items-end gap-4">
        <SpeedSlider value={speed} max={MAX_SPEED} onChange={setSpeed} describe={describeSpeed} />
        <label className="flex items-center gap-2 text-sm text-slate-300">
          <input
            type="checkbox"
            checked={showClassical}
            onChange={(event) => setShowClassical(event.target.checked)}
            className="accent-failure"
          />
          <span aria-hidden="true" className="text-failure">⚠</span>
          Show the classical prediction
        </label>
        <button
          type="button"
          onClick={() => {
            stateRef.current = initialLightClockState;
          }}
          className="rounded-md border border-observatory-700 px-3 py-1.5 text-sm text-slate-300 hover:bg-observatory-800"
        >
          Restart clocks
        </button>
      </div>
      <UnderTheHoodMath show={showFormulas} onToggle={onToggleFormulas}>
        <div className="space-y-2 text-slate-300">
          <p>
            Lorentz factor: <span className="font-mono text-slate-100">γ = 1 / √(1 − v²/c²)</span>
          </p>
          <p>
            At {describeSpeed(speed).toLowerCase()}, γ = <span className="font-mono">{gamma.toFixed(3)}</span>: one tick
            of the ship's clock lasts {gamma.toFixed(2)} ticks of the clock at rest.
          </p>
          <p>
            <span aria-hidden="true" className="text-failure">⚠ </span>
            Classical prediction (same tick rate): light would need to move at{" "}
            <span className="font-mono">√(1 + v²/c²) = {classicalPulseSpeed(speed).toFixed(3)}c</span>, faster than
            Maxwell allows.
          </p>
        </div>
      </UnderTheHoodMath>
    </div>
  );
}
