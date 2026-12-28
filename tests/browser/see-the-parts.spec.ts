import type { Page } from "@playwright/test";
import { WIDTHS } from "../../src/page/letters.ts";
import type { Facts } from "../../src/reading/facts.ts";
import { recorded } from "../facts/recorded.ts";
import {
  atBuild,
  atImprove,
  close,
  fewParts,
  issue,
  LONG_TITLES,
  manyParts,
  noParts,
  partsWithLongTitles,
  withParts,
} from "../facts/states.ts";
import { expect, test } from "./site.ts";

const rooms = (page: Page) =>
  page.getByRole("list", { name: "The parts of the product" }).getByRole("listitem");

const rowsUnder = (page: Page, heading: string) =>
  page
    .locator("section")
    .filter({ has: page.getByRole("heading", { name: heading }) })
    .getByRole("listitem");

test("a reader sees how many parts work, and how many are being made or come later", async ({
  open,
}) => {
  const page = await open();
  const count = page.getByRole("heading", { level: 2 }).first();
  await expect(count).toHaveText("0 of 8 parts work");
  await expect(count).toBeInViewport();
  await expect(page.getByText("1 is being made now, 7 come later")).toBeInViewport();
  await expect(rooms(page).first()).toBeInViewport();
});

test("a reader finds each part with its sentence and its state, in the order of the spec", async ({
  open,
}) => {
  const page = await open();
  await expect(rooms(page)).toHaveText([
    "Being made nowSee how far the project isEight steps, with the current one marked.",
    "See whether the project is movingOne word: Moving, Slow or Stuck.Comes later",
    "See what works and what comes nextThis plan, with a room for each part.Comes later",
    "See each decision that waits for youEach question, with a button to answer it.Comes later",
    "Open the newest releaseThe version, its date and a link.Comes later",
    "Know how fresh the facts areThe time of the last reading, and a warning when it is old.Comes later",
    "Read the page on any devicePhone, laptop or the screen in a meeting room.Comes later",
    "Set the page up for another projectOne file to change.Comes later",
  ]);
});

test("a screen reader hears the parts as one list, and nothing of the drawing", async ({
  open,
}) => {
  const page = await open({ facts: fewParts() });
  await expect(page.locator(".plan")).toMatchAriaSnapshot(`
    - list "The parts of the product":
      - listitem:
        - paragraph: See how far the project is
        - paragraph: Eight steps, with the current one marked.
        - paragraph:
          - text: Works since
          - time: 1 September 2027
      - listitem:
        - paragraph: Being made now
        - paragraph: See whether the project is moving
      - listitem:
        - paragraph: See what works and what comes next
        - paragraph: This plan, with a room for each part.
        - paragraph: Comes later
  `);
  await expect(page.locator(".plan").getByRole("img")).toHaveCount(0);
});

const part = (state: "works" | "now" | "later") => ({ title: "Open the newest release", state });
const counts: [works: number, now: number, later: number, count: string, rest: string | null][] = [
  [0, 0, 1, "0 of 1 part works", "1 comes later"],
  [0, 1, 0, "0 of 1 part works", "1 is being made now"],
  [1, 0, 0, "1 of 1 part works", null],
  [1, 1, 1, "1 of 3 parts work", "1 is being made now, 1 comes later"],
  [0, 2, 3, "0 of 5 parts work", "2 are being made now, 3 come later"],
  [2, 0, 2, "2 of 4 parts work", "2 come later"],
  [5, 1, 0, "5 of 6 parts work", "1 is being made now"],
];

for (const [works, now, later, count, rest] of counts) {
  test(`${works} parts that work, ${now} being made and ${later} later read "${count}"`, async ({
    open,
  }) => {
    const states = [["works", works] as const, ["now", now] as const, ["later", later] as const];
    const parts = states.flatMap(([state, times]) =>
      Array.from({ length: times }, () => part(state)),
    );
    const page = await open({ facts: withParts(atBuild(), parts) });
    await expect(page.locator(".count")).toHaveText(count);
    await expect(page.locator(".next")).toHaveText(rest ? [rest] : []);
  });
}

