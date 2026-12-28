# Design direction: Project status page

Comes from: `docs/design/brief.md` and the variant chosen on 28 December 2026 ([laptop](design/chosen-laptop.png), [phone](design/chosen-phone.png), [all states](design/chosen-states.png)). The chosen page is `docs/design/variants/k.html`, its states are in `docs/design/variants/k-states.html`, and `k.plan.md` beside them holds each size. Where a detail is not written here, those files hold it.

## The memorable thing

The product as the floor plan of one building. Each part of the product is a room. A part that works has solid walls and a blue floor. The part being made has the same walls and a pale orange floor with an orange edge. A part that comes later is a dashed line on the ground. The plan appears once. Everything else is type on a quiet ground.

## Tokens

| Token | Value | Used for |
| --- | --- | --- |
| `ground` | `#F2F5FA` | The page, the front door, the line of light between a wall and a blue floor |
| `ink` | `#0E1B37` | Solid walls, text, the panel for a waiting decision, the note for old facts, the ground of the word Stuck |
| `works` | `#1A44AC` | The floor of a part that works, and the count |
| `on-works` | `#DFE8FB` | The sentence on a blue floor |
| `now` | `#DE6206` | Being made now, and nothing else: the edge of that room, and the current step in the list of steps. The words beside it are "Being made now" in a room, because a part is made, and "Being done now" at a step, because a step is done |
| `now-floor` | `#FFE6D1` | The floor of the room being made |
| `quiet` | `#46536F` | Text of later parts, quiet lines |
| `dash` | `#66759A` | Dashed walls |
| `paper` | `#FFFFFF` | Titles on `works` and `ink`, the button in the panel, the panel when nothing waits |

The lowest text contrast is 6.92 to 1 (`on-works` on `works`). No text is orange. `now` on `now-floor` reaches only 2.99 to 1, so the room being made always has solid walls in `ink` and the words "Being made now".

Type: Sofia Sans for everything, under the SIL Open Font License, served from the product's own files.

| Role | Laptop | Phone | Weight |
| --- | --- | --- | --- |
| Count, the largest text | 60 px | 40 px | 750 |
| Name | 30 px | 24 px | 750 |
| What the product is | 21 px | 18 px | 400 |
| Line beside the count | 23 px | 18 px | 400 |
| Fact, such as "Moving" | 29 px, Stuck 44 px | 22 px, Stuck 28 px | 750, Stuck 800 |
| Text of a fact | 18 px | 16 px | 400 |
| Room title, with up to 3, 9, 12 or more parts | 34, 24, 22, 17.5 px | 18 px, 16 px with more than 12 | 650 |
| Sentence in a room | 21, 18.5, 17 px, none | 15.5 px, none | 400 |
| State in a room | 19, 16.5, 16, 15 px | 15 px, 14.5 px with more than 12 | Works 600, being made 750, comes later 450 |

Sizes and spaces are in rem, and the size of 1 rem grows with the window (`clamp(16px, min(1.25vw, 2vh), 44px)` on a laptop), so that a large screen in a meeting shows the same page, larger. Corner radius: none, because a wall has none.

The tokens live in code at `src/page/styles.css`. Use them by name, because a value typed by hand drifts.

## Layout rules

1. The order of importance is always: how much works, is it moving, what waits for the reader. The name and the sentence about the product share the first line. The count stands under them, directly above the plan, because it is the title of the plan.
2. On a laptop the plan has the full width. Under it stand movement, step and the panel for what waits, in that order and on one baseline, and then the time of the reading.
3. Below 1100 px there is one column: name, count, movement and step side by side, the panel, the time of the reading, then the plan, with the same space above and below the time. So a phone shows every answer, and how fresh it is, above the first room.
4. A room never moves. Its place follows from the order of the plan, and only its state changes, so that a reader who comes back finds it again.
5. Every room has the same share of the floor, so that its size does not say that it is more important. Only a title that needs more lines changes this.
6. In a room, the title and the sentence start at the top start corner, and the state stands on the bottom line. Only "Being made now" stands above its title, so that nobody reads the title as a button. On a phone with more than 12 parts, each room is one row, with the title at the start and the state at the end of the row, so that 23 rooms stay short enough to scroll.
7. The first screen holds one picture and at most three facts. Lists stand below it.
8. Sides come from logical properties, so that the layout mirrors for a language that is read from right to left.
9. Nothing on the page moves: no transition, no animation and no smooth scroll. So the page needs no second form for a reader who asked for less motion.
10. Every link shows a line of 3 px around it when the keyboard reaches it, and the Tab key reaches the links in the order of reading.

