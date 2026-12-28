import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { type Config, readConfig } from "./config.ts";
import { pageOf } from "./page/page.ts";
import { Problem } from "./problem.ts";
import type { Facts } from "./reading/facts.ts";
import { readFacts } from "./reading/github.ts";
import { statusOf } from "./status/status.ts";

const PAGE_FILES = ["styles.css", "icon.svg", "fonts", "age.js"];

/** Writes the finished page with the files that it needs into an empty folder. */
export async function writeSite(
  folder: string,
  config: Config,
  facts: Facts,
  readAt: string,
): Promise<void> {
  const page = pageOf(config, statusOf(facts, readAt));
  await rm(folder, { recursive: true, force: true });
  await mkdir(folder, { recursive: true });
  for (const file of PAGE_FILES) {
    await cp(join(import.meta.dirname, "page", file), join(folder, file), { recursive: true });
  }
  await writeFile(join(folder, "index.html"), page);
  // For `publish.sh`, which keeps a slower run from replacing newer facts.
  await writeFile(join(folder, "read-at.txt"), `${readAt}\n`);
}

async function main() {
  const config = readConfig(await readFile("status.config.json", "utf8"));
  // Before the reading and not after it, so that the page never calls its facts newer than they are.
  const readAt = new Date().toISOString();
  const facts = await readFacts(config.repository, process.env.GITHUB_TOKEN);
  await writeSite("dist", config, facts, readAt);
  const { issues, releases } = facts;
  console.log(
    `${config.repository} read at ${readAt}: ${issues.length} issues, ${releases.length} releases`,
  );
}

if (import.meta.main) {
  await main().catch((error) => {
    // A builder can correct a Problem from its sentence alone. Any other error is a defect.
    if (!(error instanceof Problem)) throw error;
    console.error(error.message);
    process.exitCode = 1;
  });
}
