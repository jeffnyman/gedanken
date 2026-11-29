import { useState } from "react";

export interface ResetProgressProps {
  readonly onReset: () => void;
}

/** Two-step reset so progress is never wiped by a single stray click. */
export function ResetProgress({ onReset }: ResetProgressProps) {
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="rounded-md px-2 py-1 text-xs text-slate-400 hover:text-slate-100"
      >
        Reset progress
      </button>
    );
  }

  return (
    <div role="group" aria-label="Confirm reset" className="flex items-center gap-2 text-xs">
      <span className="text-slate-300">
        <span aria-hidden="true" className="text-failure">⚠ </span>
        Erase all saved progress?
      </span>
      <button
        type="button"
        onClick={() => {
          onReset();
          setConfirming(false);
        }}
        className="rounded-md border border-failure/60 px-2 py-1 text-slate-100 hover:bg-observatory-800"
      >
        Yes, reset
      </button>
      <button
        type="button"
        autoFocus
        onClick={() => setConfirming(false)}
        className="rounded-md px-2 py-1 text-slate-400 hover:text-slate-100"
      >
        Cancel
      </button>
    </div>
  );
}
