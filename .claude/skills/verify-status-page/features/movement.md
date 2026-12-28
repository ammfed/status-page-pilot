# See whether the project is moving

The reader sees one word for the time since the last finished piece of work: Moving up to 7 days, Slow up to 14 days, Stuck after that. Under it stands the day of that work.

## Sub-features

- `movement.word`: the word fits the days between the last finished piece of work and the reading.
- `movement.day`: the line under the word names the day of the last finished piece of work.
- `movement.none`: "No piece of work finished yet" while no piece of work is finished.

## How to get to it (user POV)

- The first screen, the first fact under the plan on a laptop, and above the plan on a phone.

## Driving it with verify.mjs

Preconditions: the baseline of `README.md`.

- Read the word: `node .claude/skills/verify-status-page/verify.mjs <address> --only movement`. The row `movement` says pass and names the word, the day and the number of days.

## Gotchas

- A piece of work is a closed ticket of the map or of a spec. A ticket closed as not planned or as a duplicate is none.
- The real project shows only one of the words at a time. `tests/browser/read-the-movement.spec.ts` covers Slow, Stuck and "No piece of work finished yet".