test("the count is the largest text on the page", async ({ open }) => {
  for (const facts of [recorded(), fewParts(), noParts()]) {
    const page = await open({ facts });
    const largest = await page.evaluate(`(() => {
      const size = (text) => parseFloat(getComputedStyle(text).fontSize);
      const texts = [...document.querySelectorAll("h1, h2, h3, p")];
      return texts.filter((text) => texts.every((other) => other === text || size(other) < size(text))).map((text) => text.className);
    })()`);
    expect(largest).toEqual(["count"]);
  }
});

test("the facts stand under the plan on a laptop and above it on a phone, also when there are three", async ({
  open,
}, { project }) => {
  const page = await open();
  const top = async (name: string) => (await page.locator(name).boundingBox())?.y ?? Number.NaN;
  const inOrder = async (names: string[]) => {
    const tops = await Promise.all(names.map(top));
    expect(tops, names.join(", ")).toEqual(tops.toSorted((one, other) => one - other));
    expect(new Set(tops).size).toBe(names.length);
  };
  const phone = project.name === "phone";
  await inOrder(phone ? ["header", ".facts", ".plan"] : ["header", ".plan", ".facts"]);

  // The sections that stand beside the step, and the time of the reading.
  await page.evaluate(`(() => {
    const add = (name, kind, place, where) => {
      const section = document.createElement(kind);
      section.className = name;
      section.innerHTML = "<h2>Moving</h2>";
      document.querySelector(place).insertAdjacentElement(where, section);
    };
    add("fact movement", "section", ".facts", "afterbegin");
    add("panel", "section", ".facts", "beforeend");
    add("read-at", "p", ".screen", "beforeend");
  })()`);
  const [movement, step] = [await top(".movement"), await top(".fact:not(.movement)")];
  expect(Math.abs(movement - step)).toBeLessThan(1);
  if (phone) await inOrder(["header", ".movement", ".panel", ".plan", ".read-at"]);
  else {
    await inOrder(["header", ".plan", ".facts", ".read-at"]);
    // The three stand on one baseline, and the heading of this panel has another size.
    expect(Math.abs((await top(".panel")) - step)).toBeLessThan(10);
  }
});

test("before the spec has tickets, the page says that no parts are planned and which step plans them", async ({
  open,
}) => {
  const page = await open({ facts: noParts() });
  await expect(page.getByRole("heading", { name: "No parts planned yet" })).toBeInViewport();
  const plan = page.locator(".plan");
  await expect(plan.getByRole("paragraph")).toHaveText([
    "A page that shows where a software project stands.",
    "Step 4, Plan, names its parts.",
  ]);
  await expect(plan).toBeInViewport();
  await expect(page.getByText("A page that shows where a software project stands.")).toHaveCount(1);
  await expect(rooms(page)).toHaveCount(0);
  await expect(page.getByText("No part is finished yet.")).toBeVisible();
});

test("when every part works, each room says since when, and nothing is said about the rest", async ({
  open,
}) => {
  const page = await open({ facts: atImprove() });
  await expect(page.locator(".count")).toHaveText("8 of 8 parts work");
  await expect(page.locator(".next")).toHaveCount(0);
  await expect(rooms(page)).toHaveCount(8);
  await expect(rooms(page).filter({ hasText: "Works since 16 September 2027" })).toHaveCount(7);
  await expect(rooms(page).last()).toHaveText(
    "Set the page up for another projectOne file to change.Works since 18 September 2027",
  );
});

