# Design brief: Project status page

Comes from: `docs/brief.md`

This is the second version of this design brief. The stakeholder saw three variants built from the first version and chose none of them. The section "What was rejected" says why. This version starts from what the stakeholder asked for after that.

## Subject

A software project on its way from an idea to a product that people use. The project goes through eight steps in a fixed order. The page shows how far the project is.

Everybody knows this picture from following a parcel: ordered, packed, on its way, delivered. A row of steps, the finished ones marked, the current one clear, the rest still to come. A person looks once and knows how far it is. This page does the same for a project.

The page speaks for a serious organisation. A government office, a company's management and a technology team can all put it on a screen in a meeting.

## The most characteristic thing

The picture of progress: eight steps, two finished, the project at step 3. The first screen is built around this picture. A person who sees nothing else still knows how far the project is.

## People and their task

The project owner and the supervisors of a software project. They do not build software and they do not use GitHub. Some of them are senior people in government or business. They open the page about once a week, and before each meeting about the project, on a phone or on a laptop. In a meeting the page may be on a large screen for the whole room.

They came to answer four questions, in this order:

1. How far is the project?
2. Is it moving?
3. Does anything wait for me?
4. What is finished, and what comes next?

**The test for every variant: a 13 year old who has never heard of this project looks at the first screen for five seconds and can say how far the project is and whether it is moving.**

## Real content

This is the real state of the first project the page shows, read on 27 December 2026 at 19:15 UTC. A variant uses these facts and invents none.

**The first screen holds only this:**

- The name of the project: Status page pilot.
- The eight steps, with the place of the project: step 3 of 8.
- Movement: Moving. Last finished piece of work: 27 December 2026.
- What waits for the reader: 1 decision, "What does the page look like?", with a link to give it. Link: https://github.com/ammfed/status-page-pilot/issues/9
- When the data was read: 27 December 2026 at 19:15 UTC.

**The eight steps.** Each has its name and one short line that a 13 year old understands:

| Step | Name | What happens | State |
| --- | --- | --- | --- |
| 1 | Set up | The team gets its workspace ready. | Finished on 27 December 2026 |
| 2 | Research | The team writes down the problem to solve. | Finished on 27 December 2026 |
| 3 | Prototype | The team tries ideas and chooses the look. | The project is here |
| 4 | Plan | The team splits the work into small pieces. | Still to come |
| 5 | Build | The team builds the pieces, one by one. | Still to come |
| 6 | Test | The team checks that everything works. | Still to come |
| 7 | Ship | The product goes live. | Still to come |
| 8 | Improve | The team learns and makes it better. | Still to come |

**Below the first screen, for a reader who wants more:**

- Numbers: 6 pieces of work finished, 1 in progress, 0 planned yet.
- In progress: "What does the page look like?" Started on 27 December 2026.
- Finished, newest first, all on 27 December 2026:
  - "What does the page say about movement?"
  - "How does the page know the phase the project is in?"
  - "How does the page get its data, and how often?"
  - "Where is the page hosted?"
  - "Which data of a public repository and its board can a program read, and with which sign-in?"
  - "What can GitHub Pages and scheduled GitHub Actions runs do for a public repository on the free plan?"
- Comes next: nothing is planned in pieces yet. The Plan step does that.
- Release: none yet. The first release comes at step 7, Ship.
- For builders, small and last: a link to the project on GitHub, https://github.com/ammfed/status-page-pilot

The titles of the pieces of work come from the project's data as builders wrote them. The page shows them as they are and does not reword them. They are detail, so they stay below the first screen, in a list that is quiet and easy to skip.

The same design must also hold these states, which the real content does not show today. A variant shows them in a strip below the page, marked as examples:

- Movement is Slow, and movement is Stuck.
- The reading is older than 24 hours, and the page says so as a warning.
- A release exists, with its name, its date, two lines of notes and a link to the running product.
- The project is at step 5 of 8, with 14 of 20 pieces of work finished in that step.

## Feel

- Clear: a 13 year old understands the first screen. So no sentence there is longer than 12 words, and no word is a builder's word.
- Minimal: the first screen answers "how far is it" and nothing else competes. So no lists, no paragraphs and no second picture on the first screen.
- Professional: it suits a government office, a board meeting and a technology company. So no paper, notebook or road-sign look, no playful drawing, and no joke.
- Appealing: the style is chosen with care and looks like a finished product of today. So no page that looks like a plain document, and no default dashboard kit.
- Honest: progress is counted in real steps, such as "step 3 of 8". So no invented percentage, and no number that the data cannot support.
- Calm: so no red unless something is wrong, and nothing that blinks or counts.

## What was rejected

The stakeholder gave no picture to follow. Before the first round they rejected four well-known pages as a model: the GOV.UK step by step navigation, the Linear changelog, the GitHub status page and the Apple system status page.

The first round then built three variants: a road through the phases with a dark green square, a status report in large sentences on pale blue with a yellow marker, and a dated logbook with a yellow margin. The stakeholder chose none and wanted no part of them. Their reasons, in other words: the three lacked clarity and looked generic. Each one filled the first screen with sentences and with the titles of pieces of work. None showed progress as a picture that a person understands at once.

What the stakeholder asked for after that: a view in which people understand the progress clearly. It has a purpose and it is minimal. Even a 13 year old understands what is going on. It is professional and very clear, and it has an appealing style. The style suits the technology world, business and stakeholders, and it works in a government context.

## Assets

No illustrations and no photographs. Simple marks for the state of a step (finished, current, still to come) are part of the picture of progress. Draw them as plain shapes, and always put a word beside a mark, so that no meaning depends on a shape or a color alone. Typefaces have an open licence. A variant file may load them from Google Fonts with a link. The built product serves them from its own files.

## Fixed

- English, read from left to right. The layout must not depend on that direction, because another language may follow later.
- The words of `GLOSSARY.md`, and the movement words Moving, Slow and Stuck.
- No words of GitHub in the page's own text: no "issue", "pull request", "label", "commit", "repository" or "milestone". Titles that come from the data stay as they are. The name "GitHub" appears in the link for builders.
- Dates are written as "27 December 2026".
- The page reads well at a width of 390 pixels and at 1280 pixels, and on a large screen in a meeting room.
- The accessibility standard WCAG 2.2 AA: text contrast of 4.5 to 1 or more, a visible keyboard focus, headings in order, and no meaning that color alone carries.
- A finished page with its data inside it. Nothing loads after the page opens, and there is no sign-in.
- Progress is shown in steps. No percentage.
