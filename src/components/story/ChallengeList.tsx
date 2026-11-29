import type { Challenge } from "../../content/schema";
import { challengeKey } from "../../state/progress";

export interface ChallengeListProps {
  readonly ownerId: string;
  readonly challenges: readonly Challenge<never>[];
  readonly completedChallengeKeys: readonly string[];
}

/** Guided mini-challenges with a ✓ / ○ status that does not rely on color. */
export function ChallengeList({ ownerId, challenges, completedChallengeKeys }: ChallengeListProps) {
  if (challenges.length === 0) return null;
  return (
    <ul aria-label="Challenges" className="space-y-1 text-sm">
      {challenges.map((challenge) => {
        const done = completedChallengeKeys.includes(challengeKey(ownerId, challenge.id));
        return (
          <li key={challenge.id} className={done ? "text-light" : "text-slate-200"}>
            <span aria-hidden="true">{done ? "✓ " : "○ "}</span>
            <span className="sr-only">{done ? "Done: " : "Challenge: "}</span>
            {challenge.goal}
          </li>
        );
      })}
    </ul>
  );
}
