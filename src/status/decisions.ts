import type { Facts } from "../reading/facts.ts";

/** A question that waits for a stakeholder's answer. */
export type Decision = {
  /** The number of its issue. The page builds the link from it. */
  number: number;
  question: string;
};

const WAITS = ["ready-for-human", "acceptance"];

/** The one that was opened first comes first. */
export function decisionsOf({ issues }: Facts): Decision[] {
  return (
    issues
      // An issue form can set a label for an outsider, so only a builder's issue asks.
      .filter((issue) => issue.open && issue.byBuilder)
      .filter((issue) => WAITS.some((label) => issue.labels.includes(label)))
      .toSorted((one, other) => compare(one.openedAt, other.openedAt) || one.number - other.number)
      .flatMap(({ number, title }) => (title === null ? [] : [{ number, question: title }]))
  );
}

/** ISO times in UTC sort as text. */
function compare(one: string, other: string): number {
  return one < other ? -1 : one > other ? 1 : 0;
}
