# Security: Project status page

Comes from: `docs/brief.md`, `docs/architecture.md` and the zero-to-one baseline.

## Data

| Data | Sensitivity | Stored where | Who can read it | Kept for |
| --- | --- | --- | --- | --- |
| Titles, dates, labels and state of issues, release names and notes | Public | In the published page, on the branch `gh-pages` | Everybody | Until the next reading; older versions stay in the branch history |
| Public GitHub user names | Public, personal | The program reads whether an issue is assigned and whether a builder wrote it, and keeps no name. A title or a note that holds a name is published as written. Recorded facts for tests hold no names | Everybody, when a title or note holds one | Until it is removed from the page and from the history of `gh-pages` |
| `GITHUB_TOKEN` of a workflow run | Secret | GitHub creates it for each run and ends it with the run | The run | Minutes |

The page has no form, no sign-in, no cookie and no tracking. Its one script compares the time of the reading with the reader's clock, and sends nothing.

## Threats

| Entry point | What could go wrong | What stops it | Checked by |
| --- | --- | --- | --- |
| Titles and notes from GitHub. Anybody with an account can open an issue in a public repository | A title carries HTML or a script and runs in a stakeholder's browser | `escape` makes every text harmless. The page's content security policy allows only its own files, and one `style` element by the hash of its text, which holds only numbers. | A test with a hostile title, and the browser test of the policy |
| An issue that an outsider wrote. Its author can change the text after a builder gave it a label | The page shows a misleading question and leads stakeholders to it | Only issues that the owner, a member or a collaborator of the project wrote reach the page | A test with an outside author |
| Links in the page | A link leads to a `javascript:` address or to a wrong site | The page builds a link to an issue from the configured project and the number of the issue, and never from a text of GitHub. The address of the product must start with `https:` | A test of both kinds of link |
| The configuration file | A wrong value shows another project or no project | Validation stops the run. Changes need a pull request | A test of each wrong value |
| Answers of GitHub | A partial or refused answer shows a wrong status | The run stops and publishes nothing. The program ends with a failure before it writes, so the step Build fails and the job that publishes finds no page | A test with a refused and an incomplete answer, for the reading and for the whole program |
| The events that start `refresh.yml`: the hour, a change of an issue, a change of a release, and a builder by hand. Anybody with an account can open an issue and write a comment | Somebody outside makes a run execute their text, or write to the site | No workflow listens to comments. An issue that somebody outside wrote starts no job, because the first job asks for the role of its author. A run takes no word from its event: no title, no text and no name of a branch reaches a command. It builds only the commits that the deploys left in `commit.txt`, and the job that writes runs only the two publish scripts. A run for an issue or for the hour takes its workflow from the main branch, a run for a release takes it from the tag of that release, and only a builder can change either | `actionlint` on each pull request, and review of each change to a workflow |
| Many events in a short time. Each refresh makes GitHub Pages build twice, and GitHub has a soft limit of 10 builds in an hour | GitHub delays the page or does not serve it, or a run for an outsider's issue pushes out a run that waits | One concurrency group for the whole of `refresh.yml`: one run works, one waits, and a newer run replaces only the one that waits. A run for an outsider's issue starts no job and has a group of its own. A busy hour can still pass 10. Then a run can fail after 8 minutes, the address serves its last page until a build arrives, and that page warns when its facts are older than 24 hours | `actionlint` on each pull request, and review of each change to a workflow |
| The reader's clock | A clock that is wrong by a day shows the warning for fresh facts, or none for old ones | The page always shows the time of the reading in UTC, with or without the warning | The browser test that moves the clock |
| Workflows and their actions | A changed action or package alters the page | Least permission for each job, actions pinned to a full commit, a lock file, Dependabot, dependency review, and a main branch that asks for the check `check` | The pipeline, and review of each update |
| The job that publishes. Staging and production share the branch `gh-pages` | Code that is not released, or a changed package, replaces production | The build has read access only. A separate job with no packages publishes the finished files. It writes the root of the site only for an approved release, or for a refresh of the commit that such a release left in `commit.txt`. A refresh checks that the file holds a full commit, and publishes only while production still runs it | The first run of each path, a comparison of production before and after a deploy to staging, and trials of `publish.sh` against a copy of the branch |
| The branch `gh-pages` | Somebody with write access changes the page by hand, or names another commit in `commit.txt` for the next refresh | Only builders have write access, a ruleset refuses a forced push and a deletion, and each run replaces the files it owns | The ruleset `gh-pages`, and the branch history |

