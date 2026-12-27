import type { Config } from "../config.ts";
import type { Decision } from "../status/decisions.ts";
import type { Status } from "../status/status.ts";
import { type Html, html } from "./html.ts";
import { releasePanel } from "./release.ts";

/** The first screen holds so many questions. With more, a list below it holds all of them. */
const ON_FIRST_SCREEN = 3;

/** The panel of the first screen: what waits for the reader, or that nothing does. */
export function waitingPanel(config: Config, { decisions, release }: Status): Html {
  const [first] = decisions;
  if (!first) {
    return release
      ? releasePanel(config, release)
      : html`<section class="panel quiet">
<h2>Nothing waits for you</h2>
</section>`;
  }
  if (decisions.length === 1) {
    return html`<section class="panel solo">
<div><h2>1 decision waits for you</h2><p>${first.question}</p></div>
${answerButton(config, first)}
</section>`;
  }
  const count = decisions.length;
  const all =
    count > ON_FIRST_SCREEN
      ? html`<p class="all"><a href="#decisions" aria-label="See all ${count} decisions">See all ${count}</a></p>
`
      : "";
  return html`<section class="panel trio">
<h2>${count} decisions wait for you</h2>
${questions(config, decisions.slice(0, ON_FIRST_SCREEN))}
${all}</section>`;
}

/** Every decision, when the first screen cannot hold them all. */
export function decisionsSection(config: Config, { decisions }: Status): Html | string {
  if (decisions.length <= ON_FIRST_SCREEN) return "";
  return html`<section class="decisions" id="decisions">
<h2>All ${decisions.length} decisions that wait for you</h2>
${questions(config, decisions)}
</section>`;
}

function questions(config: Config, decisions: Decision[]): Html {
  // Safari drops the meaning of a list without markers, and role="list" brings it back.
  return html`<ol role="list">
${decisions.map(
  (decision) => html`<li><span>${decision.question}</span>${answerButton(config, decision)}</li>
`,
)}</ol>`;
}

function answerButton({ repository }: Config, { number, question }: Decision): Html {
  // The address comes from the checked configuration and a number, and never from GitHub's text.
  const address = `https://github.com/${repository}/issues/${number}`;
  // Several buttons say "Answer", so a screen reader hears the question with each one.
  return html`<a class="go" href="${address}" aria-label="Answer: ${question}">Answer</a>`;
}
