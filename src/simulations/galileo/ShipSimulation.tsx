import { useMemo, useRef, useState } from "react";
import { galileo } from "../../content/galileo";
import {
  MAX_SHIP_SPEED,
  fallTime,
  hasLanded,
  mastPosition,
  type Drop,
  type Frame,
  type ShipSnapshot,
} from "../../physics/galileo/ship";
import { UnderTheHoodMath } from "../../components/story/UnderTheHoodMath";
import { SpeedSlider } from "../shared/SpeedSlider";
import { useCanvasLoop } from "../shared/useCanvasLoop";
import { useChallengeTracker } from "../shared/useChallengeTracker";
import type { SimulationProps } from "../types";
import { VIEW_WIDTH, drawShip } from "./drawShip";

const FRAME_LABELS: Readonly<Record<Frame, string>> = {
  shore: "Watch from the shore",
  ship: "Ride on the deck",
};

/** Plain-English ship speed, e.g. "6 m/s (13 mph)". */
export function describeShipSpeed(speed: number): string {
  if (speed < 0.05) return "At anchor (not moving)";
  return `${speed.toFixed(1)} m/s (${Math.round(speed * 2.23694)} mph)`;
}

export function ShipSimulation({ showFormulas, onToggleFormulas }: SimulationProps) {
  const [shipSpeed, setShipSpeed] = useState(6);
  const [frame, setFrame] = useState<Frame>("shore");
  const [showAristotle, setShowAristotle] = useState(true);
  const [framesWatched, setFramesWatched] = useState<readonly Frame[]>([]);
  const [status, setStatus] = useState<"ready" | "falling" | "landed">("ready");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const timeRef = useRef(0);
  const dropRef = useRef<{ drop: Drop; frame: Frame; reported: boolean } | undefined>(undefined);
  const viewLeftRef = useRef(-10);

  const snapshot: ShipSnapshot = useMemo(() => ({ framesWatched }), [framesWatched]);
  useChallengeTracker(galileo.id, galileo.challenges, snapshot);

  useCanvasLoop(canvasRef, (ctx, size, simSeconds) => {
    timeRef.current += simSeconds;
    const t = timeRef.current;
    const current = dropRef.current;
    const falling = current !== undefined && !hasLanded(current.drop, t);

    // Shore view: once the ship sails off the right edge (and nothing is mid-fall), bring the view along.
    const mast = mastPosition(shipSpeed, t);
    if (frame === "shore" && !falling && mast - viewLeftRef.current > VIEW_WIDTH * 0.8) {
      viewLeftRef.current = mast - VIEW_WIDTH * 0.25;
    }

    if (current && !current.reported && hasLanded(current.drop, t)) {
      current.reported = true;
      setStatus("landed");
      if (current.drop.shipSpeed > 0.5) {
        setFramesWatched((watched) => (watched.includes(current.frame) ? watched : [...watched, current.frame]));
      }
    }

    drawShip(ctx, size, {
      time: t,
      shipSpeed,
      frame,
      drop: current?.drop,
      showAristotle,
      viewLeft: viewLeftRef.current,
    });
  });

  const dropStone = () => {
    const t = timeRef.current;
    const mast = mastPosition(shipSpeed, t);
    if (frame === "shore" && mast - viewLeftRef.current > VIEW_WIDTH * 0.45) viewLeftRef.current = mast - VIEW_WIDTH * 0.25;
    dropRef.current = { drop: { time: t, mastX: mast, shipSpeed }, frame, reported: false };
    setStatus("falling");
  };

  const changeSpeed = (speed: number) => {
    // Keep the ship where it is when its speed changes: restart the clock from the current mast position.
    const mast = mastPosition(shipSpeed, timeRef.current);
    timeRef.current = speed > 0 ? mast / speed : 0;
    viewLeftRef.current = (speed > 0 ? mast : 0) - VIEW_WIDTH * 0.25;
    dropRef.current = undefined;
    setStatus("ready");
    setShipSpeed(speed);
  };

  return (
    <div className="flex flex-col gap-3">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={`${FRAME_LABELS[frame]}: a ship sailing at ${describeShipSpeed(shipSpeed)} with a stone ${
          status === "ready" ? "at the top of the mast" : status === "falling" ? "falling from the mast" : "landed at the foot of the mast"
        }.`}
        className="h-[24rem] w-full rounded-xl border border-observatory-800 bg-observatory-900"
      />
      <p aria-live="polite" className="min-h-6 text-slate-200">
        {status === "falling"
          ? "Falling…"
          : status === "landed"
            ? frame === "shore"
              ? "From the shore, the stone curved forward with the ship and landed at the foot of the mast."
              : "From the deck, the stone fell straight down and landed at the foot of the mast."
            : null}
      </p>
      <div className="flex flex-wrap items-end gap-4">
        <SpeedSlider
          label="Ship speed"
          value={shipSpeed}
          max={MAX_SHIP_SPEED}
          onChange={changeSpeed}
          describe={describeShipSpeed}
        />
        <button
          type="button"
          onClick={dropStone}
          disabled={status === "falling"}
          className="rounded-md bg-moving px-4 py-1.5 text-sm font-medium text-observatory-950 hover:brightness-110 disabled:opacity-50"
        >
          Drop the stone
        </button>
      </div>
      <div className="flex flex-wrap items-center gap-6 text-sm text-slate-300">
        <fieldset className="flex gap-4">
          <legend className="sr-only">Point of view</legend>
          {(Object.keys(FRAME_LABELS) as Frame[]).map((id) => (
            <label key={id} className="flex items-center gap-2">
              <input
                type="radio"
                name="ship-frame"
                checked={frame === id}
                onChange={() => {
                  setFrame(id);
                  dropRef.current = undefined;
                  setStatus("ready");
                }}
              />
              {FRAME_LABELS[id]}
            </label>
          ))}
        </fieldset>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={showAristotle} onChange={(event) => setShowAristotle(event.target.checked)} />
          <span aria-hidden="true" className="text-failure">⚠</span>
          Show Aristotle's prediction
        </label>
      </div>
      <UnderTheHoodMath show={showFormulas} onToggle={onToggleFormulas}>
        <div className="space-y-2 text-slate-300">
          <p>
            From the shore: <span className="font-mono text-slate-100">x = x₀ + v·t</span>,{" "}
            <span className="font-mono text-slate-100">y = h − ½ g t²</span>. From the deck, subtract the ship's motion{" "}
            <span className="font-mono">v·t</span> and only <span className="font-mono">y = h − ½ g t²</span> remains.
          </p>
          <p>
            Fall time from the {20} m masthead: <span className="font-mono">√(2h / g) = {fallTime().toFixed(2)} s</span>. In
            Aristotle's picture the ship sails <span className="font-mono">v · {fallTime().toFixed(2)} s</span> ={" "}
            {(shipSpeed * fallTime()).toFixed(1)} m out from under the stone.
          </p>
        </div>
      </UnderTheHoodMath>
    </div>
  );
}
