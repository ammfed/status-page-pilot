import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test as base, type Page } from "@playwright/test";
import { writeSite } from "../../src/build.ts";
import type { Config } from "../../src/config.ts";
import type { Facts } from "../../src/reading/facts.ts";
import { recorded, repository } from "../facts/recorded.ts";
import {
  atImprove,
  fewParts,
  manyParts,
  noParts,
  READ_AT,
  reopen,
  withDecisions,
} from "../facts/states.ts";

export const PRODUCTION = "https://site.example/status-page-pilot/";
export const STAGING = `${PRODUCTION}staging/`;

export const config: Config = {
  repository,
  name: "Status page pilot",
  summary: "A page that shows where a software project stands.",
  product: "https://product.example/",
};

export type Site = {
  facts?: Facts;
  config?: Partial<Config>;
  address?: string;
  readAt?: string;
  /** The time on the reader's clock when the page opens. The same as `readAt` when left out. */
  openedAt?: string;
};

// The widest first screen: the word Stuck, and the note for old facts.
export const TROUBLE = { readAt: "2027-10-10T08:00:00Z", openedAt: "2027-10-12T08:00:00Z" };

function nothingFinished(): Facts {
  const facts = recorded();
  for (const each of facts.issues) reopen(each);
  return facts;
}

/** Each state of the page that `docs/design.md` names. */
export const STATES: [state: string, site: () => Site][] = [
  ["nothing waits and there is no release", () => ({})],
  ["one decision waits", () => ({ facts: withDecisions(recorded(), 1) })],
  ["five decisions wait and there is a release", () => ({ facts: withDecisions(atImprove(), 5) })],
  ["every part works, nothing waits and there is a release", () => ({ facts: atImprove() })],
  ["the project is slow", () => ({ readAt: "2027-01-04T00:00:00Z" })],
  ["the project is stuck and the facts are old", () => TROUBLE],
  ["nothing is finished yet", () => ({ facts: nothingFinished() })],
  ["no parts are planned", () => ({ facts: noParts() })],
  ["there are 23 parts", () => ({ facts: manyParts() })],
  ["there are 3 parts", () => ({ facts: fewParts() })],
];

/** `open` builds the page from facts with the real program and opens it as the host serves it. */
export const test = base.extend<{ open: (site?: Site) => Promise<Page> }>({
  open: async ({ page }, use) => {
    const folder = await mkdtemp(join(tmpdir(), "site-"));
    await use(async (site = {}) => {
      const {
        facts = recorded(),
        address = PRODUCTION,
        readAt = READ_AT,
        openedAt = readAt,
      } = site;
      await writeSite(folder, { ...config, ...site.config }, facts, readAt);
      // Before the page opens, as the documentation of Playwright asks. Time runs on from there.
      await page.clock.install({ time: new Date(openedAt) });
      await page.route("**/*", (route) => {
        const url = route.request().url();
        if (!url.startsWith(address)) return route.abort();
        return route.fulfill({ path: join(folder, url.slice(address.length) || "index.html") });
      });
      await page.goto(address);
      // The typeface can arrive after the first paint, and text in a stand-in typeface is wider.
      await page.evaluate(`document.fonts.load('1rem "Sofia Sans"', document.body.innerText)`);
      return page;
    });
    await rm(folder, { recursive: true });
  },
});

type Reached = {
  name: string;
  outline: string;
  width: number;
  height: number;
  top: number;
  left: number;
};

/** Walks through the whole page with the Tab key, and tells what it reached inside `within`. */
export async function focusOrder(page: Page, within: string): Promise<Reached[]> {
  const reached: Reached[] = [];
  const stops = await page.locator("a, button, [tabindex]").count();
  for (let stop = 0; stop < stops; stop++) {
    await page.keyboard.press("Tab");
    const at = await page.evaluate(`{
      const { activeElement: element, scrollingElement: scroll } = document;
      const { width, height, top, left } = element.getBoundingClientRect();
      const { outlineColor, outlineStyle, outlineWidth } = getComputedStyle(element);
      element.closest(${JSON.stringify(within)}) && {
        name: element.ariaLabel ?? element.textContent,
        outline: [outlineColor, outlineStyle, outlineWidth].join(" "),
        width,
        height,
        top: top + scroll.scrollTop,
        left,
      };
    }`);
    if (at) reached.push(at as Reached);
  }
  return reached;
}

export { expect } from "@playwright/test";
