# Plan for variant g: eight slim stairs beside the words

The stakeholder chose the staircase and gave one note: the stair is a bit too big. In this version the words stand in the left half of the first screen. One compact staircase stands in the right half, on a thin ground line, with open space above and below it. The stakeholder then chose this version.

`g.html` is the page itself. `g-states.html` shows the first screen in other states. Both files hold the same styles.

## Colors

| Name | Value | Role |
| --- | --- | --- |
| Lavender mist | `#F1F0F8` | The ground of the first screen |
| Indigo | `#29297A` | Finished stairs, the ground line, headings, main text and all stair names on a light color |
| Turquoise | `#2CC9BE` | The accent. Only the current stair and the button that waits for the reader |
| Pale stair | `#C0C4E4` | Stairs still to come. 1.51 to 1 against the ground, so they hold on a weak projector |
| Pale line | `#D4D6EC` | Thin lines between rows below the first screen |
| Slate violet | `#4E4F78` | Quiet text |
| White | `#FFFFFF` | The ground below the first screen, and text on indigo |

Two warning colors appear only when something is wrong: dark amber `#8A4B00` for the word Slow and as the ground of the warning about old data, dark red `#B3202C` for the word Stuck.

Text contrast, calculated:

| Text on ground | Contrast |
| --- | --- |
| Indigo on lavender mist | 10.97 to 1 |
| Slate violet on lavender mist | 6.84 to 1 |
| White on indigo | 12.41 to 1 |
| Indigo on turquoise | 6.03 to 1 |
| Indigo on pale stair | 7.24 to 1 |
| Slate violet on white | 7.74 to 1 |
| White on amber, in the warning | 6.80 to 1 |
| Amber on lavender mist | 6.01 to 1 |
| Red on lavender mist | 5.87 to 1 |

## Type

One family, Readex Pro, open licence. It was drawn for easy reading, its shapes are wide and open, and it also holds Arabic letters if another language follows. The sizes grow with the screen.

| Role | Weight | 1280 by 800 | 1920 by 1080 | Phone |
| --- | --- | --- | --- | --- |
| Largest: "Step 3 of 8" | 600 | 104 px | 140 px | 57 px |
| Second: "Moving" and "1 decision waits for you" | 600 | 28 px | 38 px | 22 px |
| Stair names | 400, current 600 | 20 px | 27 px | 16 px, current 18 px |
| State in a stair | 400, current 600 | 18 px | 24 px | 16 px, current 15 px |
| Quiet lines on the first screen | 400 | 17 px, reading 16 px | 23 px, reading 22 px | 15 px |
| Answer buttons, titles of decisions, warning, count of pieces | 400 and 600 | 17 px | 23 px | 16 px, warning 15 px |
| Section headings | 600 | 20 px | 20 px | 20 px |
| Text below the first screen | 400 | 17 px | 17 px | 17 px |

In a window lower than 700 pixels or narrower than 1120 pixels, the largest text is 11.5 instead of 13 hundredths of the screen height. So "Moving" keeps its distance.

## Space and corners

- On a laptop and larger, one unit is one hundredth of the first screen's height: 8 px at 1280 by 800, 10.8 px at 1920 by 1080, 6 px at 1000 by 600. The first screen is as high as the window, at least 600 px and at most 62.5 percent of its width.
- Edge of the first screen: 5 units at the top and the bottom, 4.4 percent of the width at the sides.
- On the phone and below the first screen, spaces are in steps of the text size (1 rem is 16 px).
- Corners: 4 px on buttons and on the warning. Stairs have square corners.

## Size of the staircase

| | 1280 by 800 | 1920 by 1080 | Phone, 390 wide |
| --- | --- | --- | --- |
| Staircase, without the ground line | 555 by 390 px | 832 by 527 px | 332 by 317 px |
| Ground line | 584 px long, 2 px high | 876 px long, 2 px high | 350 px long, 2 px high |
| One stair | 46 px high | 62 px high | 35 px high, current 58 px |
| Space between stairs | 3 px | 4 px | 2 px |

## Layout of the first screen

