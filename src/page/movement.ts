import type { Status } from "../status/status.ts";
import { type Html, html } from "./html.ts";
import { dayInWords } from "./words.ts";

const WORDS = { moving: "Moving", slow: "Slow", stuck: "Stuck" };

/** The word with the day of the last finished piece of work. The list of finished parts holds the titles. */
export function movementFact({ movement }: Status): Html {
  if (!movement) {
    return html`<section class="fact movement">
<h2>No piece of work finished yet</h2>
</section>`;
  }
  const { word, last } = movement;
  const { finishedOn } = last;
  return html`<section class="fact movement ${word}">
<h2><span>${WORDS[word]}</span></h2>
<p>${last.isPart ? "Last part" : "Last piece of work"} finished on <time datetime="${finishedOn}">${dayInWords(finishedOn)}</time></p>
</section>`;
}
