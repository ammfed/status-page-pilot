# GitHub Pages and scheduled GitHub Actions runs on the free plan

Research for ticket [#4](https://github.com/ammfed/status-page-pilot/issues/4). Read on 2026-12-27. Every claim comes from GitHub's own documentation or from the repositories of GitHub's own actions. The source stands beside each claim.

## Short answer

- **Pages serves static files only.** No server-side code runs. A public repository on GitHub Free may use it at no charge.
- **Limits:** the published site may be at most 1 GB, a deployment times out after 10 minutes, and traffic has a soft limit of 100 GB per month.
- **A workflow deploys in three steps:** `actions/configure-pages`, `actions/upload-pages-artifact`, `actions/deploy-pages`. The deploy job needs `pages: write` and `id-token: write`, and it targets the environment `github-pages`.
- **One repository serves one Pages site.** GitHub documents no public way to serve a testing version beside the stakeholders' version from one repository. The pull request preview of `deploy-pages` is in alpha and closed to the public.
- **Approvals work on the free plan in a public repository.** An environment can name up to six required reviewers. One approval is enough. A job that nobody approves fails after 30 days.
- **A schedule may run at most every 5 minutes.** The start time is not guaranteed. Runs can be late under load, and some can be dropped.
- **GitHub switches a schedule off** after 60 days with no repository activity in a public repository. It also stops when the account behind the schedule is suspended or deleted.
- Standard GitHub-hosted runners are free and unlimited for a public repository.

## 1. What Pages can serve

- Pages is "a static site hosting service that takes HTML, CSS, and JavaScript files straight from a repository". [What is GitHub Pages?](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)
- Pages "publishes any static files that you push". It "does not support server-side languages such as PHP, Ruby, or Python". [Creating a GitHub Pages site](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site#static-site-generators)
- A project site lives at `https://<owner>.github.io/<repositoryname>`. [What is GitHub Pages?](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#types-of-github-pages-sites)
- GitHub Free includes "GitHub Pages in public repositories". [GitHub's plans](https://docs.github.com/en/get-started/learning-about-github/githubs-plans)
- The site is public. A privately published site needs GitHub Enterprise Cloud. [Changing the visibility of your GitHub Pages site](https://docs.github.com/en/pages/getting-started-with-github-pages/changing-the-visibility-of-your-github-pages-site)
- Sites on `github.io` are served over HTTPS automatically. A custom domain is supported. [Securing your GitHub Pages site with HTTPS](https://docs.github.com/en/pages/getting-started-with-github-pages/securing-your-github-pages-site-with-https), [About custom domains and GitHub Pages](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/about-custom-domains-and-github-pages)
- GitHub logs the IP address of every visitor "for security purposes". [What is GitHub Pages?](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection)
- Pages may not run an online business, a shop or commercial software as a service. It should not handle passwords or card numbers. [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits#usage-limits), [GitHub Terms for Additional Products and Features, Pages](https://docs.github.com/en/site-policy/github-terms/github-terms-for-additional-products-and-features#pages)

## 2. Size and traffic limits

All of these come from [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits#usage-limits).

| Limit | Value |
| --- | --- |
| Published site | At most 1 GB |
| Source repository | 1 GB recommended |
| Deployment | Times out after 10 minutes |
| Bandwidth | 100 GB per month, soft limit |
| Builds | 10 per hour, soft limit. It "does not apply if you build and publish your site with a custom GitHub Actions workflow" |
| Request rate | Rate limits "may apply". A limited request gets HTTP status `429` |

- GitHub publishes no number for the request rate limit.
- When a site exceeds the quotas, GitHub "may not be able to serve your site", or GitHub Support may send an email that suggests a CDN or another host.
- The artifact that a workflow uploads has a second limit. The `tar` file "must be under 10 GB", and it may hold no symbolic or hard links. The action's README calls 1 GB the supported size and 10 GB an "unofficial" absolute maximum. [Using custom workflows with GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages#configuring-the-upload-pages-artifact-action), [upload-pages-artifact README](https://github.com/actions/upload-pages-artifact#artifact-validation)

## 3. How a workflow deploys to Pages

**Set the source.** In Settings, Pages, "Build and deployment", choose the source **GitHub Actions**. "GitHub Pages does not associate a specific workflow to the GitHub Pages settings." [Configuring a publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site#publishing-with-a-custom-github-actions-workflow)

**The steps.** Check out the code, build the static files, upload them with `actions/upload-pages-artifact`, deploy them with `actions/deploy-pages`. `actions/configure-pages` reads the site's metadata, such as its base URL and base path. [Configuring a publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site#creating-a-custom-github-actions-workflow-to-publish-your-site), [configure-pages action.yml](https://github.com/actions/configure-pages/blob/main/action.yml)

**What the deploy job needs.** [Using custom workflows with GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages#deploying-github-pages-artifacts)

- The permissions `pages: write` and `id-token: write`.
- `needs:` set to the build job, so that the artifact exists first.
- An `environment`. The default is `github-pages`.

**Why `id-token: write`.** The job sends an OIDC token to the Pages API. The token carries the branch of the run, and Pages uses it to check that the run may deploy. [deploy-pages README, OIDC](https://github.com/actions/deploy-pages#oidc)

**The environment `github-pages`.** GitHub creates it when it does not exist. GitHub recommends a rule so that only the default branch can deploy to it. [Configuring a publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site#creating-a-custom-github-actions-workflow-to-publish-your-site)

**The artifact.** It must be named `github-pages`. It is one `gzip` archive that holds one `tar` file. The upload action keeps it for 1 day by default. Since version 4 it leaves out hidden files, and the input `include-hidden-files` brings them back. It always leaves out `.git` and `.github`. [upload-pages-artifact README](https://github.com/actions/upload-pages-artifact#readme), [release v4.0.0](https://github.com/actions/upload-pages-artifact/releases/tag/v4.0.0)

**Concurrency.** GitHub's starter workflow puts all deploys in the concurrency group `pages` with `cancel-in-progress: false`. A running deploy finishes, and only the newest waiting run follows it. [starter workflow `pages/static.yml`](https://github.com/actions/starter-workflows/blob/main/pages/static.yml)

**Cost.** Standard GitHub-hosted runners are free "in public repositories" and "for GitHub Pages". [GitHub Actions billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions#included-compute-usage-and-storage)

### Current major versions of the three actions

Read from each repository's latest release and its major version tag on 2026-12-27.

| Action | Major version | Latest release | Published |
| --- | --- | --- | --- |
| [`actions/configure-pages`](https://github.com/actions/configure-pages/releases) | `v6` | `v6.0.0` | 2026-03-25 |
| [`actions/upload-pages-artifact`](https://github.com/actions/upload-pages-artifact/releases) | `v5` | `v5.0.1` | 2026-12-17 |
| [`actions/deploy-pages`](https://github.com/actions/deploy-pages/releases) | `v5` | `v5.0.1` | 2026-09-01 |

- `configure-pages` v6 and `deploy-pages` v5 moved to the Node 24 runtime. Their release notes name no other breaking change. [configure-pages v6.0.0](https://github.com/actions/configure-pages/releases/tag/v6.0.0), [deploy-pages v5.0.0](https://github.com/actions/deploy-pages/releases/tag/v5.0.0)
- `upload-pages-artifact` v5 moved to `upload-artifact` version 7 and added `include-hidden-files`. [upload-pages-artifact v5.0.0](https://github.com/actions/upload-pages-artifact/releases/tag/v5.0.0)
- An artifact from `upload-pages-artifact` v3 or newer needs `deploy-pages` v4 or newer. [upload-pages-artifact v3.0.0](https://github.com/actions/upload-pages-artifact/releases/tag/v3.0.0)
- **GitHub's examples lag behind the repositories.** The documentation page shows `configure-pages@v5`, `upload-pages-artifact@v4` and `deploy-pages@v4`. The starter workflow shows `@v5`, `@v3` and `@v5`. The READMEs show older tags again. Trust the release pages. [Using custom workflows with GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages), [starter workflow](https://github.com/actions/starter-workflows/blob/main/pages/static.yml)

## 4. A testing version beside the stakeholders' version in one repository

**The governing limit.** A project site has a "maximum of one pages site per repository". [What is GitHub Pages?](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#types-of-github-pages-sites)

GitHub documents no public feature that serves two versions from one repository. These are the ways its documentation and its own repositories name, each with its limits.

| Way | What GitHub documents | Limits |
| --- | --- | --- |
| Pull request preview, the input `preview` of `actions/deploy-pages` | The input exists. Its description says: "This feature is only in alpha currently and is not available to the public!" The REST endpoint that creates a deployment may return a `preview_url`. [deploy-pages action.yml](https://github.com/actions/deploy-pages/blob/main/action.yml), [REST: Create a GitHub Pages deployment](https://docs.github.com/en/rest/pages/pages#create-a-github-pages-deployment) | Not usable. GitHub documents no way to join the alpha and no date for a public release. |
| Privately published site | Access control for a Pages site. [Changing the visibility of your GitHub Pages site](https://docs.github.com/en/pages/getting-started-with-github-pages/changing-the-visibility-of-your-github-pages-site) | Needs GitHub Enterprise Cloud. Not on the free plan. It also changes who can see the one site, and adds no second site. |
| The build artifact of a workflow run | A run stores its artifact, and people can download it. [Downloading workflow artifacts](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/download-workflow-artifacts) | Not served as a website. The reader downloads an archive and opens it locally. The download needs read access to the repository. The Pages upload action keeps the artifact 1 day by default, and a public repository can keep artifacts at most 90 days. [Managing GitHub Actions settings for a repository](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/enabling-features-for-your-repository/managing-github-actions-settings-for-a-repository#configuring-the-retention-period-for-checks-workflow-runs-commit-statuses-artifacts-and-logs-in-your-repository) |
| A second environment, such as `staging` | Environments describe targets "like `production`, `staging`, or `development`", each with its own reviewers, branch rules and secrets. [Deploying with GitHub Actions](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/control-deployments#using-environments) | An environment gives separate rules, not a second Pages URL. The Pages deployment still replaces the one site. For Pages, GitHub says another environment name is possible "but this is not recommended". [deploy-pages README](https://github.com/actions/deploy-pages#security-considerations) |
| Publishing from a branch | The source is one branch and one folder, `/` or `/docs`. [Configuring a publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site#about-publishing-sources) | One source only. It gives no second site. |
| A second repository | Each repository can have its own project site at `<owner>.github.io/<repositoryname>`. [What is GitHub Pages?](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#types-of-github-pages-sites) | This leaves the "one repository" condition. It is the only documented way to get two separately served sites on the free plan. The second site is public too. |

**A folder inside the one site, such as `/staging/`.** This is our inference. GitHub does not document it as a way to stage. It follows from two documented facts: Pages serves whatever static files the artifact holds, and one deployment takes one artifact. The limits that follow are these.

- Both versions travel in the same artifact, so every deploy publishes both at once.
- Both pass the same environment `github-pages`, so one approval covers both.
- Both count toward the same 1 GB.
- Both are public. Anyone who knows the path can read the testing version.

## 5. Deploy approvals with environments

**Available on the free plan for a public repository.** GitHub Free includes "Deployment protection rules for public repositories". Required reviewers, wait timers and branch rules all work there. [GitHub's plans](https://docs.github.com/en/get-started/learning-about-github/githubs-plans), [Deployments and environments](https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments#required-reviewers)

**Required reviewers.** [Deployments and environments](https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments#required-reviewers)

- Up to six users or teams per environment.
- A reviewer needs at least read access to the repository.
- "Only one of the required reviewers needs to approve the job for it to proceed."
- "Prevent self-review" stops the person who started the run from approving it.

**How a review goes.** The job waits with the status "Waiting". A reviewer opens the run, clicks **Review deployments**, and approves or rejects. A rejected job fails the workflow. [Reviewing deployments](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/review-deployments)

**The time limit.** "If a job is not approved within 30 days, it will automatically fail." [Deploying with GitHub Actions](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/control-deployments#using-required-reviews-in-workflows), [Actions limits](https://docs.github.com/en/actions/reference/limits)

**Other rules.**

- A wait timer delays the job by 1 to 43,200 minutes.
- Branch and tag rules restrict which refs may deploy. They match the `GITHUB_REF` of the run.
- At most 6 protection rules can be enabled on one environment.
- Administrators can bypass the rules by default. The environment can forbid this.

Source for all four: [Deployments and environments](https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments)

**Who can set it up.** In a repository of a personal account, only the owner configures environments. In an organization, it takes `admin` access. Anyone who can edit workflows can create an environment by naming it in a workflow file, but it starts with no rules. [Managing environments for deployment](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments#creating-an-environment)

**A warning for this project.** If the repository becomes private on GitHub Free, the rules "will be ignored". [Managing environments for deployment](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments#prerequisites)

**Approvals and schedules together.** This is our inference from the rules above. A required reviewer on `github-pages` applies to every job that names that environment. A scheduled deploy would then wait for a person each time. GitHub documents no exemption for runs that a schedule starts.

## 6. How often a schedule may run, and how reliably it starts

All of these come from [Events that trigger workflows, `schedule`](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule), unless another source is named.

**How often.**

- "The shortest interval you can run scheduled workflows is once every 5 minutes."
- The syntax is POSIX cron with five fields. `@daily`, `@hourly` and similar are not supported.
- Times are UTC by default. An optional `timezone` field takes an IANA time zone name.
- One workflow may have several schedules.

**Where it runs.**

- Only when the workflow file is on the default branch.
- Always on the latest commit of the default branch.

**How reliably.**

- "The `schedule` event can be delayed during periods of high loads."
- "High load times include the start of every hour."
- "If the load is sufficiently high enough, some queued jobs may be dropped."
- GitHub's advice: "schedule your workflow to run at a different time of the hour".
- GitHub states no maximum delay and no guarantee that a run starts.

**Limits that apply to each run.** [Actions limits](https://docs.github.com/en/actions/reference/limits)

- A job on a GitHub-hosted runner may run 6 hours.
- The free plan allows 20 concurrent jobs.
- The `GITHUB_TOKEN` may make 1,000 API requests per hour per repository. This matters for a page built from GitHub data.

**Cost.** "Use of the standard GitHub-hosted runners is free and unlimited on public repositories." Larger runners are billed. [GitHub-hosted runners](https://docs.github.com/en/actions/reference/runners/github-hosted-runners#standard-github-hosted-runners-for-public-repositories), [GitHub Actions billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions)

**Terms of use.** Actions may not be used for an activity whose burden on GitHub's servers is "disproportionate to the benefits provided to users". On GitHub-hosted runners the work must relate to the repository's software project. [GitHub Terms for Additional Products and Features, Actions](https://docs.github.com/en/site-policy/github-terms/github-terms-for-additional-products-and-features#actions)

**Who gets the notification.** The user who last changed the cron line, or the user who last re-enabled the workflow. [Notifications for workflow runs](https://docs.github.com/en/actions/concepts/workflows-and-actions/notifications-for-workflow-runs)

## 7. When GitHub switches a schedule off

- **After 60 days without activity.** "In a public repository, scheduled workflows are automatically disabled when no repository activity has occurred in 60 days." [Events that trigger workflows, `schedule`](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule), [Disabling and enabling a workflow](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/disable-and-enable-workflows)
- **In a fork.** "When a public repository is forked, scheduled workflows are disabled by default." [Disabling and enabling a workflow](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/disable-and-enable-workflows)
- **When the actor's account goes.** A schedule "can stop running even though it is still enabled" when the account of its `actor` is suspended, deleted or deprovisioned. GitHub names two events that make a user the actor: changing the default branch, and committing a change to the cron line of a deactivated schedule. [Troubleshooting workflows](https://docs.github.com/en/actions/how-tos/troubleshoot-workflows), [Events that trigger workflows, `actor` for scheduled workflows](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#actor-for-scheduled-workflows)

**How to switch it back on.**

- Click **Enable workflow** on the workflow's page in the Actions tab, or run `gh workflow enable <workflow>`. [Disabling and enabling a workflow](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/disable-and-enable-workflows#enabling-a-workflow)
- A commit that changes the cron line, by a user with write access, reactivates a deactivated schedule. [Events that trigger workflows, `actor` for scheduled workflows](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#actor-for-scheduled-workflows)

## What could not be confirmed

- **What counts as "repository activity" for the 60 days.** GitHub does not define it. We could not confirm whether a scheduled run itself counts, whether a commit that the workflow pushes counts, or whether issues and comments count. Plan on a commit by a person.
- **Whether GitHub warns before it disables a schedule.** The documentation names no warning.
- **How late a scheduled run can be, and how often runs are dropped.** GitHub gives no figure.
- **The number behind the Pages request rate limit,** and what GitHub does in practice when a site passes the soft limits of 100 GB or 1 GB.
- **The pull request preview of `deploy-pages`.** We could confirm only that the input exists and is closed to the public. We found no documentation for it, for the `preview_url` field, or for a release date.
- **A `/staging/` folder as a way to stage.** It is our inference and not a pattern that GitHub documents. We did not test it.
- **Whether a deploy fully replaces the site.** GitHub says one deployment takes one artifact, but no page states in words that files from an earlier deploy are removed.
- **How "Prevent self-review" treats a scheduled run.** The run's actor is the user who last changed the cron line. GitHub does not say whether that user is then barred from approving.
- **Whether any exemption lets a scheduled run skip required reviewers.** We found none, but no page rules it out in words.
- **Nothing here was tested on a live repository.** All of it is read from documentation and from the actions' source. GitHub says of the Actions limits: "These limits are subject to change."
