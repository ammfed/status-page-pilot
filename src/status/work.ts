import type { Facts, Issue } from "../reading/facts.ts";

// Anybody can open an issue in a public project, but only somebody with rights on it can give an
// issue a parent. So a ticket counts whoever wrote it. A label is weaker, because an issue form can
// set it for an outsider. So a spec or an acceptance counts only when a builder wrote it.

/** The tickets of the map, or null while the brief names no map of this project. */
export function mapTickets({ brief, issues }: Facts): Issue[] | null {
  if (brief?.map === "not needed") return [];
  const map = issues.find((issue) => issue.number === brief?.map);
  return map ? ticketsOf(map, issues) : null;
}

/** All tickets of the newest spec that has some, in the order of their numbers. */
export function specTickets({ issues }: Facts): Issue[] {
  const plans = withLabel(issues, "spec").map((spec) => ticketsOf(spec, issues));
  return plans.findLast((tickets) => tickets.length > 0) ?? [];
}

/** The parts of the product: the tickets of the spec without the dropped ones. */
export function countedParts(facts: Facts): Issue[] {
  return specTickets(facts).filter((ticket) => !ticket.dropped);
}

export function newestAcceptance({ issues }: Facts): Issue | undefined {
  return withLabel(issues, "acceptance").at(-1);
}

/**
 * The pieces of work: the tickets of the map and of every spec, also of an earlier round. The map,
 * a spec and an acceptance are containers of work and none themselves, and a dropped ticket is none.
 */
export function piecesOfWork(facts: Facts): Issue[] {
  const { issues } = facts;
  const specs = withLabel(issues, "spec");
  const containers = [...specs, ...withLabel(issues, "acceptance")].map((issue) => issue.number);
  const tickets = [mapTickets(facts) ?? [], ...specs.map((spec) => ticketsOf(spec, issues))].flat();
  return tickets.filter((ticket) => !ticket.dropped && !containers.includes(ticket.number));
}

/** A ticket of a spec is a part of the product. */
export function isPart(ticket: Issue, { issues }: Facts): boolean {
  return withLabel(issues, "spec").some((spec) => spec.number === ticket.parent);
}

function withLabel(issues: Issue[], label: string): Issue[] {
  return inOrder(issues.filter((issue) => issue.byBuilder && issue.labels.includes(label)));
}

function ticketsOf(parent: Issue, issues: Issue[]): Issue[] {
  return inOrder(issues.filter((issue) => issue.parent === parent.number));
}

function inOrder(issues: Issue[]): Issue[] {
  return issues.toSorted((one, other) => one.number - other.number);
}
