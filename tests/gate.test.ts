import assert from "node:assert/strict";
import { test } from "node:test";

test("the pipeline stops a failing test", () => {
  assert.equal(1, 2);
});
