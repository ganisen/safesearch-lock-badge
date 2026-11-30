const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { JSDOM } = require("jsdom");
const SSB = require("../src/lib.js");

const fixture = (name) => fs.readFileSync(path.join(__dirname, "fixtures", name), "utf8");
const docFrom = (html) => new JSDOM(`<!doctype html><body>${html}</body>`).window.document;
const describeEl = (el) => el.id ? `#${el.id}` : `.${el.className.split(" ")[0]}`;
const targetsIn = (doc) => SSB.collectTargets(doc).map(describeEl);

test("SafeSearch row: hides #oFNiHe only", () => {
  const doc = docFrom(fixture("row.html"));
  assert.deepEqual(targetsIn(doc), ["#oFNiHe"]);
});

test("locked banner: hides #oFNiHe only", () => {
  const doc = docFrom(fixture("locked.html"));
  assert.deepEqual(targetsIn(doc), ["#oFNiHe"]);
});

test("results-hidden card: hides the card, not #botstuff", () => {
  const doc = docFrom(fixture("videos-hidden.html"));
  assert.deepEqual(targetsIn(doc), [".mnr-c"]);
});

test("normal results page: nothing hidden", () => {
  const doc = docFrom(fixture("clean.html"));
  assert.deepEqual(targetsIn(doc), []);
});

test("no target ever contains search results", () => {
  for (const name of ["row.html", "locked.html", "videos-hidden.html", "clean.html"]) {
    const doc = docFrom(fixture(name));
    const rso = doc.getElementById("rso");
    for (const t of SSB.collectTargets(doc)) {
      assert.ok(!t.contains(rso), `${name}: ${describeEl(t)} contains #rso`);
    }
  }
});

test("fallback finds the row when Google renames #oFNiHe", () => {
  const doc = docFrom(fixture("row.html").replace('id="oFNiHe"', 'id="renamed"'));
  assert.deepEqual(targetsIn(doc), [".hVyTl"]);
});

test("fallback ignores an Off chip without Filter/Blur siblings", () => {
  const doc = docFrom(fixture("clean.html"));
  const chip = doc.querySelector('[data-key="off"]');
  assert.equal(SSB.findRow(chip), null);
});

test("fallback stops climbing after MAX_CLIMB levels", () => {
  const depth = SSB.MAX_CLIMB + 3;
  const chips =
    '<div role="group"><div role="button" data-key="filter"></div>' +
    '<div role="button" data-key="off"></div><div role="button" data-key="blur"></div></div>';
  const html =
    '<div id="top"><a data-psd-safe-search-state="FILTER"></a>' +
    "<div>".repeat(depth) + chips + "</div>".repeat(depth) + "</div>";
  const doc = docFrom(html);
  assert.equal(SSB.findRow(doc.querySelector('[data-key="off"]')), null);
});

test("hide.css hides exactly TARGET_SELECTORS", () => {
  const css = fs.readFileSync(path.join(__dirname, "..", "src", "hide.css"), "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, "");
  const hideRule = css.match(/([^{}]+)\{\s*display:\s*none\s*!important;\s*\}/);
  assert.ok(hideRule, "no display:none rule in hide.css");
  const selectors = hideRule[1].split(/,\s*(?![^()]*\))/).map((s) => s.trim()).filter(Boolean);
  assert.deepEqual(selectors, SSB.TARGET_SELECTORS);
});
