# Know how fresh the facts are

The reader sees when the page read its facts. When that is more than 24 hours ago on the reader's own clock, a note at the top says that the facts are old.

## Sub-features

- `fresh.time`: "Facts read" shows the time in `read-at.txt` of the same address.
- `fresh.quiet`: the note for old facts does not show while the facts are younger than 24 hours.
- `fresh.warning`: a reader whose clock is 25 hours after the reading sees the note.

## How to get to it (user POV)

- The first screen: the line "Facts read" under the facts, and at the end of the page.
- Leave the page open for more than a day without a refresh, or open a page that no workflow refreshed for a day.

## Driving it with verify.mjs

Preconditions: the baseline of `README.md`.

- Check both readers: `node .claude/skills/verify-status-page/verify.mjs <address> --only fresh`. The row `fresh` says pass, and `fresh-25-hours-later.png` shows the note.

## Gotchas

- The second reader is a second browser window with its clock set forward. Nothing on the server changes.
- The doctor fails when the facts are older than 150 minutes, because the workflow `refresh` runs every hour. That is a problem of the pipeline, and `docs/operations.md` says what to do.
