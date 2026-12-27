# Architecture: Project status page

Comes from: the spec (#11), the decision map (#2) and `docs/adr/`.

## Overview

A scheduled run on GitHub Actions reads the public facts of one project from GitHub, works out what the page says, and writes one finished page. GitHub Pages serves that page. A stakeholder's browser loads the page and its own files, and never calls GitHub. No server and no store exist.

```mermaid
flowchart LR
  github[(GitHub: issues, files, releases)] --> reading[Reading] --> status[Status] --> page[Page] --> pages[GitHub Pages] --> person[Stakeholder]
  config[status.config.json] --> reading
  config --> page
```

## Stack

| Part | Choice | Why | Decision |
| --- | --- | --- | --- |
| Language | TypeScript on Node.js 24, no framework | One page needs no more | `docs/adr/0003-typescript-with-no-framework.md` |
| Data store | None. Each run reads all facts again | GitHub holds the facts | `docs/adr/0001-*.md` |
| Hosting | GitHub Pages of this repository, from the branch `gh-pages` | Free, no new account | `docs/adr/0001-*.md` |
| Sign-in | None. The run uses the token that GitHub gives each workflow, for reading | The page is public | `docs/adr/0002-*.md` |

## Parts and their boundaries

- **Reading** (`src/reading/`) owns every call to GitHub. It returns `Facts`, a plain structure with no GitHub words that the other parts would need to know. It fails when any answer is missing, because half of the facts would show a wrong status.
- **Status** (`src/status/`) owns every rule of the spec. It is a pure function from `Facts` and the time of the reading to `Status`, which is what the page says. It calls nothing and reads no clock.
- **Page** (`src/page/`) owns the words and the look. It turns `Status` into HTML and CSS, and knows no rule about the project. Every text from GitHub passes through `escape` here.
- **Program** (`src/build.ts`) joins the parts, writes `dist/`, and is the only file that reads the clock, the environment and the disk.

Calls go one way: Program calls Reading, Status and Page. These three do not import each other's functions, only the types `Facts` and `Status`.

## Data

`Facts` holds the repository's files that serve as signs, its issues with their labels, dates and parents, and its published releases. `Status` holds the parts, the step, the movement, the decisions, the release and the time of the reading. The words are those of `GLOSSARY.md`. Nothing is kept between two runs.

## Where code goes

| Kind of code | Folder | Named like |
| --- | --- | --- |
| A call to GitHub | `src/reading/` | `github.ts` holds the calls, `facts.ts` the type |
| A rule | `src/status/` | one file for each fact on the page: `step.ts`, `movement.ts` |
| A section of the page | `src/page/` | one file for each section: `steps.ts`, `parts.ts` |
| Colors, sizes, spaces | `src/page/styles.css` | custom properties with the token names of `docs/design.md` |
| A test of a rule or of a reading | `tests/` | the name of the file it tests: `movement.test.ts` |
| A test of the finished page in a browser | `tests/browser/` | `<what a reader does>.spec.ts` |
| Recorded facts for tests | `tests/facts/` | `<project>-<state>.json` |

## How a slice is built

A slice adds one fact to the page: the call in Reading, the field in `Facts`, the rule in Status, the section in Page, and a test at each end. Conventions:

- **Errors** stop the run with one sentence that says what is wrong and what to correct. A run that stops publishes nothing, so the last good page stays.
- **Validation** happens where data enters: the configuration in `src/config.ts`, GitHub's answers in Reading. Later code trusts the types.
- **Logging** is one line for each run: the project, the time and the number of facts. The run's page on GitHub keeps it.
- **Configuration** is `status.config.json`. The program takes no other setting except the token `GITHUB_TOKEN`.

Reference slice: filled in by the first ticket.

## Tests

| Kind | What it proves | Command |
| --- | --- | --- |
| Rules and readings, with Node's test runner | Each rule of the spec at its edges, and a refused or incomplete answer of GitHub | `npm test` |
| The finished page, with Playwright and axe | A reader finds each fact by its words, at phone and laptop width, with the keyboard, and with no accessibility fault that a tool can find | `npm run test:browser` |

`npm run check` runs lint, types and both kinds. The pipeline runs the same command.

## Environments

| Environment | Address | Deployed by |
| --- | --- | --- |
| Local | `dist/index.html` | `npm run build` |
| Staging | https://ammfed.github.io/status-page-pilot/staging/ | filled in by the pipeline |
| Production | https://ammfed.github.io/status-page-pilot/ | filled in by the pipeline |

## Quality needs

- The facts are never older than 24 hours without a warning. A run starts every hour.
- The page works in the current versions of Chrome, Safari, Firefox and Edge, at 390 pixels and wider.
- WCAG 2.2, level AA.
- No cost: free GitHub features only.
