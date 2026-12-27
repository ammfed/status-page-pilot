# Brief: Project status page

Comes from: the talk with @ammfed on 2026-12-27.
Accepted by: @ammfed, 2026-12-27
Map: https://github.com/ammfed/status-page-pilot/issues/2

## People

- **Project owner and supervisors** of a software project. They do not use GitHub. They open the page about once a week, and before each meeting about the project.
- **Builder**, who sets the page up once for each project.
- **Decides that it is good:** @ammfed.

## Problem

Today a stakeholder asks the builder where the project stands. The builder stops work and writes a status message by hand, and the message is old the next day. A stakeholder who opens GitHub sees issues, labels and pull requests. These do not tell them what is finished, what comes next, or what waits for them.

The stakeholder gave no single example. The need in their words: "meaningful visibility for me and for all the stakeholders".

## Done means

Each line is something a person can do or see, and someone can check it.

- [ ] A stakeholder opens one web address without a sign-in. The first screen names the phase the project is in and the date of the last finished piece of work.
- [ ] A stakeholder sees what is finished, what is in progress and what comes next, in plain words with no GitHub terms.
- [ ] A stakeholder sees each decision that waits for them, with a link to the place where they give it.
- [ ] A stakeholder sees the newest release with its notes and a link to the running product.
- [ ] The page shows when its data was read. The data is never older than 24 hours, with no work by the builder.
- [ ] A builder shows another public zero-to-one repository by changing one configuration file.
- [ ] The page reads well on a phone and on a laptop, and it meets the accessibility standard WCAG 2.2 AA.
- [ ] The stakeholder scores the page at 4 of 5 or more for fit to the subject, placement, real content and feel.

## Constraints

- Time and budget: this pilot round. No cost: free GitHub features only, and no new account.
- Data: the public GitHub data of one repository and its board. No personal data except public GitHub user names. No sign-in and no database.
- Rules: none known beyond the baseline.
- Languages and devices: English. Browsers on a phone and on a laptop.

## Out of scope

- Private repositories.
- A sign-in.
- Changing anything on GitHub from the page.
- E-mail or other notifications.
- Several projects on one page.
- Arabic.
- Charts of history.

## Real content

The first version shows this project itself: the repository `ammfed/status-page-pilot` and its board, https://github.com/users/ammfed/projects/13. Its phases, decisions, tickets, pull requests and releases are the real names, dates and texts on the page.

## Screens

The product has screens.

## Unknowns

- Where the page is hosted.
- How the page reads the board without a sign-in.
- How often the data refreshes, and what does the refresh.
- What shows that a project is stuck.
- Which plain words replace the GitHub terms.
- The look of the page.
