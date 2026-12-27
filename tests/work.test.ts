import assert from "node:assert/strict";
import { test } from "node:test";
import { countedParts } from "../src/status/work.ts";
import { recorded } from "./facts/recorded.ts";
import { issue } from "./facts/states.ts";

const numbers = (facts = recorded()) => countedParts(facts).map((part) => part.number);

test("every ticket of the spec is a part of the product, in the order of the spec", () => {
  const facts = recorded();
  facts.issues.reverse();
  assert.deepEqual(numbers(facts), [12, 13, 14, 15, 16, 17, 18, 19]);
});

test("a ticket that was dropped is no part", () => {
  const facts = recorded();
  Object.assign(issue(facts, 14), { open: false, dropped: true });
  assert.deepEqual(numbers(facts), [12, 13, 15, 16, 17, 18, 19]);
});

test("a project whose spec has no tickets has no parts yet", () => {
  const facts = recorded();
  for (const each of facts.issues) each.parent = null;
  assert.deepEqual(numbers(facts), []);
});
