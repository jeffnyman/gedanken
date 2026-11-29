import { useRef, type KeyboardEvent } from "react";
import { STEP_ORDER, type StepId } from "../../content/schema";

const STEP_LABELS: Readonly<Record<StepId, string>> = {
  puzzle: "The Puzzle",
  experiment: "The Thought Experiment",
  breakthrough: "The Breakthrough",
};

export interface StepControllerProps {
  readonly activeStep: StepId;
  readonly onChange: (step: StepId) => void;
  /** Id of the panel these tabs control. */
  readonly panelId: string;
}

/** Puzzle -> Thought Experiment -> Breakthrough tabs (Rule 1), with arrow-key navigation. */
export function StepController({ activeStep, onChange, panelId }: StepControllerProps) {
  const refs = useRef(new Map<StepId, HTMLButtonElement>());

  const move = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next: number | undefined;
    if (event.key === "ArrowRight") next = (index + 1) % STEP_ORDER.length;
    if (event.key === "ArrowLeft") next = (index - 1 + STEP_ORDER.length) % STEP_ORDER.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = STEP_ORDER.length - 1;
    const step = next === undefined ? undefined : STEP_ORDER[next];
    if (step === undefined) return;
    event.preventDefault();
    onChange(step);
    refs.current.get(step)?.focus();
  };

  return (
    <div role="tablist" aria-label="Module steps" className="flex gap-1">
      {STEP_ORDER.map((step, index) => {
        const selected = step === activeStep;
        return (
          <button
            key={step}
            ref={(el) => {
              if (el) refs.current.set(step, el);
              else refs.current.delete(step);
            }}
            type="button"
            role="tab"
            id={`step-tab-${step}`}
            aria-selected={selected}
            aria-controls={panelId}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(step)}
            onKeyDown={(event) => move(event, index)}
            className={[
              "rounded-md px-3 py-1.5 text-sm",
              selected ? "bg-observatory-700 text-slate-50" : "text-slate-400 hover:text-slate-200",
            ].join(" ")}
          >
            <span aria-hidden="true">{index + 1}. </span>
            {STEP_LABELS[step]}
          </button>
        );
      })}
    </div>
  );
}
