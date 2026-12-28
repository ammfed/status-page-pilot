import { Problem } from "../problem.ts";
import type { Brief, Facts, Issue, Release } from "./facts.ts";

const API = "https://api.github.com";

const BRIEF = "docs/brief.md";
const VERIFICATION_FOLDER = /(^|\/)skills\/verify-[^/]+$/;

const BUILDERS = ["OWNER", "MEMBER", "COLLABORATOR"];
const DROPPED = ["not_planned", "duplicate"];

/** The current facts of one public project. Any refused or incomplete answer is a `Problem`. */
export async function readFacts(
  repository: string,
  token?: string,
  request: typeof fetch = fetch,
): Promise<Facts> {
  const github = connect(repository, token, request);
  const project = `${API}/repos/${repository}`;
  const page = `https://github.com/${repository}/`;

  const [signs, issues, releases] = await Promise.all([
    readSigns(github, project),
    // The oldest first, so that an issue opened between two pages cannot push another one out.
    github.list(`${project}/issues?state=all&direction=asc&per_page=100`),
    github.list(`${project}/releases?per_page=100`),
  ]);
  return {
    ...signs,
    issues: issues
      .map((issue) => fields(issue, "issue"))
      // GitHub's list of issues holds the pull requests too.
      .filter((issue) => !issue.pull_request)
      .map((issue) => toIssue(issue, project, page)),
    releases: releases
      .map((release) => fields(release, "release"))
      .filter((release) => !flag(release.draft, "release.draft"))
      .map((release) => toRelease(release, page)),
  };
}

async function readSigns(github: GitHub, project: string): Promise<Pick<Facts, "files" | "brief">> {
  const tree = fields(await github.one(`${project}/git/trees/HEAD?recursive=1`), "files");
  if (flag(tree.truncated, "files.truncated")) throw incomplete("files");
  const entries = list(tree.tree, "files.tree").map((value) => {
    const entry = fields(value, "file");
    return { path: text(entry.path, "file.path"), isFolder: entry.type === "tree" };
  });

  const addedAt = async (isSign: (entry: (typeof entries)[number]) => boolean) => {
    const path = entries.find(isSign)?.path;
    if (!path) return null;
    const query = `path=${encodeURIComponent(path)}&per_page=100`;
    const commits = await github.list(`${project}/commits?${query}`);
    const first = fields(fields(commits.at(-1), "commit").commit, "commit.commit");
    return text(fields(first.committer, "commit.committer").date, "commit.committer.date");
  };
  const fileAddedAt = (path: string) => addedAt((entry) => entry.path === path);
  const readBrief = async () => {
    const added = await fileAddedAt(BRIEF);
    if (!added) return null;
    const { encoding, content } = fields(await github.one(`${project}/contents/${BRIEF}`), "brief");
    if (encoding !== "base64") throw incomplete("brief.encoding");
    return toBrief(Buffer.from(text(content, "brief.content"), "base64").toString(), added);
  };

  const [issueTracker, design, architecture, security, verification, brief] = await Promise.all([
    fileAddedAt("docs/agents/issue-tracker.md"),
    fileAddedAt("docs/design.md"),
    fileAddedAt("docs/architecture.md"),
    fileAddedAt("docs/security.md"),
    addedAt((entry) => entry.isFolder && VERIFICATION_FOLDER.test(entry.path)),
    readBrief(),
  ]);
  return { files: { issueTracker, design, architecture, security, verification }, brief };
}

type GitHub = ReturnType<typeof connect>;

function connect(repository: string, token: string | undefined, request: typeof fetch) {
  const headers: Record<string, string> = {
    accept: "application/vnd.github+json",
    "x-github-api-version": "2026-03-10",
    ...(token && { authorization: `Bearer ${token}` }),
  };

  async function get(address: string): Promise<{ body: unknown; next: string | undefined }> {
    const broken = () => {
      throw new Problem(
        `GitHub gave no complete answer for ${address}, so check the connection and run again.`,
      );
    };
    const signal = AbortSignal.timeout(30_000);
    const answer = await request(address, { headers, signal }).catch(broken);
    // GitHub answers 404 for a private project too, so that nobody learns that it exists.
    if (answer.status === 404) {
      throw new Problem(
        `GitHub shows no public project "${repository}", so write "repository" in status.config.json as "owner/name" of a project that exists and is public.`,
      );
    }
    if (!answer.ok) {
      throw new Problem(
        `GitHub refused ${address} with status ${answer.status}, so ${remedy(answer.status)}.`,
      );
    }
    const body: unknown = await answer.json().catch(broken);
    return { body, next: answer.headers.get("link")?.match(/<([^>]+)>; rel="next"/)?.[1] };
  }

  return {
    one: async (address: string) => (await get(address)).body,
    async list(address: string): Promise<unknown[]> {
      const all: unknown[] = [];
      for (let next: string | undefined = address; next; ) {
        const answer = await get(next);
        all.push(...list(answer.body, address));
        next = answer.next;
      }
      return all;
    },
  };
}

