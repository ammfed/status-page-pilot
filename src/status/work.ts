import type { Facts, Issue } from "../reading/facts.ts";

/** The tickets of the map, or null while the brief names no map of this project. */
export function mapTickets({ brief, issues }: Facts): Issue[] | null {
  if (brief?.map === "not needed") return [];
  const map = issues.find((issue) => issue.number === brief?.map);
  return map ? ticketsOf(map, issues) : null;
}

/** The tickets of the newest spec that has some, in the order of their numbers. */
export function specTickets({ issues }: Facts): Issue[] {
  const plans = withLabel(issues, "spec").map((spec) => ticketsOf(spec, issues));
  return plans.findLast((tickets) => tickets.length > 0) ?? [];
}

export function newestAcceptance({ issues }: Facts): Issue | undefined {
  return withLabel(issues, "acceptance").at(-1);
}

function withLabel(issues: Issue[], label: string): Issue[] {
  return inOrder(issues.filter((issue) => issue.labels.includes(label)));
}

function ticketsOf(parent: Issue, issues: Issue[]): Issue[] {
  return inOrder(issues.filter((issue) => issue.parent === parent.number));
}

function inOrder(issues: Issue[]): Issue[] {
  return issues.toSorted((one, other) => one.number - other.number);
}
