import type { Facts } from "../reading/facts.ts";

export type Release = {
  name: string;
  /** The day on which it was published, such as 2026-12-29. */
  publishedOn: string;
  /** The first paragraph of its notes, or an empty text. */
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

// Decision: the notes are Markdown, and the page shows their first paragraph as plain text, exactly
// as written. So marks such as ** and ## stay visible, and a heading that stands first is that
// paragraph. To remove the marks correctly takes a Markdown parser, which is a package, and a rule
// made by hand would also change honest text such as "2 * 3 * 4". So notes read best when they
// start with a plain sentence.
function firstParagraph(notes: string): string {
  return notes.trim().split(/\r?\n[ \t]*\r?\n/)[0] ?? "";
}
