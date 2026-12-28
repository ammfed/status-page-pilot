import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import type { Answer } from "./facts/replay.ts";

type Recorded = { repository: string; answers: Record<string, Answer> };

const load = async (name: string): Promise<Recorded> =>
  JSON.parse(await readFile(new URL(`facts/${name}.json`, import.meta.url), "utf8"));
const PILOT = await load("status-page-pilot-prototype");
const OTHER = await load("itsdangerous-released");

const issuesOf = ({ repository }: Recorded) =>
  `https://api.github.com/repos/${repository}/issues?state=all&direction=asc&per_page=100`;
const ISSUES = issuesOf(PILOT);
const LAST_PAGE = "The page of the last good reading";

/** Runs the program as the pipeline does, in a folder that already holds the last page. */
async function build(
  change: (answers: Record<string, Answer>) => void = () => {},
  recorded = PILOT,
  config: object = { name: "Status page pilot", summary: "A page." },
) {
  const folder = await mkdtemp(join(tmpdir(), "build-"));
  const { repository, answers } = structuredClone(recorded);
  change(answers);
  await writeFile(join(folder, "answers.json"), JSON.stringify({ answers }));
  await writeFile(join(folder, "status.config.json"), JSON.stringify({ repository, ...config }));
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
  const readAtFile = await readFile(join(folder, "dist/read-at.txt"), "utf8").catch(() => null);
  await rm(folder, { recursive: true });
  return { ...run, page, readAtFile };
}

test("a complete reading writes the page with the time of the reading", async () => {
  const before = Date.now();
  const { status, stdout, page, readAtFile } = await build();
  assert.equal(status, 0);
  const readAt = Date.parse(page.match(/<p class="read-at">.*datetime="([^"]+)"/)?.[1] ?? "");
  assert.ok(readAt >= before && readAt <= Date.now(), "The page holds the time of this run");
  assert.equal(readAtFile, `${new Date(readAt).toISOString()}\n`);
  assert.ok(stdout.startsWith(`${PILOT.repository} read at `));
  assert.match(stdout, / read at \S+: 17 issues, 0 releases\n$/);
});

const PROJECT = "https://github.com/pallets/itsdangerous";

const OTHER_CONFIG = {
  name: "ItsDangerous",
  summary: "A tool that shows when somebody changed your data.",
  product: "https://itsdangerous.palletsprojects.com/",
};

test("another project shows its own facts after a change of the configuration only", async () => {
  const { status, stdout, page } = await build(undefined, OTHER, OTHER_CONFIG);
  assert.equal(status, 0);
  assert.match(stdout, /^pallets\/itsdangerous read at \S+: 128 issues, 7 releases\n$/);
  assert.match(page, /<h1>ItsDangerous<\/h1>/);
  assert.match(page, />A tool that shows when somebody changed your data\.</);
  // It does not follow the eight steps, so it has none of their signs and no parts.
  assert.match(page, /<title>ItsDangerous: No parts planned yet<\/title>/);
  assert.match(page, /Step\u00a01\u00a0of\u00a08: Set up/);
  assert.match(page, /<h3>2\.2\.0<\/h3>\s*<p class="day">Released on .*16 April 2024/);
  assert.match(page, /This is a feature release/);
  assert.deepEqual(linksOf(page), [OTHER_CONFIG.product, OTHER_CONFIG.product, PROJECT]);
  assert.ok(!page.includes(PILOT.repository));
});

test("a decision of another project links to the issue of that project", async () => {
  const { page } = await build(
    (answers) => {
      const issues = answers[issuesOf(OTHER)]?.body as { number: number }[];
      const decision = { state: "open", author_association: "MEMBER", labels: ["ready-for-human"] };
      Object.assign(issues.find(({ number }) => number === 66) ?? {}, decision);
    },
    OTHER,
    OTHER_CONFIG,
  );
  assert.match(page, /1 decision waits for you/);
  assert.deepEqual(linksOf(page), [
    "https://github.com/pallets/itsdangerous/issues/66",
    OTHER_CONFIG.product,
    PROJECT,
  ]);
});

const linksOf = (page: string) => [...page.matchAll(/<a [^>]*href="([^"]+)"/g)].map(([, to]) => to);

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
