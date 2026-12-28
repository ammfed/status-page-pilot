import { createHash } from "node:crypto";
import type { Config } from "../config.ts";
import type { Status } from "../status/status.ts";
import { decisionsSection, waitingPanel } from "./decisions.ts";
import { footOf } from "./foot.ts";
import { html } from "./html.ts";
import { movementFact } from "./movement.ts";
import { countInWords, finishedParts, partsCount, partsPlan, partsWithSentences } from "./parts.ts";
import { oldFactsNote, readAtLine } from "./reading.ts";
import { releaseSection } from "./release.ts";
import { currentStep, stepsSection } from "./steps.ts";

/** The policy lets in the page's own files, and the one `style` element whose text has this hash. */
function policyFor(style: string): string {
  const hash = createHash("sha256").update(style).digest("base64");
  return `default-src 'none'; style-src 'self' 'sha256-${hash}'; font-src 'self'; img-src 'self'; script-src 'self'; base-uri 'none'; form-action 'none'`;
}

/** The whole page. Its links to its own files are relative, because it is served from two paths. */
export function pageOf(config: Config, status: Status): string {
  const { name, summary } = config;
  const step = currentStep(status);
  const { parts } = status;
  const { plan, places } = partsPlan(parts, summary);
  return html`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${policyFor(places.markup)}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${name}: ${countInWords(parts)}</title>
<meta name="description" content="${summary}">
<link rel="icon" href="icon.svg" type="image/svg+xml">
<link rel="stylesheet" href="styles.css">
<style>${places}</style>
<script src="age.js" defer></script>
</head>
<body>
<main>
<div class="screen">
<header>
${oldFactsNote(status)}
<div class="who">
<h1>${name}</h1>
${parts.length ? html`<p>${summary}</p>` : ""}
</div>
${partsCount(parts)}
</header>
<div class="facts">
${movementFact(status)}
<section class="fact">
<h2>${step.title}</h2>
<p>${step.line}</p>
</section>
${waitingPanel(config, status)}
</div>
${plan}
${readAtLine(status)}
</div>
<div class="below">
${partsWithSentences(parts)}
${decisionsSection(config, status)}
${stepsSection(status)}
<div class="two">
${finishedParts(parts)}
${releaseSection(config, status)}
</div>
${footOf(config, status)}
</div>
</main>
</body>
</html>
`.markup;
}