- **Two halves.** The page inside its margins is cut into four equal quarters. The words start on the left margin. The ground line starts on the half line and ends on the right margin.
- **One top and one foot.** The top of the large letters is level with the top of stair 8. The foot of the button is level with the ground line. So both halves have the same height and read as one group.
- **The group is in the middle of the screen.** At 1280 by 800 there are 204 pixels above it and 204 below it.
- **The lower part has a job.** The name of the project stands at the top and "Data read" stands at the bottom, both on the left margin and at the same distance from the edge. They frame the group. "Data read" is also the last thing in the reading order.
- **The ground line passes the staircase a little at both ends.** It is 15 pixels on the laptop. So it reads as ground and not as the edge of stair 1.
- **Stair 8 starts on the third quarter line.** Seven equal treads lead to it.

States of a step: a solid indigo stair with a check and "Finished", a turquoise stair with a dot in a ring and "The project is here", a pale stair. "Still to come" stands once, on the first pale stair, and pale stairs have no mark. So every mark has a word beside it. A screen reader hears the state on every stair.

All stairs have the same height, with one exception. At step 8 the current stair is too short for its name and "The project is here" on one line. It grows to one and a half stairs, 69 pixels, and the state stands under the name. Flatter or steeper stairs would avoid this, but they would spoil the picture at the other seven steps. In a window from 1000 to 1199 pixels wide, step 7 needs the same, and stair 8 goes with it.

## States of the first screen

The staircase never moves for a state. Its top stays at the same place. The words adapt.

| State | Rule |
| --- | --- |
| a. Stuck, and nothing waits | The word Stuck and a square, in dark red. "Nothing waits for you" stands in the place of the decision, in the same size, with its letters on the ground line. No button. So the only turquoise is the current stair. |
| b. Data older than 24 hours | A solid amber bar with white text stands above the stairs, level with the name of the project. It holds the warning and the date of the reading. The line "Data read" at the bottom goes away, so the date stands once. On the phone the bar is the first thing on the page. |
| c. Two or three decisions | Each decision is a row: its full title and a small turquoise button "Answer". The title is never cut. It takes more lines. The decision that waits longest comes first. On a laptop the last button stands on the ground line. If long titles need more room, the rows go on below the ground line. |
| c. More than three | The first three stay. A link "See all 5" stands across from the heading and leads to the section "Decisions", which is then the first section below the first screen and lists all of them. |
| d. Pieces counted in a step | One line of words directly under "Step 5 of 8": "14 of 20 pieces finished in this step". No bar and no blocks. When the step has no planned pieces, the line is absent. |
| e. A release exists | A link "Open the product" stands across from the name of the project, at the end of the same line. It is an underlined link and not a button, because turquoise is only for what waits. The name, date and notes of the release stand in the section "Release" further down, with the same link. |
| f. Nothing finished yet | "Nothing finished yet" stands in the place of the movement, with no mark, and "The first finished piece of work shows here." under it. The words Moving, Slow and Stuck need a finished piece of work, so none of them appears. |

States can come together. When there is a warning and a release, the warning moves under the link on a laptop, and above the name on the phone.

One decision keeps the large form: the heading, the question and the button "Give your answer". "Answer" is short, so that it fits in a row. A screen reader hears it together with the title.

## Below the first screen

The quarter lines go on. Section text starts on the first quarter line. The state column of "The eight steps" shows the mark and the word for every step. It starts on the third quarter line, under the front edge of stair 8. The three counts stand on the three quarter lines.

## Phone

The order is: name, "Step 3 of 8", movement, staircase, decision with its button, reading. The staircase stands on a ground line from margin to margin. The current stair is higher, with the state under the name, so that it fits at every step from 1 to 8. The button ends at 662 pixels at every step, so it is inside the first 844 pixels. Screens narrower than 1000 pixels use this layout.

## The one memorable thing

One turquoise stair in a small, exact staircase, level with one turquoise button. The project stands on the stair, and the button waits for the reader.

## Check against the brief

- Clear: no sentence on the first screen has more than 12 words. The words are names, dates and one question.
- Minimal: one picture, no list of work. The short lines of the steps stand below the first screen.
- Professional: flat shapes, exact edges, no figure that climbs, no flag.
- Appealing: the two halves share their top and their foot, and the four quarters set the whole page.
- Honest: "Step 3 of 8". Pieces are counted in words, such as "14 of 20". No percentage.
- Calm: no motion. Red appears only for Stuck.
- The 13 year old: stairs up, two done, the bright one says "The project is here". "Moving" is the second size.
- Fixed: no words of GitHub, dates in full, visible focus, headings in order, no script. The sides come from logical properties, so the layout mirrors for a language that is read from right to left.
