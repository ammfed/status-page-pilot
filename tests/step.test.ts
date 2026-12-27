import assert from "node:assert/strict";
import { test } from "node:test";
import type { Brief, Facts, Issue } from "../src/reading/facts.ts";
import { statusOf } from "../src/status/status.ts";
import { recorded } from "./facts/recorded.ts";

const SPEC = 11;

const currentStep = (facts: Facts) =>
  statusOf(facts).steps.findIndex((step) => step.state === "now") + 1;

const finishedOn = (facts: Facts, step: number) => statusOf(facts).steps[step - 1]?.finishedOn;

function issue(facts: Facts, number: number): Issue {
  const found = facts.issues.find((each) => each.number === number);
  assert.ok(found, `The recorded facts have no issue ${number}`);
  return found;
}

function brief(facts: Facts): Brief {
  assert.ok(facts.brief, "The recorded facts have no brief");
  return facts.brief;
}

const reopen = (issue: Issue) =>
  Object.assign(issue, { open: true, closedAs: null, closedAt: null });

const close = (issue: Issue, closedAt: string) =>
  Object.assign(issue, { open: false, closedAs: "completed", closedAt });

const childrenOf = (facts: Facts, parent: number) =>
  facts.issues.filter((each) => each.parent === parent);

// The recorded project is at step 3. Each state below is the one before it with its step finished.

function atPlan(): Facts {
  const facts = recorded();
  close(issue(facts, 9), "2027-01-02T08:00:00Z");
  facts.files.design = "2027-01-03T08:00:00Z";
  return facts;
}

function atBuild(): Facts {
  const facts = atPlan();
  facts.files.architecture = "2027-01-04T08:00:00Z";
  facts.files.security = "2027-01-05T08:00:00Z";
  return facts;
}

function atTest(): Facts {
  const facts = atBuild();
  for (const ticket of childrenOf(facts, SPEC)) close(ticket, "2027-01-06T08:00:00Z");
  close(issue(facts, 19), "2027-01-08T08:00:00Z");
  facts.files.verification = "2027-01-07T08:00:00Z";
  return facts;
}

function acceptance(number: number, closedAt: string | null): Issue {
  return {
    ...issue(recorded(), SPEC),
    number,
    labels: ["acceptance"],
    openedAt: "2027-01-08T09:00:00Z",
    open: closedAt === null,
    closedAt,
  };
}

function atShip(): Facts {
  const facts = atTest();
  facts.issues.push(acceptance(30, "2027-01-09T08:00:00Z"));
  return facts;
}

function release(publishedAt: string) {
  return { name: "Version 1.0", notes: "", publishedAt, preRelease: false, link: "" };
}

function atImprove(): Facts {
  const facts = atShip();
  facts.releases = [release("2027-01-10T08:00:00Z")];
  return facts;
}

test("the recorded project is at step 3, with the days of the first two steps", () => {
  assert.deepEqual(statusOf(recorded()).steps, [
    { state: "finished", finishedOn: "2026-12-27" },
    { state: "finished", finishedOn: "2026-12-27" },
    { state: "now", finishedOn: null },
    { state: "later", finishedOn: null },
    { state: "later", finishedOn: null },
    { state: "later", finishedOn: null },
    { state: "later", finishedOn: null },
    { state: "later", finishedOn: null },
  ]);
});

test("a finished step has the day of the last fact that it needed", () => {
  const steps = statusOf(atImprove()).steps;
  assert.deepEqual(
    steps.map((step) => step.finishedOn),
    [
      "2026-12-27",
      "2026-12-27",
      "2027-01-03",
      "2027-01-05",
      "2027-01-08",
      "2027-01-09",
      "2027-01-10",
      null,
    ],
  );
  assert.equal(steps[7]?.state, "now");
});

