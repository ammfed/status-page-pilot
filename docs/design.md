# Design direction: Project status page

Comes from: `docs/design/brief.md` and the variant chosen on 28 December 2026 ([laptop](design/chosen-laptop.png), [phone](design/chosen-phone.png), [all states](design/chosen-states.png)). The chosen page is `docs/design/variants/k.html`, its states are in `docs/design/variants/k-states.html`, and `k.plan.md` beside them holds each size. Where a detail is not written here, those files hold it.

## The memorable thing

The product as the floor plan of one building. Each part of the product is a room. A part that works has solid walls and a blue floor. The part being made is an orange room with walls in outline. A part that comes later is a dashed line on the ground. So the three kinds of wall say "works", "being made" and "later" before a word is read. The plan appears once. Everything else is type on a quiet ground.

## Tokens

| Token | Value | Used for |
| --- | --- | --- |
| `ground` | `#F2F5FA` | The page, windows, doors, the line of light between a wall and a floor |
| `ink` | `#0E1B37` | Solid walls, text, buttons, the border of the panel, the bar for old facts, the ground of the word Stuck |
| `works` | `#1A44AC` | The floor of a part that works, and the count |
| `on-works` | `#DFE8FB` | The sentence on a blue floor |
| `now` | `#FF9A4A` | Being made now, and nothing else: the room, and the current step in the list of steps |
| `quiet` | `#46536F` | Text of later parts, quiet lines |
| `dash` | `#66759A` | Dashed walls |
| `paper` | `#FFFFFF` | The panel for what waits, and titles on `works` and `ink` |

The lowest text contrast is 6.92 to 1 (`on-works` on `works`). `now` is weak against `ground`, so an orange room always has an outline in `ink` and the words "Being made now".

Type: Sofia Sans for everything, under the SIL Open Font License, served from the product's own files.

| Role | Laptop | Phone | Weight |
| --- | --- | --- | --- |
| Name, count | 46 px | 31 px | 750 |
| What the product is, line under the count | 23 px | 18 px | 400 |
| Fact, such as "Moving" | 29 px | 22 px | 750 |
| Text of a fact | 18 px | 16 px | 400 |
| Room title, with up to 3, 9, 12 or more parts | 34, 24, 22, 17.5 px | 18 px, 16 px with more than 12 | 650 |
| Sentence in a room | 21, 17, 16.5 px, none | 15.5 px, none | 400 |
| State in a room | 19, 16.5, 16, 15 px | 15 px, 14.5 px with more than 12 | 600, being made 750 |

Sizes and spaces are in rem, and the size of 1 rem grows with the window (`clamp(16px, min(1.25vw, 2vh), 44px)` on a laptop), so that a large screen in a meeting shows the same page, larger. Corner radius: none, because a wall has none.

The tokens live in code at `<path, filled in by the first ticket that builds a screen>`. Use them by name, because a value typed by hand drifts.

## Layout rules

1. The order of importance is always: how much works, is it moving, what waits for the reader. The name stands at the start and the count at the end of the same line, because a reader needs both to understand the plan.
2. On a laptop the plan has the full width. Under it stand movement, step and the panel for what waits, in that order, and then the time of the reading.
3. Below 1100 px there is one column: name, count, movement and step side by side, the panel, then the plan. So a phone shows every answer above the first room.
4. A room never moves. Its place follows from the order of the plan, and only its state changes, so that a reader who comes back finds it again.
5. Every room has the same share of the floor, so that its size does not say that it is more important. Only a title that needs more lines changes this.
6. In a room, the title and the sentence start at the top start corner, and the state stands on the bottom line.
7. The first screen holds one picture and at most three facts. Lists stand below it.
8. Sides come from logical properties, so that the layout mirrors for a language that is read from right to left.

## Patterns

| Need | Use | Where it is in code |
| --- | --- | --- |
| The parts of the product | The floor plan. `docs/design/variants/k.rooms.mjs` is the tested rule that gives rooms, walls, doors and windows for 1 to 30 parts. The text in the rooms is real text, and the drawing is hidden from a screen reader, which hears a list of parts with their states | `<path>` |
| More than 12 parts | Rooms show title and state only, with the short words Works, Now and Later. A list "What each part gives you" stands first below the first screen | `<path>` |
| No parts are planned yet | The outer wall as a dashed line, "The parts of the product appear here", and "No parts planned yet" in the place of the count | `<path>` |
| Movement | The word as a fact, with the date of the last finished part under it. Stuck stands in white on `ink` | `<path>` |
| Nothing is finished yet | "Nothing finished yet" in the place of the word, because the three words need a finished piece of work | `<path>` |
| Decisions wait | A white panel with a border in `ink`: the count, each question, and a button "Answer" for each one, the one that waits longest first. With more than three, the first three and a link "See all 5" to a list below | `<path>` |
| Nothing waits | "Nothing waits for you" in the panel, with no button. When a release exists, the panel holds it, with the button "Open the product" | `<path>` |
| The facts are older than 24 hours | A bar in `ink` above everything, with the date of the reading | `<path>` |
| The eight steps | One wall that runs through all steps: solid, orange, dashed, with name, state and one line for each | `<path>` |
| A list, such as finished parts | Rows with a thin line between them, the title at the start and the date at the end, newest first | `<path>` |

When a ticket needs a pattern that is not here, build it in the spirit of the rules above. `AGENTS.md` says where a new pattern is recorded.

## Voice

The page speaks to the reader as "you" and states facts. It uses the words of `GLOSSARY.md` in sentence case, and no words of GitHub. A sentence has one fact and no word that a 13 year old does not know. Dates are written as "27 December 2026". A button says what the reader does. An empty state says what is true now and what comes. Progress is counted in parts and steps, never as a percentage.

- An empty state: "No release yet. The first one comes at step 7, Ship."
- A warning: "These facts are more than 24 hours old. They were read on 28 December 2026 at 14:15 UTC."

## Floor

Every screen meets these without being asked, because a person who cannot use a screen gets nothing from the rest of it: it works on a phone, it works with the keyboard and shows where the focus is, its text contrast passes WCAG level AA in the version that `docs/security.md` names, and it respects the reduced motion setting. Every color has a word beside it that says the same.

## Builder's scores

The stakeholder scored the design before this one, a staircase beside the words, on 28 December 2026: fit 2, placement 2, real content 3, feel 3, usefulness 3. The brief changed after that. The stakeholder then asked the builder to decide alone, so a fresh reviewer who had not seen the work gave the scores of this design.

| Line | Score | Date |
| --- | --- | --- |
| Fit to the subject | 4 | 28 December 2026 |
| Placement and hierarchy | 3 | 28 December 2026 |
| Real content | 4 | 28 December 2026 |
| Feel | 3 | 28 December 2026 |
| Usefulness | 4 | 28 December 2026 |
