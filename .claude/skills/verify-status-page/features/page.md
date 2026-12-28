# The page opens with its own files only

A reader opens the address and gets the page with the name of the product. The page loads only files from its own address, so it works behind a strict network and sends nothing about the reader to another place.

## Sub-features

- `page.name`: the first heading is the `name` of `status.config.json`.
- `page.clean`: the browser reports no error and no failed request.
- `page.own-files`: every request goes to the address of the page.

## How to get to it (user POV)

- Open the address in a browser.

## Driving it with verify.mjs

Preconditions: the baseline of `README.md`.

- Open the page: `node .claude/skills/verify-status-page/verify.mjs <address> --only page`. The row `page` says pass, and `page-1280.png` shows the page.

## Gotchas

- GitHub Pages serves a new deploy after up to a minute. The doctor shows the commit that is served.
- Browser test: `tests/browser/open-the-page.spec.ts` checks the same for a page from recorded facts.
