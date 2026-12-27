# Design brief: Project status page

Comes from: `docs/brief.md`

This is the third version of this design brief. The stakeholder chose none of the first three designs. They then chose a design with stairs, and scored it 2 for fit to the subject, 2 for placement, and 3 for real content, feel and usefulness. The section "What failed" says why.

## Subject

A piece of software that a team is making, seen by the people who asked for it. They asked for something. The page shows them that thing: what it is, which parts of it already work, which part the team makes now, and which parts come later.

Think of a person who visits the building site of their own house. They do not ask for the phase of the construction method. They look at the house. They see that the walls stand and the roof is missing.

## The most characteristic thing

**The product itself, and the parts of it that work.** Each project has its own product with its own parts, so no two projects can have the same first screen. The first screen is built around the product. The steps of the team's method are a small second fact.

## People and their task

The project owner and the supervisors of a software project. They do not build software and they do not use GitHub. Some of them are senior people in government or business. They open the page about once a week, and before each meeting about the project, on a phone or on a laptop. In a meeting the page may be on a large screen for the whole room.

They came to answer these questions, in this order:

1. What is this product, and how much of it works?
2. What is the team making now, and what comes next?
3. Is it moving?
4. Does anything wait for me?

**The test for every variant: a 13 year old who has never heard of this project looks at the first screen for five seconds. They can say what is being made, about how much of it works, and what the team makes now.**

## Real content

The first project on the page is this product itself. A variant uses this content and invents none.

- Name: **Status page pilot**
- What it is, in one sentence: **A page that shows where a software project stands.**
- The address of the running product: https://ammfed.github.io/status-page-pilot/staging/

**The eight parts of the product.** These are the real titles from the plan. Each part is a thing that a reader can do:

1. See how far the project is
2. See whether the project is moving
3. See what works and what comes next
4. See each decision that waits for you
5. Open the newest release
6. Know how fresh the facts are
7. Read the page on any device
8. Set the page up for another project

**The eight steps of the team's method**, each with a short line:

| Step | Name | What happens |
| --- | --- | --- |
| 1 | Set up | The team gets its workspace ready. |
| 2 | Research | The team writes down the problem to solve. |
| 3 | Prototype | The team tries ideas and chooses the look. |
| 4 | Plan | The team splits the work into parts. |
| 5 | Build | The team makes the parts, one by one. |
| 6 | Test | The team checks that everything works. |
| 7 | Ship | The product goes live. |
| 8 | Improve | The team learns and makes it better. |

### Main screen: the middle of the work

The page spends most of its life in this state, so design it first. It is an example of a day in the near future.

- Step 5 of 8, Build. **4 of 8 parts work.** Parts 1, 2, 3 and 6 work. Part 4 is being made now. Parts 5, 7 and 8 come later.
- Movement: Moving. Last finished part: "Know how fresh the facts are", on 28 December 2026.
- 1 decision waits for the reader: "Which decisions belong on the page?", with a link to give the answer.
- Facts read: 28 December 2026 at 14:15 UTC.
- No release yet. The first release comes at step 7, Ship.

### Other states, each as a whole first screen in a second file

- **Today.** Step 3 of 8, Prototype. No parts are planned yet: the Plan step names them. Moving, last finished piece of work 27 December 2026. 1 decision waits: "What does the page look like?".
- **Finished.** Step 8 of 8, Improve. 8 of 8 parts work. Release: Version 1.0, 29 December 2026. A link opens the product. Nothing waits for the reader.
- **Trouble.** The main screen with movement Stuck, three waiting decisions, and facts that are older than 24 hours.
- **Many parts.** 23 parts with 14 finished. Use the titles above and repeat them.

Below the first screen, for a reader who wants more: the eight steps with their lines and dates, the finished parts with their dates, the release with its notes, and a small last link for builders to https://github.com/ammfed/status-page-pilot.

## Feel

- Specific: the page is about this product. So no picture or shape that would suit any other project just as well.
- Clear: a 13 year old understands the first screen. So no sentence of more than 12 words, and no word that only a builder knows.
- Minimal: one main thing on the first screen, and at most three quiet facts beside it. So no dashboard of boxes.
- Rich enough: every area of the first screen tells the reader something. So no large empty area beside small text.
- Professional: it suits a government office, a board meeting and a technology company. So no playful drawing and no joke.
- Appealing: a designer clearly chose every size, color and distance. So no page that looks like a start kit, and no hero of a headline at the left with a picture at the right.
- Honest: parts are counted, such as "4 of 8 parts work". So no percentage.

## What failed

- First round: a road, a report in sentences and a dated logbook. They showed long titles of work and no picture of progress. The stakeholder called them unclear and generic.
- Second round: "Step 3 of 8" in large letters at the left and a staircase at the right. The page looked like a template. The stairs would suit any project, and they show the team's method and not the product. A reader learned nothing about what is being made. Large areas were empty.

The stakeholder's own wish: a view in which people understand progress clearly, with a purpose and minimal, that even a 13 year old understands. Professional and very clear, with an appealing choice of style that suits the technology world, business and stakeholders, and that works in a government context.

## Assets

No stock illustrations, no stock photographs and no icon set as decoration. A picture of the product itself is welcome. Marks for the state of a part are plain shapes with a word beside them. Typefaces have an open licence. A variant may load them from Google Fonts with a link. The built product serves them from its own files.

## Fixed

- English, read from left to right. The layout must not depend on that direction, because another language may follow later.
- The words of `GLOSSARY.md`, and the movement words Moving, Slow and Stuck.
- No words of GitHub in the page's own text: no "issue", "pull request", "label", "commit", "repository" or "milestone". The name "GitHub" appears only in the link for builders.
- Dates are written as "27 December 2026".
- The page reads well at 390 pixels, at 1280 pixels, and on a large screen in a meeting room.
- WCAG 2.2 AA: text contrast of 4.5 to 1 or more, a visible keyboard focus, headings in order, and no meaning that color alone carries.
- A finished page with its data inside it. Nothing loads after the page opens except its own files.
