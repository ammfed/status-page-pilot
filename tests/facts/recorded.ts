import { readFileSync } from "node:fs";
import type { Facts } from "../../src/reading/facts.ts";

/** A fresh copy on each call, so that a test can change it into the state that it needs. */
export function recorded(name = "status-page-pilot-prototype"): Facts {
  return JSON.parse(readFileSync(new URL(`${name}.json`, import.meta.url), "utf8"));
}
