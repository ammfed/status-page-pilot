import { recorded } from "../facts/recorded.ts";
import { close, issue, reopen } from "../facts/states.ts";
import { expect, test } from "./site.ts";

test("a reader learns that the project is moving, before the step", async ({ open }) => {
  const page = await open();
  const facts = page.locator("section").filter({ has: page.getByRole("heading", { level: 2 }) });
  await expect(facts.nth(0)).toHaveText(
    /^\s*Moving\s+Last piece of work finished on 27 December 2026\s*$/,
  );
  await expect(facts.nth(0)).toBeInViewport();
  await expect(facts.nth(1)).toContainText("Step 3 of 8: Prototype");
});

test("a finished part is called a part", async ({ open }) => {
  const facts = recorded();
  close(issue(facts, 12), "2026-12-28T09:00:00Z");
  const page = await open({ facts });
  await expect(page.getByText("Last part finished on 28 December 2026")).toBeVisible();
});

test("a reader learns that the project is slow", async ({ open }) => {
  const page = await open({ readAt: "2027-01-04T00:00:00Z" });
  await expect(page.getByRole("heading", { name: "Slow" })).toBeVisible();
  await expect(page.getByText("Last piece of work finished on 27 December 2026")).toBeVisible();
});

test("the word Stuck stands large, in white on ink", async ({ open }) => {
  const page = await open({ readAt: "2027-01-14T14:15:00Z" });
  await expect(page.getByRole("heading", { name: "Stuck" })).toBeInViewport();
  const word = page.getByText("Stuck", { exact: true });
  await expect(word).toHaveCSS("color", "rgb(255, 255, 255)");
  await expect(word).toHaveCSS("background-color", "rgb(14, 27, 55)");
  const laptop = (page.viewportSize()?.width ?? 0) >= 1100;
  await expect(word).toHaveCSS("font-size", laptop ? "44px" : "28px");
  await expect(page.getByText("Last piece of work finished on 27 December 2026")).toBeVisible();
});

// Bug #27: steps finish without a piece of work, so the fact names what is not finished.
test("a project with no finished piece of work says so, beside its finished steps", async ({
  open,
}) => {
  const facts = recorded();
  for (const each of facts.issues) reopen(each);
  const page = await open({ facts });
  const heading = page.getByRole("heading", { name: "No piece of work finished yet" });
  await expect(heading).toBeInViewport();
  await expect(page.locator("section").filter({ has: heading })).toHaveText(
    /^\s*No piece of work finished yet\s*$/,
  );
  await expect(page.locator(".steps li").first()).toContainText("Finished on 27 December 2026");
});
