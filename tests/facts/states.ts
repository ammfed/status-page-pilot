import assert from "node:assert/strict";
import type { Brief, Facts, Issue, Release } from "../../src/reading/facts.ts";
import { recorded } from "./recorded.ts";

/** The number of the spec in the recorded facts. */
export const SPEC = 11;

/** A reading on the day after the last finished piece of work of the recorded facts. */
export const READ_AT = "2026-12-28T14:15:00Z";

export function issue(facts: Facts, number: number): Issue {
  const found = facts.issues.find((each) => each.number === number);
  assert.ok(found, `The recorded facts have no issue ${number}`);
  return found;
}

export function brief(facts: Facts): Brief {
  assert.ok(facts.brief, "The recorded facts have no brief");
  return facts.brief;
}

export const reopen = (issue: Issue) => Object.assign(issue, { open: true, closedAt: null });

export const close = (issue: Issue, closedAt: string) =>
  Object.assign(issue, { open: false, closedAt });

export const specTicketsIn = (facts: Facts) => facts.issues.filter((each) => each.parent === SPEC);

// The recorded project is at step 3. The days are in September, because its dates are the widest.
// Each state below is the one before it with its step finished.

export function atPlan(): Facts {
  const facts = recorded();
  close(issue(facts, 9), "2027-09-12T08:00:00Z");
  facts.files.design = "2027-09-13T08:00:00Z";
  return facts;
}

export function atBuild(): Facts {
  const facts = atPlan();
  facts.files.architecture = "2027-09-14T08:00:00Z";
  facts.files.security = "2027-09-15T08:00:00Z";
  return facts;
}

export function atTest(): Facts {
  const facts = atBuild();
  for (const ticket of specTicketsIn(facts)) close(ticket, "2027-09-16T08:00:00Z");
  close(issue(facts, 19), "2027-09-18T08:00:00Z");
  facts.files.verification = "2027-09-17T08:00:00Z";
  return facts;
}

export function acceptance(number: number, closedAt: string | null): Issue {
  return {
    ...issue(recorded(), SPEC),
    number,
    labels: ["acceptance"],
    openedAt: "2027-09-18T09:00:00Z",
    open: closedAt === null,
    closedAt,
  };
}

export function atShip(): Facts {
  const facts = atTest();
  facts.issues.push(acceptance(30, "2027-09-19T08:00:00Z"));
  return facts;
}

export function release(publishedAt: string): Release {
  return { name: "Version 1.0", notes: "", publishedAt, preRelease: false, link: "" };
}

export function atImprove(): Facts {
  const facts = atShip();
  facts.releases = [release("2027-09-20T08:00:00Z")];
  return facts;
}

export const QUESTIONS = [
  "Which decisions belong on the page?",
  "What does the page look like?",
  "Where is the page hosted?",
  "How does the page get its data, and how often?",
  "What does the page say about movement?",
];

/** A question that a builder put to the stakeholder. */
export function decision(number: number, title: string, openedAt: string): Issue {
  return {
    ...issue(recorded(), SPEC),
    number,
    title,
    labels: ["ready-for-human"],
    openedAt,
  };
}

/** So many questions wait, numbered from 40. Each one was opened a day after the one before it. */
export function withDecisions(facts: Facts, count: number): Facts {
  const waiting = QUESTIONS.slice(0, count).map((title, index) =>
    decision(40 + index, title, `2027-10-0${index + 1}T08:00:00Z`),
  );
  facts.issues.push(...waiting);
  return facts;
}

// The states of the plan in `docs/design/variants/k-states.html`.

type PartState = "works" | "now" | "later";

type MadeUpPart = { title: string | null; forTheReader?: string | null; state: PartState };

/** Gives the spec these parts and no others, in this order. A part that works was finished on its own day. */
export function withParts(facts: Facts, parts: MadeUpPart[]): Facts {
  const [first] = specTicketsIn(facts);
  assert.ok(first, "The recorded facts have no ticket of the spec");
  for (const ticket of specTicketsIn(facts)) ticket.parent = null;
  for (const [index, { title, forTheReader = null, state }] of parts.entries()) {
    const day = String(index + 1).padStart(2, "0");
    facts.issues.push({
      ...first,
      number: 100 + index,
      parent: SPEC,
      title,
      forTheReader,
      open: state !== "works",
      closedAt: state === "works" ? `2027-09-${day}T08:00:00Z` : null,
      assigned: state === "now",
    });
  }
  return facts;
}

export function noParts(): Facts {
  return withParts(recorded(), []);
}

/** As many parts as asked, with the titles and sentences of the recorded parts, again and again. */
const readerGets = (facts: Facts, state: (index: number) => PartState, count: number) =>
  Array.from({ length: count }, (_, index): MadeUpPart => {
    const { title, forTheReader } = specTicketsIn(facts)[index % 8] ?? { title: null };
    return { title, forTheReader, state: state(index) };
  });

/** 3 parts: one works, one is being made and has no sentence, one comes later. */
export function fewParts(): Facts {
  const facts = atBuild();
  const parts = readerGets(
    facts,
    (index) => (["works", "now", "later"] as const)[index] ?? "later",
    3,
  );
  Object.assign(parts[1] ?? {}, { forTheReader: null });
  return withParts(facts, parts);
}

export const LONG_TITLES = [
  "See what works and what comes next in each part of the whole programme",
  "Know how fresh the facts are and who has read them since the last week",
];

/** 23 parts: 14 work, 1 is being made, 8 come later, and two titles have 70 letters. */
export function manyParts(): Facts {
  const facts = atBuild();
  const state = (index: number) => (index === 12 ? "now" : index < 15 ? "works" : "later");
  const parts = readerGets(facts, state, 23);
  Object.assign(parts[9] ?? {}, { ...parts[2], title: LONG_TITLES[0] });
  Object.assign(parts[18] ?? {}, { ...parts[5], title: LONG_TITLES[1], state: "later" });
  return withParts(facts, parts);
}

/** As many parts as asked, each with a title of 70 letters, in all three states in turn. */
export function partsWithLongTitles(count: number): Facts {
  const states = ["works", "now", "later"] as const;
  const state = (index: number) => states[index % 3] ?? "later";
  const parts = readerGets(atBuild(), state, count).map((part, index) => ({
    ...part,
    title: LONG_TITLES[index % 2] ?? null,
  }));
  return withParts(atBuild(), parts);
}
