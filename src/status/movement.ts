import type { Facts } from "../reading/facts.ts";
import type { Movement } from "./status.ts";
import { isPart, piecesOfWork } from "./work.ts";

const DAY = 24 * 60 * 60 * 1000;

/** The word of GLOSSARY.md for the time since the last finished piece of work. */
export function movementOf(facts: Facts, readAt: string): Movement | null {
  const finished = piecesOfWork(facts).flatMap((piece) =>
    piece.closedAt ? [{ ...piece, closedAt: piece.closedAt }] : [],
  );
  const last = finished
    .toSorted((one, other) => Date.parse(one.closedAt) - Date.parse(other.closedAt))
    .at(-1);
  if (!last) return null;
  const finishedOn = last.closedAt.slice(0, 10);
  const days = wholeDays(finishedOn, readAt.slice(0, 10));
  return {
    word: days > 14 ? "stuck" : days > 7 ? "slow" : "moving",
    last: { finishedOn, isPart: isPart(last, facts), title: last.title },
  };
}

/** From one day in UTC to another, so 23:59 to 00:01 of the next day is one day. */
function wholeDays(from: string, to: string): number {
  return (Date.parse(to) - Date.parse(from)) / DAY;
}