test("the finished parts stand below the first screen with their days, the newest first", async ({
  open,
}) => {
  const facts = recorded();
  close(issue(facts, 12), "2026-12-27T09:00:00Z");
  close(issue(facts, 15), "2026-12-28T16:00:00Z");
  close(issue(facts, 17), "2026-12-28T16:00:01Z");
  close(issue(facts, 14), "2026-12-28T23:59:59Z");
  close(issue(facts, 13), "2026-12-27T08:00:00Z");
  const page = await open({ facts });
  await expect(rowsUnder(page, "Finished parts, newest first")).toHaveText([
    "See what works and what comes next28 December 2026",
    "Know how fresh the facts are28 December 2026",
    "See each decision that waits for you28 December 2026",
    "See how far the project is27 December 2026",
    "See whether the project is moving27 December 2026",
  ]);
  await expect(page.getByText("No part is finished yet.")).toHaveCount(0);
});

test("a project with no finished part says so in the place of the list", async ({ open }) => {
  const page = await open();
  await expect(rowsUnder(page, "Finished parts, newest first")).toHaveCount(0);
  await expect(page.getByText("No part is finished yet.")).toBeVisible();
});

test("with more than 12 parts, a room holds its title and a short state, and a list below gives the sentences", async ({
  open,
}) => {
  const page = await open({ facts: manyParts() });
  await expect(page.locator(".count")).toHaveText("14 of 23 parts work");
  await expect(page.locator(".next")).toHaveText("1 is being made now, 8 come later");
  await expect(rooms(page)).toHaveCount(23);
  await expect(rooms(page).nth(1)).toHaveText("See whether the project is movingWorks");
  await expect(rooms(page).nth(12)).toHaveText("NowOpen the newest release");
  await expect(rooms(page).nth(18)).toHaveText(`${LONG_TITLES[1]}Later`);
  const rows = rowsUnder(page, "What each part gives you");
  await expect(rows).toHaveCount(23);
  await expect(rows.nth(1)).toHaveText(
    "See whether the project is movingOne word: Moving, Slow or Stuck.Works",
  );
  await expect(rows.nth(12)).toHaveText(
    "Open the newest releaseThe version, its date and a link.Now",
  );
  await expect(rows.nth(22)).toHaveText(
    "Read the page on any devicePhone, laptop or the screen in a meeting room.Later",
  );
});

test("with 12 parts, every room still holds its sentence, and no list repeats them", async ({
  open,
}) => {
  const page = await open({ facts: partsWithLongTitles(12) });
  await expect(rooms(page).nth(11)).toHaveText(
    `${LONG_TITLES[1]}Each question, with a button to answer it.Comes later`,
  );
  await expect(page.getByRole("heading", { name: "What each part gives you" })).toHaveCount(0);
});

test("a part without a sentence shows its title and its state alone", async ({ open }) => {
  const page = await open({ facts: fewParts() });
  await expect(rooms(page)).toHaveText([
    "See how far the project isEight steps, with the current one marked.Works since 1 September 2027",
    "Being made nowSee whether the project is moving",
    "See what works and what comes nextThis plan, with a room for each part.Comes later",
  ]);
});

test("a part that an outsider wrote counts, and the page does not show its words", async ({
  open,
}) => {
  const facts = recorded();
  Object.assign(issue(facts, 13), { byBuilder: false, title: null, forTheReader: null });
  const page = await open({ facts });
  await expect(page.locator(".count")).toHaveText("0 of 8 parts work");
  await expect(rooms(page).nth(1)).toHaveText("A part without a nameComes later");
});

test("a title of a part that holds HTML shows as plain text, in the plan and in both lists", async ({
  open,
}) => {
  const title = `<img src=x onerror="document.title='broken'"> & more`;
  const facts = manyParts();
  Object.assign(issue(facts, 100), { title, forTheReader: "<b>bold</b>" });
  const page = await open({ facts });
  await expect(page.getByText(title)).toHaveCount(3);
  await expect(page.getByText("<b>bold</b>")).toHaveCount(1);
  await expect(page.locator("img, b")).toHaveCount(0);
  await expect(page).toHaveTitle(/^Status page pilot/);
});

