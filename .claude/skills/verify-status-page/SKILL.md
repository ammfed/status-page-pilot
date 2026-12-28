---

name: verify-status-page
description: Verifies a deployed status page of this repository as a reader sees it. It opens the page at an address in Chrome, compares what the page says with the facts of the repository on GitHub, and keeps pictures and a report as evidence. Use it after a deploy to staging or production, as evidence for a pull request that changes the page, in the Test phase for every feature, and when someone asks whether the page is right.
---

# Verify the status page

The product is one static page. A workflow builds it from the GitHub data of the repository in `status.config.json` and publishes it. A reader touches only that page, so a verification drives the published page in a browser. One script does it: `.claude/skills/verify-status-page/verify.mjs`. The script only reads, from the page and from GitHub. It changes no data, so every run is safe on production.

The addresses:

- Staging: `https://ammfed.github.io/status-page-pilot/staging/`
- Production: `https://ammfed.github.io/status-page-pilot/`

## Launch

There is nothing to start for a deployed page. Run these once in a fresh copy of the repository:

```bash
npm ci
gh auth status
```

`gh auth status` must show a signed-in account, because the script takes its GitHub token from `gh auth token` when `GITHUB_TOKEN` is not set. Without a token GitHub allows 60 requests in an hour, which is enough for about ten runs.

The script uses the Chrome of the computer. Set `CI=1` to use the browser that `npx playwright install --only-shell chromium` installs.

To verify a change before it is deployed, the browser tests are the tool: `npm run test:browser` builds the page from recorded facts and opens it. This skill is for a page that is already published.

## Doctor

```bash
git fetch --tags origin
node .claude/skills/verify-status-page/verify.mjs doctor <address> --expect origin/main
```

It prints the commit that the page was built from, whether this copy of the repository knows that commit, and how old the facts of the page are. `--expect` takes the branch, tag or commit that the page must be built from: `origin/main` for staging after a merge, and the version tag for production. Without it the doctor accepts any known commit, also the one before a deploy.

It exits with 1 in these cases:

- The address does not answer. Production answers 404 until the first version tag is deployed, and then there is nothing to verify.
- The commit is unknown. Run `git fetch --tags origin`.
- The page is not built from the expected commit. A deploy takes about five minutes: `gh run list --workflow deploy.yml --limit 3` shows it. Run the doctor again when the run has finished.
- The facts are older than 150 minutes. Look at the newest run of the workflow `refresh`, as `docs/operations.md` says.

Run it first whenever a result looks wrong. Every other run starts with the doctor too, takes `--expect` too, and exits with 1 when the doctor found a problem.

## Drive

```bash
# Every feature
node .claude/skills/verify-status-page/verify.mjs <address>
# The smoke run: the page opens, the count and the rooms are right, the time of the reading is right
node .claude/skills/verify-status-page/verify.mjs <address> --smoke
# Chosen features, by the ids of the map. An id that the map does not have stops the run
node .claude/skills/verify-status-page/verify.mjs <address> --only decisions,release
```

The script exits with 0 when every chosen feature passes, and with 1 when one fails. A failure says what the page says and what the repository says. `features/README.md` is the map: one file for each part of the product, with the id that `--only` takes, what the script checks, and what it cannot check.

Read this before you trust a failure: the page reads its facts once an hour and after each change of an issue or a release. The script reads GitHub at the moment of the run. When an issue changed after the page read its facts, the script names it in the line "Changed on GitHub after the reading". Wait for the next run of the workflow `refresh`, then run again. A difference that stays is a defect.

## Evidence

Each run writes a folder `verification/<address>-<time>/`, which git ignores. `--out <folder>` chooses another place. It holds:

- `report.md` and `report.json`: the address, the commit, the time of the reading, and for each feature the result and what was seen.
- `page-320.png` to `page-1920.png`: the whole page at five widths, and `fresh-25-hours-later.png`: the page for a reader whose clock is 25 hours after the reading.
- `page.aria.yml`: the page as a screen reader gets it.
- `github-facts.json`: the issues and releases that the script compared the page with.

A proof shows what a reader sees, and the facts that it was compared with. So attach `report.md` and the pictures of the changed feature to a pull request or an acceptance. A passing run of the tests is no proof of a deployed page.

## Cleanup

The script closes the browser that it started. It leaves no process, and it writes only into the evidence folder. Keep that folder until the pull request or the acceptance that uses it is closed. Then delete it by its name.

## Limits

- The feature `setup` (show another project) is not part of a deployed page. `features/setup.md` has its own commands.
- The script checks the step on the page with two signs only: no step after Build while a part is open, and no step after Plan while no parts are planned. A step that is too early passes. The full rules for a step are tested in `tests/step.test.ts`, and `features/steps.md` says how to compare the signs by hand.
- In a room, the script checks the title and the state. It does not check the day after "Works since" or the list of finished parts.
- It does not try a real screen reader, Safari or Firefox.
