import AxeBuilder from "@axe-core/playwright";
import { atImprove } from "../facts/states.ts";
import { expect, PRODUCTION, STAGING, test } from "./site.ts";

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

// The widest first screen: the word Stuck, and the note for old facts.
const TROUBLE = { readAt: "2027-10-10T08:00:00Z", openedAt: "2027-10-12T08:00:00Z" };

for (const [state, site] of [
  ["as it is today", {}],
  ["in trouble", TROUBLE],
] as const) {
  test(`a tool finds no accessibility fault in the page ${state}`, async ({ open }) => {
    const page = await open(site);
    // The wall of the steps is a pseudo element. It stands beside the text, but axe would skip that
    // text and call its contrast undecided. So nothing undecided may remain either.
    const checks = { "color-contrast": { options: { ignorePseudo: true } } };
    const options = { rules: { "target-size": { enabled: true } }, checks };
    const { violations, incomplete } = await new AxeBuilder({ page }).options(options).analyze();
    expect(violations).toEqual([]);
    expect(incomplete).toEqual([]);
  });
}

test("with every step dated, no text leaves its place and nothing scrolls sideways", async ({
  open,
}) => {
  const page = await open({ facts: atImprove(), ...TROUBLE });
  await expect(page.getByRole("heading", { name: "Stuck" })).toBeVisible();
  await expect(page.getByText("These facts are more than 24 hours old.")).toBeVisible();
  // 1100 is the narrowest page with the eight steps side by side.
  for (const width of [320, 390, 1099, 1100, 1136, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    const tooWide =
      await page.evaluate(`[document.documentElement, ...document.querySelectorAll("li")]
      .filter((element) => element.scrollWidth > element.clientWidth)
      .map((element) => element.textContent.trim())`);
    expect(tooWide, `at ${width} pixels`).toEqual([]);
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
