import type { ModuleConfig } from "../../content/schema";

export interface CliffhangerCardProps {
  readonly prompt: string;
  /** The module that resolves the cliffhanger; omitted for the final module's open question. */
  readonly resolvedBy?: ModuleConfig;
  /** The next module in the chain, which may differ from resolvedBy. */
  readonly next?: ModuleConfig;
  readonly onGoTo: (module: ModuleConfig) => void;
}

/** The new mystery revealed at the breakthrough step. */
export function CliffhangerCard({ prompt, resolvedBy, next, onGoTo }: CliffhangerCardProps) {
  const skipsAhead = resolvedBy !== undefined && next !== undefined && resolvedBy.id !== next.id;
  return (
    <section
      aria-label="Cliffhanger"
      className="rounded-lg border border-moving/50 bg-observatory-900 p-4"
    >
      <p className="text-lg text-slate-50">
        <span aria-hidden="true" className="mr-2 text-moving">?</span>
        {prompt}
      </p>
      <div className="mt-3 flex flex-wrap gap-2 text-sm">
        {next ? (
          <button
            type="button"
            onClick={() => onGoTo(next)}
            className="rounded-md bg-observatory-700 px-3 py-1.5 text-slate-50 hover:bg-observatory-800"
          >
            Next: {next.thinker} →
          </button>
        ) : null}
        {skipsAhead ? (
          <button
            type="button"
            onClick={() => onGoTo(resolvedBy)}
            className="rounded-md border border-observatory-700 px-3 py-1.5 text-slate-300 hover:bg-observatory-800"
          >
            Answered later by {resolvedBy.thinker} ({resolvedBy.years.start})
          </button>
        ) : null}
        {resolvedBy === undefined && next === undefined ? (
          <p className="text-slate-400">This question is still open.</p>
        ) : null}
      </div>
    </section>
  );
}
