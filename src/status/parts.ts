import type { Facts, Issue } from "../reading/facts.ts";
import type { Part } from "./status.ts";
import { countedParts } from "./work.ts";

/** The parts of the product in the order of the spec (#11). A part never changes its place. */
export function partsOf(facts: Facts): Part[] {
  // Decision: a ticket of the spec that an outsider wrote is a part too, because only a builder can
  // put a ticket into the spec, and leaving it out would make the count wrong. Its title and its
  // sentence never reach the facts, so they are null here and the page calls it a part without a name.
  return countedParts(facts).map((ticket) => ({
    title: ticket.title,
    forTheReader: ticket.forTheReader,
    state: stateOf(ticket),
    finishedAt: ticket.closedAt,
  }));
}

function stateOf(ticket: Issue): Part["state"] {
  if (!ticket.open) return "works";
  return ticket.assigned ? "now" : "later";
}
