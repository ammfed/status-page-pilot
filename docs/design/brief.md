# Design brief: Project status page

Comes from: `docs/brief.md`

## Subject

A software project on its way from an idea to a product that runs for its users. The project moves through eight phases in a fixed order: Set up, Research, Prototype, Plan, Build, Test, Ship, Improve. On the way, pieces of work get finished, decisions wait for a person, and at the end of a round a release goes out.

The page is a status report. Its relatives are the things people have always used to report where work stands: a site diary on a construction project, a ship's log, the board in a station that says where each train is, the minutes of a project meeting. Its vocabulary is in `GLOSSARY.md`: project, stakeholder, builder, phase, piece of work, decision, release, reading, movement.

The data comes from GitHub, but the page never speaks GitHub's language. It says "piece of work", not "issue". It says "decision", not "blocker".

## The most characteristic thing

Where the project stands today: the phase it is in, among the eight, and the date of the last finished piece of work. The first screen is built around this.

## People and their task

The project owner and the supervisors of a software project. They do not use GitHub and they do not build software. They open the page about once a week, and before each meeting about the project, on a phone or on a laptop.

They came to answer four questions, in this order:

1. Where does the project stand, and is it moving?
2. Does anything wait for me?
3. What is finished since I last looked, and what comes next?
4. Is there a release I can open?

After one look at the first screen they can say the first two answers aloud in a meeting.

## Real content

This is the real state of the first project the page shows, read on 27 December 2026 at 19:15 UTC. A variant uses this content and invents none. It may shorten a sentence, and it keeps every name, date and number.

- **Project:** Status page pilot. One line about it: "A page that tells the stakeholders of a software project where it stands."
- **Phase:** Prototype, the third of eight. Set up and Research are finished, both on 27 December 2026. Plan, Build, Test, Ship and Improve are ahead.
- **What the phase is for** (one line for each phase, for a reader who does not know the names):
  - Set up: the project gets its place to work and its rules.
  - Research: the problem is written down and accepted.
  - Prototype: the open questions are decided, and the look is chosen.
  - Plan: the work is described and cut into pieces.
  - Build: the pieces are built and checked, one by one.
  - Test: the whole product is checked against what was asked.
  - Ship: the accepted version goes out as a release.
  - Improve: what was learned changes the next round.
- **Movement:** Moving. The last piece of work was finished on 27 December 2026.
- **Waits for a stakeholder (1):**
  - "What does the page look like?" The stakeholder chooses one of three variants. Link: https://github.com/ammfed/status-page-pilot/issues/9
- **In progress (1):**
  - "What does the page look like?" Started 27 December 2026.
- **Finished (6), newest first, each with its answer in one line:**
  - 27 December 2026. "What does the page say about movement?" One word from the date of the last finished piece of work: Moving, Slow or Stuck.
  - 27 December 2026. "How does the page know the phase the project is in?" From the facts in the project itself. No secret is needed.
  - 27 December 2026. "How does the page get its data, and how often?" A scheduled run reads the project every hour and publishes the result with the page.
  - 27 December 2026. "Where is the page hosted?" On GitHub Pages, at no cost.
  - 27 December 2026. "Which data of a public repository and its board can a program read, and with which sign-in?" Everything in the project is readable with no sign-in. The board's own values need a personal key.
  - 27 December 2026. "What can GitHub Pages and scheduled GitHub Actions runs do for a public repository on the free plan?" It serves a finished page free, and an approval before each publication works.
- **Comes next:** nothing is cut into pieces yet. The Plan phase writes the description of the work and its pieces, once the look is chosen.
- **Release:** none yet. The first release goes out in the Ship phase.
- **Reading:** "Read on 27 December 2026 at 19:15 UTC."
- **For builders, small and last:** a link to the project on GitHub, https://github.com/ammfed/status-page-pilot

The project is one day old, so the lists are short. That is the real state, and the design must look right with it. The same design must also hold these states, which the real content does not show today. A variant may show them in a small strip below the page, marked as examples:

- Movement is Slow or Stuck.
- The reading is older than 24 hours, and the page says so as a warning.
- A release exists, with its name, its date, two or three lines of notes and a link to the running product.
- Twenty finished pieces of work and five that come next.

## Feel

- Calm: so no badges that count, and no red unless something is wrong.
- Honest: so no progress percentage and no chart that the data cannot support.
- Plain: so no GitHub terms, and no icon that needs a legend.
- Crafted: so no kit of equal rounded cards, and no default dashboard look.

## References

The stakeholder gave no picture. They looked at four well-known pages and rejected every one as a model, so none of these is a direction to follow:

- The GOV.UK step by step navigation: white, black bold headings, numbered steps on a vertical line.
- The Linear changelog: near black, a large white headline, dated entries on a thin line.
- The GitHub status page: a green banner "All Systems Operational" and bars of history for each service.
- The Apple system status page: a white list of service names with green dots.

What the stakeholder asked for in their own request, in other words: a page with a character of its own, where the place of each element means something, and which does not look like the generic software they have received many times before. With no picture to follow, the subject itself is the reference. Look at how a real report of this kind is laid out, and take the direction from there.

## Assets

No icon set and no illustrations. Type, space, rules and position carry the page. A variant may draw one diagram of the eight phases, because the phases are the subject. Typefaces have an open licence. A variant file may load them from Google Fonts with a link. The built product serves them from its own files.

## Fixed

- English, read from left to right.
- The words of `GLOSSARY.md`, and the movement words Moving, Slow and Stuck.
- No words of GitHub on the page: no "issue", "pull request", "label", "commit", "repository" or "milestone". The one exception is the name "GitHub" in the link for builders.
- Dates are written as "27 December 2026".
- The page reads well at a width of 390 pixels and at 1280 pixels.
- The accessibility standard WCAG 2.2 AA: text contrast of 4.5 to 1 or more, a visible keyboard focus, headings in order, and no meaning that color alone carries.
- A finished page with its data inside it. Nothing loads after the page opens, and there is no sign-in.
- No percentage of progress and no chart.
