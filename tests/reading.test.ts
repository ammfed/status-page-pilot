import assert from "node:assert/strict";
import { test } from "node:test";
import { readFacts } from "../src/reading/github.ts";
import { type Answer, replay } from "./facts/replay.ts";

const api = "https://api.github.com/repos/somebody/bridge";
const web = "https://github.com/somebody/bridge";

const person = { login: "a-user-name" };

const issue = {
  number: 5,
  title: "Cross the river",
  body: "## What to build\n\nFor the reader: A way to the other side.\r\n\nAsk @a-user-name.",
  user: person,
  labels: [{ name: "spec" }, "older-form"],
  state: "closed",
  state_reason: "completed",
  created_at: "2026-03-01T09:00:00Z",
  closed_at: "2026-03-04T10:00:00Z",
  assignees: [person],
  author_association: "OWNER",
  parent_issue_url: `${api}/issues/2`,
  html_url: `${web}/issues/5`,
};

const release = {
  name: "Version 1.0",
  tag_name: "v1.0.0",
  body: "It carries people.",
  draft: false,
  prerelease: false,
  published_at: "2026-04-01T12:00:00Z",
  author: person,
  html_url: `${web}/releases/tag/v1.0.0`,
};

const brief = [
  "# Brief",
  "Accepted by: @a-user-name, 2026-02-03",
  `Map: ${web}/issues/2`,
  "## Screens",
  "The product has screens.",
].join("\n");

const base64 = (text: string) => ({ encoding: "base64", content: btoa(text) });
const commit = (date: string) => ({ commit: { committer: { name: "a-user-name", date } } });

/** GitHub's answers for a small project. A test changes the answers that it is about. */
function github(changes: Record<string, Answer> = {}): typeof fetch {
  return replay({
    [`${api}/git/trees/HEAD?recursive=1`]: {
      body: { truncated: false, tree: [{ path: "docs/brief.md", type: "blob" }] },
    },
    [`${api}/contents/docs/brief.md`]: { body: base64(brief) },
    [`${api}/commits?path=docs%2Fbrief.md&per_page=100`]: {
      body: [commit("2026-02-05T08:00:00Z"), commit("2026-02-01T08:00:00Z")],
    },
    [`${api}/issues?state=all&direction=asc&per_page=100`]: { body: [issue] },
    [`${api}/releases?per_page=100`]: { body: [release] },
    ...changes,
  });
}

const read = (changes?: Record<string, Answer>) =>
  readFacts("somebody/bridge", undefined, github(changes));

test("the facts of a project are read from GitHub's answers", async () => {
  assert.deepEqual(await read(), {
    files: {
      issueTracker: null,
      design: null,
      architecture: null,
      security: null,
      verification: null,
    },
    brief: { addedAt: "2026-02-01T08:00:00Z", acceptedOn: "2026-02-03", map: 2, hasScreen: true },
    issues: [
      {
        number: 5,
        title: "Cross the river",
        forTheReader: "A way to the other side.",
        labels: ["spec", "older-form"],
        open: false,
        dropped: false,
        openedAt: "2026-03-01T09:00:00Z",
        closedAt: "2026-03-04T10:00:00Z",
        assigned: true,
        parent: 2,
        byBuilder: true,
        link: "https://github.com/somebody/bridge/issues/5",
      },
    ],
    releases: [
      {
        name: "Version 1.0",
        notes: "It carries people.",
        publishedAt: "2026-04-01T12:00:00Z",
        preRelease: false,
        link: "https://github.com/somebody/bridge/releases/tag/v1.0.0",
      },
    ],
  });
});

test("no user name of a person is kept", async () => {
  assert.doesNotMatch(JSON.stringify(await read()), /a-user-name/);
});

