const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const src = path.join(__dirname, "..", "src");
const m = JSON.parse(fs.readFileSync(path.join(src, "manifest.json"), "utf8"));

test("store limits: name <= 75 chars, description <= 132", () => {
  assert.ok(m.name.length <= 75, `name is ${m.name.length}`);
  assert.ok(m.description.length <= 132, `description is ${m.description.length}`);
});

test("no broad host permissions", () => {
  assert.equal(m.optional_host_permissions, undefined);
  for (const h of m.host_permissions) {
    assert.ok(!/^(\*|https?):\/\/\*\//.test(h) && h !== "<all_urls>", h);
  }
});

test("every content script domain has a host permission (needed by the redirect)", () => {
  for (const match of m.content_scripts[0].matches) {
    const host = match.replace(/\/search\*$/, "/*");
    assert.ok(m.host_permissions.includes(host), match);
  }
});

test("all files referenced by the manifest exist", () => {
  const files = [
    ...Object.values(m.icons),
    ...Object.values(m.action.default_icon),
    m.action.default_popup,
    m.background.service_worker,
    ...m.content_scripts.flatMap((c) => [...c.js, ...c.css]),
    ...m.declarative_net_request.rule_resources.map((r) => r.path),
  ];
  for (const f of files) assert.ok(fs.existsSync(path.join(src, f)), f);
});

test("package.json version matches manifest", () => {
  const pkg = require("../package.json");
  assert.equal(pkg.version, m.version);
});
