import { expect, test } from "./site.ts";

const READ_AT = "2026-12-31T23:59:30Z";
const WARNING =
  "These facts are more than 24 hours old. They were read on 31 December 2026 at 23:59 UTC.";

test("a reader finds the time of the reading in UTC, on the first screen of a laptop and under the plan of a phone", async ({
  open,
}, { project }) => {
  const page = await open({ readAt: READ_AT });
  const time = page.locator(".screen").getByText("Facts read: 31 December 2026 at 23:59 UTC");
  await expect(time).toBeVisible();
  if (project.name === "laptop") await expect(time).toBeInViewport();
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

test("a page that stays open warns when its facts grow old", async ({ open }) => {
  const page = await open({ readAt: READ_AT, openedAt: "2027-01-01T22:59:30Z" });
  const warning = page.getByText("These facts are more than 24 hours old.");
  await expect(warning).toBeHidden();
  await page.clock.fastForward("02:00:00");
  await expect(warning).toBeVisible();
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