test("each file that is a sign has the day on which it first came to the main branch", async () => {
  const signs: [string, string, string][] = [
    ["docs/agents/issue-tracker.md", "blob", "2026-01-01T00:00:00Z"],
    ["docs/design.md", "blob", "2026-01-02T00:00:00Z"],
    ["docs/architecture.md", "blob", "2026-01-03T00:00:00Z"],
    ["docs/security.md", "blob", "2026-01-04T00:00:00Z"],
    [".claude/skills/verify-bridge", "tree", "2026-01-05T00:00:00Z"],
  ];
  const changes: Record<string, Answer> = {
    [`${api}/git/trees/HEAD?recursive=1`]: {
      body: { truncated: false, tree: signs.map(([path, type]) => ({ path, type })) },
    },
  };
  for (const [path, , date] of signs) {
    changes[`${api}/commits?path=${encodeURIComponent(path)}&per_page=100`] = {
      body: [commit(date)],
    };
  }
  const facts = await read(changes);
  assert.equal(facts.brief, null);
  assert.deepEqual(facts.files, {
    issueTracker: "2026-01-01T00:00:00Z",
    design: "2026-01-02T00:00:00Z",
    architecture: "2026-01-03T00:00:00Z",
    security: "2026-01-04T00:00:00Z",
    verification: "2026-01-05T00:00:00Z",
  });
});

test("a file with a name like the verification folder is no sign", async () => {
  const facts = await read({
    [`${api}/git/trees/HEAD?recursive=1`]: {
      body: {
        truncated: false,
        tree: [
          { path: ".claude/skills/verify-notes.md", type: "blob" },
          { path: "docs/verify-bridge", type: "tree" },
        ],
      },
    },
  });
  assert.equal(facts.files.verification, null);
});

const briefs: [string, string, object][] = [
  ["with a day and no name is not accepted", "Accepted by: 2026-02-03", { acceptedOn: null }],
  ["with a name and no day is not accepted", "Accepted by: Sara", { acceptedOn: null }],
  [
    "with an empty accepted line is not accepted",
    "Accepted by:\nSara, 2026-02-03",
    { acceptedOn: null },
  ],
  ["with a number in its map line links that map", "Map: #14", { map: 14 }],
  ['with "not needed" in its map line needs no map', "Map: not needed", { map: "not needed" }],
  ["with an empty map line has no map yet", "Map:\n#14", { map: null }],
  ["that says so has no screen", "## Screens\n\nThe product has no screen.", { hasScreen: false }],
];

for (const [what, text, expected] of briefs) {
  test(`a brief ${what}`, async () => {
    const facts = await read({ [`${api}/contents/docs/brief.md`]: { body: base64(text) } });
    assert.partialDeepStrictEqual(facts.brief, expected);
  });
}

test("the issues of every page of GitHub's answer are read", async () => {
  const second = "https://api.github.com/repositories/1/issues?page=2";
  const facts = await read({
    [`${api}/issues?state=all&direction=asc&per_page=100`]: {
      headers: { link: `<${second}>; rel="next", <${second}>; rel="last"` },
      body: [issue],
    },
    [second]: {
      headers: { link: `<${api}/issues?page=1>; rel="prev"` },
      body: [{ ...issue, number: 6 }],
    },
  });
  assert.deepEqual(
    facts.issues.map((each) => each.number),
    [5, 6],
  );
});

const issues = (...changed: object[]) => ({
  [`${api}/issues?state=all&direction=asc&per_page=100`]: { body: changed },
});

test("a pull request is not an issue", async () => {
  const facts = await read(issues({ ...issue, pull_request: {} }));
  assert.deepEqual(facts.issues, []);
});

for (const [role, builder] of [
  ["OWNER", true],
  ["MEMBER", true],
  ["COLLABORATOR", true],
  ["CONTRIBUTOR", false],
  ["NONE", false],
] as const) {
  test(`an issue whose author is ${role} is ${builder ? "" : "not "}by a builder`, async () => {
    const facts = await read(issues({ ...issue, author_association: role }));
    assert.equal(facts.issues[0]?.byBuilder, builder);
  });
}

for (const [reason, dropped] of [
  ["completed", false],
  ["not_planned", true],
  ["duplicate", true],
] as const) {
  test(`an issue closed as ${reason} is ${dropped ? "" : "not "}dropped`, async () => {
    const facts = await read(issues({ ...issue, state_reason: reason }));
    assert.equal(facts.issues[0]?.dropped, dropped);
  });
}

test("an issue by an outsider is counted, and its text is left behind", async () => {
  const facts = await read(issues({ ...issue, author_association: "NONE" }));
  assert.equal(facts.issues[0]?.parent, 2);
  assert.doesNotMatch(JSON.stringify(facts), /Cross the river|other side/);
});