const cases: [step: number, when: string, start: () => Facts, change: (facts: Facts) => void][] = [
  [1, "no issue tracker is described", recorded, (f) => (f.files.issueTracker = null)],
  [2, "there is no brief", recorded, (f) => (f.brief = null)],
  [2, "nobody accepted the brief", recorded, (f) => (brief(f).acceptedOn = null)],
  [2, "the brief says nothing about a map", recorded, (f) => (brief(f).map = null)],
  [2, "the brief links a map that does not exist", recorded, (f) => (brief(f).map = 99)],
  [3, "one question of the map is open", atPlan, (f) => reopen(issue(f, 9))],
  [3, "the look is not decided", atPlan, (f) => (f.files.design = null)],
  [4, "the look is decided and every question of the map is closed", atPlan, () => {}],
  [
    4,
    "the product has no screen and so no look",
    atPlan,
    (f) => {
      f.files.design = null;
      brief(f).hasScreen = false;
    },
  ],
  [
    4,
    "no map was needed",
    atPlan,
    (f) => {
      reopen(issue(f, 9));
      brief(f).map = "not needed";
    },
  ],
  [
    4,
    "the spec has no tickets",
    atBuild,
    (f) => {
      for (const ticket of childrenOf(f, SPEC)) ticket.parent = null;
    },
  ],
  [4, "no issue has the label of a spec", atBuild, (f) => (issue(f, SPEC).labels = [])],
  [4, "the architecture is not written", atBuild, (f) => (f.files.architecture = null)],
  [4, "the security document is not written", atBuild, (f) => (f.files.security = null)],
  [5, "the plan is complete", atBuild, () => {}],
  [5, "one ticket of the spec is open", atTest, (f) => reopen(issue(f, 15))],
  [5, "nothing verifies the product yet", atTest, (f) => (f.files.verification = null)],
  [6, "every part works", atTest, () => {}],
  [6, "the acceptance is open", atTest, (f) => f.issues.push(acceptance(30, null))],
  [
    6,
    "the acceptance closed with the last ticket and not after it",
    atTest,
    (f) => f.issues.push(acceptance(30, "2027-01-08T08:00:00Z")),
  ],
  [6, "a newer acceptance is open", atShip, (f) => f.issues.push(acceptance(31, null))],
  [
    7,
    "the acceptance closed a second after the last ticket",
    atTest,
    (f) => f.issues.push(acceptance(30, "2027-01-08T08:00:01Z")),
  ],
  [
    7,
    "the only release is as old as the acceptance",
    atShip,
    (f) => f.releases.push(release("2027-01-09T08:00:00Z")),
  ],
  [
    7,
    "the newest release is a trial version",
    atShip,
    (f) => f.releases.push({ ...release("2027-01-10T08:00:00Z"), preRelease: true }),
  ],
  [
    8,
    "a release came a second after the acceptance",
    atShip,
    (f) => f.releases.push(release("2027-01-09T08:00:01Z")),
  ],
];

for (const [step, when, start, change] of cases) {
  test(`the project is at step ${step} when ${when}`, () => {
    const facts = start();
    change(facts);
    assert.equal(currentStep(facts), step);
  });
}

test("a later sign that holds does not finish a step before its turn", () => {
  const facts = atImprove();
  facts.files.design = null;
  assert.deepEqual(statusOf(facts).steps[3], { state: "later", finishedOn: null });
});

test("a second round of work is judged by its own spec", () => {
  const facts = atImprove();
  facts.issues.push(
    { ...issue(facts, SPEC), number: 40, openedAt: "2027-02-01T08:00:00Z" },
    { ...issue(facts, 15), number: 41, parent: 40, open: true, closedAt: null },
  );
  assert.equal(currentStep(facts), 5);
});

test("an issue that somebody outside the team wrote changes no step", () => {
  const facts = atShip();
  facts.issues.push({ ...acceptance(31, null), byBuilder: false });
  assert.equal(currentStep(facts), 7);
});

test("a step has no day when none of its facts has one", () => {
  const facts = atPlan();
  facts.files.design = null;
  Object.assign(brief(facts), { map: "not needed", hasScreen: false });
  assert.equal(currentStep(facts), 4);
  assert.equal(finishedOn(facts, 3), null);
});

test("a step is finished on the day in UTC, a second before midnight", () => {
  const facts = atPlan();
  facts.files.design = "2027-01-03T23:59:59Z";
  assert.equal(finishedOn(facts, 3), "2027-01-03");
});

test("the acceptance of the brief counts when it is later than the file", () => {
  const facts = recorded();
  brief(facts).acceptedOn = "2026-12-30";
  assert.equal(finishedOn(facts, 2), "2026-12-30");
});
