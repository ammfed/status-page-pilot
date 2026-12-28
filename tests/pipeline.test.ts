import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmod, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";

const script = (name: string) => new URL(`../.github/scripts/${name}`, import.meta.url).pathname;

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
    const { status } = spawnSync("bash", [script("wait-until-served.sh")], {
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

const OLD = "a".repeat(40);
const NEW = "b".repeat(40);
const STAGING = "staging/";

type Publish = { target: "production" | "staging"; commit: string; refresh?: boolean };

function git(...args: string[]): string {
  const { status, stdout, stderr } = spawnSync("git", args, { encoding: "utf8" });
  assert.equal(status, 0, stderr);
  return stdout;
}

/** A remote whose branch gh-pages holds the given files, in the place of the one on GitHub. */
async function withRemote(
  files: Record<string, string>,
  use: (remote: Awaited<ReturnType<typeof remoteIn>>) => Promise<void>,
) {
  const folder = await mkdtemp(join(tmpdir(), "publish-"));
  try {
    await use(await remoteIn(folder, files));
  } finally {
    await rm(folder, { recursive: true });
  }
}

async function remoteIn(folder: string, files: Record<string, string>) {
  const bare = join(folder, "remote.git");
  git("init", "--quiet", "--bare", "--initial-branch=gh-pages", bare);
  const seed = join(folder, "seed");
  git("clone", "--quiet", bare, seed);
  await write(seed, files);
  git("-C", seed, "add", "--all");
  const author = ["-c", "user.name=Somebody", "-c", "user.email=somebody@example.com"];
  git("-C", seed, ...author, "commit", "--quiet", "-m", "The last pages");
  git("-C", seed, "push", "--quiet", "origin", "HEAD:gh-pages");
  let runs = 0;

  return {
    head: () => git("-C", bare, "rev-parse", "gh-pages"),
    read: (path: string) => git("-C", bare, "show", `gh-pages:${path}`),
    paths: () => git("-C", bare, "ls-tree", "-r", "--name-only", "gh-pages").trim().split("\n"),
    /** A run of the pipeline that has checked the branch out and has not published yet. */
    async checkout(site: Record<string, string>) {
      const run = join(folder, `run-${++runs}`);
      await write(join(run, "site"), site);
      git("clone", "--quiet", bare, join(run, "pages"));
      const publish = ({ target, commit, refresh = false }: Publish) => {
        const { status, stdout, stderr } = spawnSync("bash", [script("publish.sh")], {
          cwd: run,
          encoding: "utf8",
          env: {
            PATH: process.env.PATH,
            TARGET: target,
            COMMIT: commit,
            REFRESH: String(refresh),
          },
        });
        assert.equal(status, 0, stderr);
        return stdout + stderr;
      };
      /** Waits for an address that serves another page three times and then the page of this run. */
      const wait = async (target: Publish["target"]) => {
        const curl = `#!/usr/bin/env bash
echo >> ../asked
file=\${@: -1}
file=\${file%%\\?*}
if [ "$(wc -l < ../asked)" -gt 3 ]; then cat "\${file##*/}"; fi
`;
        await write(join(run, "bin"), { curl, sleep: "#!/usr/bin/env bash\n" });
        for (const name of ["curl", "sleep"]) await chmod(join(run, "bin", name), 0o755);
        const { status, stdout, stderr } = spawnSync("bash", [script("wait-until-served.sh")], {
          cwd: run,
          encoding: "utf8",
          timeout: 10_000,
          env: {
            PATH: `${join(run, "bin")}:${process.env.PATH}`,
            TARGET: target,
            GITHUB_REPOSITORY: "somebody/bridge-status",
            GITHUB_REPOSITORY_OWNER: "somebody",
            GITHUB_RUN_ID: "1",
            GITHUB_STEP_SUMMARY: join(run, "summary"),
          },
        });
        assert.equal(status, 0, stderr);
        const asked = (await readFile(join(run, "asked"), "utf8")).length;
        return { stdout, asked };
      };
      return { publish, wait };
    },
  };
}

async function write(folder: string, files: Record<string, string>) {
  for (const [path, content] of Object.entries(files)) {
    await mkdir(dirname(join(folder, path)), { recursive: true });
    await writeFile(join(folder, path), content);
  }
}

/** The files of a target, as `publish.sh` left them. */
const published = (folder: "" | typeof STAGING, page: string, commit = OLD) => ({
  [`${folder}index.html`]: page,
  [`${folder}commit.txt`]: `${commit}\n`,
});

const BOTH = { ...published("", "Production"), ...published(STAGING, "Staging") };

test("a deploy to staging replaces staging and leaves production alone", { skip }, async () => {
  await withRemote({ ...BOTH, "staging/gone.css": "" }, async (remote) => {
    const { publish } = await remote.checkout({ "index.html": "New" });
    publish({ target: "staging", commit: NEW });
    assert.equal(remote.read("staging/index.html"), "New");
    assert.equal(remote.read("staging/commit.txt"), `${NEW}\n`);
    assert.equal(remote.read("index.html"), "Production");
    assert.equal(remote.read("commit.txt"), `${OLD}\n`);
    assert.deepEqual(remote.paths(), Object.keys(BOTH).sort());
  });
});

test("a deploy to production replaces production and leaves staging alone", { skip }, async () => {
  await withRemote({ ...BOTH, "gone.css": "" }, async (remote) => {
    const { publish } = await remote.checkout({ "index.html": "New" });
    publish({ target: "production", commit: NEW });
    assert.equal(remote.read("index.html"), "New");
    assert.equal(remote.read("commit.txt"), `${NEW}\n`);
    assert.equal(remote.read("staging/index.html"), "Staging");
    assert.equal(remote.read("staging/commit.txt"), `${OLD}\n`);
    assert.deepEqual(remote.paths(), [".nojekyll", ...Object.keys(BOTH)].sort());
  });
});

test("a refresh for a commit that the target no longer runs changes nothing", {
  skip,
}, async () => {
  await withRemote({ ...BOTH, ...published("", "Newer code", NEW) }, async (remote) => {
    const before = remote.head();
    const { publish } = await remote.checkout({ "index.html": "Older code" });
    publish({ target: "production", commit: OLD, refresh: true });
    assert.equal(remote.head(), before);
  });
});

const EARLIER = "2026-12-28T14:15:00.000Z";
const LATER = "2026-12-28T14:20:00.000Z";

for (const [target, folder] of [
  ["production", ""],
  ["staging", STAGING],
] as const) {
  test(`a refresh of ${target} with an older reading changes nothing`, { skip }, async () => {
    await withRemote({ ...BOTH, [`${folder}read-at.txt`]: `${LATER}\n` }, async (remote) => {
      const before = remote.head();
      const { publish } = await remote.checkout({
        "index.html": "Old",
        "read-at.txt": `${EARLIER}\n`,
      });
      publish({ target, commit: OLD, refresh: true });
      assert.equal(remote.head(), before);
    });
  });
}

test("a refresh with a newer reading replaces the page", { skip }, async () => {
  await withRemote({ ...BOTH, "read-at.txt": `${EARLIER}\n` }, async (remote) => {
    const { publish } = await remote.checkout({ "index.html": "New", "read-at.txt": `${LATER}\n` });
    publish({ target: "production", commit: OLD, refresh: true });
    assert.equal(remote.read("index.html"), "New");
    assert.equal(remote.read("read-at.txt"), `${LATER}\n`);
  });
});

test("a refresh of code that writes no time of the reading replaces the page", {
  skip,
}, async () => {
  await withRemote(BOTH, async (remote) => {
    const { publish } = await remote.checkout({ "index.html": "New" });
    publish({ target: "production", commit: OLD, refresh: true });
    assert.equal(remote.read("index.html"), "New");
  });
});

test("a deploy with an older reading still brings its code", { skip }, async () => {
  await withRemote({ ...BOTH, "read-at.txt": `${LATER}\n` }, async (remote) => {
    const { publish } = await remote.checkout({
      "index.html": "New",
      "read-at.txt": `${EARLIER}\n`,
    });
    publish({ target: "production", commit: NEW });
    assert.equal(remote.read("index.html"), "New");
  });
});

test("a push that loses a race arrives on the second try, beside the page that won", {
  skip,
}, async () => {
  await withRemote(BOTH, async (remote) => {
    const { publish: slower } = await remote.checkout({ "index.html": "New production" });
    const { publish: faster } = await remote.checkout({ "index.html": "New staging" });
    faster({ target: "staging", commit: NEW });
    assert.match(slower({ target: "production", commit: NEW }), /rejected/);
    assert.equal(remote.read("index.html"), "New production");
    assert.equal(remote.read("staging/index.html"), "New staging");
  });
});

for (const [target, other] of [
  ["production", "staging"],
  ["staging", "production"],
] as const) {
  test(`the wait for ${target} ends when a newer publish replaced its page`, { skip }, async () => {
    await withRemote(BOTH, async (remote) => {
      const ours = await remote.checkout({ "index.html": "Ours" });
      ours.publish({ target, commit: NEW });
      const newer = await remote.checkout({ "index.html": "Newer" });
      newer.publish({ target, commit: NEW, refresh: true });
      const { stdout, asked } = await ours.wait(target);
      assert.match(stdout, /^::notice::/m);
      assert.equal(asked, 1);
    });
  });

  test(`the wait for ${target} goes on after a publish to ${other}`, { skip }, async () => {
    await withRemote(BOTH, async (remote) => {
      const ours = await remote.checkout({ "index.html": "Ours" });
      ours.publish({ target, commit: NEW });
      const newer = await remote.checkout({ "index.html": "Newer" });
      newer.publish({ target: other, commit: NEW });
      const { stdout, asked } = await ours.wait(target);
      assert.doesNotMatch(stdout, /::notice::/);
      assert.ok(asked > 3);
    });
  });
}
