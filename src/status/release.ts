import type { Facts } from "../reading/facts.ts";

export type Release = {
  name: string;
  /** The day on which it was published, such as 2026-12-29. */
  publishedOn: string;
  /** The first paragraph of its notes without comments, headings and list marks, or an empty text. */
  notes: string;
};

/** The newest release that is no trial version, or null while there is none. */
export function releaseOf({ releases }: Facts): Release | null {
  const newest = releases
    .filter((release) => !release.preRelease)
    // ISO times in UTC sort as text.
    .toSorted((one, other) => (one.publishedAt < other.publishedAt ? -1 : 1))
    .at(-1);
  if (!newest) return null;
  const { name, publishedAt, notes } = newest;
  return { name, publishedOn: publishedAt.slice(0, 10), notes: firstParagraph(notes) };
}

// Decision: the notes are Markdown, and the page shows their first paragraph as plain text. Only the
// marks at the start of a line go: a comment and a heading are no paragraph, and a list item loses
// its mark. Marks inside a line, such as **, stay as written. To remove those correctly takes a
// Markdown parser, which is a package, and a rule made by hand would also change honest text such
// as "2 * 3 * 4".
function firstParagraph(notes: string): string {
  const text = notes.replace(COMMENT, "").replace(HEADING, "").replace(LIST_MARK, "");
  return text.trim().split(/\r?\n[ \t]*\r?\n/)[0] ?? "";
}

/** Comments at the start of a line. Each can go on over many lines, with empty ones between them. */
const COMMENT = /^ {0,3}(?:<!--[\s\S]*?-->[ \t]*)+/gm;
/** A line such as "### Added". A line such as "#40 is done" is none. */
const HEADING = /^ {0,3}#{1,6}(?:[ \t].*)?$/gm;
/** The start of a line such as "- A plan" or "1. A plan". */
const LIST_MARK = /^[ \t]*(?:[-*+]|\d{1,9}[.)])[ \t]+/gm;
