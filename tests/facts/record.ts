// Records the facts of the project in status.config.json as they are now:
//   GITHUB_TOKEN=$(gh auth token) node tests/facts/record.ts <state>
import { readFile, writeFile } from "node:fs/promises";
import { readConfig } from "../../src/config.ts";
import { readFacts } from "../../src/reading/github.ts";

const state = process.argv[2];
if (!state) throw new Error("Name the state of the project, such as: record.ts prototype");

const { repository } = readConfig(await readFile("status.config.json", "utf8"));
const facts = await readFacts(repository, process.env.GITHUB_TOKEN);
const file = `tests/facts/${repository.split("/")[1]}-${state}.json`;
await writeFile(file, `${JSON.stringify(facts, null, 2)}\n`);
console.log(`Recorded ${facts.issues.length} issues in ${file}`);
