/** 2026-12-27 becomes "27 December 2026", which never breaks across two lines. */
export function dayInWords(day: string): string {
  const words = new Date(day).toLocaleDateString("en-GB", { dateStyle: "long", timeZone: "UTC" });
  return words.replaceAll(" ", "\u00a0");
}
