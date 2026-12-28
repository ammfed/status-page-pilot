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

- **Reading** (`src/reading/`) owns every call to GitHub and every file path and text form that the workflow uses, such as the `Accepted by` line of the brief. It returns `Facts`, a plain structure with no GitHub words that the other parts would need to know, and with no user name. It fails when any answer is missing, because half of the facts would show a wrong status.
- **Status** (`src/status/`) owns every rule of the spec. It is a pure function from `Facts` and the time of the reading to `Status`, which is what the page says. It calls nothing and reads no clock: `statusOf(facts, readAt)` takes the time of the reading as an ISO time in UTC.
- **Page** (`src/page/`) owns the words and the look. It turns `Status` into HTML and CSS, and knows no rule about the project. The page is written only with the `html` tag of `src/page/html.ts`, which passes every text through `escape`, so a section cannot forget it. The page has one script, `src/page/age.js`. It holds the one rule that the run cannot know: the note for old facts shows when the reader's clock is more than 24 hours past the reading, also on a page that nobody builds again. Without scripts the page shows the time of the reading and no note.
- **Program** (`src/build.ts`) joins the parts, writes `dist/`, and is the only file under `src/` that reads the clock of the run, the environment and the disk. It takes the time before the reading starts, so the page never calls its facts newer than they are.

Calls go one way: Program calls Reading, Status and Page. These three do not import each other's functions, only the types `Facts` and `Status`. All of them may use `src/problem.ts` and the type `Config`.

## Data

`Facts` holds the days on which the files that serve as signs came to the main branch, what the brief says, the issues with their labels, dates and parents, and the published releases. An issue carries its line `For the reader:` and not its whole text, because the text can hold names. It also carries whether a builder wrote it. Reading leaves the title and the sentence of anybody else's issue behind, so they cannot reach the page. `src/status/work.ts` says which of those issues still count. `Status` holds what each section of the page says. It holds the steps, the parts, the movement, the decisions, the release and the time of the reading. The parts stand in the order of their issue numbers, and not in the order to which somebody drags the tickets on GitHub, so a room never moves. The words are those of `GLOSSARY.md`. Nothing is kept between two runs.

## Where code goes

| Kind of code | Folder | Named like |
| --- | --- | --- |
| A call to GitHub, and the reading of a text such as the brief | `src/reading/` | `github.ts` holds the calls, `facts.ts` the type |
| A rule | `src/status/` | one file for each fact on the page: `step.ts`, `movement.ts`. `status.ts` holds the type `Status` and joins the rules |
| Which issues belong to the map, the spec and the acceptance, and which are pieces of work | `src/status/work.ts` | one function for each group. Every rule uses these |
| A section of the page, with its words | `src/page/` | one file for each section: `steps.ts`, `parts.ts`. `page.ts` holds the frame and puts the sections in order |
| The rule for the rooms of the floor plan, and the widths of letters it counts with | `src/page/rooms.ts`, `src/page/letters.ts` | A browser test compares the widths with the typeface. Browsers differ by up to 2 percent, so `styles.css` lets title and sentence reach that far into the space at the end of the line |
| Words that several sections use, such as a date | `src/page/words.ts` | `<what>InWords` |
| Colors, sizes, spaces | `src/page/styles.css` | custom properties with the token names of `docs/design.md`. Only the places of the rooms, which follow from the facts, stand in a `style` element of the page. The security policy refuses `style` attributes |
| A file that the page loads, such as a typeface, a picture or its script | `src/page/` | its name stands in `PAGE_FILES` in `src/build.ts`, which copies it to `dist/`. The script is plain JavaScript, because nothing compiles it. `writeSite` in the same file writes `index.html` and `read-at.txt` |
| A test of a rule or of a reading | `tests/` | the name of the file it tests: `movement.test.ts`. The tests of `github.ts` are in `reading.test.ts` |
| A test of the whole program | `tests/build.test.ts` | it runs `src/build.ts` in a folder of its own, with `tests/facts/network.ts` in the place of the network |
| A test of the finished page in a browser | `tests/browser/` | `<what a reader does>.spec.ts`. `site.ts` builds the page from facts and opens it. `open` takes the time of the reading and the time on the reader's clock, and sets that clock before the page loads |
| Recorded answers of GitHub for tests | `tests/facts/` | `<project>-<state>.json`, written by `record.ts` without names. `recorded.ts` passes them through Reading and gives the facts |
| A made-up state that several tests need | `tests/facts/states.ts` | `at<Step>`, such as `atBuild`, `<how many>Parts`, such as `manyParts`, and `with<What>` for facts that are added to one of them, such as `withDecisions`. `READ_AT` is the time of the reading for a test that needs no other |
| A step of the pipeline that two workflows share | `.github/scripts/` | a bash file named after what it does, such as `publish.sh`. It takes its input from the environment and says so in its first lines. Its test is in `tests/pipeline.test.ts` |

## How a slice is built

A slice adds one fact to the page: the call in Reading, the field in `Facts`, the rule in Status, the section in Page, and a test at each end. Conventions:

- **Errors** that a builder can correct are a `Problem` (`src/problem.ts`). It stops the run with one sentence that says what is wrong and what to correct. Any other error is a defect and shows its stack. A run that stops publishes nothing, so the last good page stays.
- **Validation** happens where data enters: the configuration in `src/config.ts`, GitHub's answers in Reading. Later code trusts the types.
- **Logging** is one line for each run: the project, the time and the number of facts. The run's page on GitHub keeps it.
- **Configuration** is `status.config.json`. No name or address of the project stands anywhere else in `src/` or in the workflows. The program takes no other setting except the token `GITHUB_TOKEN`.
- **A link to GitHub** is built in Page from the `repository` of the configuration and a number that Status gives, as `src/page/decisions.ts` does. The link for builders in `src/page/foot.ts` needs only the `repository`. No address from GitHub's answers is written into the page.

