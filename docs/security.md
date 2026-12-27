# Security: Project status page

Comes from: `docs/brief.md`, `docs/architecture.md` and the zero-to-one baseline.

## Data

| Data | Sensitivity | Stored where | Who can read it | Kept for |
| --- | --- | --- | --- | --- |
| Titles, dates, labels and state of issues, release names and notes | Public | In the published page, on the branch `gh-pages` | Everybody | Until the next reading; older versions stay in the branch history |
| Public GitHub user names | Public, personal | Not stored. The program reads whether an issue is assigned, and keeps no name | Nobody | Not kept |
| `GITHUB_TOKEN` of a workflow run | Secret | GitHub creates it for each run and ends it with the run | The run | Minutes |

The page has no form, no sign-in, no cookie and no tracking.

## Threats

| Entry point | What could go wrong | What stops it | Checked by |
| --- | --- | --- | --- |
| Titles and notes from GitHub. Anybody with an account can open an issue in a public repository | A title carries HTML or a script and runs in a stakeholder's browser | `escape` makes every text harmless. The page's content security policy allows only its own files. Only tickets of the map and the spec, and issues with a builder's label, reach the page | A test with a hostile title, and the browser test of the policy |
| Links in the page | A link leads to a `javascript:` address or to a wrong site | Links come from GitHub's own answers and from the configuration. The program accepts only `https:` addresses | A test of the configuration |
| The configuration file | A wrong value shows another project or no project | Validation stops the run. Changes need a pull request | A test of each wrong value |
| Answers of GitHub | A partial or refused answer shows a wrong status | The run stops and publishes nothing | A test with a refused and an incomplete answer |
| Workflows and their actions | A changed action or package alters the page | Least permission for each job, a lock file, Dependabot, dependency review, a protected main branch | The pipeline, and review of each update |
| The branch `gh-pages` | Somebody with write access changes the page by hand | Only builders have write access, and the next run overwrites the change | Branch history |

## Baseline

| Standard | How this project meets it | Evidence | Status |
| --- | --- | --- | --- |
| NIST SSDF 1.1 | Requirements here, protected main branch, review of each change, all tests on each pull request, alerts after release | `AGENTS.md`, the ruleset `main`, the pipeline | not yet: the pipeline comes with the first ticket |
| OWASP ASVS 5.0.0, level 1 | Most chapters cover sign-in, sessions, forms and stores, which this product does not have. Those that apply are output encoding, content security policy, transport security and dependencies | The tests named above, and the manual list below | not yet |
| SLSA 1.2 build record | A signed record for the archive of each release | The release workflow | not yet |
| List of software components | GitHub's list in SPDX 2.3, attached to each release | The release workflow | not yet |
| WCAG 2.2, level AA | The floor in `docs/design.md`, axe on the finished page, a manual check in Test | The browser tests | not yet |
| Conventional Commits 1.0.0 and Semantic Versioning 2.0.0 | Rule in `AGENTS.md`; the tag of each release | Commit and release history | partly: there is no release yet |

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

The published page has none, apart from a typeface file with an open licence that is kept in this repository. The tools for checks are pinned in `package-lock.json`. Dependabot proposes updates each week and reports known weaknesses. The dependency review refuses a pull request that adds one.

## Project rules

None beyond the baseline. The accepted brief says "none known beyond the baseline" (@ammfed, 2026-12-27).

## Reporting a vulnerability

Report it in private on the repository's Security page, with "Report a vulnerability". @ammfed answers within seven days.

## Accepted risks

| Risk | Why it is accepted | Accepted by | Date | Review on |
| --- | --- | --- | --- | --- |
| GitHub stops a schedule after 60 days with no activity in the repository, and the page grows old | The page itself warns the reader after 24 hours | @ammfed, with the decision in `docs/adr/0001-*.md` | 2026-12-27 | 2027-06-27 |
| One person owns the project and approves releases alone | The pilot has one builder | @ammfed | 2026-12-28 | With the second builder |
