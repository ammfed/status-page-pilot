import assert from "node:assert/strict";
import { test } from "node:test";
import type { Facts } from "../src/reading/facts.ts";
import { statusOf } from "../src/status/status.ts";
import { recorded } from "./facts/recorded.ts";
import { close, issue, READ_AT, specTicketsIn } from "./facts/states.ts";

const parts = (facts: Facts) => statusOf(facts, READ_AT).parts;
const part = (facts: Facts, number: number) => parts(facts)[number - 12];

test("the recorded project has eight parts, the first is being made and seven come later", () => {
  const all = parts(recorded());
  assert.deepEqual(all[0], {
    title: "See how far the project is",
    forTheReader: "Eight steps, with the current one marked.",
    state: "now",
    finishedAt: null,
  });
  assert.deepEqual(
    all.map((each) => each.state),
    ["now", "later", "later", "later", "later", "later", "later", "later"],
  );
  assert.equal(all[7]?.title, "Set the page up for another project");
});

const states: [state: string, when: string, change: (facts: Facts) => void][] = [
  ["later", "its ticket is open and nobody has it", (f) => (issue(f, 13).assigned = false)],
  ["now", "its ticket is open and somebody has it", (f) => (issue(f, 13).assigned = true)],
  ["works", "its ticket is finished", (f) => close(issue(f, 13), "2027-09-16T08:00:00Z")],
  [
    "works",
    "its ticket is finished and somebody still has it",
    (f) => Object.assign(close(issue(f, 13), "2027-09-16T08:00:00Z"), { assigned: true }),
  ],
];

for (const [state, when, change] of states) {
  test(`a part ${state === "works" ? "works" : state === "now" ? "is being made now" : "comes later"} when ${when}`, () => {
    const facts = recorded();
    change(facts);
    assert.equal(part(facts, 13)?.state, state);
  });
}

test("a part that works has the time at which it was finished, and no other part has one", () => {
  const facts = recorded();
  close(issue(facts, 13), "2027-09-16T23:59:59Z");
  assert.deepEqual(
    parts(facts).map((each) => each.finishedAt),
    [null, "2027-09-16T23:59:59Z", null, null, null, null, null, null],
  );
});

test("the parts stand in the order of the spec, and a part keeps its place when its state changes", () => {
  const facts = recorded();
  facts.issues.reverse();
  close(issue(facts, 19), "2027-09-16T08:00:00Z");
  issue(facts, 15).assigned = true;
  assert.deepEqual(
    parts(facts).map((each) => each.title),
    specTicketsIn(recorded()).map((each) => each.title),
  );
});

test("a ticket that was dropped is no part, also when it is closed", () => {
  const facts = recorded();
  Object.assign(close(issue(facts, 14), "2027-09-16T08:00:00Z"), { dropped: true });
  const titles = parts(facts).map((each) => each.title);
  assert.equal(titles.length, 7);
  assert.ok(!titles.includes("See what works and what comes next"));
});

test("a part that an outsider wrote counts with its state, without a name and a sentence", () => {
  const facts = recorded();
  Object.assign(issue(facts, 13), { byBuilder: false, title: null, forTheReader: null });
  assert.deepEqual(part(facts, 13), {
    title: null,
    forTheReader: null,
    state: "later",
    finishedAt: null,
  });
});

test("a project whose spec has no tickets has no parts", () => {
  const facts = recorded();
  for (const ticket of specTicketsIn(facts)) ticket.parent = null;
  assert.deepEqual(parts(facts), []);
});
