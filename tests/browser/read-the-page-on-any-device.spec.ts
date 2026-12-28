import { atImprove, withDecisions } from "../facts/states.ts";
import { expect, focusOrder, STATES, test } from "./site.ts";

// Ticket 18: a stakeholder reads the whole page on a phone, on a laptop and on a large screen in a
// meeting room, with a keyboard and with a screen reader.

// A small phone, a phone, a tablet, a laptop and the screen of a meeting room.
const SCREENS = [
  [320, 568],
  [390, 844],
  [768, 1024],
  [1280, 800],
  [1920, 1080],
] as const;

/** Each text that leaves the page, that a box cuts off, or that stands on another text. */
const FAULTS = `(() => {
  const found = [];
  const page = document.documentElement;
  if (page.scrollWidth > page.clientWidth) found.push("the page scrolls sideways");
  const boxOf = (text) => {
    const words = document.createRange();
    words.selectNodeContents(text);
    return words.getBoundingClientRect();
  };
  const texts = [...document.querySelectorAll("h1, h2, h3, p, a")].filter(
    (text) => text.checkVisibility({ visibilityProperty: true }) && boxOf(text).width > 0,
  );
  for (const [index, text] of texts.entries()) {
    const box = boxOf(text);
    const name = text.textContent.trim();
    if (box.left < -0.5 || box.right > page.clientWidth + 0.5) found.push(name + " (leaves the page)");
    for (let around = text; around; around = around.parentElement) {
      if (getComputedStyle(around).overflow === "visible") continue;
      const edge = around.getBoundingClientRect();
      if (box.right > edge.right + 0.5 || box.bottom > edge.bottom + 0.5) found.push(name + " (cut off)");
    }
    for (const other of texts.slice(index + 1)) {
      if (text.contains(other) || other.contains(text)) continue;
      const next = boxOf(other);
      const deep = Math.min(box.bottom, next.bottom) - Math.max(box.top, next.top);
      const wide = Math.min(box.right, next.right) - Math.max(box.left, next.left);
      // Large letters with little space between the lines reach a little into the next line.
      const apart = wide < 0.5 || deep < 0.2 * Math.min(box.height, next.height);
      if (!apart) found.push(name + " (on " + other.textContent.trim() + ")");
    }
  }
  return found;
})()`;

for (const [state, site] of STATES) {
  test(`on any screen no text is cut and nothing overlaps when ${state}`, async ({ open }, {
    project,
  }) => {
    // The test sets its own widths, so one run of it is enough.
    test.skip(project.name !== "laptop");
    const page = await open(site());
    for (const [width, height] of SCREENS) {
      await page.setViewportSize({ width, height });
      expect(await page.evaluate(FAULTS), `at ${width} pixels`).toEqual([]);
    }
  });

  test(`the headings go down one level at a time when ${state}`, async ({ open }) => {
    const page = await open(site());
    const levels = await page
      .getByRole("heading")
      .evaluateAll((headings) => headings.map((heading) => Number(heading.tagName.slice(1))));
    expect(levels[0]).toBe(1);
    expect(levels.filter((level) => level === 1)).toHaveLength(1);
    for (const [index, level] of levels.entries()) {
      expect(level - (levels[index - 1] ?? 0), `heading ${index + 1}`).toBeLessThanOrEqual(1);
    }
  });
}

test("the Tab key reaches every link of the page in the order of reading, with a visible focus", async ({
  open,
}) => {
  // The state with the most links: three buttons in the panel, a list of five and a release.
  const page = await open({ facts: withDecisions(atImprove(), 5) });
  const links = await page
    .getByRole("link")
    .evaluateAll((all) => all.map((link) => link.ariaLabel ?? link.textContent ?? ""));
  const reached = await focusOrder(page, "body");
  expect(reached.map(({ name }) => name.trim())).toEqual(links.map((name) => name.trim()));
  expect(reached.length).toBeGreaterThan(9);
  for (const [index, link] of reached.entries()) {
    expect(link.outline, link.name).toMatch(/ solid 3px$/);
    const before = reached[index - 1];
    if (!before) continue;
    const lower = link.top >= before.top + before.height - 1;
    const furtherOnTheLine = link.top > before.top - before.height && link.left > before.left;
    expect(lower || furtherOnTheLine, `${link.name} comes after ${before.name}`).toBe(true);
  }
});

test("nothing on the page moves, also for a reader who asked for less motion", async ({ open }) => {
  const page = await open({ facts: withDecisions(atImprove(), 5) });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.getByRole("link", { name: "Answer" }).first().hover();
  await page.keyboard.press("Tab");
  expect(await page.evaluate("document.getAnimations().length")).toBe(0);
  // A jump inside the page arrives at once.
  await page.getByRole("link", { name: "See all 5" }).click();
  const at = await page.evaluate("scrollY");
  expect(at).toBeGreaterThan(0);
  await page.clock.runFor(1000);
  expect(await page.evaluate("scrollY")).toBe(at);
});

test("a reader who sets their own colors sees the walls, the wall of the steps and each box in those colors", async ({
  open,
}) => {
  const page = await open({ facts: withDecisions(atImprove(), 5), readAt: "2027-10-10T08:00:00Z" });
  await page.emulateMedia({ forcedColors: "active" });
  // What the browser makes of the reader's colors, read from an element that names them.
  const [text, selection] = (await page.evaluate(`["CanvasText", "Highlight"].map((name) => {
    const probe = document.body.appendChild(document.createElement("i"));
    probe.style.cssText = "forced-color-adjust: none; color: " + name;
    const color = getComputedStyle(probe).color;
    probe.remove();
    return color;
  })`)) as [string, string];
  expect(text).not.toBe(selection);
  await expect(page.locator(".plan svg:visible .wall").first()).toHaveCSS("fill", text);
  const wall = (step: string) =>
    page.evaluate(
      `getComputedStyle(document.querySelector(".steps ${step}"), "::before").backgroundColor`,
    );
  expect(await wall("li:first-child")).toBe(text);
  expect(await wall(".now")).toBe(selection);
  for (const box of [page.locator(".panel"), page.getByRole("link", { name: "Answer" }).first()]) {
    await expect(box).toHaveCSS("outline-style", "solid");
    await expect(box).toHaveCSS("outline-color", text);
  }
});
