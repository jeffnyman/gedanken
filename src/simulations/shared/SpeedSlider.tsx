import { useId } from "react";

export interface SpeedSliderProps {
  readonly value: number;
  readonly max: number;
  readonly onChange: (value: number) => void;
  readonly describe: (value: number) => string;
  readonly label?: string;
}

/** Keyboard-accessible speed control that always shows plain-English units. */
export function SpeedSlider({ value, max, onChange, describe, label = "Ship speed" }: SpeedSliderProps) {
  const id = useId();
  const text = describe(value);
  return (
    <div className="flex min-w-64 flex-1 flex-col gap-1">
      <label htmlFor={id} className="flex flex-wrap justify-between gap-2 text-sm">
        <span className="text-slate-300">{label}</span>
        <output htmlFor={id} className="text-moving">
          <span aria-hidden="true">▲ </span>
          {text}
        </output>
      </label>
      <input
        id={id}
        type="range"
        min={0}
        max={max}
        step={0.005}
        value={value}
        aria-valuetext={text}
        onChange={(event) => onChange(Number(event.target.value))}
        className="w-full accent-moving"
      />
    </div>
  );
}
