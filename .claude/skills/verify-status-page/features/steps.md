# See how far the project is

The reader sees the eight steps from set-up to improvement, which of them are finished, and which one the project is in now. The first screen says it in one line, such as "Step 5 of 8: Build".

## Sub-features

- `steps.eight`: the list "The eight steps to the finished product" has eight steps.
- `steps.order`: finished steps come first, then the current one, then the later ones.
- `steps.current`: the line on the first screen names the step that the list marks as current.
- `steps.signs`: the page is not past Build while a part is open, and not past Plan while no parts are planned.

## How to get to it (user POV)

- The first screen, the second fact: "Step N of 8: Name".
- Scroll down to "The eight steps to the finished product".

## Driving it with verify.mjs

Preconditions: the baseline of `README.md`.

- Read the steps: `node .claude/skills/verify-status-page/verify.mjs <address> --only steps`. The row `steps` says pass and names the step.

## Gotchas

- The script does not compute the step from the repository. `GLOSSARY.md` and `src/status/step.ts` hold the signs of each step, and `tests/step.test.ts` tests them. For a proof of a certain step, compare the signs by hand: the files in `docs/`, the issues with the labels `spec` and `acceptance`, and the releases.
