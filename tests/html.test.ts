import assert from "node:assert/strict";
import { test } from "node:test";
import { html } from "../src/page/html.ts";
import { dayInWords } from "../src/page/words.ts";

test("a hostile title from GitHub is written as plain text", () => {
  const title = `<img src=x onerror="alert('1')"> & more`;
  assert.equal(
    html`<h3>${title}</h3>`.markup,
    "<h3>&lt;img src=x onerror=&quot;alert(&#39;1&#39;)&quot;&gt; &amp; more</h3>",
  );
});

test("a hostile title stays plain text inside a list of pieces", () => {
  const items = ["<b>one</b>", "two"].map((title) => html`<li>${title}</li>`);
  assert.equal(
    html`<ul>${items}</ul>`.markup,
    "<ul><li>&lt;b&gt;one&lt;/b&gt;</li><li>two</li></ul>",
  );
});

test("a day is written in words and stays on one line", () => {
  assert.equal(dayInWords("2026-12-07"), "7\u00a0December\u00a02026");
});