Reference slice: the step of the project (#12). Follow it from end to end:

1. `src/reading/github.ts` and `facts.ts` read the facts and check every field as it comes in. `tests/reading.test.ts` replaces the network with answers in the form of GitHub's, and has one test for each refused or incomplete answer.
2. `src/status/step.ts` holds the table of signs, one function for each sign, and `status.ts` puts the result in `Status`. `tests/step.test.ts` starts from the recorded facts, changes one fact in a copy, and has a table of cases with typed results.
3. `src/page/steps.ts` turns that field of `Status` into words and HTML. `tests/browser/read-the-step.spec.ts` reads the finished page as a reader does, at both widths.
4. `tests/browser/open-the-page.spec.ts` checks what is true for the whole page: accessibility, its own files only, no sideways scroll and hostile text. A new state of the page is added there.

Record the answers again only when a test needs another state of a real project: `GITHUB_TOKEN=$(gh auth token) node tests/facts/record.ts <state>`. An existing file stays as it is, because tests hold its values. The script records the project that `status.config.json` names, so name another project there while you record it. `itsdangerous-released.json` holds a project that does not follow the workflow, and proves that the page of another project needs a change of the configuration only. A state that no real project has is made by changing the copy that `recorded()` returns, inside the test or in `states.ts`. When Reading needs a new field of GitHub's answer, add the field to `KEPT` in `record.ts` too.

## Tests

| Kind | What it proves | Command |
| --- | --- | --- |
| Rules and readings, with Node's test runner | Each rule of the spec at its edges, and a refused or incomplete answer of GitHub | `npm test` |
| The whole program, with the same runner | A refused or incomplete answer ends the run with a failure and leaves the last page in `dist/` | `npm test` |
| The finished page, with Playwright and axe | A reader finds each fact by its words, at phone and laptop width, with the keyboard, and with no accessibility fault that a tool can find | `npm run test:browser` |

`npm run check` runs lint, types and both kinds. The pipeline runs the same command on each pull request and before each deploy, and then builds the page with the real facts. A builder's computer uses the installed Chrome. The pipeline uses the browser that belongs to Playwright.

## Environments

| Environment | Address | Deployed by |
| --- | --- | --- |
| Local | `dist/index.html` | `npm run build` |
| Staging | https://ammfed.github.io/status-page-pilot/staging/ | `.github/workflows/deploy.yml`, on each merge to the main branch |
| Production | https://ammfed.github.io/status-page-pilot/ | `.github/workflows/deploy.yml`, on a version tag, or by hand with the name of an existing version tag, after approval |
| Both, with new facts and the same code | The same addresses | `.github/workflows/refresh.yml`, every hour, when a release changes and when an issue that a builder wrote changes. It needs no approval |

One job checks and builds with read access. A second job, which runs no package, puts the finished files on the branch `gh-pages`: staging changes only `staging/`, and production changes everything except `staging/`. The page uses relative links only, because it is served from both paths.

New code reaches a target only through a deploy. Each deploy leaves the commit that it was built from in `commit.txt` beside the page. A refresh reads that file for each target, builds that commit again and publishes it, so the facts are new and the code is the same. A target that was never deployed has no such file and is left out. A refresh publishes only while the target still runs the commit that it built, so a deploy that comes at the same moment wins, and the next refresh takes its code. The program writes the time of the reading into `read-at.txt` beside the page. A refresh publishes nothing when the target already holds a later reading, so a slow run cannot bring older facts back. A deploy always publishes, because it brings new code. The two targets are built and published apart, so a fault in the code of staging cannot hold production back.

When GitHub refuses or cuts short an answer, the program ends with a failure in the step Build. No page reaches the job that publishes, which stops at its first step, and the last page stays.

Both workflows publish with the same two files in `.github/scripts/`: `publish.sh` writes the branch, and `wait-until-served.sh` checks the address. When the branch changed since the checkout, `publish.sh` takes the newest branch and places its files again. It does not rebase, because a deploy and a refresh can write the same target, and a rebase could mix two pages. For the same reason `wait-until-served.sh` ends with success and a notice when the branch holds a newer page of its target, because the address will never serve the older one.

GitHub Pages builds the site again after each push to `gh-pages`, and has a soft limit of 10 builds in an hour. A refresh pushes once for each target, so the hourly run makes two. All refreshes share one concurrency group: at most one run works and one waits, and a newer run takes the place of the one that waits. No change is lost, because each run reads all facts again. A run ends only when the addresses serve its pages, so a burst of changes becomes a few runs one after the other. This slows the builds down and does not count them, so a busy hour, or deploys beside it, can still pass 10. GitHub names no fixed result for that. It says that it may not be able to serve a site above its limits, or may write to the owner. When a build comes late, the run fails after 8 minutes, and the address serves its last page until a build arrives.

## Quality needs

- The facts are never older than 24 hours without a warning. A run starts every hour and after a change, and the reader's browser gives the warning when the runs stop.
- The page works in the current versions of Chrome, Safari, Firefox and Edge, at 390 pixels and wider.
- WCAG 2.2, level AA.
- No cost: free GitHub features only.
