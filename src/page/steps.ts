import type { Status, Step } from "../status/status.ts";
import { type Html, html } from "./html.ts";
import { dayInWords } from "./words.ts";

const STEPS = [
  { name: "Set up", line: "The team gets its workspace ready." },
  { name: "Research", line: "The team writes down the problem to solve." },
  { name: "Prototype", line: "The team tries ideas and chooses the look." },
  { name: "Plan", line: "The team splits the work into parts." },
  { name: "Build", line: "The team makes the parts, one by one." },
  { name: "Test", line: "The team checks that everything works." },
  { name: "Ship", line: "The product goes live." },
  { name: "Improve", line: "The team learns and makes it better." },
];

/** Such as "Step 3 of 8: Prototype", with the line of that step. */
export function currentStep(status: Status): { title: string; line: string } {
  const now = status.steps.findIndex((step) => step.state === "now");
  const { name, line } = STEPS[now] ?? { name: "", line: "" };
  // "Step 3 of 8:" stays on one line, and the name may go to the next.
  return { title: `Step\u00a0${now + 1}\u00a0of\u00a0${STEPS.length}: ${name}`, line };
}

export function stepsSection(status: Status): Html {
  // Safari drops the meaning of a list without markers, and role="list" brings it back.
  return html`<section>
<h2>The eight steps to the finished product</h2>
<ol class="steps" role="list">
${status.steps.map(stepItem)}</ol>
</section>`;
}

function stepItem(step: Step, index: number): Html {
  const { name, line } = STEPS[index] ?? { name: "", line: "" };
  const current = step.state === "now" ? html` aria-current="step"` : "";
  return html`<li class="${step.state}"${current}><h3>${index + 1}. ${name}</h3><p class="state">${stateInWords(step)}</p><p>${line}</p></li>
`;
}

function stateInWords({ state, finishedOn }: Step): Html | string {
  if (state === "now") return "Being done now";
  if (state === "later") return "Comes later";
  if (!finishedOn) return "Finished";
  return html`Finished on <time datetime="${finishedOn}">${dayInWords(finishedOn)}</time>`;
}
