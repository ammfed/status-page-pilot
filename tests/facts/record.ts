// Records GitHub's answers about the project in status.config.json as they are now:
//   GITHUB_TOKEN=$(gh auth token) node tests/facts/record.ts <state>
import { readFile, writeFile } from "node:fs/promises";
import { readConfig } from "../../src/config.ts";
import { readFacts } from "../../src/reading/github.ts";
import type { Answer } from "./replay.ts";

// Only these fields are recorded, so no name of a person can slip in with a field that nobody reads.
const KEPT = new Set(
  `assignees author_association body closed_at commit committer content created_at date draft encoding
  html_url labels name number parent_issue_url path prerelease published_at pull_request state
  state_reason tag_name title tree truncated type`.split(/\s+/),
);

function withoutNames(this: object, key: string, value: unknown): unknown {
  if (key !== "" && !/^\d+$/.test(key) && !KEPT.has(key)) return undefined;
  // A committer has a "name" too, and it is a person's.
  if (key === "committer") return { date: Object(value).date };
  if (key === "content") return btoa(signsOfBrief(atob(String(value).replaceAll("\n", ""))));
  if (key === "body" && !("tag_name" in this)) {
    return value && (String(value).match(/^For the reader:.*/m)?.[0] ?? "");
  }
  return typeof value === "string" ? withoutMentions(value) : value;
}

/** The lines of the brief that Reading uses, because the rest names people in free text. */
function signsOfBrief(brief: string): string {
  const lines = brief.match(/^(Accepted by:|Map:|The product has).*/gm) ?? [];
  return lines.join("\n").replace(/^(Accepted by:).*,/m, "$1 somebody,");
}

const withoutMentions = (text: string) => text.replace(/@[\w-]+/g, "@somebody");

const state = process.argv[2];
if (!state) throw new Error("Name the state of the project, such as: record.ts prototype");

const { repository } = readConfig(await readFile("status.config.json", "utf8"));
const answers: Record<string, Answer> = {};
await readFacts(repository, process.env.GITHUB_TOKEN, async (address, options) => {
  const answer = await fetch(address, options);
  const link = answer.headers.get("link");
  answers[String(address)] = {
    ...(link && { headers: { link } }),
    body: JSON.parse(JSON.stringify(await answer.clone().json(), withoutNames)),
  };
  return answer;
});
const file = `tests/facts/${repository.split("/")[1]}-${state}.json`;
await writeFile(file, `${JSON.stringify({ repository, answers }, null, 1)}\n`);
console.log(`Recorded ${Object.keys(answers).length} answers in ${file}`);
