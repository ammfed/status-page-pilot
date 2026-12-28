import { Problem } from "./problem.ts";

export type Config = {
  /** `owner/name` on GitHub. */
  repository: string;
  name: string;
  summary: string;
  /** The address of the running product, or null while there is none. */
  product: string | null;
};

const KEYS = ["repository", "name", "summary", "product"];

export function readConfig(text: string): Config {
  const values = parse(text);
  // First, because a misspelled key also leaves the right one missing.
  const unknown = Object.keys(values).find((key) => !KEYS.includes(key));
  if (unknown !== undefined) {
    throw new Problem(
      `In status.config.json, "${unknown}" is not a known key, so remove it or write "repository", "name", "summary" or "product".`,
    );
  }
  const { repository, name, summary, product = null } = values;
  if (!isText(repository) || !/^[\w.-]+\/[\w.-]+$/.test(repository)) {
    throw wrong("repository", 'the project on GitHub, written as "owner/name"');
  }
  if (!isText(name)) throw wrong("name", "the name of the product");
  if (!isText(summary)) throw wrong("summary", "one sentence that says what the product is");
  if (product !== null && !(isText(product) && isSecureAddress(product))) {
    throw wrong("product", 'an address that starts with "https:", or left out');
  }
  return { repository, name, summary, product };
}

function parse(text: string): Record<string, unknown> {
  let values: unknown;
  try {
    values = JSON.parse(text);
  } catch {
    throw new Problem("status.config.json is not valid JSON, so correct its commas and quotes.");
  }
  if (typeof values !== "object" || values === null || Array.isArray(values)) {
    throw new Problem(
      'status.config.json must hold "repository", "name" and "summary" between { and }, and "product" when there is one.',
    );
  }
  return values as Record<string, unknown>;
}

function isText(value: unknown): value is string {
  return typeof value === "string" && value.trim() !== "";
}

function isSecureAddress(value: string): boolean {
  return URL.canParse(value) && new URL(value).protocol === "https:";
}

function wrong(key: string, expected: string): Problem {
  return new Problem(`In status.config.json, "${key}" must be ${expected}.`);
}
