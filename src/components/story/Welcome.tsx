import type { ModuleConfig } from "../../content/schema";
import { formatYears } from "./formatYears";

export interface WelcomeProps {
  readonly first: ModuleConfig;
  readonly onStart: (module: ModuleConfig) => void;
}

/** Shown once, to first-time visitors: a short front door, never a wall of text. */
export function Welcome({ first, onStart }: WelcomeProps) {
  const surname = first.thinker.split(" ").at(-1) ?? first.thinker;
  return (
    <section aria-labelledby="welcome-heading" className="flex flex-1 flex-col items-center justify-center gap-6 px-4 py-16 text-center">
      <h2 id="welcome-heading" className="text-3xl font-semibold tracking-tight text-slate-50 sm:text-4xl">
        Frames of Reference
      </h2>
      <p className="max-w-xl text-lg text-slate-300">
        Retrace the puzzles that stumped history's great thinkers, and discover physics and its math the way they did.
      </p>
      <button
        type="button"
        onClick={() => onStart(first)}
        className="rounded-lg bg-moving px-6 py-3 text-base font-semibold text-observatory-950 hover:brightness-110"
      >
        Start with {surname}, {formatYears(first.years)} <span aria-hidden="true">→</span>
      </button>
      <p className="max-w-md text-sm text-slate-500">
        Or pick any era from the timeline above. No math background needed, and your progress is saved in this browser.
      </p>
    </section>
  );
}
