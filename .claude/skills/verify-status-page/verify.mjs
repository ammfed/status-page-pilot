#!/usr/bin/env node
// Opens a deployed status page as a reader does, compares what it says with the facts of the
// repository, and keeps the evidence. It reads only, so it is safe on production.
//
//   node .claude/skills/verify-status-page/verify.mjs <address> [--smoke] [--only id,id] [--expect ref] [--out folder]
//   node .claude/skills/verify-status-page/verify.mjs doctor <address> [--expect ref]

import { execFileSync } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { AxeBuilder } from "@axe-core/playwright";
import { chromium } from "@playwright/test";

const args = process.argv.slice(2);
const doctorOnly = args[0] === "doctor";
if (doctorOnly) args.shift();
const flag = (name) => {
  const at = args.indexOf(name);
  return at < 0 ? undefined : args.splice(at, 2)[1];
};
const only = flag("--only")?.split(",");
const outFlag = flag("--out");
// The branch, tag or commit that the page must be built from, such as origin/main or v1.0.0.
const expect = flag("--expect");
const smoke = args.includes("--smoke");
const address = args.find((arg) => /^https?:/.test(arg))?.replace(/\/?$/, "/");
if (!address) {
  console.error(
    "Give the address of a deployed page, such as https://ammfed.github.io/status-page-pilot/staging/",
  );
  process.exit(2);
}

