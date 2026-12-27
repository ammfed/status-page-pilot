# The page is a static site that a scheduled run rebuilds

A stakeholder opens the page without a sign-in, and GitHub allows a browser with no sign-in only 60 requests per hour for each network address. So the page does not read GitHub in the browser. A scheduled run on GitHub Actions reads the project every hour and after each change, builds the finished page with the data inside it, and publishes it to GitHub Pages of the same repository. The page always opens, the data can be up to one hour old, and the page shows when its data was read and warns when the reading is older than 24 hours.

## Considered options

- **A reading in the browser at each visit.** The data is current, but a shared office network can reach the request limit, and then the page fails for every reader behind it.
- **A server with its own store.** It needs an account and a cost, and the brief rules both out.

## Consequences

- GitHub Pages serves one site for each repository. Production is the root of the site, and the version for testing lives under `/staging/`.
- GitHub switches a schedule off after 60 days with no activity in the repository. The warning for an old reading makes that visible on the page.
