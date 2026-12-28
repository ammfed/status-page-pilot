import { atImprove, withDecisions } from "../facts/states.ts";
import { expect, focusOrder, test } from "./site.ts";

const LINK = "For builders: this project on GitHub";

test("a builder finds the link to the configured project at the end of the page", async ({
  open,
}) => {
  const page = await open({ config: { repository: "somebody/another-project" } });
  const end = page.locator("footer");
  await expect(end).toHaveText(/^\s*Facts read: 28 December 2026 at 14:15 UTC\s+For builders: /);
  await expect(end.getByRole("link", { name: LINK })).toHaveAttribute(
    "href",
    "https://github.com/somebody/another-project",
  );
});

test("the keyboard reaches the link for builders last, with a visible focus", async ({ open }) => {
  const page = await open({ facts: withDecisions(atImprove(), 1) });
  const reached = await focusOrder(page, "body");
  expect(reached.map(({ name }) => name).at(-1)).toBe(LINK);
  expect(reached.at(-1)?.outline).toBe("rgb(26, 68, 172) solid 3px");
  expect(reached.at(-1)?.height).toBeGreaterThan(24);
});
