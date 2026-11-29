import { useId, useMemo, useRef, useState } from "react";
import { discreteSums } from "../../content/planck";
import {
  MAX_CHUNK,
  MIN_CHUNK,
  boltzmannWeight,
  chunkedAverage,
  type DiscreteSumsSnapshot,
} from "../../math-forge/discrete-sums/boltzmann";
import { UnderTheHoodMath } from "../../components/story/UnderTheHoodMath";
import { describeShare } from "../planck/labels";
import { useCanvasLoop } from "../shared/useCanvasLoop";
import { useChallengeTracker } from "../shared/useChallengeTracker";
import type { SimulationProps } from "../types";
import { drawDiscreteSums } from "./drawDiscreteSums";

export function DiscreteSumsSimulation({ showFormulas, onToggleFormulas }: SimulationProps) {
  const [chunk, setChunk] = useState(1);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chunkId = useId();

  const average = chunkedAverage(chunk);
  const snapshot: DiscreteSumsSnapshot = useMemo(() => ({ chunk, averageShare: average }), [chunk, average]);
  useChallengeTracker(discreteSums.id, discreteSums.challenges, snapshot);

  useCanvasLoop(canvasRef, (ctx, size) => drawDiscreteSums(ctx, size, chunk));

  const chunkText = `one chunk costs ${chunk.toFixed(2)} typical energies`;
  return (
    <div className="flex flex-col gap-3">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={`Boltzmann's rule as a falling curve, with bars for energies allowed in chunks of ${chunk.toFixed(2)} typical energies. Average with chunks: ${average.toFixed(2)}; smooth average: 1.`}
        className="h-[24rem] w-full rounded-xl border border-observatory-800 bg-observatory-900"
      />
      <p aria-live="polite" className="text-slate-200">
        With chunks, the average is <span className="text-light">{average.toFixed(2)}</span> typical energies (smooth: 1).
        The chance of holding even one chunk is {describeShare(boltzmannWeight(chunk))}.
      </p>
      <div className="flex flex-col gap-1">
        <label htmlFor={chunkId} className="flex flex-wrap justify-between gap-2 text-sm">
          <span className="text-slate-300">Chunk size (bigger means a higher frequency, or a cooler oven)</span>
          <output htmlFor={chunkId} className="text-light">{chunkText}</output>
        </label>
        <input
          id={chunkId}
          type="range"
          min={MIN_CHUNK}
          max={MAX_CHUNK}
          step={0.05}
          value={chunk}
          aria-valuetext={chunkText}
          onChange={(event) => setChunk(Number(event.target.value))}
          className="accent-light"
        />
      </div>
      <UnderTheHoodMath show={showFormulas} onToggle={onToggleFormulas}>
        <div className="space-y-2 text-slate-300">
          <p>
            Boltzmann's rule: likelihood of energy E is <span className="font-mono text-slate-100">e^(−E/kT)</span>. Smooth
            average: <span className="font-mono">∫ E e^(−E/kT) dE / ∫ e^(−E/kT) dE = kT</span> (equipartition).
          </p>
          <p>
            In chunks of ε: <span className="font-mono text-slate-100">Σ nε e^(−nε/kT) / Σ e^(−nε/kT) = ε / (e^(ε/kT) − 1)</span>{" "}
            = {average.toFixed(4)} kT here. With ε = hν, this is the factor in Planck's law.
          </p>
        </div>
      </UnderTheHoodMath>
    </div>
  );
}
