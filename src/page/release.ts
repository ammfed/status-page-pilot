import type { Config } from "../config.ts";
import type { Release } from "../status/release.ts";
import type { Status } from "../status/status.ts";
import { type Html, html } from "./html.ts";
import { dayInWords } from "./words.ts";

/** The panel of the first screen when nothing waits and the product is released. */
export function releasePanel({ product }: Config, { name }: Release): Html {
  const button = product ? html`<a class="go" href="${product}">Open the product</a>` : "";
  return html`<section class="panel quiet solo">
<div><h2>${name}</h2><p>Nothing waits for you.</p></div>
${button}
</section>`;
}

export function releaseSection({ product }: Config, { release }: Status): Html {
  if (!release) {
    return html`<section class="release">
<h2>Release</h2>
<p>No release yet. The first one comes at step 7, Ship.</p>
</section>`;
  }
  const { name, publishedOn, notes } = release;
  return html`<section class="release">
<h2>Release</h2>
<h3>${name}</h3>
<p class="day">Released on <time datetime="${publishedOn}">${dayInWords(publishedOn)}</time></p>
${notes ? html`<p class="notes">${notes}</p>` : ""}
${product ? html`<p><a href="${product}">Open the product</a></p>` : ""}
</section>`;
}
