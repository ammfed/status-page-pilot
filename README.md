# Status page pilot

A status page that shows the stakeholders of a software project where it stands. It reads the GitHub data of the project's repository, which is its issues, its releases and the documents of its workflow, and shows the result as one page that a person can read without a GitHub account.

This project is built with the zero-to-one workflow. `AGENTS.md` holds the rules for everyone who works here, and `docs/brief.md` holds the brief.

## Run it

You need Node.js 24 and Google Chrome.

```bash
npm ci
npm run build     # reads GitHub and writes the page to dist/index.html
npm run check     # lint, types and all tests
```

GitHub answers 60 requests per hour without a sign-in, and one build needs up to 10. With a token it answers more: `GITHUB_TOKEN=$(gh auth token) npm run build`.

`status.config.json` names the project that the page shows.

## Show another project

The page can show any public project on GitHub. A project that does not follow the eight steps of zero-to-one shows step 1, because the page finds none of the signs of a finished step.

You need the GitHub command line `gh`, signed in. Replace `my-status-page` with a name of your choice, but not with `<your name>.github.io`, because the deploy looks for the page under the name of the repository.

1. Copy this repository to your computer:

   ```bash
   git clone --no-tags --single-branch https://github.com/ammfed/status-page-pilot.git my-status-page
   cd my-status-page
   git remote remove origin
   npm ci
   ```

2. Change `status.config.json`. Any other key, and a missing or wrong value, stops the build with one sentence that says what to write.

   | Key          | What to write                                                                                         |
   | ------------ | ----------------------------------------------------------------------------------------------------- |
   | `repository` | The project to show, as `owner/name`, exactly as GitHub writes it. It must be public                  |
   | `name`       | The name of the product, which is the title of the page                                               |
   | `summary`    | One sentence that says what the product is                                                            |
   | `product`    | The address of the running product, which starts with `https:`. Leave the key out while there is none |

   Build the page with `GITHUB_TOKEN=$(gh auth token) npm run build` and open `dist/index.html`. Then run `npm run check`, because each deploy runs it too, and commit the change.

3. Create your repository, and the empty branch `gh-pages` that will hold the published page:

   ```bash
   gh repo create my-status-page --public --source . --push
   git push origin "$(git commit-tree "$(git mktree </dev/null)" -m "chore: start the published page"):refs/heads/gh-pages"
   ```

   The first command also starts a deploy. It can fail, because the next two steps are not done yet. Step 7 starts it again.

4. Turn on GitHub Pages. In your repository, open Settings, then Pages. Under "Build and deployment", choose the source "Deploy from a branch", the branch `gh-pages` and the folder `/ (root)`, and save.

5. Create two environments. Open Settings, then Environments, and choose "New environment" for each one:
   - `staging`, with no rule.
   - `production`, with "Required reviewers". Add yourself and save the rule. Leave "Prevent self-review" off when you work alone. Without this rule, a version goes to production with no approval.

6. In the project that the page shows, create the label for decisions, if it is not there:

   ```bash
   gh label create ready-for-human -R owner/name
   ```

   The page shows an open issue with this label as a decision that waits for a stakeholder, when the owner, a member or a collaborator of the project wrote it. Write the title as the question.

7. Run the first deploy to staging, and open `https://<owner>.github.io/my-status-page/staging/` when it is finished:

   ```bash
   gh workflow run deploy.yml -f ref=main -f environment=staging
   ```

8. Release to production with a version tag. Then open the run in the tab Actions, choose "Review deployments" and approve `production`. The page is at `https://<owner>.github.io/my-status-page/`.

   ```bash
   git tag v1.0.0
   git push origin v1.0.0
   ```

From then on, the page reads the facts again every hour. It also reads them after each change of an issue or a release, but only when the page and the project share one repository.

`AGENTS.md` and the forms in `.github/ISSUE_TEMPLATE/` still name the project board of this repository. They do not change the page. Name your own board there, or remove the line `projects:`, before you use the forms.
