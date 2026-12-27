/** 2026-12-27 becomes "27 December 2026". */
export function dayInWords(day: string): string {
  return new Date(day).toLocaleDateString("en-GB", { dateStyle: "long", timeZone: "UTC" });
}

/** 2026-12-28T14:15:00Z becomes "28 December 2026 at 14:15 UTC". */
export function timeInWords(time: string): string {
  const clock = new Date(time).toLocaleTimeString("en-GB", { timeStyle: "short", timeZone: "UTC" });
  return `${dayInWords(time)} at ${clock} UTC`;
}
