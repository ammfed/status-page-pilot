import assert from "node:assert/strict";
import { test } from "node:test";
import type { Facts, Release as ReleaseFact } from "../src/reading/facts.ts";
import type { Release } from "../src/status/release.ts";
import { statusOf } from "../src/status/status.ts";
import { recorded } from "./facts/recorded.ts";
import { READ_AT, release } from "./facts/states.ts";

const named = (name: string, publishedAt: string, preRelease = false): ReleaseFact => ({
  ...release(publishedAt),
  name,
  preRelease,
});

const cases: [when: string, releases: ReleaseFact[], shown: Release | null][] = [
  ["there is no release", [], null],
  [
    "there is one",
    [named("Version 1.0", "2027-09-20T08:00:00Z")],
    { name: "Version 1.0", publishedOn: "2027-09-20", notes: "" },
  ],
  [
    "the newest one stands between older ones in GitHub's answer",
    [
      named("Version 1.0", "2027-09-20T08:00:00Z"),
      named("Version 1.2", "2027-10-05T08:00:00Z"),
      named("Version 1.1", "2027-10-01T08:00:00Z"),
    ],
    { name: "Version 1.2", publishedOn: "2027-10-05", notes: "" },
  ],
  [
    "the newest one is a trial version",
    [
      named("Version 1.0", "2027-09-20T08:00:00Z"),
      named("Version 2.0 beta", "2027-10-01T08:00:00Z", true),
    ],
    { name: "Version 1.0", publishedOn: "2027-09-20", notes: "" },
  ],
  [
    "every release is a trial version",
    [named("Version 1.0 beta", "2027-09-20T08:00:00Z", true)],
    null,
  ],
  [
    "it was published a second before midnight in UTC",
    [named("Version 1.0", "2027-09-20T23:59:59Z")],
    { name: "Version 1.0", publishedOn: "2027-09-20", notes: "" },
  ],
];

for (const [when, releases, shown] of cases) {
  test(`the release is ${shown?.name ?? "none"} when ${when}`, () => {
    const facts: Facts = { ...recorded(), releases };
    assert.deepEqual(statusOf(facts, READ_AT).release, shown);
  });
}

const paragraphs: [when: string, notes: string, first: string][] = [
  ["the notes are empty", "", ""],
  ["the notes are one line", "You can now see each decision.", "You can now see each decision."],
  ["an empty line follows it", "First.\n\nSecond.\n\nThird.", "First."],
  ["GitHub's line ends follow it", "First.\r\n\r\nSecond.", "First."],
  ["a line of spaces follows it", "First.\n \t\nSecond.", "First."],
  ["empty lines stand before it", "\r\n\nFirst.\n\nSecond.", "First."],
  ["it has two lines", "First line\nand its end.\n\nSecond.", "First line\nand its end."],
  ["it holds Markdown marks", "**New:** the `plan`.\n\nMore.", "**New:** the `plan`."],
  ["the notes start with a heading", "## Added\n\n- A plan", "## Added"],
];

for (const [when, notes, first] of paragraphs) {
  test(`the first paragraph of the notes is taken as written when ${when}`, () => {
    const facts: Facts = {
      ...recorded(),
      releases: [{ ...release("2027-09-20T08:00:00Z"), notes }],
    };
    assert.equal(statusOf(facts, READ_AT).release?.notes, first);
  });
}
