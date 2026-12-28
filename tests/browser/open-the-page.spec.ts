import AxeBuilder from "@axe-core/playwright";
import { recorded } from "../facts/recorded.ts";
import {
  atImprove,
  decision,
  fewParts,
  manyParts,
  noParts,
  withDecisions,
} from "../facts/states.ts";
import { expect, PRODUCTION, type Site, STAGING, test } from "./site.ts";

// The widest first screen: the word Stuck, and the note for old facts.
const TROUBLE = { readAt: "2027-10-10T08:00:00Z", openedAt: "2027-10-12T08:00:00Z" };

const states: [state: string, site: () => Site][] = [
  ["nothing waits and there is no release", () => ({})],
  ["one decision waits", () => ({ facts: withDecisions(recorded(), 1) })],
  ["five decisions wait and there is a release", () => ({ facts: withDecisions(atImprove(), 5) })],
  ["every part works, nothing waits and there is a release", () => ({ facts: atImprove() })],
  ["the project is stuck and the facts are old", () => TROUBLE],
  ["no parts are planned", () => ({ facts: noParts() })],
  ["there are 23 parts", () => ({ facts: manyParts() })],
  ["there are 3 parts", () => ({ facts: fewParts() })],
];

// A title of 70 letters, and a word that no line can hold.
const LONG = `Which of the decisions that the team wrote down belong on the first screen? ${"long".repeat(20)}`;

function withLongTexts(questions: number): Site {
  const facts = atImprove();
  Object.assign(facts.releases[0] ?? {}, { name: LONG, notes: LONG });
  for (let number = 40; number < 40 + questions; number++) {
    facts.issues.push(decision(number, LONG, "2027-10-01T08:00:00Z"));
  }
  return { facts };
}

// Each one opens in trouble too.
const widest: [state: string, site: () => Site][] = [
  ["every step dated", () => ({ facts: atImprove() })],
  ["a long name of the release", () => withLongTexts(0)],
  ["one long question", () => withLongTexts(1)],
  ["five long questions", () => withLongTexts(5)],
];

for (const [place, address] of [
  ["production", PRODUCTION],
  ["staging", STAGING],
] as const) {
  test(`the page loads all of its own files and nothing else in ${place}`, async ({
    page,
    open,
  }) => {
    const loaded: string[] = [];
    const problems: string[] = [];
    page.on("request", (request) => loaded.push(request.url()));
    page.on("requestfailed", (request) => problems.push(request.url()));
    page.on("console", (message) => problems.push(message.text()));
    await open({ address });
    const fonts = await page.evaluate(
      "document.fonts.ready.then((all) => [...all].filter((font) => font.status === 'loaded').length)",
    );
    expect(fonts).toBe(1);
    expect(problems).toEqual([]);
    expect(loaded.filter((url) => !url.startsWith(address))).toEqual([]);
    expect(loaded).toContain(`${address}styles.css`);
    expect(loaded).toContain(`${address}age.js`);
  });
}

for (const [state, site] of states) {
  test(`a tool finds no accessibility fault when ${state}`, async ({ open }) => {
    const page = await open(site());
    // The wall of the steps is a pseudo element. It stands beside the text, but axe would skip that
    // text and call its contrast undecided. So nothing undecided may remain either.
    const checks = { "color-contrast": { options: { ignorePseudo: true } } };
    const options = { rules: { "target-size": { enabled: true } }, checks };
    const { violations, incomplete } = await new AxeBuilder({ page }).options(options).analyze();
    expect(violations).toEqual([]);
    expect(incomplete).toEqual([]);
  });
}

for (const [state, site] of widest) {
  test(`with ${state}, no text leaves its place and nothing scrolls sideways`, async ({ open }) => {
    const page = await open({ ...site(), ...TROUBLE });
    await expect(page.getByRole("heading", { name: "Stuck" })).toBeVisible();
    await expect(page.getByText("These facts are more than 24 hours old.")).toBeVisible();
    // 1100 is the narrowest page with the eight steps side by side.
    for (const width of [320, 390, 768, 1099, 1100, 1136, 1280, 1920]) {
      await page.setViewportSize({ width, height: 800 });
      const tooWide =
        await page.evaluate(`[document.documentElement, ...document.querySelectorAll("li")]
        .filter((element) => element.scrollWidth > element.clientWidth)
        .map((element) => element.textContent.trim())`);
      expect(tooWide, `at ${width} pixels`).toEqual([]);
    }
  });
}

test("the name, the count and the number of the step stand on one line each, also beside a warning", async ({
  open,
}) => {
  const page = await open({ facts: fewParts(), ...TROUBLE });
  for (const width of [390, 768, 1100, 1279, 1280, 1920]) {
    await page.setViewportSize({ width, height: 800 });
    const lines = await page.evaluate(`["h1", ".count", ".next"].map((name) => {
      const words = document.createRange();
      words.selectNodeContents(document.querySelector(name));
      return new Set([...words.getClientRects()].map((line) => line.top)).size;
    })`);
    expect(lines, `at ${width} pixels`).toEqual([1, 1, 1]);
    const number = await page.evaluate(`(() => {
      const words = document.createRange();
      const heading = document.querySelector(".fact:not(.movement) h2").firstChild;
      words.setStart(heading, 0);
      words.setEnd(heading, "Step 5 of 8:".length);
      return words.getClientRects().length;
    })()`);
    expect(number, `at ${width} pixels`).toBe(1);
  }
});

test("a date stands on one line where the page has the usual width", async ({ open }) => {
  const page = await open({ facts: atImprove() });
  const height = await page.evaluate(
    `document.querySelector(".steps time").getBoundingClientRect().height`,
  );
  expect(height).toBeLessThan(30);
});

test("a name that holds HTML shows as plain text", async ({ open }) => {
  const name = `<img src=x onerror="document.title='broken'"> & more`;
  const page = await open({ config: { name } });
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(name);
  await expect(page.locator("img")).toHaveCount(0);
});

test("the browser refuses a script that is not a file of the page", async ({ open }) => {
  const page = await open();
  await page.evaluate(`{
    const script = document.createElement("script");
    script.textContent = "document.title = 'broken'";
    document.body.append(script);
  }`);
  await expect(page).toHaveTitle(/^Status page pilot/);
});