const config = JSON.parse(await readFile("status.config.json", "utf8"));
const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const place = address
  .replace(/^https?:\/\//, "")
  .replace(/[^a-z0-9]+/gi, "-")
  .replace(/-$/, "");
const out = outFlag ?? join("verification", `${place}-${stamp}`);

// The smoke run: the few main paths. Every run only reads, so this is a matter of time, not of safety.
const SMOKE = ["page", "parts", "fresh"];
const results = [];
const IDS = ["page", "parts", "steps", "movement", "decisions", "release", "fresh", "devices"];
const unknown = (only ?? []).filter((id) => !IDS.includes(id));
if (unknown.length > 0) {
  console.error(`No feature has the id ${unknown.join(", ")}. The ids are: ${IDS.join(", ")}.`);
  process.exit(2);
}
const wanted = (id) => (only ? only.includes(id) : !smoke || SMOKE.includes(id));

/** One feature of the map in `features/`. A check that throws fails with the sentence it threw. */
async function feature(id, name, check) {
  if (!wanted(id)) return results.push({ id, name, result: "not run" });
  try {
    const notes = (await check()) ?? [];
    results.push({ id, name, result: "pass", notes });
  } catch (error) {
    results.push({ id, name, result: "fail", notes: [error.message.split("\n")[0]] });
  }
}

function same(found, expected, what) {
  if (JSON.stringify(found) !== JSON.stringify(expected)) {
    throw new Error(
      `${what}: the page says ${JSON.stringify(found)}, the repository says ${JSON.stringify(expected)}`,
    );
  }
}

// ---- Doctor: is this page worth driving?

async function served(file) {
  const answer = await fetch(`${address}${file}?${Date.now()}`);
  if (!answer.ok) throw new Error(`${address}${file} answers ${answer.status}`);
  return (await answer.text()).trim();
}

async function doctor() {
  const lines = [];
  const commit = await served("commit.txt");
  const readAt = await served("read-at.txt");
  const known = (() => {
    try {
      execFileSync("git", ["cat-file", "-e", `${commit}^{commit}`], { stdio: "ignore" });
      return execFileSync("git", ["log", "-1", "--format=%s", commit], { encoding: "utf8" }).trim();
    } catch {
      return null;
    }
  })();
  const minutes = Math.round((Date.now() - Date.parse(readAt)) / 60_000);
  lines.push(`Address: ${address}`);
  lines.push(
    `Commit of the page: ${commit}${known ? ` (${known})` : " (not in this copy of the repository, so run git fetch)"}`,
  );
  lines.push(`Facts read: ${readAt}, ${minutes} minutes ago`);
  // The refresh runs every hour and GitHub can start it late.
  const late = minutes > 150;
  let other = false;
  if (expect) {
    const wanted = execFileSync("git", ["rev-parse", `${expect}^{commit}`], {
      encoding: "utf8",
    }).trim();
    other = wanted !== commit;
    lines.push(
      other
        ? `The page is not built from ${expect} (${wanted}). A deploy that has not finished shows the commit before it.`
        : `The page is built from ${expect}`,
    );
  }
  if (late)
    lines.push(
      "The facts are older than 150 minutes, so look at the newest run of the refresh workflow.",
    );
  return { commit, readAt, lines, ok: Boolean(known) && !late && !other };
}

const doc = await doctor().catch((error) => ({ lines: [error.message], ok: false }));
console.log(doc.lines.join("\n"));
if (doctorOnly) process.exit(doc.ok ? 0 : 1);
if (!doc.readAt) process.exit(1);
await mkdir(out, { recursive: true });

// ---- The facts of the repository, read here and not by the code of the page.

const token =
  process.env.GITHUB_TOKEN ??
  (() => {
    try {
      return execFileSync("gh", ["auth", "token"], {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
      }).trim();
    } catch {
      return undefined;
    }
  })();

async function github(path) {
  const all = [];
  for (let next = `https://api.github.com/repos/${config.repository}/${path}`; next; ) {
    const answer = await fetch(next, {
      headers: {
        accept: "application/vnd.github+json",
        ...(token && { authorization: `Bearer ${token}` }),
      },
    });
    if (!answer.ok) throw new Error(`GitHub answers ${answer.status} for ${path}`);
    all.push(...(await answer.json()));
    next = answer.headers.get("link")?.match(/<([^>]+)>; rel="next"/)?.[1];
  }
  return all;
}

const BUILDERS = ["OWNER", "MEMBER", "COLLABORATOR"];
const issues = (await github("issues?state=all&per_page=100")).filter(
  (issue) => !issue.pull_request,
);
const releases = (await github("releases?per_page=100")).filter((release) => !release.draft);
await writeFile(join(out, "github-facts.json"), JSON.stringify({ issues, releases }, null, 1));
const labelled = (label) =>
  issues.filter(
    (issue) =>
      BUILDERS.includes(issue.author_association) &&
      issue.labels.some(({ name }) => name === label),
  );
const childrenOf = (parent) =>
  issues
    .filter((issue) => issue.parent_issue_url?.endsWith(`/issues/${parent.number}`))
    .sort((a, b) => a.number - b.number);
const spec = labelled("spec")
  .sort((a, b) => a.number - b.number)
  .findLast((each) => childrenOf(each).length > 0);
const parts = (spec ? childrenOf(spec) : []).filter(
  (issue) => !["not_planned", "duplicate"].includes(issue.state_reason),
);
// A fact that changed after the page read the facts makes a comparison worthless until the next refresh.
const after = (time) => Date.parse(time) > Date.parse(doc.readAt);
const changedSince = [
  ...issues.filter((issue) => after(issue.updated_at)).map((issue) => `#${issue.number}`),
  ...releases
    .filter((release) => after(release.published_at))
    .map((release) => `the release ${release.tag_name}`),
];
if (changedSince.length > 0) {
  console.log(
    `Changed on GitHub after the page read its facts: ${changedSince.join(", ")}. A difference in these can be the wait for the next refresh.`,
  );
}

// ---- Drive

const day = (time) =>
  new Date(time).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
const browser = await chromium.launch(process.env.CI ? {} : { channel: "chrome" });
const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const page = await context.newPage();
const problems = [];
const loaded = [];
page.on("console", (message) => problems.push(`console: ${message.text()}`));
page.on("requestfailed", (request) => problems.push(`failed: ${request.url()}`));
page.on("request", (request) => loaded.push(request.url()));
await page.goto(address);
await page.evaluate(() => document.fonts.ready);
const shot = (name, target = page) =>
  target.screenshot({ path: join(out, `${name}.png`), fullPage: true });
await writeFile(join(out, "page.aria.yml"), await page.locator("body").ariaSnapshot());
await shot("page-1280");

await feature("page", "The page opens with its own files only", async () => {
  same(await page.getByRole("heading", { level: 1 }).innerText(), config.name, "The name");
  same(problems, [], "Problems while the page loaded");
  same(
    loaded.filter((url) => !url.startsWith(address)),
    [],
    "Files from another place",
  );
});

await feature("parts", "See what works and what comes next", async () => {
  const works = parts.filter((issue) => issue.state === "closed").length;
  const count =
    parts.length === 0 ? "No parts planned yet" : `${works} of ${parts.length} parts work`;
  same(await page.locator(".count").innerText(), count, "The count");
  const stateOf = (issue) =>
    issue.state === "closed" ? "works" : issue.assignees.length > 0 ? "now" : "later";
  const rooms = await page
    .getByRole("list", { name: "The parts of the product" })
    .getByRole("listitem")
    .evaluateAll((all) =>
      all.map((room) => [
        room.querySelector(".title").textContent,
        room.className.replace("room ", ""),
      ]),
    );
  same(
    rooms,
    // The page never shows a title that an outsider wrote, because its author can change it.
    parts.map((issue) => [
      BUILDERS.includes(issue.author_association) ? issue.title : "A part without a name",
      stateOf(issue),
    ]),
    "The rooms",
  );
  return [`${count}, ${rooms.length} rooms in the order of the spec #${spec?.number}`];
});

await feature("steps", "See how far the project is", async () => {
  const steps = await page
    .locator(".steps > li")
    .evaluateAll((all) =>
      all.map((step) => [
        step.querySelector("h3").textContent,
        step.className,
        step.getAttribute("aria-current"),
      ]),
    );
  same(steps.length, 8, "The number of steps");
  const order = steps
    .map(([, state]) => state)
    .join(" ")
    .replace(/(\w+)( \1)+/g, "$1");
  if (!["now later", "finished now later", "finished now"].includes(order))
    throw new Error(`The steps are out of order: ${order}`);
  const [current] = steps.filter(([, , now]) => now === "step");
  const [number, name] = current[0].split(". ");
  same(
    (await page.getByRole("heading", { name: /^Step \d of 8/ }).innerText()).replace(/\s+/g, " "),
    `Step ${number} of 8: ${name}`,
    "The step on the first screen",
  );
  // Two signs that any reader of the repository can check without the rules of the page.
  if (parts.some((issue) => issue.state === "open") && Number(number) > 5)
    throw new Error("A part is open, but the page is past step 5, Build");
  if (parts.length === 0 && Number(number) > 4)
    throw new Error("No parts are planned, but the page is past step 4, Plan");
  return [`Step ${number} of 8: ${name}`];
});

await feature("movement", "See whether the project is moving", async () => {
  const word = await page.locator(".movement h2").innerText();
  const text = await page.locator(".movement").innerText();
  const containers = [...labelled("spec"), ...labelled("acceptance")].map((issue) => issue.number);
  const map = issues.find((issue) => issue.labels.some(({ name }) => name === "wayfinder:map"));
  const pieces = [...labelled("spec"), ...(map ? [map] : [])]
    .flatMap(childrenOf)
    .filter(
      (issue) =>
        issue.state === "closed" &&
        !containers.includes(issue.number) &&
        !["not_planned", "duplicate"].includes(issue.state_reason),
    );
  const last = pieces
    .map((issue) => issue.closed_at.slice(0, 10))
    .sort()
    .at(-1);
  if (!last) return same(word, "No piece of work finished yet", "The word") ?? [word];
  const days = (Date.parse(doc.readAt.slice(0, 10)) - Date.parse(last)) / 86_400_000;
  same(word, days > 14 ? "Stuck" : days > 7 ? "Slow" : "Moving", "The word");
  if (!text.replace(/\s+/g, " ").includes(`finished on ${day(last)}`))
    throw new Error(
      `The page does not say that the last work was finished on ${day(last)}: ${text}`,
    );
  return [`${word}, last finished on ${day(last)}, ${days} days before the reading`];
});

await feature("decisions", "See each decision that waits for you", async () => {
  const waiting = issues
    .filter((issue) => issue.state === "open" && BUILDERS.includes(issue.author_association))
    .filter((issue) =>
      issue.labels.some(({ name }) => ["ready-for-human", "acceptance"].includes(name)),
    )
    .sort((a, b) => a.created_at.localeCompare(b.created_at) || a.number - b.number);
  const linksIn = (place) =>
    page
      .locator(place)
      .getByRole("link", { name: /^Answer/ })
      .evaluateAll((all) => all.map((link) => link.href));
  const expected = waiting.map((issue) => issue.html_url);
  same(await linksIn(".panel"), expected.slice(0, 3), "The buttons of the panel");
  same(
    await linksIn(".decisions"),
    waiting.length > 3 ? expected : [],
    "The list of all decisions",
  );
  const questions = await page.locator(".panel").innerText();
  for (const { title } of waiting.slice(0, 3)) {
    if (!questions.includes(title))
      throw new Error(`The panel does not show the question "${title}"`);
  }
  const heading = await page.locator(".panel h2").innerText();
  const stable = releases.filter((release) => !release.prerelease);
  const newest = stable.sort((a, b) => a.published_at.localeCompare(b.published_at)).at(-1);
  const title =
    waiting.length === 0
      ? newest
        ? newest.name || newest.tag_name
        : "Nothing waits for you"
      : waiting.length === 1
        ? "1 decision waits for you"
        : `${waiting.length} decisions wait for you`;
  same(heading.replace(/\s+/g, " "), title, "The panel");
  return [`${title}: ${expected.join(", ") || "no open decision"}`];
});

await feature("release", "Open the newest release", async () => {
  const stable = releases
    .filter((release) => !release.prerelease)
    .sort((a, b) => a.published_at.localeCompare(b.published_at));
  const newest = stable.at(-1);
  const section = page.locator("section.release");
  if (!newest) {
    same(
      await section
        .locator("p")
        .first()
        .innerText()
        .then((text) => text.replace(/\s+/g, " ")),
      "No release yet. The first one comes at step 7, Ship.",
      "The release",
    );
    return ["No release yet"];
  }
  same(
    await section.getByRole("heading", { level: 3 }).innerText(),
    newest.name || newest.tag_name,
    "The name of the release",
  );
  if (!(await section.innerText()).includes(day(newest.published_at)))
    throw new Error(`The release section does not show ${day(newest.published_at)}`);
  if (config.product)
    same(
      await section.getByRole("link", { name: "Open the product" }).getAttribute("href"),
      config.product,
      "The link to the product",
    );
  return [`${newest.name || newest.tag_name}, released on ${day(newest.published_at)}`];
});

await feature("fresh", "Know how fresh the facts are", async () => {
  same(
    await page.locator(".read-at time").getAttribute("datetime"),
    doc.readAt,
    "The time of the reading",
  );
  const note = page.getByText("These facts are more than 24 hours old.");
  same(
    await note.isVisible(),
    Date.now() - Date.parse(doc.readAt) > 86_400_000,
    "The warning for old facts shows",
  );
  // A second reader opens the same page 25 hours after the reading. Only that reader's clock differs.
  const later = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const old = await later.newPage();
  await old.clock.install({ time: new Date(Date.parse(doc.readAt) + 25 * 3_600_000) });
  await old.goto(address);
  const warned = await old.getByText("These facts are more than 24 hours old.").isVisible();
  await shot("fresh-25-hours-later", old);
  await later.close();
  same(warned, true, "The warning 25 hours after the reading shows");
  return [`Facts read ${doc.readAt}. The warning shows for a reader 25 hours later.`];
});

await feature("devices", "Read the page on any device", async () => {
  const notes = [];
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [768, 1024],
    [1280, 800],
    [1920, 1080],
  ]) {
    await page.setViewportSize({ width, height });
    const sideways = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    same(sideways, false, `Sideways scroll at ${width} pixels`);
    await shot(`page-${width}`);
    const { violations } = await new AxeBuilder({ page }).analyze();
    same(
      violations.map(({ id }) => id),
      [],
      `Accessibility faults at ${width} pixels`,
    );
    notes.push(`${width} pixels: no sideways scroll, no accessibility fault`);
  }
  await page.setViewportSize({ width: 1280, height: 800 });
  const links = await page.getByRole("link").count();
  let last = "";
  for (let stop = 0; stop < links; stop++) {
    await page.keyboard.press("Tab");
    last = await page.evaluate(() => document.activeElement.textContent);
  }
  same(last, "For builders: this project on GitHub", "The last link that the Tab key reaches");
  same(
    await page.getByRole("link", { name: last }).getAttribute("href"),
    `https://github.com/${config.repository}`,
    "The link for builders",
  );
  notes.push(`The Tab key reaches ${links} links, the link for builders last`);
  return notes;
});

