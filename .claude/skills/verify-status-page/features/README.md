# Status page verification map

This folder is the maintained source for verifying what a reader of the status page can do. Each file is one part of the product, as the spec names it. Read this index before you drive the page, then use the file of the feature.

## Baseline preconditions

- A deployed page at an address, and a copy of the repository with `npm ci` done and `gh` signed in.
- `node .claude/skills/verify-status-page/verify.mjs doctor <address>` exits with 0.
- Nothing is seeded. The page shows the real facts of the repository in `status.config.json`, so the expected values come from GitHub at the moment of the run.

## Driving conventions

- Run every command from the root of the repository.
- `verify.mjs <address> --only <id>` drives one feature. The id is in the table below.
- The script finds things on the page by role and name where it can, such as the list "The parts of the product" and the link "Answer".
- The script only reads. Do not change an issue or a release on the real repository to produce a state. A state that the real facts do not have is covered by the browser tests, which each file names.

## Proof and skip reporting

- A proof is the `report.md` of a run with the pictures of the feature, from the evidence folder that the run names.
- When the real facts do not show a sub-feature, such as a waiting decision, say "not seen on the deployed page" and name the browser test that covers it. Do not report it as verified.
- When an issue changed after the page read its facts, wait for the next refresh and run again before you report a failure.

## Features

| Id          | Feature                                | File                         |
| ----------- | -------------------------------------- | ---------------------------- |
| `page`      | The page opens with its own files only | [page.md](page.md)           |
| `steps`     | See how far the project is             | [steps.md](steps.md)         |
| `movement`  | See whether the project is moving      | [movement.md](movement.md)   |
| `parts`     | See what works and what comes next     | [parts.md](parts.md)         |
| `decisions` | See each decision that waits for you   | [decisions.md](decisions.md) |
| `release`   | Open the newest release                | [release.md](release.md)     |
| `fresh`     | Know how fresh the facts are           | [fresh.md](fresh.md)         |
| `devices`   | Read the page on any device            | [devices.md](devices.md)     |
| `setup`     | Set the page up for another project    | [setup.md](setup.md)         |

The smoke run drives `page`, `parts` and `fresh`.

## Feature entry contract

Each file starts with a title and one paragraph about what the reader gets. Then it has four parts in this order: `Sub-features`, `How to get to it (user POV)`, `Driving it with verify.mjs`, and `Gotchas`.
