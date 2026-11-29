import type { ModuleConfig, ModuleId } from "../content/schema";

export const challengeKey = (ownerId: string, challengeId: string): string =>
  `${ownerId}/${challengeId}`;

/** A module is completed once it is authored as complete and every challenge in it is done. */
export function isModuleCompleted(
  module: ModuleConfig,
  completedChallengeKeys: readonly string[],
): boolean {
  const challenges = module.challenges ?? [];
  if (module.status !== "complete" || challenges.length === 0) return false;
  return challenges.every((c) => completedChallengeKeys.includes(challengeKey(module.id, c.id)));
}

/**
 * The module immediately before the current one, when the learner has never
 * visited it and has not dismissed its catch-up note. Undefined otherwise.
 */
export function skippedPredecessor(
  timeline: readonly ModuleConfig[],
  currentModuleId: ModuleId,
  visitedModuleIds: readonly ModuleId[],
  dismissedRecapIds: readonly ModuleId[],
): ModuleConfig | undefined {
  const index = timeline.findIndex((m) => m.id === currentModuleId);
  const previous = index > 0 ? timeline[index - 1] : undefined;
  if (previous === undefined) return undefined;
  if (visitedModuleIds.includes(previous.id) || dismissedRecapIds.includes(previous.id)) return undefined;
  return previous;
}

/** One-line catch-up text: the authored recap, or the thinker and title for drafts. */
export function recapText(module: ModuleConfig): string {
  return module.recap ?? `${module.thinker}: ${module.title}.`;
}
