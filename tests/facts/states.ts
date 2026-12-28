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
