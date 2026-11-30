// Zips the contents of src/ (not the folder itself) for Chrome Web Store
// upload: dist/safesearch-lock-badge-<version>.zip. Skips _metadata/, which
// Chrome writes into src/ when loading unpacked; the store rejects "_" names.
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const root = path.join(__dirname, "..");
const src = path.join(root, "src");
const { version } = JSON.parse(fs.readFileSync(path.join(src, "manifest.json"), "utf8"));
const pkgVersion = require(path.join(root, "package.json")).version;
if (pkgVersion !== version) {
  throw new Error(`package.json version ${pkgVersion} != manifest version ${version}`);
}

const dist = path.join(root, "dist");
fs.mkdirSync(dist, { recursive: true });
const out = path.join(dist, `safesearch-lock-badge-${version}.zip`);
fs.rmSync(out, { force: true });
execFileSync("zip", ["-r", "-X", "-q", out, ".", "-x", "*.DS_Store", "_metadata/*"], { cwd: src, stdio: "inherit" });
console.log(path.relative(root, out));
