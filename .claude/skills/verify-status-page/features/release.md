# Open the newest release

The reader sees the newest release with its name, its day and the first paragraph of its notes, and a link "Open the product". Before the first release the page says when it comes.

## Sub-features

- `release.none`: "No release yet. The first one comes at step 7, Ship."
- `release.newest`: the name and the day of the newest published release that is no trial version.
- `release.link`: "Open the product" leads to the `product` of `status.config.json`.

## How to get to it (user POV)

- Scroll down to "Release".
- When nothing waits for the reader and a release exists: the panel on the first screen.

## Driving it with verify.mjs

Preconditions: the baseline of `README.md`.

- Compare the release: `node .claude/skills/verify-status-page/verify.mjs <address> --only release`. The row `release` says pass and names the release or "No release yet".

## Gotchas

- A draft and a trial version (pre-release) are not shown.
- The script does not open the link to the product. On production that link leads to the page itself.
- `tests/browser/open-the-release.spec.ts` covers long names and notes.
