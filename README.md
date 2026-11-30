# SafeSearch Lock Badge

A Chrome extension that takes the SafeSearch controls off Google's results
page, so turning the filter off is no longer one click away. Wherever Google
would show a SafeSearch control or notice, the extension shows your NoFap
streak badge instead (or nothing, if no badge is set).

It handles three things Google puts on the page:

- the "SafeSearch: Filter / Off / Blur" row above results
- the "SafeSearch is locked to filter by safety settings applied to this
  browser" banner, which replaces that row when Chrome's SafeSearch policy is on
- the "Results hidden by SafeSearch" card on the Videos tab

It also rewrites `safe=off` in a Google search URL back to `safe=active`, so
editing the address bar doesn't get around it.

## Install

The extension isn't in the Chrome Web Store. Load it from source:

1. Clone or download this repo.
2. Open `chrome://extensions` and turn on Developer mode.
3. Click "Load unpacked" and pick the `src/` folder.

After pulling changes, press the reload button on the extension's card.

## Setting your badge

Click the extension icon (pin it from the puzzle-piece menu if you don't see
it), enter your NoFap badge number (the digits at the end of your badge link,
`.../xf/badge/<number>`) and press Save. A full
`https://trackerapi.nofap.com/...` link works too; other hosts are refused, so
the extension doesn't need access to arbitrary sites. The popup shows a preview
and when the badge was last downloaded. Clear removes the badge; the SafeSearch elements
are then just hidden.

The badge is downloaded in the background every 6 hours and when Chrome
starts, and the Google page shows the stored copy. nofap.com never sees a
request at the moment you run a search, so it can't tell when a SafeSearch
notice came up. The download sends no cookies or referrer.

## Permissions

| Permission | Why |
|---|---|
| Google search domains (all 187 from Google's list) | Content script and the `safe=off` redirect |
| `trackerapi.nofap.com`, `tracker.nofap.com` | Downloading the badge |
| `declarativeNetRequest` | The `safe=off` → `safe=active` redirect |
| `storage` | Badge URL (synced) and the cached image (local) |
| `alarms` | Refreshing the badge every 6 hours |

No analytics, no other network requests. See [PRIVACY.md](PRIVACY.md).

## How it works

Google's class names are generated and change often, so the extension looks
for ids, `data-*` attributes and links that have stayed put:

| Element | Matched by |
|---|---|
| Filter/Off/Blur row | `#oFNiHe` containing `[data-key="off"]` or `[data-psd-safe-search-state]` |
| "Locked" banner | `[data-notice="SAFESEARCH_LOCKED"]` |
| "Results hidden" card | `.mnr-c` containing a link to `/safesearch` |

`hide.css` hides these as soon as the page starts loading, so they never
flash on screen. `content.js` then finds the same elements and inserts the
badge in front of each one.

If Google renames `#oFNiHe`, `content.js` falls back to finding the row from
its Off button. It only accepts an Off button that has Filter and Blur next to
it, and climbs at most 6 levels up. Without those limits, an unrelated
`data-key="off"` on the page could lead it to hide the whole results column.

The redirect is a single declarativeNetRequest rule in `rules.json`. It
matches `safe=off`, `safe=images`, `safe=blur` and `safe=0` on page loads and
replaces the value with `safe=active`.

## Project layout

```
src/              the extension; this is the folder you load in Chrome
  manifest.json
  lib.js          selectors, row fallback, badge URL parsing (shared)
  hide.css        hides the elements before first paint; badge styling
  content.js      inserts the badge on Google pages
  background.js   downloads and caches the badge
  popup.html/js   badge settings
  rules.json      safe=off redirect
  icons/
assets/icon.svg   source for the icons
scripts/
  google-domains.txt   Google's search domains
  update-domains.js    writes them into manifest.json
  package.js           builds the store zip
test/             node:test + jsdom
store/            Chrome Web Store screenshots and listing text
PRIVACY.md        privacy policy for the store listing
```

## Development

```
npm install
npm test
```

The tests run `lib.js` against small copies of Google result pages in
`test/fixtures/`. They check that each page hides exactly the right element,
that search results are never hidden, that the fallback ignores stray Off
buttons, and that `hide.css` and `lib.js` list the same selectors. The
fixtures were rebuilt by hand from the live page; `test/fixtures/README.md`
says which parts are guesses.

Tests can't tell you Google changed its markup. When something reappears on
the page, run through this list with the extension loaded and a badge saved:

1. `google.com/search?q=sex` shows the badge where the Filter/Off/Blur row was.
2. With Chrome's SafeSearch policy on, the same search shows the badge instead
   of the "locked" banner. Check the Images tab (`udm=2`) too.
3. A Videos search where everything is filtered shows the badge instead of the
   "Results hidden" card.
4. `google.com/search?q=test&safe=off` ends up on `safe=active`.
5. `google.com/search?q=weather` looks normal.
6. DevTools → Network, filtered on `nofap`, shows no requests from the Google
   page.

To fix a broken selector, find the element in DevTools, then update
`TARGET_SELECTORS` in `lib.js`, the matching rule in `hide.css`, and the
fixture, in the same commit.

Google's domain list comes from https://www.google.com/supported_domains. To
refresh it, save that file to `scripts/google-domains.txt` (one domain per
line, no leading dot) and run `npm run domains`.

## Publishing to the Chrome Web Store

1. Bump `version` in both `src/manifest.json` and `package.json`; a test fails
   if they differ.
2. `npm run package` runs the tests and writes
   `dist/safesearch-lock-badge-<version>.zip`. It contains only `src/`, minus
   the `_metadata/` folder Chrome creates when loading unpacked.
3. Upload the zip in the Developer Dashboard. Use the Permissions table above
   for the permission justifications and link `PRIVACY.md` as the privacy
   policy. Screenshots are in `store/`; replacements must not show explicit
   searches.

Every update goes through review, so a selector fix can take days to reach
users.

## Limitations

- Needs Chrome 105 or newer (`:has()` in CSS).
- This removes the quick switch, not the setting. SafeSearch can still be
  changed at google.com/safesearch, and the extension can be turned off in
  `chrome://extensions`. A Chrome or OS-level SafeSearch policy is what
  actually locks it; this extension sits on top of that.
