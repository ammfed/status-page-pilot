import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import type { Answer } from "./facts/replay.ts";

const RECORDED = new URL("facts/status-page-pilot-prototype.json", import.meta.url);
const ISSUES =
  "https://api.github.com/repos/ammfed/status-page-pilot/issues?state=all&direction=asc&per_page=100";
const LAST_PAGE = "The page of the last good reading";

/** Runs the program as the pipeline does, in a folder that already holds the last page. */
async function build(change: (answers: Record<string, Answer>) => void = () => {}) {
  const folder = await mkdtemp(join(tmpdir(), "build-"));
  const { repository, answers } = JSON.parse(await readFile(RECORDED, "utf8"));
  change(answers);
  await writeFile(join(folder, "answers.json"), JSON.stringify({ answers }));
  await writeFile(
    join(folder, "status.config.json"),
    JSON.stringify({ repository, name: "Status page pilot", summary: "A page." }),
  );
  await mkdir(join(folder, "dist"));
  await writeFile(join(folder, "dist/index.html"), LAST_PAGE);
  const network = new URL("facts/network.ts", import.meta.url).pathname;
  const program = new URL("../src/build.ts", import.meta.url).pathname;
  const run = spawnSync(process.execPath, ["--import", network, program], {
    cwd: folder,
    env: { ...process.env, ANSWERS: "answers.json" },
    encoding: "utf8",
  });
  const page = await readFile(join(folder, "dist/index.html"), "utf8");
  await rm(folder, { recursive: true });
  return { ...run, page };
}

test("a complete reading writes the page with the time of the reading", async () => {
  const before = Date.now();
  const { status, stdout, page } = await build();
  assert.equal(status, 0);
  const readAt = Date.parse(page.match(/<p class="read-at">.*datetime="([^"]+)"/)?.[1] ?? "");
  assert.ok(readAt >= before && readAt <= Date.now(), "The page holds the time of this run");
  assert.match(stdout, /^ammfed\/status-page-pilot read at \S+: 17 issues, 0 releases\n$/);
});

const stopped: [what: string, change: (answers: Record<string, Answer>) => void, says: RegExp][] = [
  [
    "a refused answer",
    (answers) => (answers[ISSUES] = { status: 403, body: { message: "rate limit" } }),
    /^GitHub refused .* with status 403/,
  ],
  [
    "an incomplete answer",
    (answers) => (answers[ISSUES] = { body: [{ number: 12 }] }),
    /^GitHub's answer is incomplete/,
  ],
];

for (const [what, change, says] of stopped) {
  test(`${what} of GitHub stops the run with a failure and leaves the last page`, async () => {
    const { status, stderr, page } = await build(change);
    assert.equal(status, 1);
    assert.match(stderr, says);
    assert.equal(page, LAST_PAGE);
  });
}
