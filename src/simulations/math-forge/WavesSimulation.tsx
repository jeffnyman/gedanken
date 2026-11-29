import { useId, useMemo, useRef, useState } from "react";
import { waves } from "../../content/maxwell";
import {
  MAX_LOG_WAVELENGTH,
  MAX_ROPE_VALUE,
  MIN_LOG_WAVELENGTH,
  MIN_ROPE_VALUE,
  SPEED_OF_LIGHT,
  TARGET_ROPE_SPEED,
  bandOf,
  lightFrequency,
  waveSpeed,
  type WavesMode,
  type WavesSnapshot,
} from "../../math-forge/waves/waves";
import { UnderTheHoodMath } from "../../components/story/UnderTheHoodMath";
import { describeFrequency, describeLength } from "../maxwell/format";
import { useCanvasLoop } from "../shared/useCanvasLoop";
import { useChallengeTracker } from "../shared/useChallengeTracker";
import type { SimulationProps } from "../types";
import { drawWaves } from "./drawWaves";

const MODE_LABELS: Readonly<Record<WavesMode, string>> = {
  rope: "Waves on a rope",
  light: "Light (speed fixed)",
};

interface RangeProps {
  readonly label: string;
  readonly value: number;
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly text: string;
  readonly onChange: (value: number) => void;
  readonly accent: string;
}

function Range({ label, value, min, max, step, text, onChange, accent }: RangeProps) {
  const id = useId();
  return (
    <div className="flex min-w-56 flex-1 flex-col gap-1">
      <label htmlFor={id} className="flex flex-wrap justify-between gap-2 text-sm">
        <span className="text-slate-300">{label}</span>
        <output htmlFor={id} className="text-slate-100">{text}</output>
      </label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={text}
        onChange={(event) => onChange(Number(event.target.value))}
        className={accent}
      />
    </div>
  );
}

export function WavesSimulation({ showFormulas, onToggleFormulas }: SimulationProps) {
  const [mode, setMode] = useState<WavesMode>("rope");
  const [frequency, setFrequency] = useState(1);
  const [ropeWavelength, setRopeWavelength] = useState(1);
  const [logLight, setLogLight] = useState(-1);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const timeRef = useRef(0);

  const lightWavelength = 10 ** logLight;
  const ropeSpeed = waveSpeed(frequency, ropeWavelength);
  const snapshot: WavesSnapshot = useMemo(
    () => ({ mode, ropeSpeed, lightWavelength }),
    [mode, ropeSpeed, lightWavelength],
  );
  useChallengeTracker(waves.id, waves.challenges, snapshot);

  useCanvasLoop(canvasRef, (ctx, size, simSeconds) => {
    timeRef.current += simSeconds;
    drawWaves(ctx, size, { mode, time: timeRef.current, frequency, wavelength: ropeWavelength, lightWavelength });
  });

  const keepsPace = Math.abs(ropeSpeed - TARGET_ROPE_SPEED) / TARGET_ROPE_SPEED <= 0.02;
  return (
    <div className="flex flex-col gap-3">
      <fieldset className="flex gap-4 text-sm text-slate-300">
        <legend className="sr-only">Which waves</legend>
        {(Object.keys(MODE_LABELS) as WavesMode[]).map((id) => (
          <label key={id} className="flex items-center gap-2">
            <input type="radio" name="waves-mode" checked={mode === id} onChange={() => setMode(id)} />
            {MODE_LABELS[id]}
          </label>
        ))}
      </fieldset>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={
          mode === "rope"
            ? `A wave on a rope at ${frequency.toFixed(2)} waves per second and ${ropeWavelength.toFixed(2)} meters between crests, moving at ${ropeSpeed.toFixed(2)} meters per second.`
            : `A light wave ${describeLength(lightWavelength)} long, in the ${bandOf(lightWavelength).name.toLowerCase()} part of the spectrum.`
        }
        className="h-[22rem] w-full rounded-xl border border-observatory-800 bg-observatory-900"
      />
      {mode === "rope" ? (
        <>
          <p aria-live="polite" className="text-slate-200">
            The crests move at {frequency.toFixed(2)} × {ropeWavelength.toFixed(2)} ={" "}
            <span className={keepsPace ? "text-light" : "text-slate-100"}>{ropeSpeed.toFixed(2)} m/s</span>
            {keepsPace ? ", keeping pace with the marker." : ` (the marker moves at ${TARGET_ROPE_SPEED} m/s).`}
          </p>
          <div className="flex flex-wrap gap-6">
            <Range
              label="Frequency"
              value={frequency}
              min={MIN_ROPE_VALUE}
              max={MAX_ROPE_VALUE}
              step={0.05}
              text={`${frequency.toFixed(2)} waves per second`}
              onChange={setFrequency}
              accent="accent-light"
            />
            <Range
              label="Wavelength"
              value={ropeWavelength}
              min={MIN_ROPE_VALUE}
              max={MAX_ROPE_VALUE}
              step={0.05}
              text={`${ropeWavelength.toFixed(2)} meters between crests`}
              onChange={setRopeWavelength}
              accent="accent-light"
            />
          </div>
        </>
      ) : (
        <>
          <p aria-live="polite" className="text-slate-200">
            {describeLength(lightWavelength)} ({bandOf(lightWavelength).name.toLowerCase()}): at light's fixed speed, that
            takes {describeFrequency(lightFrequency(lightWavelength))}.
          </p>
          <Range
            label="Wavelength (each step on the strip is ten times longer)"
            value={logLight}
            min={MIN_LOG_WAVELENGTH}
            max={MAX_LOG_WAVELENGTH}
            step={0.02}
            text={describeLength(lightWavelength)}
            onChange={setLogLight}
            accent="accent-light"
          />
        </>
      )}
      <UnderTheHoodMath show={showFormulas} onToggle={onToggleFormulas}>
        <div className="space-y-2 text-slate-300">
          <p>
            <span className="font-mono text-slate-100">speed = frequency × wavelength</span>, written{" "}
            <span className="font-mono">v = f λ</span>.
          </p>
          <p>
            For light, <span className="font-mono">c = f λ</span> with c = {SPEED_OF_LIGHT.toLocaleString("en-US")} m/s, so{" "}
            <span className="font-mono">f = c / λ</span>.
          </p>
        </div>
      </UnderTheHoodMath>
    </div>
  );
}
