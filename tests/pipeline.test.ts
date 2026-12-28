import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmod, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

const SCRIPT = new URL("../.github/scripts/wait-until-served.sh", import.meta.url).pathname;

// The script needs GNU find, which the pipeline has and a Mac does not.
const skip = process.platform !== "linux";

for (const [target, address] of [
  ["production", "https://somebody.github.io/bridge-status/"],
  ["staging", "https://somebody.github.io/bridge-status/staging/"],
] as const) {
  test(`a deploy to ${target} waits for the address of its own repository`, { skip }, async () => {
    const folder = await mkdtemp(join(tmpdir(), "pipeline-"));
    await mkdir(join(folder, "site"));
    await writeFile(join(folder, "site/index.html"), "The page");
    // Stands in for the network: notes the address and answers with the published page.
    const curl = `#!/usr/bin/env bash\necho "\${@: -1}" >> ../asked\ncat index.html\n`;
    await writeFile(join(folder, "curl"), curl);
    await chmod(join(folder, "curl"), 0o755);
    const { status } = spawnSync("bash", [SCRIPT], {
      cwd: folder,
      timeout: 10_000,
      env: {
        PATH: `${folder}:${process.env.PATH}`,
        TARGET: target,
        GITHUB_REPOSITORY: "somebody/bridge-status",
        GITHUB_REPOSITORY_OWNER: "somebody",
        GITHUB_RUN_ID: "1",
        GITHUB_STEP_SUMMARY: join(folder, "summary"),
      },
    });
    const asked = await readFile(join(folder, "asked"), "utf8");
    const summary = await readFile(join(folder, "summary"), "utf8");
    await rm(folder, { recursive: true });
    assert.equal(status, 0);
    assert.equal(asked.split("?")[0], `${address}index.html`);
    assert.equal(summary, `Published to ${address}\n`);
  });
}
