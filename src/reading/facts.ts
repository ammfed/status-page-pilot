/** Every time is an ISO 8601 time in UTC, as GitHub writes it. No fact names a person. */
export type Facts = {
  /** When each file that is a sign first came to the main branch, or null while it is not there. */
  files: {
    issueTracker: string | null;
    design: string | null;
    architecture: string | null;
    security: string | null;
    verification: string | null;
  };
  brief: Brief | null;
  issues: Issue[];
  /** Published releases. Drafts are left out. */
  releases: Release[];
};

export type Brief = {
  addedAt: string;
  /** The day in the `Accepted by` line, once that line has a name and a day. */
  acceptedOn: string | null;
  /** The number of the issue that the `Map` line links. */
  map: number | "not needed" | null;
  hasScreen: boolean;
};

export type Issue = {
  number: number;
  title: string;
  /** The sentence of the line that starts with `For the reader:`. */
  forTheReader: string | null;
  labels: string[];
  open: boolean;
  /** GitHub's word for why it was closed: completed, not_planned or duplicate. */
  closedAs: string | null;
  openedAt: string;
  closedAt: string | null;
  assigned: boolean;
  parent: number | null;
  /** False for an issue that somebody outside the team wrote. It must never reach the page. */
  byBuilder: boolean;
  link: string;
};

export type Release = {
  name: string;
  notes: string;
  publishedAt: string;
  preRelease: boolean;
  link: string;
};
