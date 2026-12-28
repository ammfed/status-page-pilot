import { atImprove, withDecisions } from "../facts/states.ts";
import { expect, test } from "./site.ts";

const PRODUCT = "https://ammfed.github.io/status-page-pilot/";
const INK = "rgb(14, 27, 55)";
const PAPER = "rgb(255, 255, 255)";

const NOTES = `You can now see **each decision** that waits for you.
It stands on the first screen.

## Fixed

- The date of a step.`;

function released(notes = NOTES) {
  const facts = atImprove();
  Object.assign(facts.releases[0] ?? {}, { name: "Version 1.0", notes });
  return facts;
}

test("with no release, the page says at which step the first one comes", async ({ open }) => {
  const page = await open();
  const section = page
    .locator("section")
    .filter({ has: page.getByRole("heading", { name: "Release" }) });
  await expect(section.locator("p")).toHaveText([
    "No release yet. The first one comes at step 7, Ship.",
  ]);
  await expect(page.getByRole("link", { name: "Open the product" })).toHaveCount(0);
});

test("a reader finds the name, the date and the first paragraph of the notes of the release", async ({
  open,
}) => {
  const page = await open({ facts: released() });
  const section = page
    .locator("section")
    .filter({ has: page.getByRole("heading", { name: "Release" }) });
  await expect(section.getByRole("heading", { level: 3 })).toHaveText("Version 1.0");
  await expect(section.locator("p")).toHaveText([
    "Released on 20 September 2027",
    "You can now see **each decision** that waits for you. It stands on the first screen.",
    "Open the product",
  ]);
  await expect(section.getByRole("link")).toHaveAttribute("href", PRODUCT);
  await expect(page.getByText("The date of a step.")).toHaveCount(0);
});

test("a list in the notes shows each item on its own line, without marks", async ({ open }) => {
  const page = await open({ facts: released("### Added\n\n- A plan\n- A panel") });
  const notes = page.locator(".release p").nth(1);
  expect(await notes.innerText()).toBe("A plan\nA panel");
});

test("the release stands below the eight steps", async ({ open }) => {
  const page = await open({ facts: released() });
  const headings = await page.locator(".below h2").allTextContents();
  expect(headings.indexOf("Release")).toBeGreaterThan(
    headings.indexOf("The eight steps to the finished product"),
  );
});

test("a release without notes shows its name and date only", async ({ open }) => {
  const page = await open({ facts: released(""), config: { product: null } });
  const section = page
    .locator("section")
    .filter({ has: page.getByRole("heading", { name: "Release" }) });
  await expect(section.locator("p")).toHaveText(["Released on 20 September 2027"]);
});

test("the newest release is the one that shows, and a trial version never does", async ({
  open,
}) => {
  const facts = released();
  const [first] = facts.releases;
  if (!first) throw new Error("The state has no release");
  facts.releases.push(
    { ...first, name: "Version 1.1", publishedAt: "2027-10-05T08:00:00Z" },
    { ...first, name: "Version 2.0 beta", publishedAt: "2027-10-09T08:00:00Z", preRelease: true },
  );
  const page = await open({ facts });
  await expect(page.locator(".release h3")).toHaveText("Version 1.1");
  await expect(page.locator(".release time")).toHaveText("5 October 2027");
  await expect(page.locator(".release time")).toHaveAttribute("datetime", "2027-10-05");
  await expect(page.getByText("beta")).toHaveCount(0);
});

test("when nothing waits, the panel holds the release and a button that opens the product", async ({
  open,
}) => {
  const page = await open({ facts: released() });
  const panel = page.locator("section").filter({ hasText: "Nothing waits for you." });
  await expect(panel).toBeInViewport({ ratio: 1 });
  await expect(panel.getByRole("heading")).toHaveText("Version 1.0");
  await expect(panel).toHaveCSS("background-color", PAPER);
  await expect(panel).toHaveCSS("border-block-start-style", "solid");
  await expect(panel).toHaveCSS("border-block-start-color", INK);
  const button = panel.getByRole("link");
  await expect(button).toHaveText("Open the product");
  await expect(button).toHaveAttribute("href", PRODUCT);
  await expect(button).toHaveCSS("background-color", INK);
  await expect(button).toHaveCSS("color", PAPER);
});

test("with no address of the product, the page shows no link to it", async ({ open }) => {
  const page = await open({ facts: released(), config: { product: null } });
  const panel = page.locator("section").filter({ hasText: "Nothing waits for you." });
  await expect(panel.getByRole("heading")).toHaveText("Version 1.0");
  await expect(page.locator(".release h3")).toHaveText("Version 1.0");
  await expect(page.locator(".panel a, .release a")).toHaveCount(0);
});

test("the address of the product comes from the configuration", async ({ open }) => {
  const product = "https://product.example/start?from=status&to=you";
  const page = await open({ facts: released(), config: { product } });
  const links = page.getByRole("link", { name: "Open the product" });
  await expect(links).toHaveCount(2);
  await expect(links.first()).toHaveAttribute("href", product);
  await expect(links.last()).toHaveAttribute("href", product);
});

test("while a decision waits, the panel holds the decision and the release stands below", async ({
  open,
}) => {
  const page = await open({ facts: withDecisions(released(), 1) });
  const panel = page.locator(".panel");
  await expect(panel.getByRole("heading")).toHaveText("1 decision waits for you");
  await expect(panel).not.toContainText("Version 1.0");
  await expect(panel.getByRole("link")).toHaveText("Answer");
  await expect(page.locator(".release h3")).toHaveText("Version 1.0");
});

test("a name and notes that hold HTML show as plain text", async ({ open }) => {
  const hostile = `<img src=x onerror="document.title='broken'"> & more`;
  const facts = released(hostile);
  Object.assign(facts.releases[0] ?? {}, { name: hostile });
  const page = await open({ facts });
  await expect(page.locator(".panel h2")).toHaveText(hostile);
  await expect(page.locator(".release h3")).toHaveText(hostile);
  await expect(page.locator(".release p").nth(1)).toHaveText(hostile);
  await expect(page.locator("img")).toHaveCount(0);
  await expect(page).toHaveTitle(/^Status page pilot/);
});
