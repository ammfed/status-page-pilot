import { recorded } from "../facts/recorded.ts";
import { atImprove, decision, issue, QUESTIONS, withDecisions } from "../facts/states.ts";
import { config, expect, focusOrder, type Site, test } from "./site.ts";

const ISSUES = `https://github.com/${config.repository}/issues/`;
const INK = "rgb(14, 27, 55)";
const PAPER = "rgb(255, 255, 255)";
const WORKS = "rgb(26, 68, 172)";

const [FIRST = "", SECOND = "", THIRD = "", FOURTH = "", FIFTH = ""] = QUESTIONS;
const answer = (question: string) => `Answer: ${question}`;

test("with one decision, a reader sees the question and a button that opens it", async ({
  open,
}) => {
  const page = await open({ facts: withDecisions(recorded(), 1) });
  const heading = page.getByRole("heading", { name: "1 decision waits for you" });
  const panel = page.locator("section").filter({ has: heading });
  await expect(panel).toBeInViewport({ ratio: 1 });
  await expect(panel).toContainText(FIRST);
  await expect(panel).toHaveCSS("background-color", INK);
  await expect(panel).toHaveCSS("color", PAPER);
  const button = panel.getByRole("link");
  await expect(button).toHaveText("Answer");
  await expect(button).toHaveAccessibleName(answer(FIRST));
  await expect(button).toHaveAttribute("href", `${ISSUES}40`);
  await expect(button).toHaveCSS("background-color", PAPER);
  await expect(button).toHaveCSS("color", INK);
});

for (const count of [2, 3]) {
  test(`with ${count} decisions, each question has its own button`, async ({ open }) => {
    const page = await open({ facts: withDecisions(recorded(), count) });
    const heading = page.getByRole("heading", { name: `${count} decisions wait for you` });
    const panel = page.locator("section").filter({ has: heading });
    await expect(panel).toBeInViewport({ ratio: 1 });
    const questions = QUESTIONS.slice(0, count);
    await expect(panel.getByRole("listitem")).toHaveText(questions.map((each) => `${each}Answer`));
    const buttons = panel.getByRole("link");
    await expect(buttons).toHaveText(questions.map(() => "Answer"));
    for (const [index, question] of questions.entries()) {
      await expect(buttons.nth(index)).toHaveAccessibleName(answer(question));
      await expect(buttons.nth(index)).toHaveAttribute("href", `${ISSUES}${40 + index}`);
    }
    await expect(page.getByRole("heading", { name: /^All/ })).toHaveCount(0);
  });
}

test("with five decisions, the first screen shows three and leads to a list of all", async ({
  open,
}) => {
  const page = await open({ facts: withDecisions(recorded(), 5) });
  const heading = page.getByRole("heading", { name: "5 decisions wait for you" });
  const panel = page.locator("section").filter({ has: heading });
  await expect(panel).toBeInViewport({ ratio: 1 });
  await expect(panel.getByRole("listitem")).toHaveText(
    [FIRST, SECOND, THIRD].map((each) => `${each}Answer`),
  );

  const all = page.getByRole("heading", { name: "All 5 decisions that wait for you" });
  const list = page.locator("section").filter({ has: all });
  await expect(list.getByRole("listitem")).toHaveText(QUESTIONS.map((each) => `${each}Answer`));
  for (const [index, question] of QUESTIONS.entries()) {
    const button = list.getByRole("link", { name: answer(question) });
    await expect(button).toHaveAttribute("href", `${ISSUES}${40 + index}`);
    await expect(button).toHaveCSS("background-color", INK);
    await expect(button).toHaveCSS("color", PAPER);
  }

  const more = panel.getByRole("link", { name: "See all 5 decisions" });
  await expect(more).toHaveText("See all 5");
  await more.click();
  await expect(page.locator(":target").getByRole("heading")).toHaveText(await all.innerText());
  await expect(all).toBeInViewport();
});

test("on a narrow phone the button goes under a text that has no space beside it", async ({
  open,
}) => {
  const page = await open({ facts: atImprove() });
  await page.setViewportSize({ width: 320, height: 568 });
  const version = await page.locator(".panel h2").boundingBox();
  const button = await page.locator(".panel .go").boundingBox();
  if (!version || !button) throw new Error("The version and the button must both be on the page");
  expect(version.height).toBeLessThan(30);
  expect(button.y).toBeGreaterThan(version.y + version.height);
});

test("the decision that waits longest stands first", async ({ open }) => {
  const facts = recorded();
  facts.issues.push(
    decision(40, "Asked second", "2027-10-02T08:00:00Z"),
    decision(41, "Asked first", "2027-10-01T08:00:00Z"),
  );
  const page = await open({ facts });
  await expect(page.locator(".panel").getByRole("listitem")).toHaveText([
    "Asked firstAnswer",
    "Asked secondAnswer",
  ]);
});

