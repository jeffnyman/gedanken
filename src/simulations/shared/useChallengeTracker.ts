import { useEffect } from "react";
import type { Challenge } from "../../content/schema";
import { useAppStore } from "../../state";
import { challengeKey } from "../../state/progress";

/**
 * Mark challenges complete in app state when the current snapshot satisfies
 * them. Pass undefined while there is nothing to judge yet.
 */
export function useChallengeTracker<S>(
  ownerId: string,
  challenges: readonly Challenge<S>[] | undefined,
  snapshot: S | undefined,
): void {
  useEffect(() => {
    if (snapshot === undefined) return;
    const { completedChallengeKeys, completeChallenge } = useAppStore.getState();
    for (const challenge of challenges ?? []) {
      if (!completedChallengeKeys.includes(challengeKey(ownerId, challenge.id)) && challenge.isComplete(snapshot)) {
        completeChallenge(ownerId, challenge.id);
      }
    }
  }, [ownerId, challenges, snapshot]);
}
