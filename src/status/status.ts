import type { Facts } from "../reading/facts.ts";
import { type Decision, decisionsOf } from "./decisions.ts";
import { type Release, releaseOf } from "./release.ts";
import { stepsOf } from "./step.ts";

/** What the page says. The page adds the words and the look, and no rule. */
export type Status = {
  /** The eight steps in their order. */
  steps: Step[];
  /** The decisions that wait for the stakeholder. The one that waits longest comes first. */
  decisions: Decision[];
  /** The newest release, or null while there is none. */
  release: Release | null;
};

export type Step = {
  state: "finished" | "now" | "later";
  /** The day on which it was finished, such as 2026-12-27, or null when GitHub gives none. */
  finishedOn: string | null;
};

export function statusOf(facts: Facts): Status {
  return { steps: stepsOf(facts), decisions: decisionsOf(facts), release: releaseOf(facts) };
}
