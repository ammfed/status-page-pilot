# Design direction: Project status page

Comes from: `docs/design/brief.md` and the variant chosen on 27 December 2026 ([laptop](design/chosen-laptop.png), [phone](design/chosen-phone.png), [all states](design/chosen-states.png)). The chosen page is `docs/design/variants/g.html`, and its states are in `docs/design/variants/g-states.html`. Where a detail is not written here, those two files hold it.

## The memorable thing

A small, exact staircase of eight stairs with one turquoise stair, level with one turquoise button. The project stands on the stair, and the button waits for the reader. The staircase appears once, on the first screen. Everything else is type on a quiet ground, so that nothing competes with it.

## Tokens

| Token | Value | Used for |
| --- | --- | --- |
| `ground` | `#F1F0F8` | The ground of the first screen |
| `paper` | `#FFFFFF` | The ground below the first screen, and text on `ink` and `warning` |
| `ink` | `#29297A` | Finished stairs, the ground line, headings, main text, text on `accent` and `coming` |
| `accent` | `#2CC9BE` | Only the current stair and the buttons that wait for the reader |
| `coming` | `#C0C4E4` | Stairs still to come |
| `line` | `#D4D6EC` | Thin lines between rows below the first screen |
| `quiet` | `#4E4F78` | Dates and other quiet text |
| `warning` | `#8A4B00` | The word Slow, and the ground of the warning about old data |
| `stuck` | `#B3202C` | The word Stuck |

The lowest text contrast is 5.87 to 1 (`stuck` on `ground`).

Type: Readex Pro for everything, weight 600 for what a reader must see and 400 for the rest. The licence is open, and the product serves the font from its own files. It also holds Arabic letters, in case another language follows.

| Role | 1280 by 800 | Phone |
| --- | --- | --- |
| "Step 3 of 8" | 104 px | 57 px |
| Movement, and "1 decision waits for you" | 28 px | 22 px |
| Stair names | 20 px | 16 px, current 18 px |
| State in a stair | 18 px | 16 px, current 15 px |
| Button | 17 px | 16 px |
| Quiet lines on the first screen | 17 px, "Data read" 16 px | 15 px |
| Section headings | 20 px | 20 px |
| Text below the first screen | 17 px | 17 px |

Spacing unit: one hundredth of the height of the first screen on a laptop, which is 8 px at 1280 by 800, so that the first screen keeps its proportions on a large screen. On a phone and below the first screen, spaces are in rem. Corner radius: 4 px on buttons and the warning. Stairs are square, because they are blocks.

The tokens live in code at `<path, filled in by the first ticket that builds a screen>`. Use them by name, because a value typed by hand drifts.

## Layout rules

1. The page inside its margins has four equal quarters. Words start on the left margin, the ground line starts on the half line, and stair 8 starts on the third quarter line. The sections below use the same lines, so that the page reads as one piece.
2. The top of "Step 3 of 8" is level with the top of stair 8. The foot of the button is level with the ground line. So the words and the picture read as one group.
3. That group stands in the middle of the first screen. The name of the project stands at the top and "Data read" at the bottom, both on the left margin.
4. The order of importance is always: how far, is it moving, what waits for the reader. The order of reading and the order of the code are the same.
5. On a laptop the staircase never moves for a state. The words adapt, and go on below the ground line when they need more room.
6. The first screen holds one picture, no list of work and no sentence of more than 12 words. Detail stands below, in quiet rows.
7. Below 1000 px wide there is one column: name, step, movement, staircase, decision, reading. The current stair is higher, with its state under its name. With one decision, the button ends inside the first 844 px of a phone.
8. Sides come from logical properties, so that the layout mirrors for a language that is read from right to left.

## Patterns

| Need | Use | Where it is in code |
| --- | --- | --- |
| The steps on the first screen | The staircase. Finished: `ink`, a check and "Finished". Current: `accent`, a dot in a ring and "The project is here". Coming: `coming`, no mark, and "Still to come" once, on the first of them. A screen reader hears the state on every stair | `<path>` |
| Step 8 is current, or step 7 in a window of 1000 to 1199 px | That stair is higher, with its state under its name | `<path>` |
| Movement | A mark and the word at the second size, with the date of the last finished piece of work under it | `<path>` |
| Nothing is finished yet | "Nothing finished yet" in the place of the movement, with no mark, because the three words need a finished piece | `<path>` |
| One decision waits | "1 decision waits for you", its title, and the button "Give your answer" | `<path>` |
| Two or three decisions wait | One row for each: its whole title and a button "Answer". The one that waits longest is first | `<path>` |
| More than three decisions wait | The first three, and a link such as "See all 5" to the section "Decisions", which is then the first section below | `<path>` |
| Nothing waits | "Nothing waits for you" in the place of the decision, with no button | `<path>` |
| The reading is older than 24 hours | A bar in `warning` above the staircase, first on a phone. It holds the date of the reading, and the line "Data read" goes away | `<path>` |
| Pieces of work in the current step | One line of words under the step: "14 of 20 pieces finished in this step". No bar. Absent when nothing is planned | `<path>` |
| A release exists | An underlined link "Open the product" across from the name of the project. It is not a button, because `accent` is only for what waits. With a warning too, the warning stands under the link | `<path>` |
| A section below the first screen | The heading on the left margin, the content from the first quarter line, and thin lines between rows | `<path>` |
| A list of pieces of work | Quiet rows, newest first, with titles as the builders wrote them | `<path>` |

When a ticket needs a pattern that is not here, build it in the spirit of the rules above. `AGENTS.md` says where a new pattern is recorded.

## Voice

The page speaks to the reader as "you" and states facts. It uses the words of `GLOSSARY.md` in sentence case, and no words of GitHub. A sentence has one fact and no word that a 13 year old does not know. Dates are written as "27 December 2026". A button says what the reader does. An empty state says what is true now and what fills it. Progress is counted in steps and pieces, never as a percentage.

- An empty state: "None yet. The first release comes at step 7, Ship."
- A warning: "Warning: this data is more than 24 hours old"

## Floor

Every screen meets these without being asked, because a person who cannot use a screen gets nothing from the rest of it: it works on a phone, it works with the keyboard and shows where the focus is, its text contrast passes WCAG level AA in the version that `docs/security.md` names, and it respects the reduced motion setting. Every mark has a word beside it.

## Builder's scores

The scores of 28 December 2026 are all below 4, so this design is not accepted. The design brief changes first, and then the design.

| Line | Score | Date |
| --- | --- | --- |
| Fit to the subject | 2 | 28 December 2026 |
| Placement and hierarchy | 2 | 28 December 2026 |
| Real content | 3 | 28 December 2026 |
| Feel | 3 | 28 December 2026 |
| Usefulness | 3 | 28 December 2026 |
