import { useId, useMemo, useRef, useState } from "react";
import { planck } from "../../content/planck";
import {
  MAX_TEMPERATURE,
  MIN_TEMPERATURE,
  chunkRatio,
  glowAppearance,
  modeShare,
  peakFrequency,
  relativeTotalGlow,
  type PlanckSnapshot,
} from "../../physics/planck/blackbody";
import { UnderTheHoodMath } from "../../components/story/UnderTheHoodMath";
import { useCanvasLoop } from "../shared/useCanvasLoop";
import { useChallengeTracker } from "../shared/useChallengeTracker";
import type { SimulationProps } from "../types";
import { MAX_THZ, drawBlackbody } from "./drawBlackbody";
import { describeShare, describeTemperature } from "./labels";

export function BlackbodySimulation({ showFormulas, onToggleFormulas }: SimulationProps) {
  const [kelvin, setKelvin] = useState(5800);
  const [quantized, setQuantized] = useState(false);
  const [probeThz, setProbeThz] = useState(300);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const temperatureId = useId();
  const probeId = useId();

  const x = chunkRatio(probeThz * 1e12, kelvin);
  const probeShare = quantized ? modeShare(x) : 1;
  const snapshot: PlanckSnapshot = useMemo(() => ({ quantized, probeShare }), [quantized, probeShare]);
  useChallengeTracker(planck.id, planck.challenges, snapshot);

  useCanvasLoop(canvasRef, (ctx, size) => drawBlackbody(ctx, size, { kelvin, quantized, probeThz }));

  const look = glowAppearance(kelvin);
  const peakThz = peakFrequency(kelvin) / 1e12;
  const temperatureText = describeTemperature(kelvin);
  const probeText = `${probeThz.toLocaleString("en-US")} trillion waves per second`;

  return (
    <div className="flex flex-col gap-3">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={`Glow of an object at ${temperatureText}: measured brightness rises, peaks, and falls with frequency. ${
          quantized ? "The chunked prediction follows it." : "The classical prediction climbs without limit."
        }`}
        className="h-[32rem] w-full rounded-xl border border-observatory-800 bg-observatory-900"
      />
      <p aria-live="polite" className="text-slate-200">
        {quantized ? (
          <>
            With chunks, the glow peaks near {Math.round(peakThz).toLocaleString("en-US")} trillion waves per second and
            fades away beyond, matching the measurements.
          </>
        ) : (
          <span className="text-failure">
            <span aria-hidden="true">⚠ </span>
            Classically, the glow keeps climbing with frequency and adds up to infinity: the ultraviolet catastrophe.
          </span>
        )}
      </p>
      <p className="text-slate-300">
        At the probe, one chunk costs {x.toFixed(1)} typical energies,{" "}
        {quantized
          ? `so a wave there holds ${describeShare(probeShare)} of its fair share.`
          : "but classically every wave holds its full fair share anyway."}
      </p>
      <div className="flex flex-wrap items-center gap-6">
        <label className="flex items-center gap-2 text-sm text-slate-200">
          <input type="checkbox" checked={quantized} onChange={(event) => setQuantized(event.target.checked)} />
          Energy comes in chunks (Planck, 1900)
        </label>
        <div className="flex items-center gap-2 text-sm text-slate-300">
          <span
            aria-hidden="true"
            className="inline-block h-5 w-5 rounded-full border border-observatory-700"
            style={{ backgroundColor: look.color }}
          />
          Glows {look.name}, about {Math.round(relativeTotalGlow(kelvin)).toLocaleString("en-US")}× brighter overall than
          at 1,000 K
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1">
          <label htmlFor={temperatureId} className="flex flex-wrap justify-between gap-2 text-sm">
            <span className="text-slate-300">Temperature</span>
            <output htmlFor={temperatureId} className="text-slate-100">{temperatureText}</output>
          </label>
          <input
            id={temperatureId}
            type="range"
            min={MIN_TEMPERATURE}
            max={MAX_TEMPERATURE}
            step={100}
            value={kelvin}
            aria-valuetext={temperatureText}
            onChange={(event) => setKelvin(Number(event.target.value))}
            className="accent-moving"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor={probeId} className="flex flex-wrap justify-between gap-2 text-sm">
            <span className="text-slate-300">Probe frequency</span>
            <output htmlFor={probeId} className="text-moving">{probeText}</output>
          </label>
          <input
            id={probeId}
            type="range"
            min={10}
            max={MAX_THZ}
            step={10}
            value={probeThz}
            aria-valuetext={probeText}
            onChange={(event) => setProbeThz(Number(event.target.value))}
            className="accent-moving"
          />
        </div>
      </div>
      <UnderTheHoodMath show={showFormulas} onToggle={onToggleFormulas}>
        <div className="space-y-2 text-slate-300">
          <p>
            Waves that fit in the oven, per frequency: <span className="font-mono">∝ ν²</span>. Classical energy per wave:{" "}
            <span className="font-mono">kT</span> (equipartition), so <span className="font-mono">u(ν) ∝ ν² kT</span>, which
            grows without limit (Rayleigh–Jeans).
          </p>
          <p>
            With chunks of size <span className="font-mono">hν</span>, the average per wave is{" "}
            <span className="font-mono text-slate-100">hν / (e^(hν/kT) − 1)</span>, giving Planck's law{" "}
            <span className="font-mono text-slate-100">u(ν) ∝ ν³ / (e^(hν/kT) − 1)</span>.
          </p>
          <p>
            Here: <span className="font-mono">hν/kT = {x.toFixed(2)}</span>, share ={" "}
            <span className="font-mono">{modeShare(x).toFixed(4)}</span>. Peak (Wien):{" "}
            <span className="font-mono">hν/kT ≈ 2.82</span>.
          </p>
        </div>
      </UnderTheHoodMath>
    </div>
  );
}