test("with no decision, the page says that nothing waits and shows no button", async ({ open }) => {
  const page = await open();
  const heading = page.getByRole("heading", { name: "Nothing waits for you" });
  const panel = page.locator("section").filter({ has: heading });
  await expect(panel).toBeInViewport({ ratio: 1 });
  await expect(panel).toHaveCSS("background-color", PAPER);
  await expect(panel).toHaveCSS("color", INK);
  await expect(panel).toHaveCSS("border-block-start-style", "solid");
  await expect(panel).toHaveCSS("border-block-start-color", INK);
  await expect(panel.getByRole("link")).toHaveCount(0);
  await expect(page.getByText("Answer", { exact: true })).toHaveCount(0);
});

test("the panel stands directly after the step, in the same place of the page", async ({
  open,
}) => {
  const page = await open({ facts: withDecisions(recorded(), 1) });
  const before = page.locator(".panel").locator("xpath=preceding-sibling::*[1]");
  await expect(before.getByRole("heading")).toHaveText("Step 3 of 8: Prototype");
});

test("a button leads to the issue with that number in the configured project, whatever GitHub's text says", async ({
  open,
}) => {
  const facts = withDecisions(recorded(), 5);
  for (const each of facts.issues) each.link = "javascript:document.title='broken'";
  const page = await open({ facts, config: { repository: "somebody/another-project" } });
  const links = await page
    .getByRole("link", { name: /^Answer/ })
    .evaluateAll((all) => all.map((each) => each.getAttribute("href")));
  const numbers = [40, 41, 42, 40, 41, 42, 43, 44];
  expect(links).toEqual(
    numbers.map((number) => `https://github.com/somebody/another-project/issues/${number}`),
  );
});

test("an outsider's issue with the label shows no question", async ({ open }) => {
  const facts = withDecisions(recorded(), 1);
  Object.assign(issue(facts, 40), { byBuilder: false, title: null });
  const page = await open({ facts });
  await expect(page.getByRole("heading", { name: "Nothing waits for you" })).toBeVisible();
  await expect(page.getByRole("link", { name: /^Answer/ })).toHaveCount(0);
});

test("a question that holds HTML shows as plain text, in the button's name too", async ({
  open,
}) => {
  const question = `<img src=x onerror="document.title='broken'"> & "more"`;
  const facts = recorded();
  facts.issues.push(decision(40, question, "2027-10-01T08:00:00Z"));
  const page = await open({ facts });
  await expect(page.locator(".panel p")).toHaveText(question);
  await expect(page.locator(".panel").getByRole("link")).toHaveAccessibleName(answer(question));
  await expect(page.locator("img")).toHaveCount(0);
  await expect(page).toHaveTitle(/^Status page pilot/);
});

const product = "Open the product";
const five = [FIRST, SECOND, THIRD, FOURTH, FIFTH].map(answer);

const orders: [state: string, site: () => Site, links: string[]][] = [
  ["nothing waits and there is no release", () => ({}), []],
  ["one decision waits", () => ({ facts: withDecisions(recorded(), 1) }), [answer(FIRST)]],
  [
    "two decisions wait",
    () => ({ facts: withDecisions(recorded(), 2) }),
    [answer(FIRST), answer(SECOND)],
  ],
  [
    "three decisions wait",
    () => ({ facts: withDecisions(recorded(), 3) }),
    [answer(FIRST), answer(SECOND), answer(THIRD)],
  ],
  [
    "five decisions wait",
    () => ({ facts: withDecisions(recorded(), 5) }),
    [answer(FIRST), answer(SECOND), answer(THIRD), "See all 5 decisions", ...five],
  ],
  [
    "five decisions wait and there is a release",
    () => ({ facts: withDecisions(atImprove(), 5) }),
    [answer(FIRST), answer(SECOND), answer(THIRD), "See all 5 decisions", ...five, product],
  ],
  [
    "five decisions wait and the product has no address",
    () => ({ facts: withDecisions(atImprove(), 5), config: { product: null } }),
    [answer(FIRST), answer(SECOND), answer(THIRD), "See all 5 decisions", ...five],
  ],
  ["nothing waits and there is a release", () => ({ facts: atImprove() }), [product, product]],
  [
    "nothing waits, there is a release and the product has no address",
    () => ({ facts: atImprove(), config: { product: null } }),
    [],
  ],
];

for (const [state, site, links] of orders) {
  test(`the keyboard reaches each link in reading order when ${state}`, async ({ open }) => {
    const page = await open(site());
    const reached = await focusOrder(page, ".panel, .decisions, .release");
    expect(reached.map((link) => link.name)).toEqual(links);
    for (const [index, link] of reached.entries()) {
      // The panel holds at most three buttons, and the list below it stands on the ground.
      const onInk = link.name.startsWith("Answer") ? index < 3 : link.name.startsWith("See all");
      expect(link.outline, link.name).toBe(`${onInk ? PAPER : WORKS} solid 3px`);
      expect(Math.min(link.width, link.height), `the target of ${link.name}`).toBeGreaterThan(24);
      const before = reached[index - 1];
      if (before) expect(link.top, `${link.name} stands lower`).toBeGreaterThan(before.top);
    }
  });
}