await browser.close();

// ---- Evidence

const failed = results.filter(({ result }) => result === "fail");
const report = [
  `# Verification of ${address}`,
  "",
  ...doc.lines.map((line) => `- ${line}`),
  `- Run: ${stamp}, ${smoke ? "smoke run" : only ? `only ${only.join(", ")}` : "every feature"}`,
  changedSince.length > 0
    ? `- Changed on GitHub after the reading: ${changedSince.join(", ")}`
    : "- Nothing changed on GitHub after the reading",
  "",
  "| Feature | Result | What was seen |",
  "| --- | --- | --- |",
  ...results.map(
    ({ id, name, result, notes = [] }) =>
      `| ${name} (\`${id}\`) | ${result} | ${notes.join("<br>")} |`,
  ),
  "",
  `Result: ${failed.length > 0 ? `${failed.length} failed` : doc.ok ? "pass" : "the features pass, but the doctor found a problem, which the first lines name"}. Evidence: this folder.`,
  "",
].join("\n");
await writeFile(join(out, "report.md"), report);
await writeFile(
  join(out, "report.json"),
  JSON.stringify({ address, ...doc, smoke, results }, null, 1),
);
console.log(`\n${report}\nEvidence in ${out}`);
process.exit(failed.length === 0 && doc.ok ? 0 : 1);
