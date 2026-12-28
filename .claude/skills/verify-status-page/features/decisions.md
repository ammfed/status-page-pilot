# See each decision that waits for you

The reader sees how many decisions wait for a stakeholder, each question, and a button "Answer" that opens the issue on GitHub. When nothing waits, the panel says so, or it shows the newest release.

## Sub-features

- `decisions.count`: the panel says "N decisions wait for you", "1 decision waits for you" or "Nothing waits for you".
- `decisions.links`: each button "Answer" opens the issue of its question, the one that waits longest first.
- `decisions.all`: with more than three, the panel shows three and the link "See all N", and a list below shows all.
- `decisions.release`: when nothing waits and a release exists, the panel shows the release.

## How to get to it (user POV)

- The first screen, the panel at the end of the row of facts on a laptop, and above the plan on a phone.

## Driving it with verify.mjs

Preconditions: the baseline of `README.md`.

- Compare the panel: `node .claude/skills/verify-status-page/verify.mjs <address> --only decisions`. The row `decisions` says pass and names the heading of the panel and the issues.

## Gotchas

- A decision is an open issue that a builder wrote, with the label `ready-for-human` or `acceptance`. An issue of an outsider with such a label is none.
- Do not open a made-up decision on the real repository to see the panel. `tests/browser/answer-a-decision.spec.ts` covers one, three and five decisions.
- The open acceptance issue of the Test phase is a real decision, so the deployed page shows the panel in that phase.
