import type { Part } from "../status/status.ts";
import { type Html, html } from "./html.ts";
import { draw, layout, ROOMY, type Room } from "./rooms.ts";
import { dayInWords } from "./words.ts";

// The depth of the plan while no parts are planned, on a laptop and on a phone, in the units of the plan.
const EMPTY = { laptop: 200, phone: 170 };

/** A part with the words that the page shows for it. */
type Shown = {
  title: string;
  text: string | null;
  state: Part["state"];
  finishedAt: string | null;
};

function shown({ title, forTheReader, state, finishedAt }: Part): Shown {
  return { title: title ?? "A part without a name", text: forTheReader, state, finishedAt };
}

/** Such as "5 of 8 parts work", with "1 is being made now, 2 come later" when that says something. */
export function partsCount(parts: Part[]): Html {
  const rest = restInWords(parts);
  return html`<div class="how">
<h2 class="count">${countInWords(parts)}</h2>
${rest ? html`<p class="next">${rest}</p>` : ""}
</div>`;
}

export function countInWords(parts: Part[]): string {
  if (parts.length === 0) return "No parts planned yet";
  const working = parts.filter((part) => part.state === "works").length;
  return `${working} of ${parts.length} ${parts.length === 1 ? "part works" : "parts work"}`;
}

function restInWords(parts: Part[]): string {
  const now = parts.filter((part) => part.state === "now").length;
  const later = parts.filter((part) => part.state === "later").length;
  return [
    now ? `${now} ${now === 1 ? "is" : "are"} being made now` : "",
    later ? `${later} ${later === 1 ? "comes" : "come"} later` : "",
  ]
    .filter(Boolean)
    .join(", ");
}

/**
 * The floor plan with a room for each part, and the places of its rooms as a style sheet.
 * The places cannot stand in `style` attributes, because the content security policy refuses them.
 * So `page.ts` writes them into one `style` element and names its hash in the policy.
 */
export function partsPlan(parts: Part[], summary: string): { plan: Html; places: Html } {
  if (parts.length === 0) return emptyPlan(summary);
  const all = parts.map(shown);
  const [laptop, phone] = [layout(all, false), layout(all, true)];
  const short = laptop.compact;
  const { type } = laptop;
  const rooms = laptop.rooms.map((room, index) => placeOf(index, room, phone.rooms[index] ?? room));
  const places = html`.plan{--h:${laptop.height};--ph:${phone.height};--fs:${type.title};--fx:${type.text};--fw:${type.state};--py:${type.padY};--px:${type.padX}}${rooms}`;
  // The drawing says nothing to a screen reader. It hears this list, in the order of the spec.
  // Safari drops the meaning of a list without markers, and role="list" brings it back.
  const plan = html`<div class="plan${short ? " many" : ""}">
${draw(laptop)}
${draw(phone)}
<ol role="list" aria-label="The parts of the product">
${all.map((part) => roomOf(part, short))}</ol>
</div>`;
  return { plan, places };
}

function placeOf(index: number, laptop: Room<Shown>, phone: Room<Shown>): Html {
  return html`
.room:nth-child(${index + 1}){--x:${laptop.x};--y:${laptop.y};--w:${laptop.w};--d:${laptop.h};--qx:${phone.x};--qy:${phone.y};--qw:${phone.w};--qd:${phone.h}}`;
}

function roomOf(part: Shown, short: boolean): Html {
  const title = html`<p class="title">${part.title}</p>`;
  const text = part.text && !short ? html`<p class="text">${part.text}</p>` : html``;
  const state = html`<p class="status">${stateInWords(part, short)}</p>`;
  // Only "Being made now" stands above its title, so that nobody reads the title as a button.
  const words = part.state === "now" ? [state, title, text] : [title, text, state];
  return html`<li class="room ${part.state}">${words}</li>
`;
}

function stateInWords({ state, finishedAt }: Shown, short: boolean): Html | string {
  if (state === "now") return short ? "Now" : "Being made now";
  if (state === "later") return short ? "Later" : "Comes later";
  return short || !finishedAt ? "Works" : html`Works since ${dayOf(finishedAt)}`;
}

/** A day that stays on one line, as the rule for the rooms counts on. */
function dayOf(time: string): Html {
  const day = time.slice(0, 10);
  return html`<time datetime="${day}">${dayInWords(day).replaceAll(" ", "\u00a0")}</time>`;
}

function emptyPlan(summary: string): { plan: Html; places: Html } {
  const outline = (phone: boolean) =>
    draw({ ...layout([], phone), height: phone ? EMPTY.phone : EMPTY.laptop });
  const plan = html`<div class="plan plot">
${outline(false)}
${outline(true)}
<div class="words">
<p class="big">${summary}</p>
<p>Step 4, Plan, names its parts.</p>
</div>
</div>`;
  return { plan, places: html`.plan{--h:${EMPTY.laptop};--ph:${EMPTY.phone}}` };
}

/** With more parts than rooms can hold sentences for: every part with its sentence. */
export function partsWithSentences(parts: Part[]): Html | string {
  if (parts.length <= ROOMY) return "";
  const rows = parts.map(shown).map(
    (
      part,
    ) => html`<li><div><p class="title">${part.title}</p>${part.text ? html`<p>${part.text}</p>` : ""}</div><p class="end">${stateInWords(part, true)}</p></li>
`,
  );
  return html`<section class="more">
<h2>What each part gives you</h2>
<ol class="list" role="list">
${rows}</ol>
</section>`;
}

export function finishedParts(parts: Part[]): Html {
  // ISO times in UTC sort as text. Two parts of the same second keep the order of the spec.
  const newestFirst = parts
    .map(shown)
    .flatMap((part) => (part.finishedAt ? [{ ...part, finishedAt: part.finishedAt }] : []))
    .toSorted((one, other) => other.finishedAt.localeCompare(one.finishedAt));
  const rows = newestFirst.map(
    (
      part,
    ) => html`<li><p class="title">${part.title}</p><p class="end">${dayOf(part.finishedAt)}</p></li>
`,
  );
  return html`<section>
<h2>Finished parts, newest first</h2>
${
  rows.length
    ? html`<ol class="list" role="list">
${rows}</ol>`
    : html`<p class="none">No part is finished yet.</p>`
}
</section>`;
}