function remedy(status: number): string {
  if (status === 401) return "give a valid GITHUB_TOKEN or none";
  if (status === 403 || status === 429) return "set GITHUB_TOKEN or wait an hour";
  return "run again later";
}

function toBrief(brief: string, addedAt: string): Brief {
  // [ \t] and not \s, because \s would read an empty line's value from the line below it.
  const acceptedOn = brief.match(/^Accepted by:[ \t]*\S.*?[ \t]+(\d{4}-\d{2}-\d{2})\b/m)?.[1];
  const map = brief.match(/^Map:[ \t]*(.*)$/m)?.[1] ?? "";
  const mapNumber = map.match(/(?:#|\/issues\/)(\d+)/)?.[1];
  return {
    addedAt,
    acceptedOn: acceptedOn ?? null,
    map: mapNumber ? Number(mapNumber) : /^not needed/i.test(map) ? "not needed" : null,
    hasScreen: !/product has no screen/i.test(brief),
  };
}

function toIssue(issue: Fields, project: string, page: string): Issue {
  const open = text(issue.state, "issue.state") === "open";
  const body = issue.body === null ? "" : text(issue.body, "issue.body");
  const title = text(issue.title, "issue.title");
  const parent = String(issue.parent_issue_url ?? "");
  const byBuilder = BUILDERS.includes(text(issue.author_association, "issue.author_association"));
  return {
    number: count(issue.number, "issue.number"),
    title: byBuilder ? title : null,
    forTheReader: (byBuilder && body.match(/^For the reader:[ \t]*(.*\S)/m)?.[1]) || null,
    labels: list(issue.labels, "issue.labels").map((label) =>
      typeof label === "string" ? label : text(fields(label, "label").name, "label.name"),
    ),
    open,
    dropped: DROPPED.includes(String(issue.state_reason)),
    openedAt: text(issue.created_at, "issue.created_at"),
    closedAt: open ? null : text(issue.closed_at, "issue.closed_at"),
    assigned: list(issue.assignees, "issue.assignees").length > 0,
    parent: parent.startsWith(`${project}/issues/`) ? Number(parent.split("/").at(-1)) : null,
    byBuilder,
    link: linkWithin(page, issue.html_url, "issue.html_url"),
  };
}

function toRelease(release: Fields, page: string): Release {
  return {
    name: text(release.name || release.tag_name, "release.name"),
    notes: release.body ? text(release.body, "release.body") : "",
    publishedAt: text(release.published_at, "release.published_at"),
    preRelease: flag(release.prerelease, "release.prerelease"),
    link: linkWithin(page, release.html_url, "release.html_url"),
  };
}

function linkWithin(page: string, value: unknown, name: string): string {
  const link = text(value, name);
  if (link.startsWith(page)) return link;
  throw new Problem(
    `GitHub gave the link ${link}, which does not start with ${page}, so write "repository" in status.config.json exactly as GitHub shows it.`,
  );
}

type Fields = Record<string, unknown>;

function fields(value: unknown, name: string): Fields {
  if (typeof value !== "object" || value === null) throw incomplete(name);
  return value as Fields;
}

function list(value: unknown, name: string): unknown[] {
  if (!Array.isArray(value)) throw incomplete(name);
  return value;
}

function text(value: unknown, name: string): string {
  if (typeof value !== "string") throw incomplete(name);
  return value;
}

function count(value: unknown, name: string): number {
  if (typeof value !== "number") throw incomplete(name);
  return value;
}

function flag(value: unknown, name: string): boolean {
  if (typeof value !== "boolean") throw incomplete(name);
  return value;
}

function incomplete(name: string): Problem {
  return new Problem(`GitHub's answer is incomplete at ${name}, so run again later.`);
}
