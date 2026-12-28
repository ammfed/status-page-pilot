import { expect, test } from "./site.ts";

const READ_AT = "2026-12-31T23:59:30Z";
const WARNING =
  "These facts are more than 24 hours old. They were read on 31 December 2026 at 23:59 UTC.";

test("a reader finds the time of the reading in UTC on the first screen", async ({ open }, {
  project,
}) => {
  const page = await open({ readAt: READ_AT });
  const time = page.locator(".screen").getByText("Facts read: 31 December 2026 at 23:59 UTC");
  await expect(time).toBeInViewport({ ratio: 1 });
  const [line, facts, plan] = await Promise.all(
    [time, page.locator(".facts"), page.locator(".plan")].map((each) => each.boundingBox()),
  );
  if (!line || !facts || !plan) throw new Error("The line, the facts and the plan must be there");
  const above = line.y - (facts.y + facts.height);
  expect(above).toBeGreaterThan(0);
  if (project.name === "laptop") return;
  // On a phone the line stands between the panel and the plan, with the same space on both sides.
  const below = plan.y - (line.y + line.height);
  expect(Math.abs(above - below)).toBeLessThanOrEqual(1);
});

test("a reader who opens the page 23 hours after the reading sees no warning", async ({ open }) => {
  const page = await open({ readAt: READ_AT, openedAt: "2027-01-01T22:59:30Z" });
  await expect(
    page.locator(".screen").getByText("Facts read: 31 December 2026 at 23:59 UTC"),
  ).toBeVisible();
  await expect(page.getByText("These facts are more than 24 hours old.")).toBeHidden();
});

test("a reader who opens the page 25 hours after the reading is warned before anything else", async ({
  open,
}) => {
  const page = await open({ readAt: READ_AT, openedAt: "2027-01-02T00:59:30Z" });
  const warning = page.getByText("These facts are more than 24 hours old.").locator("..");
  await expect(warning).toHaveText(WARNING);
  await expect(warning).toBeInViewport();
  await expect(warning).toHaveCSS("color", "rgb(255, 255, 255)");
  await expect(warning).toHaveCSS("background-color", "rgb(14, 27, 55)");
  // The warning gives the time, so the first screen does not say it again.
  await expect(page.locator(".read-at")).toBeHidden();
  const [note, name] = await Promise.all(
    [warning, page.getByRole("heading", { level: 1 })].map((each) => each.boundingBox()),
  );
  if (!note || !name) throw new Error("The warning and the name must both be on the page");
  const laptop = (page.viewportSize()?.width ?? 0) >= 1100;
  // On a laptop it stands at the top end, beside the name. On a phone it stands above everything.
  if (laptop) expect(note.x).toBeGreaterThan(name.x + name.width);
  else expect(note.y + note.height).toBeLessThanOrEqual(name.y);
});

test("a page that stays open announces when its facts grow old", async ({ open }) => {
  const page = await open({ readAt: READ_AT, openedAt: "2027-01-01T22:59:30Z" });
  // A screen reader announces what comes into a status region, so the region is there before it.
  const region = page.getByRole("status");
  await expect(region).toMatchAriaSnapshot(`- status`);
  await expect(region).toHaveText("", { useInnerText: true });
  await page.clock.fastForward("02:00:00");
  await expect(region).toHaveText(WARNING, { useInnerText: true });
});

test.describe("without scripts", () => {
  test.use({ javaScriptEnabled: false });

  test("the page still shows the time of the reading", async ({ open }) => {
    const page = await open({ readAt: READ_AT, openedAt: "2027-01-02T00:59:30Z" });
    await expect(
      page.locator(".screen").getByText("Facts read: 31 December 2026 at 23:59 UTC"),
    ).toBeVisible();
    await expect(page.getByText("These facts are more than 24 hours old.")).toBeHidden();
  });
});
