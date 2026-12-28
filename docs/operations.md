# Operations: Status page pilot

Comes from: `docs/architecture.md` and the pipeline in `.github/workflows/`.

This document is for a person who did not build the product and must deploy it, check it or bring it back. Each command is written in full. Run the commands in a copy of the repository on a computer with Node.js 24, Google Chrome and the GitHub command line `gh`, signed in as a person who can write to the repository. Run `npm ci` and `git fetch --tags origin` once before the first command.

## Where it runs

| Environment | Address | Hosting | Who has access |
| --- | --- | --- | --- |
| Staging | https://ammfed.github.io/status-page-pilot/staging/ | GitHub Pages, the folder `staging/` of the branch `gh-pages` | Everybody can read it. A merge to `main` deploys it |
| Production | https://ammfed.github.io/status-page-pilot/ | GitHub Pages, the root of the branch `gh-pages` | Everybody can read it. A version tag deploys it after the approval of @ammfed |

No server and no store exist. Each address serves one finished page with its files, a file `commit.txt` with the commit that the page was built from, and a file `read-at.txt` with the time when the page read its facts.

## Deploy

- **Staging:** each merge to `main` starts the workflow `deploy`. It runs all checks, builds the page with the facts of that moment and publishes it to staging. See the run with `gh run list --workflow deploy.yml --limit 3`.
- **Production:** these are the steps. In a project that uses the zero-to-one workflow, its `ship` skill leads through them.
  1. Push a version tag on a commit of `main`, such as `git tag v1.0.0 <commit> && git push origin v1.0.0`. Any tag that starts with `v` deploys, so use this form only for versions. The workflow `deploy` starts, runs all checks and builds the page.
  2. The job `publish` waits for an approval. @ammfed opens the run on GitHub (`gh run list --workflow deploy.yml --limit 1` shows it, and `gh run view <run id> --web` opens it), chooses "Review deployments", marks `production` and chooses "Approve and deploy".
  3. The job publishes the page and waits until the address serves it. It also ends when a newer publish has replaced this one in the meantime.
- **By hand:** `gh workflow run deploy.yml -f ref=<branch, tag or commit> -f environment=staging` deploys any commit to staging. For production the workflow takes a version tag only: `gh workflow run deploy.yml -f ref=v1.0.0 -f environment=production`. It waits for the same approval.

## Check that it works

Run the smoke run of the verification skill on the address. It only reads, so it is safe on production:

```bash
node .claude/skills/verify-status-page/verify.mjs https://ammfed.github.io/status-page-pilot/ --smoke
```

A healthy answer ends with "Result: pass" and exits with 0. The first lines name the commit of the page and the age of its facts. Without `--smoke` the run checks every feature. `.claude/skills/verify-status-page/SKILL.md` describes the evidence that a run keeps.

By eye: the page shows the name of the product, a count such as "7 of 8 parts work", and a line "Facts read" with a time less than two hours ago.

## Roll back

Deploy the version before the faulty one again. This takes about five minutes and the approval for production.

1. Get the tags: `git fetch --tags origin`.
2. Find the version that is live now: `node .claude/skills/verify-status-page/verify.mjs doctor https://ammfed.github.io/status-page-pilot/` prints the commit of the page, and `git tag --points-at <that commit>` names its tag.
3. Find the version before it: `git tag --sort=-creatordate | head -5` lists the newest tags first. The last good version is the one after the live tag in this list. The first release has no version before it. Then correct the fault on `main` and deploy a new version tag.
4. A production run that still waits for its approval holds the place of the next one. Stop it first: `gh run list --workflow deploy.yml --status waiting` shows it, and `gh run cancel <run id>` stops it.
5. Start the deploy: `gh workflow run deploy.yml -f ref=<last good tag> -f environment=production`.
6. @ammfed approves the run, as under Deploy.
7. Check: `node .claude/skills/verify-status-page/verify.mjs https://ammfed.github.io/status-page-pilot/ --smoke --expect <last good tag>` ends with "Result: pass".

For staging, use `-f ref=<last good commit> -f environment=staging` in step 5, and `--expect <last good commit>` with the address of staging in step 7. No approval is needed there.

A rollback changes the code of the page. The facts are always the newest ones, because each deploy reads them again. From then on the hourly refresh builds production with the rolled-back code, because it reads the commit from `commit.txt`.

Not tested yet. The Ship phase tests these steps on staging and writes the date here.

