# Status page pilot

A status page that shows the stakeholders of a software project where it stands. It reads the GitHub data of the project's repository, such as its issues, its board, its pull requests and its releases, and shows the result as one page that a person can read without a GitHub account.

This project is built with the zero-to-one workflow. `AGENTS.md` holds the rules for everyone who works here, and `docs/brief.md` will hold the brief.

## Run it

You need Node.js 24 and Google Chrome.

```bash
npm ci
npm run build     # reads GitHub and writes the page to dist/index.html
npm run check     # lint, types and all tests
```

GitHub answers 60 requests per hour without a sign-in, and one build needs up to 10. With a token it answers more: `GITHUB_TOKEN=$(gh auth token) npm run build`.

`status.config.json` names the project that the page shows.
