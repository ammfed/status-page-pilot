import type { Facts } from "../reading/facts.ts";
import { type Decision, decisionsOf } from "./decisions.ts";
import { movementOf } from "./movement.ts";
import { partsOf } from "./parts.ts";
import { type Release, releaseOf } from "./release.ts";
import { stepsOf } from "./step.ts";

/** What the page says. The page adds the words and the look, and no rule. */
export type Status = {
  /** The eight steps in their order. */
  steps: Step[];
  /** The parts of the product in the order of the spec. None before the spec has tickets. */
  parts: Part[];
  /** Null while no piece of work is finished. */
  movement: Movement | null;
  /** The decisions that wait for the stakeholder. The one that waits longest comes first. */
  decisions: Decision[];
  /** The newest release, or null while there is none. */
  release: Release | null;
  /** The time of the reading, as an ISO 8601 time in UTC. The page says how old the facts are. */
  readAt: string;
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

export type Movement = {
  word: "moving" | "slow" | "stuck";
  /** The last finished piece of work. */
  last: {
    /** The day on which it was finished, such as 2026-12-27. */
    finishedOn: string;
    /** A part says "Last part" on the page, any other piece of work "Last piece of work". */
    isPart: boolean;
    /** Null when an outsider wrote it. */
    title: string | null;
  };
};

/** `readAt` is the time of the reading, as an ISO 8601 time in UTC. */
export function statusOf(facts: Facts, readAt: string): Status {
  return {
    steps: stepsOf(facts),
    parts: partsOf(facts),
    movement: movementOf(facts, readAt),
    decisions: decisionsOf(facts),
    release: releaseOf(facts),
    readAt,
  };
}
