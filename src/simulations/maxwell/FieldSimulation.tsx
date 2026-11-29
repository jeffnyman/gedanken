import { useMemo, useRef, useState } from "react";
import { maxwell } from "../../content/maxwell";
import {
  WAVE_SPEED,
  arrivalTime,
  historyMotion,
  wavelength,
  type MaxwellSnapshot,
  type Sample,
} from "../../physics/maxwell/field";
import { UnderTheHoodMath } from "../../components/story/UnderTheHoodMath";
import { SpeedSlider } from "../shared/SpeedSlider";
import { useCanvasLoop } from "../shared/useCanvasLoop";
import { useChallengeTracker } from "../shared/useChallengeTracker";
import type { SimulationProps } from "../types";
import { DETECTOR_DISTANCE, drawField, fieldLayout } from "./drawField";

const AMPLITUDE = 0.3;
const JOLT_DISTANCE = 0.6;
const JOLT_DURATION = 0.2;
const MIN_FREQUENCY = 0.25;
const MAX_FREQUENCY = 2;

function describeFrequency(f: number): string {
  return `${f.toFixed(2)} shakes per second (ripples ${wavelength(f).toFixed(1)} squares apart)`;
}

interface Controller {
  /** Side-to-side position from jolts. */
  joltFrom: number;
  joltTo: number;
  joltStart: number | undefined;
  shaking: boolean;
  phase: number;
  /** Time spent shaking at the current frequency, to count it as tried. */
  heldAtFrequency: number;
}

export function FieldSimulation({ showFormulas, onToggleFormulas }: SimulationProps) {
  const [frequency, setFrequency] = useState(0.5);
  const [shaking, setShaking] = useState(false);
  const [detectorReached, setDetectorReached] = useState(false);
  const [frequencyRange, setFrequencyRange] = useState<readonly [number, number] | undefined>(undefined);
  const [status, setStatus] = useState<string | undefined>(undefined);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const nowRef = useRef(0);
  const samplesRef = useRef<Sample[]>([{ t: 0, x: 0 }]);
  const controllerRef = useRef<Controller>({
    joltFrom: 0,
    joltTo: 0,
    joltStart: undefined,
    shaking: false,
    phase: 0,
    heldAtFrequency: 0,
  });
  const detectorLitRef = useRef(false);

  const snapshot: MaxwellSnapshot = useMemo(
    () => ({ detectorReached, frequencyRange }),
    [detectorReached, frequencyRange],
  );
  useChallengeTracker(maxwell.id, maxwell.challenges, snapshot);

  useCanvasLoop(canvasRef, (ctx, size, simSeconds) => {
    const c = controllerRef.current;
    nowRef.current += simSeconds;
    const now = nowRef.current;

    // Where the charge is now.
    let base = c.joltTo;
    if (c.joltStart !== undefined) {
      const u = Math.min(Math.max((now - c.joltStart) / JOLT_DURATION, 0), 1);
      base = c.joltFrom + (c.joltTo - c.joltFrom) * u * u * (3 - 2 * u);
    }
    if (c.shaking && simSeconds > 0) {
      c.phase += 2 * Math.PI * frequency * simSeconds;
      c.heldAtFrequency += simSeconds;
      if (c.heldAtFrequency >= 1 / frequency) {
        setFrequencyRange((range) => {
          if (!range) return [frequency, frequency];
          if (frequency >= range[0] && frequency <= range[1]) return range;
          return [Math.min(range[0], frequency), Math.max(range[1], frequency)];
        });
      }
    }
    const x = base + (c.shaking ? AMPLITUDE * Math.sin(c.phase) : 0);

    // Record the motion, keeping only as much history as the visible field needs.
    const samples = samplesRef.current;
    if (simSeconds > 0) samples.push({ t: now, x });
    const { maxRadius } = fieldLayout(size);
    const oldest = now - maxRadius / WAVE_SPEED - 1;
    while (samples.length > 2 && samples[1]!.t < oldest) samples.shift();

    // Has the latest jolt's news reached the detector?
    if (c.joltStart !== undefined && !detectorLitRef.current && now >= arrivalTime(c.joltStart, DETECTOR_DISTANCE)) {
      detectorLitRef.current = true;
      setDetectorReached(true);
      setStatus(
        `The news reached the detector ${(now - c.joltStart).toFixed(1)} seconds after the jolt: ${DETECTOR_DISTANCE} squares at 1 square per second.`,
      );
    }

    drawField(ctx, size, {
      motion: historyMotion(samples),
      now,
      chargeX: x,
      joltTime: c.joltStart,
      detectorLit: detectorLitRef.current,
    });
  });

  const jolt = () => {
    const c = controllerRef.current;
    c.joltFrom = c.joltTo;
    c.joltTo = c.joltTo === 0 ? JOLT_DISTANCE : 0;
    c.joltStart = nowRef.current;
    detectorLitRef.current = false;
    setStatus("Jolted. Watch the bend travel outward…");
  };

  const toggleShaking = () => {
    const c = controllerRef.current;
    c.shaking = !c.shaking;
    c.heldAtFrequency = 0;
    setShaking(c.shaking);
    setStatus(c.shaking ? "Shaking: ripples stream outward." : "Stopped shaking.");
  };

  const changeFrequency = (f: number) => {
    controllerRef.current.heldAtFrequency = 0;
    setFrequency(Math.round(f * 20) / 20);
  };

  return (
    <div className="flex flex-col gap-3">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={`A charge with its lines of force filling space and a detector ${DETECTOR_DISTANCE} squares above it. The charge is ${
          shaking ? `shaking at ${describeFrequency(frequency)}` : "still"
        }.`}
        className="h-[26rem] w-full rounded-xl border border-observatory-800 bg-observatory-900"
      />
      <p className="text-xs text-slate-500">
        Simplified field of a slow-moving charge (J. J. Thomson's picture), with light's speed slowed down so you can
        watch it.
      </p>
      <p aria-live="polite" className="min-h-6 text-slate-200">
        {status}
      </p>
      <div className="flex flex-wrap items-end gap-4">
        <button
          type="button"
          onClick={jolt}
          className="rounded-md bg-moving px-4 py-1.5 text-sm font-medium text-observatory-950 hover:brightness-110"
        >
          Jolt the charge
        </button>
        <button
          type="button"
          onClick={toggleShaking}
          aria-pressed={shaking}
          className="rounded-md border border-observatory-700 px-3 py-1.5 text-sm text-slate-200 hover:bg-observatory-800"
        >
          {shaking ? "Stop shaking" : "Start shaking"}
        </button>
        <SpeedSlider
          label="Shaking rate"
          value={frequency}
          max={MAX_FREQUENCY}
          onChange={(f) => changeFrequency(Math.max(MIN_FREQUENCY, f))}
          describe={describeFrequency}
        />
      </div>
      <UnderTheHoodMath show={showFormulas} onToggle={onToggleFormulas}>
        <div className="space-y-2 text-slate-300">
          <p>
            Maxwell's waves travel at <span className="font-mono text-slate-100">c = 1 / √(μ₀ ε₀)</span>, where ε₀ and μ₀
            describe the strength of electric and magnetic forces, both measured with laboratory equipment. The result:{" "}
            <span className="font-mono">about 300,000 km/s</span>, the speed of light.
          </p>
          <p>
            Ripple spacing: <span className="font-mono">wavelength = speed ÷ frequency</span> ={" "}
            {WAVE_SPEED} ÷ {frequency.toFixed(2)} = {wavelength(frequency).toFixed(2)} squares.
          </p>
        </div>
      </UnderTheHoodMath>
    </div>
  );
}
