import { useId, type ReactNode } from "react";

export interface UnderTheHoodMathProps {
  readonly show: boolean;
  readonly onToggle: (show: boolean) => void;
  readonly children: ReactNode;
}

/** Formulas stay hidden until the learner asks for them (Rule 3). */
export function UnderTheHoodMath({ show, onToggle, children }: UnderTheHoodMathProps) {
  const regionId = useId();
  return (
    <div>
      <button
        type="button"
        aria-expanded={show}
        aria-controls={regionId}
        onClick={() => onToggle(!show)}
        className="rounded-md border border-observatory-700 px-3 py-1.5 text-sm text-slate-300 hover:bg-observatory-800"
      >
        {show ? "Hide the math" : "Under the Hood"}
      </button>
      <div id={regionId} hidden={!show} className="mt-2 rounded-lg bg-observatory-900 p-3 text-sm">
        {show ? children : null}
      </div>
    </div>
  );
}
