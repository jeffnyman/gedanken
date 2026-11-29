import type { ModuleConfig, ModuleId } from "../../content/schema";
import { formatYears } from "./formatYears";

export interface TimelineBarProps {
  readonly modules: readonly ModuleConfig[];
  /** Omitted on the welcome screen, before any era is open. */
  readonly currentModuleId: ModuleId | undefined;
  readonly visitedModuleIds: readonly ModuleId[];
  readonly completedModuleIds: readonly ModuleId[];
  /** Modules with a playable simulation; others are labeled "coming soon". */
  readonly playableModuleIds: readonly ModuleId[];
  readonly onSelect: (id: ModuleId) => void;
}

/** Redundant, non-color progress cue: ✓ completed, ● visited, ○ not yet visited. */
function progressMark(completed: boolean, visited: boolean): { glyph: string; label: string; className: string } {
  if (completed) return { glyph: "✓", label: "completed", className: "text-light" };
  if (visited) return { glyph: "●", label: "visited", className: "text-slate-300" };
  return { glyph: "○", label: "not yet visited", className: "text-slate-500" };
}

/** Chronological chain of thinkers. Every module is reachable; each puzzle stands on its own. */
export function TimelineBar({ modules, currentModuleId, visitedModuleIds, completedModuleIds, playableModuleIds, onSelect }: TimelineBarProps) {
  return (
    <nav aria-label="Timeline of thinkers" className="overflow-x-auto">
      <ol className="flex min-w-max items-stretch gap-1">
        {modules.map((module) => {
          const current = module.id === currentModuleId;
          const completed = completedModuleIds.includes(module.id);
          const visited = completed || visitedModuleIds.includes(module.id);
          const mark = progressMark(completed, visited);
          const name = module.thinker.split(" ").at(-1) ?? module.thinker;
          const draft = !playableModuleIds.includes(module.id);
          return (
            <li key={module.id}>
              <button
                type="button"
                onClick={() => onSelect(module.id)}
                aria-current={current ? "step" : undefined}
                aria-label={`${name}, ${formatYears(module.years)}, ${mark.label}${draft ? ", coming soon" : ""}`}
                className={[
                  "flex flex-col rounded-md border px-3 py-1.5 text-left text-sm transition-colors",
                  current
                    ? "border-stationary bg-observatory-800 text-slate-50"
                    : "border-observatory-700 text-slate-300 hover:bg-observatory-800",
                ].join(" ")}
              >
                <span className="flex items-center gap-1.5 font-medium">
                  <span aria-hidden="true" className={mark.className}>
                    {mark.glyph}
                  </span>
                  {name}
                </span>
                <span className="text-xs text-slate-400">
                  {formatYears(module.years)}
                  {draft ? " · coming soon" : null}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
