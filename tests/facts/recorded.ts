import { readFile } from "node:fs/promises";
import type { Facts } from "../../src/reading/facts.ts";
import { readFacts } from "../../src/reading/github.ts";
import { replay } from "./replay.ts";

/** Each call gives a fresh copy, so that a test can change it into the state that it needs. */
export const recorded = await load("status-page-pilot-prototype");

async function load(name: string): Promise<() => Facts> {
  const file = new URL(`${name}.json`, import.meta.url);
  const { repository, answers } = JSON.parse(await readFile(file, "utf8"));
  // The answers go through the real Reading, so a new field of Facts is never missing in a test.
  const facts = await readFacts(repository, undefined, replay(answers));
  return () => structuredClone(facts);
}
