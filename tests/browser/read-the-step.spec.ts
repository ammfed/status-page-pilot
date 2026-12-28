import { recorded } from "../facts/recorded.ts";
import { expect, test } from "./site.ts";

test("a reader learns what the product is and at which step the project is", async ({ open }) => {
  const page = await open();
  await expect(page).toHaveTitle("Status page pilot (Step 3 of 8: Prototype)");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Status page pilot");
  await expect(
    page.getByText("A page that shows where a software project stands."),
  ).toBeInViewport();
  const heading = page.getByRole("heading", { name: "Step 3 of 8: Prototype" });
  const step = page.locator("section").filter({ has: heading });
  await expect(step).toContainText("The team tries ideas and chooses the look.");
  await expect(step).toBeInViewport();
});

test("a reader finds all eight steps with their state and one line each", async ({ open }) => {
  const page = await open();
  await expect(page.locator(".steps").getByRole("listitem")).toHaveText([
    "1. Set upFinished on 27 December 2026The team gets its workspace ready.",
    "2. ResearchFinished on 27 December 2026The team writes down the problem to solve.",
    "3. PrototypeBeing done nowThe team tries ideas and chooses the look.",
    "4. PlanComes laterThe team splits the work into parts.",
    "5. BuildComes laterThe team makes the parts, one by one.",
    "6. TestComes laterThe team checks that everything works.",
    "7. ShipComes laterThe product goes live.",
    "8. ImproveComes laterThe team learns and makes it better.",
  ]);
  await expect(page.locator("[aria-current=step]")).toContainText("3. Prototype");
});

test("a step without a known day is only called finished", async ({ open }) => {
  const facts = recorded();
  Object.assign(facts.brief ?? {}, { map: "not needed", hasScreen: false });
  const page = await open({ facts });
  await expect(page.locator(".steps").getByRole("listitem").nth(2)).toHaveText(
    "3. PrototypeFinishedThe team tries ideas and chooses the look.",
  );
});
