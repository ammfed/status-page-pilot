import type { Status } from "../status/status.ts";
import { type Html, html } from "./html.ts";
import { timeInWords } from "./words.ts";

/** Such as "Facts read: 28 December 2026 at 14:15 UTC". */
export function readAtLine({ readAt }: Status): Html {
  return html`<p class="read-at">Facts read: ${timeOf(readAt)}</p>`;
}

/** The finished page hides this note, and `age.js` shows it by the reader's clock. */
export function oldFactsNote({ readAt }: Status): Html {
  return html`<p class="old" hidden><strong>These facts are more than 24 hours old.</strong> They were read on ${timeOf(readAt)}.</p>`;
}

function timeOf(readAt: string): Html {
  return html`<time datetime="${readAt}">${timeInWords(readAt)}</time>`;
}
