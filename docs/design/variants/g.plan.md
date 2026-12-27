# Plan for variant g: eight slim stairs beside the words

The stakeholder chose the staircase and gave one note: the stair is a bit too big. In this version the words stand in the left half of the first screen. One compact staircase stands in the right half, on a thin ground line, with open space above and below it.

## Colors

| Name | Value | Role |
| --- | --- | --- |
| Lavender mist | `#F1F0F8` | The ground of the first screen |
| Indigo | `#29297A` | Finished stairs, the ground line, headings, main text and all stair names on a light color |
| Turquoise | `#2CC9BE` | The accent. Only the current stair and the button that waits for the reader |
| Pale stair | `#D4D6EC` | Stairs still to come |
| Slate violet | `#4E4F78` | Quiet text, and the state and marks on pale stairs |
| White | `#FFFFFF` | The ground below the first screen, and text on indigo |

Two warning colors appear only when something is wrong: dark amber `#8A4B00` for Slow and for old data, dark red `#B3202C` for Stuck.

Text contrast, calculated:

| Text on ground | Contrast |
| --- | --- |
| Indigo on lavender mist | 10.97 to 1 |
| Slate violet on lavender mist | 6.84 to 1 |
| White on indigo | 12.41 to 1 |
| Indigo on turquoise | 6.03 to 1 |
| Indigo on pale stair | 8.64 to 1 |
| Slate violet on pale stair | 5.39 to 1 |
| Slate violet on white | 7.74 to 1 |
| Amber on white, amber on its warning ground | 6.80 and 6.05 to 1 |
| Red on white | 6.65 to 1 |

## Type

One family, Readex Pro, open licence. It was drawn for easy reading, its shapes are wide and open, and it also holds Arabic letters if another language follows. The sizes grow with the screen.

| Role | Weight | 1280 by 800 | 1920 by 1080 | Phone |
| --- | --- | --- | --- | --- |
| Largest: "Step 3 of 8" | 600 | 104 px | 140 px | 57 px |
| Second: "Moving" and "1 decision waits for you" | 600 | 28 px | 38 px | 22 px |
| Stair names | 400, current 600 | 20 px | 27 px | 16 px, current 18 px |
| State in a stair | 400, current 600 | 18 px | 24 px | 16 px, current 15 px |
| Quiet lines on the first screen | 400 | 17 px, reading 16 px | 23 px, reading 22 px | 15 px |
| Section headings | 600 | 20 px | 20 px | 20 px |
| Text below the first screen | 400 | 17 px | 17 px | 17 px |

## Size of the staircase

| | 1280 by 800 | 1920 by 1080 | Phone, 390 wide |
| --- | --- | --- | --- |
| Staircase, without the ground line | 511 by 358 px | 766 by 484 px | 322 by 292 px |
| Ground line | 584 px long, 2 px high | 876 px long, 2 px high | 350 px long, 2 px high |
| One stair | 42 px high | 57 px high | 32 px high, current 54 px |
| Space between stairs | 3 px | 4 px | 2 px |

## Layout of the first screen

- **Two halves.** The page inside its margins is cut into four equal quarters. The words start on the left margin. The ground line starts on the half line and ends on the right margin.
- **One top and one foot.** The top of the large letters is level with the top of stair 8. The foot of the button is level with the ground line. So both halves have the same height and read as one group.
- **The group is in the middle of the screen.** At 1280 by 800 there are 220 pixels above it and 220 below it.
- **The lower part has a job.** The name of the project stands at the top and "Data read" stands at the bottom, both on the left margin and at the same distance from the edge. They frame the group. "Data read" is also the last thing in the reading order.
- **The ground line passes the staircase by one tread at both ends.** So it reads as ground and not as the edge of stair 1.
- **Stair 8 starts on the third quarter line.** Each tread is one sixteenth of the ground line.

States of a step: a solid indigo stair with a check and "Finished", a turquoise stair with a dot in a ring and "The project is here", a pale stair with an empty ring. The words "Still to come" stand once, on the first pale stair, and a line joins the rings of the other pale stairs to them. A screen reader hears the state on every stair.

When the project is at step 7 or 8, the current stair is too short for its name and its state on one line. It grows to 67 pixels and the state stands under the name. At step 7, stair 8 does the same. The words on the left spread to the new height, so the button stays level with the ground line.

## Below the first screen

The quarter lines go on. Section text starts on the first quarter line. The state column of "The eight steps" starts on the third quarter line, under the front edge of stair 8. The three counts stand on the three quarter lines.

## Phone

The order is: name, "Step 3 of 8", movement, staircase, decision with its button, reading. The staircase stands on a ground line from margin to margin. The current stair is higher, with the state under the name, so that it fits at every step from 1 to 8. The button ends at 637 pixels, and at 659 pixels at step 7, so it is inside the first 844 pixels. Screens narrower than 1000 pixels use this layout.

## The one memorable thing

One turquoise stair in a small, exact staircase, level with one turquoise button. The project stands on the stair, and the button waits for the reader.

## Check against the brief

- Clear: no sentence on the first screen has more than 12 words. The words are names, dates and one question.
- Minimal: one picture, no list of work. The short lines of the steps stand below the first screen.
- Professional: flat shapes, exact edges, no figure that climbs, no flag.
- Appealing: the two halves share their top and their foot, and the four quarters set the whole page.
- Honest: "Step 3 of 8". In the example with 14 of 20 pieces, 20 blocks show the count. No percentage.
- Calm: no motion. Red appears only for Stuck.
- The 13 year old: stairs up, two done, the bright one says "The project is here". "Moving" is the second size.
- Fixed: no words of GitHub, dates in full, visible focus, headings in order, no script. The sides come from logical properties, so the layout mirrors for a language that is read from right to left.
