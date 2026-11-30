# Privacy policy: SafeSearch Lock Badge

Last updated: 2026-11-30

SafeSearch Lock Badge does not collect, sell or share any personal data. The
developer receives nothing from the extension: there is no server, no
analytics and no telemetry.

## What the extension stores

- **Badge link** (`https://trackerapi.nofap.com/xf/badge/<number>`),
  saved when you enter it in the popup. It is kept in `chrome.storage.sync`, so
  Chrome syncs it to your other signed-in browsers through your Google account,
  like any extension setting.
- **A cached copy of the badge image**, the time it was downloaded, and the
  last download error if there was one. These stay in `chrome.storage.local`
  on your computer.

Removing the extension deletes both.

## Network requests

- If you set a badge, the extension downloads it from trackerapi.nofap.com
  (which redirects to tracker.nofap.com) every 6 hours and when Chrome starts.
  The request sends no cookies and no referrer. The badge host sees your IP
  address and the badge link, as with any image download. The request is made
  on a timer, not when you search, so it says nothing about your searches.
- The extension makes no other requests.

## Google Search pages

The extension reads the Google results page only to find and hide the
SafeSearch controls and notices. It does not read, store or send your search
queries or results. The redirect rule that changes `safe=off` to
`safe=active` runs inside Chrome and sends nothing anywhere.

## Contact

Questions or problems: open an issue in this project's GitHub repository.
