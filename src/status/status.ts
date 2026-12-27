import type { Facts } from "../reading/facts.ts";
import { stepsOf } from "./step.ts";

/** What the page says. The page adds the words and the look, and no rule. */
export type Status = {
  /** The eight steps in their order. */
  steps: Step[];
};

export type Step = {
  state: "finished" | "now" | "later";
  /** The day on which it was finished, such as 2026-12-27, or null when GitHub gives none. */
  finishedOn: string | null;
};

export function statusOf(facts: Facts): Status {
  // Anybody can open an issue in a public project, so each rule sees the issues of builders only.
  const own = { ...facts, issues: facts.issues.filter((issue) => issue.byBuilder) };
  return { steps: stepsOf(own) };
}
