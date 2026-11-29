import type { MathForgeConfig } from "../../content/schema";

export interface MathForgePromptProps {
  readonly forge: MathForgeConfig;
  /** The physical bottleneck, phrased as a question. */
  readonly bottleneck: string;
  /** False until the side quest has a playable simulation. */
  readonly available: boolean;
  readonly onOpen: (forge: MathForgeConfig) => void;
}

/** Optional side-quest badge, shown only at an authored trigger point (Rule 2). */
export function MathForgePrompt({ forge, bottleneck, available, onOpen }: MathForgePromptProps) {
  return (
    <button
      type="button"
      onClick={() => onOpen(forge)}
      className="group flex max-w-md items-start gap-2 rounded-lg border border-light/40 bg-observatory-900 px-3 py-2 text-left text-sm hover:border-light"
    >
      <span aria-hidden="true" className="text-light">⚒</span>
      <span>
        <span className="block text-slate-200">{bottleneck}</span>
        <span className="block text-xs text-slate-400">
          Optional Math Forge: {forge.title}
          {available ? null : " (coming soon)"}
        </span>
      </span>
    </button>
  );
}
