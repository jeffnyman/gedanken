import type { PlaybackMode } from "../../simulations/shared/playback";

export interface PlaybackControlsProps {
  readonly mode: PlaybackMode;
  readonly onModeChange: (mode: PlaybackMode) => void;
  /** Advance one fixed step; only offered while paused. */
  readonly onStepForward: () => void;
}

const buttonClass =
  "rounded-md border border-observatory-700 px-3 py-1.5 text-sm text-slate-200 hover:bg-observatory-800 disabled:opacity-40";

/** Pause, Slow-Motion (0.25x), and Step Forward for every time-evolving simulation. */
export function PlaybackControls({ mode, onModeChange, onStepForward }: PlaybackControlsProps) {
  const paused = mode === "paused";
  return (
    <div role="group" aria-label="Playback" className="flex flex-wrap gap-2">
      <button
        type="button"
        className={buttonClass}
        aria-pressed={paused}
        onClick={() => onModeChange(paused ? "playing" : "paused")}
      >
        {paused ? "▶ Play" : "❚❚ Pause"}
      </button>
      <button
        type="button"
        className={buttonClass}
        aria-pressed={mode === "slow-motion"}
        onClick={() => onModeChange(mode === "slow-motion" ? "playing" : "slow-motion")}
      >
        🐢 Slow motion (¼ speed)
      </button>
      <button type="button" className={buttonClass} disabled={!paused} onClick={onStepForward}>
        ⏭ Step forward
      </button>
    </div>
  );
}
