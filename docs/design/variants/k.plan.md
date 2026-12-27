# Variant k: the floor plan, second version

This is version i again, with rooms that never move, one meaning for orange, and a plan that holds the product's own sentences and dates.

## Idea

The parts of the product are the rooms of one building, drawn as an architect draws a plan. A part that works has solid walls and a blue floor. The part being made has an orange floor and walls in outline. A part that comes later is a dashed line on the ground.

**The one memorable thing:** three kinds of wall. Solid, outline and dashed say "works", "being made" and "later" before a word is read.

## Colors

| Name | Value | Role |
| --- | --- | --- |
| Ground | `#F2F5FA` | Page, line of light between wall and floor, windows, doors |
| Ink | `#0E1B37` | Solid walls, text, buttons, border of the panel, the word Stuck, the bar for old facts |
| Clear blue | `#1A44AC` | Floors of parts that work, and the count |
| Sky | `#DFE8FB` | The sentence on a blue floor |
| Orange | `#FF9A4A` | Being made now, and nothing else: the room, and the current step in the list of steps |
| Slate | `#46536F` | Text of later parts, quiet lines |
| Dash | `#66759A` | Dashed walls |
| White | `#FFFFFF` | The panel for what waits, and text on blue and ink |

Text contrast: sky on blue 6.92 (lowest), slate on ground 7.05, blue on ground 7.79, ink on orange 8.10, white on blue 8.51, ink on ground 15.62, white on ink 17.06. Dashed lines on ground 4.20. Orange on ground is 1.93, so the orange room always has an outline in ink and the words "Being made now".

## Type

Sofia Sans (SIL Open Font License).

| Role | Laptop | Phone | Weight |
| --- | --- | --- | --- |
| Name, count | 46 | 31 | 750 |
| What it is, line under the count | 23 | 18 | 400 |
| Fact | 29 | 22 | 750 |
| Text of a fact | 18 | 16 | 400 |
| Room title, by number of parts: up to 3, 9, 12, more | 34, 24, 22, 17.5 | 18, with many parts 16 | 650 |
| Sentence in a room | 21, 17, 16.5, none | 15.5 | 400 |
| State in a room | 19, 16.5, 16, 15 | 15, with many parts 14.5 | 600, now 750 |

Title and sentence start at the top start corner of a room. The state stands on the bottom line. All rooms of one plan have the same share of the floor, so they have the same title size. Fewer and larger rooms get larger titles.

All sizes are in rem. The root size grows with the window (`clamp(16px, min(1.25vw, 2vh), 44px)`), so a meeting screen shows the same page, larger.

## Layout

Laptop: name and count, the plan over the full width, then movement, step and the white panel for what waits, then the time of the reading.

Phone (under 1100 px): name, count, movement and step side by side, the panel, then the plan. All four answers stand above the first room.

Below: the eight steps as one wall, the finished parts with their dates, the release, the link for builders. With more than 12 parts, a list of all parts with their sentences comes first.

## The rule for the rooms

Input: parts in the order of the plan. State never changes a place or a size: room heights always keep space for the longest state line.

1. **Blocks.** Three parts make a block: one wide room and two narrow ones. In every second block the wide room is below. If one or two parts are left over, the last ones stand in blocks of two. Up to three parts stand side by side.
2. **Bands.** On a laptop up to nine parts stand side by side in one band, and more parts make more bands. On a phone each block is a band. With more than 12 parts on a phone, each room is one row.
3. **Size.** Each part has the same share of the floor: a block is as wide as its number of parts, and the wide room has one third of the depth. So no part looks more important. Only a title that needs more lines changes this, and then the band gets deeper.
4. **Walls.** Outer 14, inner 8 (phone 9 and 6), with a line of light of 3 (phone 2) between wall and floor. Draw later rooms first (dashed), then the room being made (outline), then rooms that work (solid). So a shared wall belongs to the room that works, and joints close by themselves.
5. **Doors.** One kind: a gap of 40 (28 with many parts and on a phone) in the wall. Each room opens to the last room before it that it touches. Part 1 has the front door. Between two rooms that work, the floor runs through.
6. **Windows.** One for each room that works and touches a long outer wall. No other room has a window.
7. **More than 12 parts.** Title and state only, with the short words Works, Now and Later.

The rule is 97 lines with walls, doors and windows, in a file of its own (`rooms.mjs`).

Proof: photographed with 1 to 10, 12, 13, 15, 16, 20, 24, 25 and 30 parts, with mixed states, titles of 70 letters, and rooms without a sentence. A script measured each room at 1280 and 390 px: no text comes nearer than 6 px to the edge of its room.

## States

| State | What changes |
| --- | --- |
| Today, no parts | The outer wall as a dashed line, "The parts of the product appear here" |
| Finished | All rooms solid and blue. Moving, the release and "Open the product" in the panel, "Nothing waits for you." |
| Trouble | Ink bar for old facts, Stuck in white on ink, all three questions, each with its own button |
| Many parts | Title and state only, sentences in the list below |
| Few parts | Three rooms side by side, one without a sentence |

## Open

- The solid wall of a working room is shared. A room with working neighbours on all sides therefore stands between solid walls, even when it comes later. Its own floor line stays dashed.
- Example values that are not in the project's data: the reading on 14 January 2027 in Trouble (Stuck needs more than 14 days), the reading on 29 December 2026 in Finished, and the two long titles.
- In Finished, parts 4, 5, 7 and 8 have no known date and say only "Works".
- The steps have no dates yet.
- "Answer" goes to the project's address until the real one is known.
