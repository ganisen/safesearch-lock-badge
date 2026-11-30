// Writes the Google search domains from scripts/google-domains.txt into
// src/manifest.json (content script matches + host_permissions).
// Refresh the list from https://www.google.com/supported_domains.
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const manifestPath = path.join(root, "src", "manifest.json");

const domains = fs
  .readFileSync(path.join(__dirname, "google-domains.txt"), "utf8")
  .split("\n")
  .map((l) => l.trim())
  .filter((l) => l && !l.startsWith("#"));

for (const d of domains) {
  if (!/^google(\.[a-z]{2,3}){1,2}$/.test(d)) throw new Error(`unexpected domain: ${d}`);
}

const BADGE_HOSTS = ["https://trackerapi.nofap.com/*", "https://tracker.nofap.com/*"];
const m = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
m.content_scripts[0].matches = domains.map((d) => `*://*.${d}/search*`);
m.host_permissions = [...domains.map((d) => `*://*.${d}/*`), ...BADGE_HOSTS];
fs.writeFileSync(manifestPath, JSON.stringify(m, null, 2) + "\n");
console.log(`${domains.length} domains written to src/manifest.json`);
