import assert from "node:assert/strict";
import { test } from "node:test";
import type { Facts } from "../src/reading/facts.ts";
import { statusOf } from "../src/status/status.ts";
import { recorded } from "./facts/recorded.ts";
import { acceptance, atImprove, close, issue, READ_AT, reopen, SPEC } from "./facts/states.ts";

const MAP = 2;

const movementOf = (facts: Facts, readAt = READ_AT) => statusOf(facts, readAt).movement;

test("the recorded project is moving, with its last finished piece of work", () => {
  assert.deepEqual(movementOf(recorded()), {
    word: "moving",
    last: {
      finishedOn: "2026-12-27",
      isPart: false,
      title: "What does the page say about movement?",
    },
  });
});

// Each pair of times lies as far from a whole number of days as it can, to both sides.
const edges: [days: number, finishedAt: string, readAt: string, word: string][] = [
  [0, "2027-09-01T00:00:00Z", "2027-09-01T23:59:59Z", "moving"],
  [7, "2027-09-01T00:00:00Z", "2027-09-08T23:59:59Z", "moving"],
  [8, "2027-09-01T23:59:59Z", "2027-09-09T00:00:00Z", "slow"],
  [14, "2027-09-01T00:00:00Z", "2027-09-15T23:59:59Z", "slow"],
  [15, "2027-09-01T23:59:59Z", "2027-09-16T00:00:00Z", "stuck"],
];

for (const [days, finishedAt, readAt, word] of edges) {
  test(`a project is ${word} ${days} days in UTC after its last finished piece of work`, () => {
    const facts = recorded();
    close(issue(facts, 12), finishedAt);
    assert.equal(movementOf(facts, readAt)?.word, word);
  });
}

test("a finished ticket of the spec is a part, with its title", () => {
  const facts = recorded();
  close(issue(facts, 12), "2027-09-01T08:00:00Z");
  assert.deepEqual(movementOf(facts)?.last, {
    finishedOn: "2027-09-01",
    isPart: true,
    title: "See how far the project is",
  });
});

test("the last finished piece of work is the one that was closed last", () => {
  const facts = recorded();
  close(issue(facts, 14), "2027-09-02T08:00:00Z");
  close(issue(facts, 12), "2027-09-05T08:00:00Z");
  close(issue(facts, 13), "2027-09-03T08:00:00Z");
  assert.equal(movementOf(facts)?.last.title, "See how far the project is");
});

const LATER = "2027-09-01T08:00:00Z";

const notCounted: [what: string, change: (facts: Facts) => void][] = [
  ["the map", (f) => close(issue(f, MAP), LATER)],
  ["the spec", (f) => close(issue(f, SPEC), LATER)],
  ["a spec that is a ticket of the map", (f) => (close(issue(f, SPEC), LATER).parent = MAP)],
  ["the acceptance issue", (f) => f.issues.push(acceptance(30, LATER))],
  [
    "an acceptance issue that is a ticket of the spec",
    (f) => f.issues.push({ ...acceptance(30, LATER), parent: SPEC }),
  ],
  ["a ticket that was dropped", (f) => (close(issue(f, 12), LATER).dropped = true)],
  ["an issue outside the map and the spec", (f) => (close(issue(f, 12), LATER).parent = null)],
];

for (const [what, change] of notCounted) {
  test(`${what} is no finished piece of work`, () => {
    const facts = recorded();
    change(facts);
    assert.equal(movementOf(facts)?.last.finishedOn, "2026-12-27");
  });
}

test("a project with nothing finished has no movement", () => {
  const facts = recorded();
  for (const each of facts.issues) reopen(each);
  assert.equal(movementOf(facts), null);
});

test("a finished ticket by an outsider counts, and its title stays behind", () => {
  const facts = recorded();
  Object.assign(close(issue(facts, 12), LATER), { byBuilder: false, title: null });
  assert.deepEqual(movementOf(facts)?.last, {
    finishedOn: "2027-09-01",
    isPart: true,
    title: null,
  });
});

test("a part of an earlier spec still counts when a second round of work starts", () => {
  const facts = atImprove();
  facts.issues.push(
    { ...issue(facts, SPEC), number: 40, openedAt: "2027-10-01T08:00:00Z" },
    { ...issue(facts, 15), number: 41, parent: 40, open: true, closedAt: null },
  );
  assert.deepEqual(movementOf(facts, "2027-10-02T08:00:00Z"), {
    word: "slow",
    last: { finishedOn: "2027-09-18", isPart: true, title: "Set the page up for another project" },
  });
});
