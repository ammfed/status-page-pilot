# Variant k: the floor plan, second version

This is version i again, with rooms that never move, one meaning for orange, one line for each wall, and a plan that holds the product's own sentences and dates.

## Idea

The parts of the product are the rooms of one building, drawn as an architect draws a plan. A part that works has solid walls and a blue floor. The part being made stands in the same solid walls, with a pale orange floor and an orange edge. A part that comes later is a dashed line on the ground.

**The one memorable thing:** a building that grows. Blue rooms, one orange room and dashed rooms say "works", "being made" and "later" before a word is read.

## Colors

| Name | Value | Role |
| --- | --- | --- |
| Ground | `#F2F5FA` | Page, line of light between solid wall and blue floor |
| Ink | `#0E1B37` | Solid walls, text, the panel for a decision, the word Stuck, the note for old facts |
| Clear blue | `#1A44AC` | Floors of parts that work, and the count |
| Sky | `#DFE8FB` | The sentence on a blue floor |
| Orange | `#DE6206` | Being made now, and nothing else: the edge round the floor of the room, and the current step in the list of steps |
| Pale orange | `#FFE6D1` | Floor of the room being made |
| Slate | `#46536F` | Text of later parts, quiet lines |
| Dash | `#66759A` | Dashed walls |
| White | `#FFFFFF` | Text on blue and ink, the button in the panel, the quiet panel |

Text contrast: sky on blue 6.92 (lowest), slate on ground 7.05, blue on ground 7.79, white on blue 8.51, ink on pale orange 14.21, ink on ground 15.62, white on ink 17.06. Lines: dashes on ground 4.20, orange on ink 4.76, orange on pale orange 2.99. No text is orange.

## Type

Sofia Sans (SIL Open Font License).

| Role | Laptop | Phone | Weight |
| --- | --- | --- | --- |
| Count, the largest text | 60 | 40 | 750 |
| Name | 30 | 24 | 750 |
| What it is | 21 | 18 | 400 |
| Line with the count | 23 | 18 | 400 |
| Fact | 29, Stuck 44 | 22, Stuck 28 | 750 |
| Text of a fact | 18 | 16 | 400 |
| Room title, by number of parts: up to 3, 9, 12, more | 34, 24, 22, 17.5 | 18, with many parts 16 | 650 |
| Sentence in a room | 21, 18.5, 17, none | 16 | 400 |
| State in a room | 19, 16.5, 16, 15 | 15, with many parts 14.5 | 600, now 750 |

Title and sentence start at the top start corner of a room. The state stands on the bottom line. Only in the room being made it stands above the title, so that nobody reads the title as a button. All rooms of one plan have the same share of the floor, so they have the same title size. Fewer and larger rooms get larger titles.

Short texts are balanced, so no word stands alone on a line.

All sizes are in rem. The root size grows with the window (`clamp(16px, min(1.25vw, 2vh), 44px)`), so a meeting screen shows the same page, larger.

## Layout

Laptop: name and sentence on one line, under it the count with its line, directly above the start of the plan. Then the plan over the full width. Then movement, step and the panel for what waits, on one baseline. Then the time of the reading.

The panel for a waiting decision is ink with white text and a white button: the strongest call on the page. Without a waiting decision it is white with a thin line.

Phone (under 1100 px): name, count, movement and step side by side, the panel, then the plan. All four answers stand above the first room.

Below: the eight steps as one wall, the finished parts with their dates, the release, the link for builders. With more than 12 parts, a list of all parts with their sentences comes first.

## The rule for the rooms

Input: parts in the order of the plan. State never changes a place or a size: room heights always keep space for the longest state line. There is one exception: with many parts on a phone, the row of the part being made is one line higher, for "Now" above its title.

1. **Blocks.** Three parts make a block: one wide room and two narrow ones. In every second block the wide room is below. If one or two parts are left over, the last ones stand in blocks of two. Up to three parts stand side by side.
2. **Bands.** On a laptop up to nine parts stand side by side in one band, and more parts make more bands. On a phone each block is a band. With more than 12 parts on a phone, each room is one row.
3. **Size.** A band has at least 400 of depth with up to nine parts, so tall rooms have no large empty middle. Each part has the same share of the floor: a block is as wide as its number of parts, and the wide room has one third of the depth. So no part looks more important. Only a title that needs more lines changes this, and then the band gets deeper.
4. **Walls.** Between two rooms stands one wall, drawn once. It is solid if either side works or is being made: 14 at the outer edge, 8 inside (phone 9 and 6). It is one dashed line if both sides come later.
5. **Joints.** Each dashed line is cut where another wall meets it, starts at the face of a solid wall, and starts and ends with a whole dash. All corners of rooms lie on whole pixels.
6. **Floors.** The room being made is built like a room that works. A line of 3 (phone 2) goes all round each floor: light round a blue floor, orange round the pale orange floor. So all floors start and end on the same lines, and all titles keep the same distance to the edge.
7. **Doors.** Only between two rooms that both work: a gap of 40, and the blue floor runs through. Each such room opens to the last working room before it that it touches. Room 1 has the front door at its start side when it works. It is open: the floor runs through the outer wall (gap 40, phone 28). On a phone this is the only door. With many parts there are no doors. There are no windows.
8. **More than 12 parts.** Title and state only, with the short words Works, Now and Later.

The rule is about 110 lines with walls and doors, in a file of its own (`k.rooms.mjs`).

Proof: photographed with 1 to 10, 12, 13, 15, 16, 20, 24, 25 and 30 parts, with mixed states, titles of 70 letters, and rooms without a sentence. A script measured each room at 1280 and 390 px: no text comes nearer than 6 px to the edge of its room.

## States

| State | What changes |
| --- | --- |
| Today, no parts | A lower plan with only the dashed outer line. In it the product's sentence, large, and "Step 4, Plan, names its parts." |
| Finished | All rooms solid and blue. Moving. A quiet white panel with the release, "Nothing waits for you." and "Open the product" |
| Trouble | Ink note for old facts at the top end, Stuck large in white on ink, all three questions, each with its own button |
| Many parts | Title and state only, sentences in the list below |
| Few parts | Three rooms side by side, one without a sentence |

## Open

- A solid wall is shared. A room with working neighbours on all sides therefore stands between solid walls, even when it comes later.
- Example values that are not in the project's data: the reading on 14 January 2027 in Trouble (Stuck needs more than 14 days), the reading on 29 December 2026 in Finished, and the two long titles.
- In Finished, the date 29 December 2026 for parts 5, 7 and 8 is an example.
- The steps have no dates yet.
- "Answer" goes to the project's address until the real one is known.
