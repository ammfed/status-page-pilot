# Set the page up for another project

A builder shows another public project by changing one file, `status.config.json`. The README has the steps under "Show another project".

## Sub-features

- `setup.build`: the build of a copy with another `repository` writes a page with that project's name and facts.
- `setup.refuse`: a wrong or missing value stops the build with one sentence that says what to write.

## How to get to it (user POV)

- Follow "Show another project" in `README.md`.

## Driving it with verify.mjs

Preconditions: `npm ci` done and `gh` signed in. This feature is no part of a deployed page, so `verify.mjs` does not drive it. Use these commands. They work in a scratch copy and leave the repository as it was.

- Make the copy: `scratch=$(mktemp -d) && git worktree add --detach "$scratch" HEAD && ln -s "$PWD/node_modules" "$scratch/node_modules"`. The folder holds the files of the repository.
- Point it at another project: `printf '{"repository":"pallets/itsdangerous","name":"ItsDangerous","summary":"Signs data so that it can pass through places that are not trusted."}\n' > "$scratch/status.config.json"`.
- Build: `(cd "$scratch" && GITHUB_TOKEN=$(gh auth token) npm run build)`. The last line names `pallets/itsdangerous` and its numbers of issues and releases.
- Read the result: `grep -o '<title>[^<]*' "$scratch/dist/index.html"`. It prints `<title>ItsDangerous: No parts planned yet`.
- Refuse a wrong value: `printf '{"repository":"not a project"}\n' > "$scratch/status.config.json" && (cd "$scratch" && npm run build)`. The build stops with a sentence that names the key to correct, and exits with 1.
- Clean up: `git worktree remove --force "$scratch"`.

## Gotchas

- The other project must be public. GitHub answers 404 for a private one.
- `tests/build.test.ts` and `tests/config.test.ts` cover each wrong value with recorded facts.
