import assert from "node:assert/strict";
import { test } from "node:test";
import { readConfig } from "../src/config.ts";

const good = {
  repository: "somebody/bridge",
  name: "Bridge",
  summary: "A page about a bridge.",
  product: "https://bridge.example/",
};

test("a builder names the project, its product and the address in one file", () => {
  assert.deepEqual(readConfig(JSON.stringify(good)), good);
});

test("a project with no running product yet leaves the address out", () => {
  const { product: _, ...withoutProduct } = good;
  assert.equal(readConfig(JSON.stringify(withoutProduct)).product, null);
});

const wrong: [string, object, RegExp][] = [
  ["no repository", { repository: undefined }, /"repository"/],
  ["a repository with no owner", { repository: "bridge" }, /"repository"/],
  ["a repository that is an address", { repository: "https://github.com/a/b" }, /"repository"/],
  ["an empty name", { name: "  " }, /"name"/],
  ["a summary that is no text", { summary: 7 }, /"summary"/],
  ["a product address without encryption", { product: "http://bridge.example/" }, /"product"/],
  ["a product address that is a script", { product: "javascript:alert(1)" }, /"product"/],
  ["a product address that is no address", { product: "bridge" }, /"product"/],
];

for (const [what, change, named] of wrong) {
  test(`${what} stops the run and names the value`, () => {
    assert.throws(() => readConfig(JSON.stringify({ ...good, ...change })), {
      name: "Problem",
      message: named,
    });
  });
}

test("a file that is not JSON stops the run and names the file", () => {
  assert.throws(() => readConfig("{ name: Bridge"), {
    name: "Problem",
    message: /status\.config\.json/,
  });
});
