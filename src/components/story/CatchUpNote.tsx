import type { ModuleConfig } from "../../content/schema";

export interface CatchUpNoteProps {
  /** The skipped module. */
  readonly module: ModuleConfig;
  readonly text: string;
  readonly onVisit: (module: ModuleConfig) => void;
  readonly onDismiss: (module: ModuleConfig) => void;
}

/** One-line, dismissible note for a learner who jumped past an era. Never blocks the canvas. */
export function CatchUpNote({ module, text, onVisit, onDismiss }: CatchUpNoteProps) {
  return (
    <aside
      aria-label="Catch-up note"
      className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-observatory-700 bg-observatory-900 px-3 py-2 text-sm"
    >
      <p className="text-slate-300">
        <span className="font-medium text-slate-200">Previously:</span> {text}
      </p>
      <button
        type="button"
        onClick={() => onVisit(module)}
        className="text-stationary underline-offset-2 hover:underline"
      >
        See how →
      </button>
      <button
        type="button"
        onClick={() => onDismiss(module)}
        className="ml-auto text-slate-400 hover:text-slate-100"
      >
        Dismiss <span aria-hidden="true">✕</span>
      </button>
    </aside>
  );
}
