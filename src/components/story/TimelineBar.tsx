import type { ModuleConfig, ModuleId } from "../../content/schema";
import { formatYears } from "./formatYears";

export interface TimelineBarProps {
  readonly modules: readonly ModuleConfig[];
  readonly currentModuleId: ModuleId;
  readonly visitedModuleIds: readonly ModuleId[];
  readonly onSelect: (id: ModuleId) => void;
}

/** Chronological chain of thinkers. Every module is reachable; each puzzle stands on its own. */
export function TimelineBar({ modules, currentModuleId, visitedModuleIds, onSelect }: TimelineBarProps) {
  return (
    <nav aria-label="Timeline of thinkers" className="overflow-x-auto">
      <ol className="flex min-w-max items-stretch gap-1">
        {modules.map((module) => {
          const current = module.id === currentModuleId;
          const visited = visitedModuleIds.includes(module.id);
          return (
            <li key={module.id}>
              <button
                type="button"
                onClick={() => onSelect(module.id)}
                aria-current={current ? "step" : undefined}
                className={[
                  "flex flex-col rounded-md border px-3 py-1.5 text-left text-sm transition-colors",
                  current
                    ? "border-stationary bg-observatory-800 text-slate-50"
                    : "border-observatory-700 text-slate-300 hover:bg-observatory-800",
                ].join(" ")}
              >
                <span className="font-medium">
                  {module.thinker.split(" ").at(-1)}
                  {visited && !current ? <span className="sr-only"> (visited)</span> : null}
                </span>
                <span className="text-xs text-slate-400">
                  {formatYears(module.years)}
                  {module.status === "draft" ? " · coming soon" : null}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
