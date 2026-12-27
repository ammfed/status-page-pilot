export type Html = { markup: string };

type Value = string | number | Html | Html[];

/** Builds a piece of the page. Every plain text in it is escaped, so no section can forget to. */
export function html(parts: TemplateStringsArray, ...values: Value[]): Html {
  return { markup: String.raw({ raw: parts }, ...values.map(write)) };
}

function write(value: Value): string {
  if (Array.isArray(value)) return value.map(write).join("");
  return typeof value === "object" ? value.markup : escape(String(value));
}

const HARMLESS: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

// biome-ignore lint/suspicious/noShadowRestrictedNames: docs/security.md calls it escape, and nobody needs the old global.
export function escape(text: string): string {
  return text.replace(/[&<>"']/g, (sign) => HARMLESS[sign] ?? sign);
}
