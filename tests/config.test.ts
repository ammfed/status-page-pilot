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
  ["no name", { name: undefined }, /"name"/],
  ["no summary", { summary: undefined }, /"summary"/],
  ["an empty name", { name: "  " }, /"name"/],
  ["a summary that is no text", { summary: 7 }, /"summary"/],
  ["a product address without encryption", { product: "http://bridge.example/" }, /"product"/],
  ["a product address that is a script", { product: "javascript:alert(1)" }, /"product"/],
  ["a product address that is no address", { product: "bridge" }, /"product"/],
];

test("each wrong value gives one sentence that says what to write", () => {
  const says = (change: object) => {
    try {
      readConfig(JSON.stringify({ ...good, ...change }));
    } catch (error) {
      return (error as Error).message;
    }
  };
  assert.equal(
    says({ repository: undefined }),
    'In status.config.json, "repository" must be the project on GitHub, written as "owner/name".',
  );
  assert.equal(
    says({ name: undefined }),
    'In status.config.json, "name" must be the name of the product.',
  );
  assert.equal(
    says({ summary: undefined }),
    'In status.config.json, "summary" must be one sentence that says what the product is.',
  );
  assert.equal(
    says({ product: "" }),
    'In status.config.json, "product" must be an address that starts with "https:", or left out.',
  );
  assert.equal(
    says({ prodcut: "https://bridge.example/" }),
    'In status.config.json, "prodcut" is not a known key, so remove it or write "repository", "name", "summary" or "product".',
  );
});

test("a misspelled key is named before the value that it leaves missing", () => {
  const { summary, ...rest } = good;
  assert.throws(() => readConfig(JSON.stringify({ ...rest, sumary: summary })), {
    name: "Problem",
    message: /"sumary"/,
  });
});

for (const text of ["[]", '"Bridge"', "null", "7"]) {
  test(`a file that holds ${text} and no keys stops the run and says what to write`, () => {
    assert.throws(() => readConfig(text), {
      name: "Problem",
      message:
        'status.config.json must hold "repository", "name" and "summary" between { and }, and "product" when there is one.',
    });
  });
}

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
