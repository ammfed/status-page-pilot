# See what works and what comes next

The reader sees the product as a floor plan with one room for each part. A filled room works, a room with an orange line is being made now, and a room with a dashed wall comes later. Above the plan stands the count, such as "7 of 8 parts work".

## Sub-features

- `parts.count`: the count is the closed tickets of the spec out of all its tickets.
- `parts.rooms`: one room for each ticket of the spec, with its title, in the order of the issue numbers.
- `parts.state`: a closed ticket works, an open ticket with an assignee is being made now, and an open ticket without one comes later.

## How to get to it (user POV)

- The first screen: the large count and the plan under it.
- Below: the list "Finished parts, newest first".

## Driving it with verify.mjs

Preconditions: the baseline of `README.md`.

- Compare count and rooms: `node .claude/skills/verify-status-page/verify.mjs <address> --only parts`. The row `parts` says pass and names the count and the number of rooms.

## Gotchas

- The spec is the newest issue with the label `spec` that a builder wrote and that has tickets. A ticket closed as not planned or as a duplicate is no part.
- When a ticket was closed a minute ago, the page can still show the count before it. See "Changed on GitHub after the reading" in the report.
- `tests/browser/see-the-parts.spec.ts` covers 0, 3, 23 and up to 30 parts.
