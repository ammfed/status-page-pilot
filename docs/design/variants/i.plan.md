# Variant i: the product as a floor plan

## Idea

The parts of the product are the rooms of one building, drawn as an architect draws a plan. Where the walls stand, the product works. Where the plan is only dashed, it does not exist yet. The reader sees how far the building stands before reading a word.

**The one memorable thing:** solid walls and blue floors stop in the middle of the building, and the rest is a dashed line.

## Colors

| Name | Value | Role |
| --- | --- | --- |
| Ground | `#FFFFFF` | Page, windows, line between wall and floor |
| Ink | `#0B1A38` | Walls that stand, text, buttons, the word Stuck, the bar for old facts |
| Clear blue | `#1443B8` | Rooms that work, the count of working parts, a release |
| Warm orange | `#FF9A4A` | The room being made now, what waits for the reader. Nothing else |
| Slate | `#44526F` | Text of rooms that come later, quiet lines |
| Dash | `#5F6F91` | Dashed walls and their windows |
| Mist | `#EEF3FB` | Captions of the states file only |

Contrast of text: white on blue 8.32, ink on orange 8.18, blue on white 8.32, slate on white 7.83, ink on white 17.23. Dashed lines on white 5.04. The lowest text contrast is 7.83 to 1. Orange on white is 2.11, so the orange room always has ink walls, and the orange block is never the only sign: its words say what waits.

## Type

Sofia Sans (SIL Open Font License), first drawn for the City of Sofia. It has the plain, square build of signs in public buildings, and it covers Latin, Greek and Cyrillic for a later language.

| Role | Laptop | Phone | Weight |
| --- | --- | --- | --- |
| Name, count | 46 | 31 | 750 |
| What it is, line under the count | 23 | 18 | 400 |
| Room title | 30, 25, 23, 19 or 16.5, by the number of parts | 17 | 650 |
| Word for the state in a room | 78 % of the title, at least 14.5. "Being made now" is larger and bold | 15 | 450, now 750 |
| Fact | 29 | 24 | 750 |
| Text of a fact | 18 | 17 | 400 |

All sizes are in rem. The root size grows with the window (`clamp(16px, min(1.25vw, 2vh), 44px)`), so a meeting screen shows the same page, larger.

## Layout

1. One line at the top: name and sentence at the start, count at the end.
2. The plan over the full width.
3. Three facts under it: what waits (orange block with its button), movement, step.
4. One quiet line: when the facts were read.

Below the first screen the drawing language goes on: the eight steps are one wall, solid for finished steps, orange now, dashed later. Then finished parts, release, and the link for builders.

Under 1100 px the same rule is turned by a quarter: bays become rows and the building grows down the page. With more than 9 parts on a phone, the facts stand above the plan, because the plan is longer than the screen.

## The rule for the rooms

Input: N parts with title and state.

1. **Order.** Working parts in the order in which they were finished, then the part being made, then later parts in the order of the plan. Working rooms therefore always form one block.
2. **Bays.** The building is a row of bays. The first bay is one room, the entrance. Each next bay holds up to `d` rooms, and the last bay takes what is left. Laptop: `d` is 1 for N up to 2, 2 up to 9, 3 up to 16, 4 up to 25, 5 up to 31. Phone: `d` is always 2.
3. **The walk.** Rooms fill one bay going down, the next going up, and so on. So each room shares a wall with the room before it.
4. **Sizes have one reason: the title.** A bay is as wide as 14 + the letters of its longest title, in proportion. Inside a bay, rooms share the space by letters to the power 1.3. Two rooms in a bay differ by at least 56 to 44, so walls are clearly apart.
5. **Room for the text.** Wrapped lines are counted with a small table of letter widths. No room gets less height than its lines, its word and its padding need. If a bay needs more, the building gets deeper. On a phone the row grows.
6. **Calm walls.** If two walls in neighbouring bays miss each other by less than 16 px (9 on a phone), they are brought into one line, unless a title would lose its room.
7. **Walls.** Outer 12, inner 8 (phone 9 and 6). A room that stands is drawn as its rectangle grown by its walls, in ink, then cut out in white, then filled 3 px smaller. Joints close by themselves. A later room gets dashed lines only on sides where no wall stands. Dashes are spaced so that each line starts and ends with a full dash.
8. **Doors.** One door between each part and the next, 15 px from a corner. Between two working rooms it is open, with leaf and swing. Into a room that is not finished it is closed. Between later rooms it is a gap. The swing is left out from `d` = 3 and on a phone. The front door is in room 1 and opens with the first release.
9. **Windows.** One in the middle of each piece of outer wall, 42 % of its length, at most 120 px (phone 64).

Proof: generated and photographed with 1, 2, 4, 5, 6, 7, 9, 10, 13, 16, 17, 21, 25 and 30 parts, with titles of 70 letters mixed in, and with 30 titles of 70 letters. A script measured each room: no text comes nearer than 6 px to the edge of its room, on a laptop or a phone. The states file shows 3, 8 and 23 parts. The rule is about 85 lines of code, and the drawing of walls, doors and windows is about 70 more.

## States

| State | What changes |
| --- | --- |
| Today, no parts | Only the outer wall, dashed, with "The parts of the product appear here" |
| Finished | All rooms blue, front door open, blue block with the release and "Open the product" |
| Trouble | Ink bar at the top for old facts, the word Stuck in white on ink, up to two questions and a link to all |
| Many parts | More rooms in each bay, smaller titles, no door swings |

## Check against the brief

- The first screen is built around this product: its own titles set the size of each room, so another project gets another building.
- Five seconds: name and sentence, "4 of 8 parts work", one orange room with "Being made now".
- State is never color alone: each room has a word, and later rooms have dashed walls and no floor.
- One main thing and three facts. Only the fact that needs an answer has a block.
- No percentage, no furniture, no texture, no blueprint background. The page's own text never says "room".

## Open

- The brief gives no dates for the first three finished parts or for the steps. The page shows the state word there; the real dates take that place.
- The brief gives two questions and asks for three in Trouble. The page shows two and links to all three.
- Finished shows the facts as read on 29 December 2026, because the release has that date.
- The link to give an answer goes to the project's address until the real one is known.