## Baseline

| Standard | How this project meets it | Evidence | Status |
| --- | --- | --- | --- |
| NIST SSDF 1.1 | Requirements here, protected main branch, review of each change, all tests on each pull request, alerts after release | `AGENTS.md`, the ruleset `main`, the pipeline | not yet: the pipeline comes with the first ticket |
| OWASP ASVS 5.0.0, level 1 | Most chapters cover sign-in, sessions, forms and stores, which this product does not have. These apply: 1.2.1 to 1.2.3 (encoding of text, links and script data), 2.1.1, 2.2.1 and 2.2.2 (validation), 3.2.2 (text shown as text), 3.4.1 and 3.4.2 (HTTPS only, cross-origin access), 4.1.1 (content type), 12.1.1, 12.2.1 and 12.2.2 (TLS), 13.4.1 (no source control data), 14.2.1 (no token in an address), 15.1.1 and 15.2.1 (time limits for updates), 15.3.1 (only the fields that are needed). GitHub Pages sets the headers, so the project can read them and cannot change them. Its answer for this site on 28 December 2026 told browsers to use HTTPS for one year | The tests named above, and the manual list below | not yet |
| SLSA 1.2 build record | A signed record for the archive of each release | The release workflow | not yet |
| List of software components | GitHub's list in SPDX 2.3, attached to each release | The release workflow | not yet |
| WCAG 2.2, level AA | The floor in `docs/design.md`, axe on the finished page, a manual check in Test | The browser tests | not yet |
| Conventional Commits 1.0.0 and Semantic Versioning 2.0.0 | Rule in `AGENTS.md`; the tag of each release | Commit and release history | partly: there is no release yet |

The page also carries a content security policy in a `meta` element, which goes beyond level 1. A `meta` element cannot forbid that another site shows the page in a frame. The page has no action to misuse there.

## Manual checks before a release

- [ ] The published page loads nothing from another address (ASVS: the browser's trust in outside content).
- [ ] The page is reached by HTTPS only, and the HTTP address leads to it (ASVS: transport security).
- [ ] The page source, the repository and its history hold no secret.
- [ ] The branch `gh-pages` holds only what the pipeline wrote.
- [ ] Keyboard order, visible focus and sensible reading order on every screen.
- [ ] The page reads well at 200 percent zoom and at a width of 320 pixels.

## Secrets and access

The project has no stored secret. Workflows use the token that GitHub gives each run, with read access, and write access only in the job that publishes. @ammfed is the owner and the only administrator, and removes a person in the repository's access settings.

## Dependencies

The published page has none, apart from a typeface file with an open licence that is kept in this repository. The tools for checks are pinned in `package-lock.json`. Dependabot proposes updates each week and reports known weaknesses. A critical or high weakness is fixed within 7 days, any other within 30 days. The dependency review refuses a pull request that adds one.

## Project rules

None beyond the baseline. The accepted brief says "none known beyond the baseline" (@ammfed, 2026-12-27).

## Reporting a vulnerability

Report it in private on the repository's Security page, with "Report a vulnerability". @ammfed answers within seven days.

## Accepted risks

| Risk | Why it is accepted | Accepted by | Date | Review on |
| --- | --- | --- | --- | --- |
| GitHub stops a schedule after 60 days with no activity in the repository, and the page grows old | The page itself warns the reader after 24 hours | @ammfed, with the decision in `docs/adr/0001-*.md` | 2026-12-27 | 2027-06-27 |
| Nobody outside reviews a change before it merges. A fresh session of the coding agent reviews it, and the pipeline checks it | The pilot has one builder | @ammfed | 2026-12-28 | With the second builder |
| One person owns the project and approves releases alone | The pilot has one builder | @ammfed | 2026-12-28 | With the second builder |