// A phone held upright, the phone and the laptop of the design, a tablet, and a meeting screen.
const SCREENS = [
  [320, 568],
  [390, 844],
  [768, 1024],
  [1280, 800],
  [1920, 1080],
] as const;

/** Every text that comes nearer than 4 pixels to the wall of its room, or that leaves the first screen. */
const OUTSIDE = `(() => {
  const found = [];
  const page = document.documentElement;
  if (page.scrollWidth > page.clientWidth) found.push("the page scrolls sideways");
  const boxOf = (text) => {
    const words = document.createRange();
    words.selectNodeContents(text);
    return words.getBoundingClientRect();
  };
  const screen = document.querySelector(".screen").getBoundingClientRect();
  for (const text of document.querySelectorAll(".screen :is(h1, h2, p)")) {
    const box = boxOf(text);
    if (box.left < screen.left - 0.5 || box.right > screen.right + 0.5) found.push(text.textContent);
  }
  for (const room of document.querySelectorAll(".room, .plot")) {
    const walls = room.getBoundingClientRect();
    const texts = [...room.querySelectorAll("p")];
    for (const [index, text] of texts.entries()) {
      const box = boxOf(text);
      const near = Math.min(box.left - walls.left, walls.right - box.right, box.top - walls.top, walls.bottom - box.bottom);
      const over = texts.slice(index + 1).some((next) => {
        const other = boxOf(next);
        return other.top < box.bottom - 0.5 && other.left < box.right - 0.5 && box.left < other.right - 0.5 && box.top < other.bottom - 0.5;
      });
      if (near < 4 || over) found.push(text.textContent + (over ? " (under the next text)" : ""));
    }
  }
  return found;
})()`;

async function expectEveryTextInItsRoom(page: Page, state: string) {
  for (const [width, height] of SCREENS) {
    await page.setViewportSize({ width, height });
    expect(await page.evaluate(OUTSIDE), `${state} at ${width} pixels`).toEqual([]);
  }
}

const states: [name: string, facts: () => Facts][] = [
  ["the recorded project", recorded],
  ["no parts", noParts],
  ["every part works", atImprove],
  ["23 parts", manyParts],
  ["3 parts", fewParts],
];

for (const [name, facts] of states) {
  test(`with ${name}, no text leaves its room on any screen`, async ({ open }) => {
    await expectEveryTextInItsRoom(await open({ facts: facts() }), name);
  });
}

test("1 to 30 parts with titles of 70 letters fit, on any screen", async ({ open }, {
  project,
}) => {
  // The test sets its own widths, so one run of it is enough.
  test.skip(project.name !== "laptop");
  test.slow();
  expect(LONG_TITLES.map((title) => title.length)).toEqual([70, 70]);
  for (let count = 1; count <= 30; count++) {
    const page = await open({ facts: partsWithLongTitles(count) });
    await expect(rooms(page)).toHaveCount(count);
    await expectEveryTextInItsRoom(page, `${count} parts`);
  }
});

test("the rule for the rooms counts with the real widths of the letters", async ({ open }) => {
  const page = await open();
  // When the typeface changes, this test shows the new numbers for src/page/letters.ts.
  const measured = await page.evaluate(`(async () => {
    const weights = [400, 600, 650];
    await Promise.all(weights.map((weight) => document.fonts.load(weight + ' 100px "Sofia Sans"', "a\u0101")));
    const pen = document.createElement("canvas").getContext("2d");
    return ${JSON.stringify(WIDTHS.map(([first, widths]) => [first, widths.length]))}.map(([first, count]) => [
      first,
      Array.from({ length: count }, (_, index) =>
        Math.max(...weights.map((weight) => {
          pen.font = weight + ' 1000px "Sofia Sans"';
          return Math.round(pen.measureText(String.fromCodePoint(first + index)).width);
        })),
      ),
    ]);
  })()`);
  expect(measured).toEqual(WIDTHS);
});
