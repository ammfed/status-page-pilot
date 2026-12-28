import type { Config } from "../config.ts";
import type { Status } from "../status/status.ts";
import { type Html, html } from "./html.ts";
import { factsRead } from "./reading.ts";

/** The end of the page: the time of the reading once more, and the way to the project on GitHub. */
export function footOf({ repository }: Config, status: Status): Html {
  return html`<footer class="foot">
<p>${factsRead(status)}</p>
<p><a href="https://github.com/${repository}">For builders: this project on GitHub</a></p>
</footer>`;
}
