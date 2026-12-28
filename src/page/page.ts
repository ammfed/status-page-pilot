import type { Config } from "../config.ts";
import type { Status } from "../status/status.ts";
import { decisionsSection, waitingPanel } from "./decisions.ts";
import { html } from "./html.ts";
import { movementFact } from "./movement.ts";
import { oldFactsNote, readAtLine } from "./reading.ts";
import { releaseSection } from "./release.ts";
import { currentStep, stepsSection } from "./steps.ts";

const POLICY =
  "default-src 'none'; style-src 'self'; font-src 'self'; img-src 'self'; script-src 'self'; base-uri 'none'; form-action 'none'";

/** The whole page. Its links to its own files are relative, because it is served from two paths. */
export function pageOf(config: Config, status: Status): string {
  const { name, summary } = config;
  const step = currentStep(status);
  return html`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${POLICY}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${name} (${step.title})</title>
<meta name="description" content="${summary}">
<link rel="icon" href="icon.svg" type="image/svg+xml">
<link rel="stylesheet" href="styles.css">
<script src="age.js" defer></script>
</head>
<body>
<main>
<div class="screen">
<header>
${oldFactsNote(status)}
<h1>${name}</h1>
<p>${summary}</p>
</header>
${movementFact(status)}
<section class="fact">
<h2>${step.title}</h2>
<p>${step.line}</p>
</section>
${waitingPanel(config, status)}
${readAtLine(status)}
</div>
<div class="below">
${decisionsSection(config, status)}
${stepsSection(status)}
${releaseSection(config, status)}
</div>
</main>
</body>
</html>
`.markup;
}
