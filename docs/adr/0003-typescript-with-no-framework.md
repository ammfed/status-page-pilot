# The program is TypeScript that Node.js runs directly, with no framework

The product is one page that a scheduled run writes. Node.js 24 runs TypeScript files without a build step, has `fetch` for GitHub and has its own test runner. So the program uses Node.js alone and writes the page as text. The only packages are tools for checks: TypeScript for types, Biome for lint and format, and Playwright with axe for the finished page in a real browser. The page that a stakeholder opens contains none of them.

## Considered options

- **A site generator such as Astro.** It gives components, routes and a bundler. One page needs none of these, and each package needs updates and can carry a weakness.
- **Plain JavaScript.** It needs no type check step. But the facts from GitHub pass through three modules, and types catch a wrong name there before a reader sees it.

## Consequences

- The program writes HTML itself, so one function must make every text from GitHub harmless. `docs/security.md` names it, and a test proves it.
- Node.js removes the types and does not check them. The pipeline runs the type check as its own step.