test("an open issue with no parent, no text and nobody assigned is still read", async () => {
  const { parent_issue_url: _, ...alone } = issue;
  const open = { state: "open", state_reason: null, closed_at: null, body: null, assignees: [] };
  const facts = await read(issues({ ...alone, ...open }));
  assert.partialDeepStrictEqual(facts.issues[0], {
    open: true,
    closedAt: null,
    forTheReader: null,
    assigned: false,
    parent: null,
  });
});

test("a parent in another project is no parent here", async () => {
  const other = "https://api.github.com/repos/somebody/tunnel/issues/2";
  const facts = await read(issues({ ...issue, parent_issue_url: other }));
  assert.equal(facts.issues[0]?.parent, null);
});

test("a draft is no release", async () => {
  const draft = { ...release, draft: true, published_at: null };
  const facts = await read({ [`${api}/releases?per_page=100`]: { body: [draft] } });
  assert.deepEqual(facts.releases, []);
});

test("a release with no name goes by its version", async () => {
  const facts = await read({
    [`${api}/releases?per_page=100`]: { body: [{ ...release, name: null }] },
  });
  assert.equal(facts.releases[0]?.name, "v1.0.0");
});

test("the token is sent when there is one, with the version of the API", async () => {
  const sent: Headers[] = [];
  const answer = github();
  await readFacts("somebody/bridge", "secret", (address, options) => {
    sent.push(new Headers(options?.headers));
    return answer(address, options);
  });
  assert.equal(sent.length, 5);
  for (const headers of sent) {
    assert.equal(headers.get("authorization"), "Bearer secret");
    assert.equal(headers.get("x-github-api-version"), "2026-03-10");
  }
});

const stopped: [string, Record<string, Answer>, RegExp][] = [
  [
    "a project that GitHub does not know",
    { [`${api}/git/trees/HEAD?recursive=1`]: { status: 404, body: { message: "Not Found" } } },
    /^GitHub shows no public project "somebody\/bridge", so write "repository" in status\.config\.json as "owner\/name" of a project that exists and is public\.$/,
  ],
  [
    "a refused token",
    { [`${api}/releases?per_page=100`]: { status: 401, body: { message: "Bad credentials" } } },
    /401.*GITHUB_TOKEN/,
  ],
  [
    "a used up number of requests",
    { [`${api}/releases?per_page=100`]: { status: 403, body: { message: "rate limit" } } },
    /403.*GITHUB_TOKEN/,
  ],
  [
    "a fault inside GitHub",
    { [`${api}/releases?per_page=100`]: { status: 502, body: {} } },
    /502.*run again/,
  ],
  [
    "a list of files that GitHub cut short",
    { [`${api}/git/trees/HEAD?recursive=1`]: { body: { truncated: true, tree: [] } } },
    /incomplete/,
  ],
  ["an issue without its state", issues({ ...issue, state: undefined }), /incomplete.*state/],
  [
    "a closed issue without its day",
    issues({ ...issue, closed_at: null }),
    /incomplete.*closed_at/,
  ],
  ["a list that is no list", { [`${api}/releases?per_page=100`]: { body: {} } }, /incomplete/],
  [
    "a file without its history",
    { [`${api}/commits?path=docs%2Fbrief.md&per_page=100`]: { body: [] } },
    /incomplete/,
  ],
  [
    "an issue that links to another place",
    issues({ ...issue, html_url: "https://github.com/somebody/bridge-2/issues/5" }),
    /https:\/\/github\.com\/somebody\/bridge\//,
  ],
  [
    "a release that links to a script",
    {
      [`${api}/releases?per_page=100`]: { body: [{ ...release, html_url: "javascript:alert(1)" }] },
    },
    /https:\/\/github\.com\/somebody\/bridge\//,
  ],
];

for (const [what, changes, message] of stopped) {
  test(`${what} stops the reading`, async () => {
    await assert.rejects(read(changes), { name: "Problem", message });
  });
}

test("no connection to GitHub stops the reading", async () => {
  const offline = async () => {
    throw new TypeError("fetch failed");
  };
  await assert.rejects(readFacts("somebody/bridge", undefined, offline), {
    name: "Problem",
    message: /connection/,
  });
});
