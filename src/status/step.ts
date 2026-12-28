import type { Facts, Issue } from "../reading/facts.ts";
import type { Step } from "./status.ts";
import { mapTickets, newestAcceptance, specTickets } from "./work.ts";

/** The times of the facts that a sign needed, or null while the sign does not hold. */
type Sign = (facts: Facts) => string[] | null;

/** The table of signs in the spec (#11). Step 8 has no sign, because a project stays there. */
const SIGNS: Sign[] = [setUp, research, prototype, plan, build, test, ship];

export function stepsOf(facts: Facts): Step[] {
  const times = SIGNS.map((sign) => sign(facts));
  const missing = times.indexOf(null);
  const now = missing === -1 ? SIGNS.length : missing;
  return [...times, null].map((needed, step) => {
    if (step > now) return { state: "later", finishedOn: null };
    if (step === now) return { state: "now", finishedOn: null };
    return { state: "finished", finishedOn: latestDay(needed ?? []) };
  });
}

function setUp({ files }: Facts) {
  return files.issueTracker ? [files.issueTracker] : null;
}

function research(facts: Facts) {
  const { brief } = facts;
  return brief?.acceptedOn && mapTickets(facts) ? [brief.addedAt, brief.acceptedOn] : null;
}

function prototype(facts: Facts) {
  const answers = closingTimes(mapTickets(facts) ?? []);
  const { design } = facts.files;
  if (!answers) return null;
  if (design) return [...answers, design];
  return facts.brief?.hasScreen === false ? answers : null;
}

function plan(facts: Facts) {
  const [first] = specTickets(facts);
  const { architecture, security } = facts.files;
  return first && architecture && security ? [first.openedAt, architecture, security] : null;
}

function build(facts: Facts) {
  const finished = closingTimes(specTickets(facts));
  const { verification } = facts.files;
  return finished && verification ? [...finished, verification] : null;
}

function test(facts: Facts) {
  const accepted = newestAcceptance(facts)?.closedAt;
  const lastTicket = closingTimes(specTickets(facts))?.toSorted().at(-1);
  return accepted && lastTicket && accepted > lastTicket ? [accepted] : null;
}

function ship(facts: Facts) {
  const accepted = newestAcceptance(facts)?.closedAt;
  const first = facts.releases
    .filter((release) => !release.preRelease && accepted && release.publishedAt > accepted)
    .map((release) => release.publishedAt)
    .toSorted()[0];
  return first ? [first] : null;
}

function closingTimes(issues: Issue[]): string[] | null {
  const times = issues.map((issue) => issue.closedAt).filter((time) => time !== null);
  return times.length === issues.length ? times : null;
}

/** ISO times in UTC sort as text, also a day beside a time. */
function latestDay(times: string[]): string | null {
  return times.toSorted().at(-1)?.slice(0, 10) ?? null;
}