## Configuration and secrets

| Name | What it is for | Where it is set |
| --- | --- | --- |
| `status.config.json` | The project that the page shows, the name, the sentence and the address of the product | A file in the repository. The README says what each key takes |
| `GITHUB_TOKEN` | Lets a workflow read the public facts with a higher limit, and lets the job `publish` write to the branch `gh-pages` | GitHub gives it to each run. Nobody stores it |
| Environments `staging` and `production` | `production` asks for the approval of @ammfed | Settings of the repository, Environments |
| Ruleset `main` | The main branch takes a change only through a pull request with the passing checks `check` and `dependency-review` | Settings of the repository, Rules |

The product has no secret of its own. Write the names only if one is added. A value written here could be used by everyone who can read the repository.

## Watching it

- **The page watches itself.** When its facts are more than 24 hours old, the page shows a note at the top for every reader. This is the sign that the refresh stopped.
- **The refresh.** The workflow `refresh` runs every hour at minute 17 and after each change of a release or of an issue that a builder wrote. It builds staging and production again, each with the code that it already runs. See it with `gh run list --workflow refresh.yml --limit 5`. A run that is "cancelled" was replaced by a newer run, which is normal.
- **Alerts.** GitHub sends an email for a failed run to the person who last changed the workflow file, when that person has such emails turned on under Settings, Notifications, Actions. No other alert exists.
- **Logs.** `gh run view <run id> --log-failed` shows the failed step of a run.

What a failure means and what to do. After each repair, the doctor of the verification skill must exit with 0: `node .claude/skills/verify-status-page/verify.mjs doctor <address>`.

| Sign | Likely cause | What to do |
| --- | --- | --- |
| The note for old facts shows, and the newest runs of `refresh` failed in the step "Build" | GitHub did not answer, or the limit of requests was reached | Wait for the next hour, or start a run by hand with `gh workflow run refresh.yml` |
| The note for old facts shows, and the newest runs of `refresh` failed in another step | A defect in the pipeline, or GitHub Pages did not take the new page | Read the failed step with `gh run view <run id> --log-failed`. Run it again with `gh run rerun <run id>`. If it fails again in the same way, open an issue with the label `bug` and the lines of the log |
| The note for old facts shows, and the runs of `refresh` pass | The page that the reader has open is old, or GitHub Pages still serves an old copy | Load the page again. Then compare `read-at.txt` at the address with the time of the last run. If the file is old after 10 minutes, deploy again by hand, as under Deploy |
| No run of `refresh` for hours | GitHub turns off a scheduled workflow after 60 days with no activity in the repository | Turn it on with `gh workflow enable refresh.yml`, then start a run with `gh workflow run refresh.yml` |
| A run failed in "Wait until the address serves every published file" | GitHub Pages was slow, or more than 10 builds ran in one hour | Open `commit.txt` at the address. If it shows the new commit, nothing is to do. If not, wait an hour and run `gh run rerun <run id>` |
| The page shows a wrong count or word | A defect in the rules, or a change on GitHub in the last hour | Run the verification without `--smoke`. A difference that stays after the next refresh is a defect: open an issue with the label `bug` and roll back if the page misleads |
| The address of production answers 404 and no version tag exists | Production was never deployed | Nothing is wrong. The first version tag deploys it |
| An address that worked answers 404 | GitHub Pages is turned off, or the branch `gh-pages` is gone | Settings, Pages: deploy from the branch `gh-pages`, folder `/`. Then deploy staging and production again |

## Data

The product stores no data. It reads public facts from GitHub and writes one page. The branch `gh-pages` holds only the published pages, and a deploy builds them again from the code and the facts. Nothing is backed up, and nothing needs a restore.

## Routine work

| What | When | Who |
| --- | --- | --- |
| Merge or close the pull requests of Dependabot for npm packages and GitHub Actions | Each week, when they come | A builder |
| Look at the runs of `refresh` | When the note for old facts shows | A builder |
| Read the page with a real screen reader after a change of its structure | Before a release | A builder |

A release publishes a component list and a signed build record with the workflow `release`. `docs/security.md` says how to check them.

## Who to ask

| For | Person or role | How to reach |
| --- | --- | --- |
| Approval of a production deploy, access to the repository | @ammfed, the owner of the repository | A comment on the issue or the pull request |
| A wrong fact on the page, a defect | A builder | An issue in this repository with the label `bug` |
