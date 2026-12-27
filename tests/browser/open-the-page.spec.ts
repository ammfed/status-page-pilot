import AxeBuilder from "@axe-core/playwright";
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
  });
}

test("a tool finds no accessibility fault", async ({ open }) => {
  const page = await open();
  // The wall of the steps is a pseudo element. It stands beside the text, but axe would skip that
  // text and call its contrast undecided. So nothing undecided may remain either.
  const checks = { "color-contrast": { options: { ignorePseudo: true } } };
  const options = { rules: {}, checks };
  const { violations, incomplete } = await new AxeBuilder({ page }).options(options).analyze();
  expect(violations).toEqual([]);
  expect(incomplete).toEqual([]);
});

test("the page never scrolls sideways", async ({ open }) => {
  const page = await open();
  for (const width of [320, page.viewportSize()?.width ?? 0]) {
    await page.setViewportSize({ width, height: 800 });
    expect(await page.evaluate("document.documentElement.scrollWidth")).toBeLessThanOrEqual(width);
  }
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
