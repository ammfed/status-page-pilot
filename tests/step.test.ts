import assert from "node:assert/strict";
import { test } from "node:test";
import type { Facts } from "../src/reading/facts.ts";
import { statusOf } from "../src/status/status.ts";
import { recorded } from "./facts/recorded.ts";
import {
  acceptance,
  atBuild,
  atImprove,
  atPlan,
  atShip,
  atTest,
  brief,
  close,
  issue,
  READ_AT,
  release,
  reopen,
  SPEC,
  specTicketsIn,
} from "./facts/states.ts";

const currentStep = (facts: Facts) =>
  statusOf(facts, READ_AT).steps.findIndex((step) => step.state === "now") + 1;

const finishedOn = (facts: Facts, step: number) =>
  statusOf(facts, READ_AT).steps[step - 1]?.finishedOn;

test("the recorded project is at step 3, with the days of the first two steps", () => {
  assert.deepEqual(statusOf(recorded(), READ_AT).steps, [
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
  const steps = statusOf(atImprove(), READ_AT).steps;
  assert.deepEqual(
    steps.map((step) => step.finishedOn),
    [
      "2026-12-27",
      "2026-12-27",
      "2027-09-13",
      "2027-09-15",
      "2027-09-18",
      "2027-09-19",
      "2027-09-20",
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
      for (const ticket of specTicketsIn(f)) ticket.parent = null;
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
    (f) => f.issues.push(acceptance(30, "2027-09-18T08:00:00Z")),
  ],
  [6, "a newer acceptance is open", atShip, (f) => f.issues.push(acceptance(31, null))],
  [
    7,
    "the acceptance closed a second after the last ticket",
    atTest,
    (f) => f.issues.push(acceptance(30, "2027-09-18T08:00:01Z")),
  ],
  [
    7,
    "the only release is as old as the acceptance",
    atShip,
    (f) => f.releases.push(release("2027-09-19T08:00:00Z")),
  ],
  [
    7,
    "the newest release is a trial version",
    atShip,
    (f) => f.releases.push({ ...release("2027-09-20T08:00:00Z"), preRelease: true }),
  ],
  [
    8,
    "a release came a second after the acceptance",
    atShip,
    (f) => f.releases.push(release("2027-09-19T08:00:01Z")),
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
  assert.deepEqual(statusOf(facts, READ_AT).steps[3], { state: "later", finishedOn: null });
});

test("a second round of work is judged by its own spec", () => {
  const facts = atImprove();
  facts.issues.push(
    { ...issue(facts, SPEC), number: 40, openedAt: "2027-10-01T08:00:00Z" },
    { ...issue(facts, 15), number: 41, parent: 40, open: true, closedAt: null },
  );
  assert.equal(currentStep(facts), 5);
});

test("an open ticket of the spec holds the step back, also when an outsider wrote it", () => {
  const facts = atTest();
  Object.assign(reopen(issue(facts, 15)), { byBuilder: false, title: null });
  assert.equal(currentStep(facts), 5);
});

for (const label of ["spec", "acceptance"]) {
  test(`an outsider's issue with the label ${label} changes no step`, () => {
    const facts = atShip();
    const outside = { ...acceptance(40, null), labels: [label], byBuilder: false, title: null };
    facts.issues.push(outside, { ...issue(facts, 15), number: 41, parent: 40, closedAt: null });
    assert.equal(currentStep(facts), 7);
  });
}

test("a step has no day when none of its facts has one", () => {
  const facts = atPlan();
  facts.files.design = null;
  Object.assign(brief(facts), { map: "not needed", hasScreen: false });
  assert.equal(currentStep(facts), 4);
  assert.equal(finishedOn(facts, 3), null);
});

test("a step is finished on the day in UTC, a second before midnight", () => {
  const facts = atPlan();
  facts.files.design = "2027-09-13T23:59:59Z";
  assert.equal(finishedOn(facts, 3), "2027-09-13");
});

const latest: [step: number, fact: string, day: string, change: (facts: Facts) => void][] = [
  [2, "the brief itself", "2027-10-01", (f) => (brief(f).addedAt = "2027-10-01T08:00:00Z")],
  [2, "its acceptance", "2027-10-02", (f) => (brief(f).acceptedOn = "2027-10-02")],
  [3, "an answer of the map", "2027-10-03", (f) => close(issue(f, 9), "2027-10-03T08:00:00Z")],
  [3, "the look", "2027-10-04", (f) => (f.files.design = "2027-10-04T08:00:00Z")],
  [
    4,
    "the first ticket of the spec",
    "2027-10-05",
    (f) => {
      for (const ticket of specTicketsIn(f)) ticket.openedAt = "2027-10-06T08:00:00Z";
      issue(f, 12).openedAt = "2027-10-05T08:00:00Z";
    },
  ],
  [4, "the architecture", "2027-10-06", (f) => (f.files.architecture = "2027-10-06T08:00:00Z")],
  [4, "the security document", "2027-10-07", (f) => (f.files.security = "2027-10-07T08:00:00Z")],
  [5, "a ticket of the spec", "2027-10-09", (f) => close(issue(f, 13), "2027-10-09T08:00:00Z")],
  [5, "the verification", "2027-10-08", (f) => (f.files.verification = "2027-10-08T08:00:00Z")],
];

for (const [step, fact, day, change] of latest) {
  test(`step ${step} is finished on the day of ${fact} when that came last`, () => {
    const facts = atImprove();
    change(facts);
    assert.equal(finishedOn(facts, step), day);
  });
}

test("Ship is finished on the day of the first release after the acceptance, not the newest", () => {
  const facts = atShip();
  facts.releases = [
    release("2027-12-01T08:00:00Z"),
    release("2027-10-01T08:00:00Z"),
    release("2027-09-11T08:00:00Z"),
  ];
  assert.equal(finishedOn(facts, 7), "2027-10-01");
});