## Patterns

| Need | Use | Where it is in code |
| --- | --- | --- |
| The parts of the product | The floor plan. `docs/design/variants/k.rooms.mjs` is the tested rule that gives rooms, walls and doors for 1 to 30 parts. A wall is solid when one of its two rooms works or is being made, and dashed when both come later. Doors join only rooms that both work, and the first room has the front door. A plan of more than 12 parts has no doors, and a phone shows only the front door. The text in the rooms is real text, and the drawing is hidden from a screen reader, which hears a list of parts with their states | `src/page/rooms.ts` for the rule and the drawing, `src/page/parts.ts` for the words, and `.plan` in `src/page/styles.css` |
| More than 12 parts | Rooms show title and state only, with the short words Works, Now and Later. A list "What each part gives you" stands first below the first screen | `partsWithSentences` in `src/page/parts.ts` |
| No parts are planned yet | A lower plan with only the dashed outer line. In it the sentence about the product, large, and "Step 4, Plan, names its parts." In the place of the count stands "No parts planned yet" | `emptyPlan` in `src/page/parts.ts`, and `.plot` in `src/page/styles.css` |
| Movement | The word as a fact. Under it stands the date of the last finished piece of work: "Last part finished on" when it is a part, and "Last piece of work finished on" when it is not. Stuck stands in white on `ink` | `src/page/movement.ts`, and `.stuck` in `src/page/styles.css` |
| No piece of work is finished yet | "No piece of work finished yet" in the place of the word, because the three words need a finished piece of work. It names the piece of work, because steps can be finished before the first piece of work is | `src/page/movement.ts` |
| The step | "Step 5 of 8: Build" as a fact, and under it the line of that step from the list of the eight steps, such as "The team makes the parts, one by one." This holds for every step. It replaces "The first release comes at step 7, Ship." of the chosen page, because the section about the release says that | `currentStep` in `src/page/steps.ts`, and `.fact` in `src/page/styles.css` |
| Decisions wait | A panel in `ink`, the strongest call on the page: the count, each question, and a white button "Answer" for each one, the one that waits longest first. A single decision has the panel to itself, so its button is larger on a laptop (18 px text) than a button in a row of two or three (17 px). With more than three, the first three and a link "See all 5" to a list below | `src/page/decisions.ts`, and `.panel` and `.decisions` in `src/page/styles.css` |
| Nothing waits | "Nothing waits for you" in a white panel with a thin line, with no button. When a release exists, the panel holds it, with the button "Open the product" | `waitingPanel` in `src/page/decisions.ts` and `releasePanel` in `src/page/release.ts`, and `.panel.quiet` in `src/page/styles.css` |
| The facts are older than 24 hours | A note in `ink` at the top end beside the count, and above everything on a phone and on a laptop narrower than 1280 px, with the date of the reading. While it shows, the first screen leaves out the line "Facts read" | `src/page/reading.ts` writes it hidden inside a `role="status"` region that is always on the page, so that a screen reader announces it, `src/page/age.js` shows it, and `.old` in `src/page/styles.css` |
| The eight steps | One wall that runs through all steps: solid, orange, dashed, with name, state and one line for each | `src/page/steps.ts`, and `.steps` in `src/page/styles.css` |
| The release, below the first screen | Beside the finished parts: its name, its date, the first paragraph of its notes and a link to the product. Without a release, the sentence that says when the first one comes | `releaseSection` in `src/page/release.ts`, and `.release` in `src/page/styles.css` |
| The end of the page | The time of the reading at the start and the link for builders at the end | `src/page/foot.ts`, and `.foot` in `src/page/styles.css` |
| A reader who sets their own colors (forced colors) | The browser draws text in the reader's colors and removes every background. The drawing of the plan and the wall of the steps name those colors: lines in the color of the text, and what is being made in the color of a selection. No floor is filled. What only a background marked, such as the panel in `ink` and a button, gets a line that takes no space | `@media (forced-colors: active)` at the end of `src/page/styles.css` |
| A list, such as finished parts | Rows with a thin line between them, the title at the start and the date at the end, newest first. On a phone the date or the state stands on its own line under the title, because the row is too narrow for both | `finishedParts` in `src/page/parts.ts`, and `.list` in `src/page/styles.css` |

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
| Placement and hierarchy | 4 | 28 December 2026 |
| Real content | 4 | 28 December 2026 |
| Feel | 3 | 28 December 2026 |
| Usefulness | 4 | 28 December 2026 |
