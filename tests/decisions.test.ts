import assert from "node:assert/strict";
import { test } from "node:test";
import type { Facts, Issue } from "../src/reading/facts.ts";
import type { Decision } from "../src/status/decisions.ts";
import { statusOf } from "../src/status/status.ts";
import { recorded } from "./facts/recorded.ts";
import { acceptance, close, decision, issue, READ_AT } from "./facts/states.ts";

const QUESTION = "Where is the page hosted?";
const DAY = "2027-10-01T08:00:00Z";
const asked = () => decision(40, QUESTION, DAY);
const outsider = (written: Issue): Issue => ({ ...written, byBuilder: false });

const cases: [when: string, change: (facts: Facts) => void, decisions: Decision[]][] = [
  ["no issue asks the stakeholder", () => {}, []],
  [
    "a builder's open issue has the label ready-for-human",
    (f) => f.issues.push(asked()),
    [{ number: 40, question: QUESTION }],
  ],
  [
    "an acceptance is open",
    (f) => f.issues.push({ ...acceptance(41, null), title: "Accept version 1" }),
    [{ number: 41, question: "Accept version 1" }],
  ],
  [
    "a ticket of the spec has the label ready-for-human",
    (f) => issue(f, 15).labels.push("ready-for-human"),
    [{ number: 15, question: "See each decision that waits for you" }],
  ],
  ["the issue with the label is closed", (f) => f.issues.push(close(asked(), DAY)), []],
  ["the acceptance is closed", (f) => f.issues.push(acceptance(41, DAY)), []],
  ["an outsider's issue has the label", (f) => f.issues.push(outsider(asked())), []],
  [
    "an outsider's issue is an acceptance",
    (f) => f.issues.push(outsider(acceptance(41, null))),
    [],
  ],
  [
    "Reading left the text of an outsider's issue behind",
    (f) => f.issues.push({ ...outsider(asked()), title: null }),
    [],
  ],
  [
    "one issue is an acceptance and has the label too",
    (f) => f.issues.push({ ...asked(), labels: ["acceptance", "ready-for-human"] }),
    [{ number: 40, question: QUESTION }],
  ],
  [
    "the issue with the higher number was opened first",
    (f) =>
      f.issues.push(
        decision(40, "Second", "2027-10-02T08:00:00Z"),
        decision(41, "Third", "2027-10-03T08:00:00Z"),
        decision(42, "First", "2027-10-01T08:00:00Z"),
      ),
    [
      { number: 42, question: "First" },
      { number: 40, question: "Second" },
      { number: 41, question: "Third" },
    ],
  ],
  [
    "two issues were opened in the same second",
    (f) => f.issues.push(decision(41, "Second", DAY), decision(40, "First", DAY)),
    [
      { number: 40, question: "First" },
      { number: 41, question: "Second" },
    ],
  ],
];

for (const [when, change, decisions] of cases) {
  test(`${decisions.length} decisions wait when ${when}`, () => {
    const facts = recorded();
    change(facts);
    assert.deepEqual(statusOf(facts, READ_AT).decisions, decisions);
  });
}
