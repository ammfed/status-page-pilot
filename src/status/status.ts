import type { Facts } from "../reading/facts.ts";
import { partsOf } from "./parts.ts";
import { stepsOf } from "./step.ts";

/** What the page says. The page adds the words and the look, and no rule. */
export type Status = {
  /** The eight steps in their order. */
  steps: Step[];
  /** The parts of the product in the order of the spec. None before the spec has tickets. */
  parts: Part[];
};

export type Part = {
  /** Null when the page may not show it, because an outsider wrote it. The sentence is null then too. */
  title: string | null;
  /** What the reader gets, when the ticket says it. */
  forTheReader: string | null;
  state: "works" | "now" | "later";
  /** The time at which it was finished, so that the page can put the newest first. */
  finishedAt: string | null;
};

export type Step = {
  state: "finished" | "now" | "later";
  /** The day on which it was finished, such as 2026-12-27, or null when GitHub gives none. */
  finishedOn: string | null;
};

export function statusOf(facts: Facts): Status {
  return { steps: stepsOf(facts), parts: partsOf(facts) };
}
