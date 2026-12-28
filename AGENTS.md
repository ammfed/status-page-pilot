# Status page pilot

A status page that shows the stakeholders of a software project where it stands, built from the GitHub data of its repository.

## zero-to-one

This project follows the zero-to-one workflow, version 0.1.0. The `onboard` skill names the current phase and the next step.

- Board: https://github.com/users/ammfed/projects/13
- Brief: `docs/brief.md`

## The shared record

Five files keep each ticket consistent with the tickets before it. A session starts with no memory of earlier work, so read them before you plan or write code for a ticket:

- `AGENTS.md`, this file: how work is done here.
- `GLOSSARY.md`: the project's words. Use them in code, tests and text.
- `docs/design.md`: the look, the layout rules and the voice of the product.
- `docs/architecture.md`: the parts, their boundaries and the stack.
- `docs/adr/`: the hard decisions and their reasons.

`docs/operations.md` says how the page is deployed, checked, rolled back and watched.

Each ticket ends with the heading `## Follow`, which names a finished slice. Read the code and the tests of that slice, and build the same way: the same structure, names, error handling and test style. The first ticket has no slice to follow, and says so there. It sets the patterns and records them in the shared record.

When your change adds a pattern that later tickets should follow, such as a new kind of component, a new way to call a service or a new term, record it in the file it belongs to in the same pull request. A pattern that lives only in the code gets built differently by the next session.

When the shared record and a ticket disagree, name the difference in the pull request and ask which one holds. A silent choice leaves one of them wrong for the next session.

## Work

- One ticket, one short branch, one pull request, so that each change is small enough to review and two builders' changes do not collide. Name the branch `<issue number>-<few-words>`, so that anyone can find its ticket.
- Claim a ticket before you start: assign it to yourself, so that two builders do not build the same ticket. A ticket with an assignee belongs to someone else, so take another.
- Keep the ticket's status on the board true, with the commands in `docs/agents/board.md`: In progress when you claim it, In review when its pull request opens, Done when it merges. Stakeholders read the board, so a wrong status misleads them.
- A pull request body follows `.github/pull_request_template.md`. Its first line is `Closes #<ticket>`, so that the merge closes the ticket.
- Work in your own copy of the code, a clone or a worktree, so that two agents never edit the same folder.
- Commit messages and pull request titles follow Conventional Commits (`feat:`, `fix:`, `docs:`, `test:`, `refactor:`, `chore:`), because the release notes are built from them.
- The main branch takes changes only through a pull request with passing checks, merged by squash. Once the pipeline exists, each merge deploys to staging, so the main branch must always work.
- A new issue goes on the board with a phase, as `docs/agents/board.md` shows, because the board is where stakeholders look for it. The spec issue carries the label `spec`, which is how the skills find it.
- A stakeholder with no GitHub account decides through a builder. The builder posts the stakeholder's words on the issue, with the name and the date, so that the decision has a record.
- Set the label `ready-for-human` on an issue when work waits for a stakeholder's answer, and write its title as the question. The status page shows each open issue with this label to the stakeholders as a decision: the title is the question, and the button "Answer" opens the issue. Remove the label when the answer stands on the issue, or close the issue, so that the page stops asking. An open issue with the label `acceptance` shows in the same way and needs no second label. The page shows only an issue that a builder wrote, so put an outsider's question into an issue of your own.

## Checks

- While you work, run the tests for what you changed. Run the full suite once before the pull request, so that the pipeline's run of it brings no surprise.

  | Command                                                       | What it does                                                                                 |
  | ------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
  | `npm run check`                                               | Everything below except the build. The pipeline runs this command                            |
  | `npm run lint`, `npx biome check --write`                     | Lint and format, and the same with repair                                                    |
  | `npm run types`                                               | Type check                                                                                   |
  | `npm test`, `node --test tests/step.test.ts`                  | Rules and readings, and one file of them                                                     |
  | `npm run test:browser`                                        | The finished page in Chrome, at phone and laptop width                                       |
  | `CI=1 npm run test:browser`                                   | The same in the browser of the pipeline, which draws text wider                              |
  | `GITHUB_TOKEN=$(gh auth token) npm run build`                 | The page with the real facts, in `dist/`                                                     |
  | `node .claude/skills/verify-status-page/verify.mjs <address>` | A deployed page against the facts of the repository. The skill `verify-status-page` says how |

- When you change the layout of the page, run the browser tests in both browsers. `npx playwright install --only-shell chromium` installs the browser of the pipeline once. It draws the same text up to 2 percent wider than Chrome, so a title that fills its line in Chrome can take a line more there.
- Do what the ticket asks, so that the pull request stays small enough to review. List other work you noticed at the end of the pull request, for a new ticket.
- A risky change (stored data, sign-in, payments, deletion) gets as much checking as it needs, because a mistake there is hard to undo. Say in the pull request what you checked, so that the reviewer can judge it.
- A review runs in a clean session that reads the change, the ticket and the shared record. The session that wrote the code judges it too kindly.
- Prefer an automatic check to a written rule, because a check cannot be forgotten. When a rule in this file becomes a check, remove the rule.

## Agent skills

### Issue tracker

Issues and specs live as GitHub issues in `ammfed/status-page-pilot`, and the `gh` command line reads and writes them. See `docs/agents/issue-tracker.md`.

### Triage labels

The five default triage labels: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human` and `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the root of the repository. See `docs/agents/domain.md`.

### Verification

The skill `verify-status-page` in `.claude/skills/` drives a deployed page and keeps the evidence. When a ticket adds a feature that a reader can use, add it to the map in that skill's `features/` folder in the same pull request.

## Project rules

This project has no rules of its own yet. `docs/security.md` holds the detail when it exists.
