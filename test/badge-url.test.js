const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const SSB = require("../src/lib.js");

test("bare number becomes the tracker URL", () => {
  assert.equal(SSB.toBadgeUrl("12345"), "https://trackerapi.nofap.com/xf/badge/12345");
  assert.equal(SSB.toBadgeUrl("  12345 \n"), "https://trackerapi.nofap.com/xf/badge/12345");
});

test("https links on badge hosts are kept", () => {
  for (const u of ["https://trackerapi.nofap.com/xf/badge/12345", "https://tracker.nofap.com/xfstatic/example.svg"]) {
    assert.equal(SSB.toBadgeUrl(u), u);
  }
});

test("rejects other hosts, non-https and junk input", () => {
  for (const bad of ["", "   ", null, undefined,
    "http://trackerapi.nofap.com/xf/badge/12345",
    "https://example.com/badge.svg",
    "https://trackerapi.nofap.com.evil.com/xf/badge/12345",
    "https://evil.com/?u=https://trackerapi.nofap.com/",
    "javascript:alert(1)", "data:image/svg+xml,<svg/>", "file:///etc/passwd", "25 6", "abc"]) {
    assert.equal(SSB.toBadgeUrl(bad), null, String(bad));
  }
});

test("every badge host has a host permission", () => {
  const m = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "src", "manifest.json"), "utf8"));
  for (const h of SSB.BADGE_HOSTS) {
    assert.ok(m.host_permissions.includes(`https://${h}/*`), h);
  }
});
