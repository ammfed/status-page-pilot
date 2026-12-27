# Plan for variant f: eight stairs

## Colors

| Name | Value | Role |
| --- | --- | --- |
| Lavender mist | `#F1F0F8` | The ground of the first screen |
| Indigo | `#29297A` | Finished stairs, headings and main text |
| Turquoise | `#2CC9BE` | The accent. Only the current step and what waits for the reader |
| Pale stair | `#D4D6EC` | Stairs still to come |
| Slate violet | `#4E4F78` | Quiet text and labels on pale stairs |
| White | `#FFFFFF` | The ground below the first screen, and text on indigo |

Two warning colors appear only when something is wrong: dark amber `#8A4B00` for Slow and for old data, dark red `#B3202C` for Stuck.

## Type

One family, Readex Pro, open licence. It was drawn for easy reading, its shapes are wide and open, and it also holds Arabic letters if another language follows. Sizes at 1280 by 800 pixels, and they grow with the screen.

| Role | Weight | Size, laptop | Size, phone |
| --- | --- | --- | --- |
| Largest: "Step 3 of 8" | 600 | 112 px | 57 px |
| Second: "Moving" and "1 decision waits for you" | 600 | 28 px | 22 px |
| Stair names | 400, current 600 | 22 px | 17 px, current 20 px |
| Section headings | 600 | 20 px | 20 px |
| Reading text | 400 | 17 px | 16 px |
| Smallest text | 400 | 16 px | 15 px |

## Layout

The staircase fills the lower and right part of the first screen and runs off the right edge and the bottom edge. Each stair starts 8.5 percent of the width after the one below it, and all stairs have the same height. The open space at the upper left holds "Step 3 of 8", the movement and the decision, on the same left line as the label of stair 1. Below the first screen, each section has its heading on that left line and its content on the line of stair 4, so the stairs set the grid of the whole page.

On a phone the stairs keep their direction and get narrower treads. The current stair is higher there, so that its name and "The project is here" fit at every step from 1 to 8. The stairs move up to follow "Step 3 of 8" and the movement, and the decision follows them. So the answer to "how far" is on the screen even when the browser bars take space.

States of a step: a solid indigo stair with a tick and "Finished", a turquoise stair with a dot and "The project is here", a pale stair with an empty ring. The words "Still to come" stand once, on the first pale stair, and a line joins the rings of the other pale stairs to them. A screen reader hears the state on every stair.

## The one memorable thing

One turquoise stair in a full-width staircase. The project stands on it, and the button that waits for the reader has the same color.

## Check against the brief

- Clear: no sentence on the first screen has more than 12 words. The words are names, dates and one question. Passed.
- Minimal: no second picture and no list of work. The short lines of the steps moved below the first screen. Changed: "Still to come" was on five stairs and is now there once.
- Professional: flat shapes, exact edges, no figure that climbs, no flag. Passed.
- Appealing: the staircase goes to the edges of the screen, and it is not a card on a page. Passed.
- Honest: "Step 3 of 8". In the example with 14 of 20 pieces, 20 blocks show the count. No percentage. Passed.
- Calm: no motion. Red appears only for Stuck. Passed.
- The 13 year old: stairs up, two done, the bright one says "The project is here". "Moving" is the second size. Passed.
- What was rejected: no sentences and no titles of work on the first screen, except the one question that waits. The picture is the largest shape. Passed.
- Fixed: "Data read" for the reading, no words of GitHub, dates in full, direction from logical properties so the stairs mirror for another language, contrast of 4.5 to 1 or more, visible focus, headings in order, no script. Passed.
- Button text: the question alone could look like a link to a picture of the page. Changed: the question is text and the button says "Give your answer".
