# Read the page on any device

The reader gets the whole page on a small phone, a phone, a tablet, a laptop and the screen of a meeting room, with a keyboard and with a screen reader.

## Sub-features

- `devices.widths`: at 320, 390, 768, 1280 and 1920 pixels the page does not scroll sideways.
- `devices.axe`: the accessibility scan finds no fault at each width.
- `devices.keyboard`: the Tab key reaches every link, and the link for builders last.

## How to get to it (user POV)

- Open the address on each device, or change the width of the window.
- Press the Tab key from the top of the page.

## Driving it with verify.mjs

Preconditions: the baseline of `README.md`.

- Open at five widths: `node .claude/skills/verify-status-page/verify.mjs <address> --only devices`. The row `devices` says pass, and `page-320.png` to `page-1920.png` show the page.
- Look at each picture yourself. The script finds a sideways scroll and the faults that a tool can find. It does not judge whether the page looks right.

## Gotchas

- `tests/browser/read-the-page-on-any-device.spec.ts` checks cut and overlapping text, the order of headings, motion and forced colors in ten states. The deployed page shows only the state of the real facts.
- No script here tries a real screen reader, Safari or Firefox. Record such a check by hand in the acceptance.
