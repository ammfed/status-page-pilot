// Stands in for the network of a whole program: node --import tests/facts/network.ts src/build.ts
// ANSWERS names a file of answers in the form of `record.ts`.
import { readFile } from "node:fs/promises";
import { replay } from "./replay.ts";

const { answers } = JSON.parse(await readFile(process.env.ANSWERS ?? "", "utf8"));
globalThis.fetch = replay(answers);
