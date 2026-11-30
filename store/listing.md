# Chrome Web Store listing

Text to paste into the Developer Dashboard. Field names follow the dashboard
tabs. The short summary shown under the name comes from `description` in
`src/manifest.json` and can't be edited in the dashboard.

## Store listing tab

**Category:** Lifestyle → Well-being. If that isn't offered, Productivity →
Tools.

**Language:** English

**Description:**

```
Takes the SafeSearch switch off Google's results page, so turning the filter off is no longer one click away.

Google shows a "SafeSearch: Filter / Off / Blur" row on some searches. If you're trying to keep SafeSearch on, that row is the easiest way to undo it in a weak moment. This extension removes it, along with the other SafeSearch notices Google puts on the page:

- the Filter / Off / Blur row above results
- the "SafeSearch is locked" banner shown when SafeSearch is locked for the browser
- the "Results hidden by SafeSearch" card on the Videos tab

If you track a NoFap streak, enter your badge number in the extension popup and your badge appears where those notices were, as a reminder at the moment it matters. Without a badge, the notices are simply hidden.

The extension also changes safe=off in a Google search address to safe=active, so editing the URL doesn't get around it.

Privacy: no analytics, no tracking, no account. The badge is downloaded every few hours in the background and stored locally, so the badge site never sees a request at the moment you search. Your searches are never read, stored or sent anywhere.

Works on all Google search domains. Requires Chrome 105 or newer.

This removes the quick switch, not the setting itself: SafeSearch can still be changed in Google's settings, and the extension can be turned off in chrome://extensions. For a hard lock, combine it with Chrome's or your operating system's SafeSearch policy.

Open source: https://github.com/ganisen/safesearch-lock-badge

Not affiliated with Google or NoFap.
```

**Screenshots:** `store/screenshot-1-results.png`, `store/screenshot-2-videos.png`
(1280×800). Captions aren't a dashboard field.

**Store icon:** `src/icons/icon128.png`

**Small promo tile (440×280):** optional; none made yet.

**Homepage URL:** https://github.com/ganisen/safesearch-lock-badge

**Support URL:** https://github.com/ganisen/safesearch-lock-badge/issues

## Privacy tab

**Single purpose description:**

```
Removes Google Search's SafeSearch controls and notices from the results page, optionally showing the user's NoFap streak badge in their place, so SafeSearch can't be switched off with one click.
```

**Permission justifications:**

`declarativeNetRequest`
```
One static rule redirects Google search URLs that contain safe=off (or safe=images, safe=blur, safe=0) to the same URL with safe=active, so SafeSearch can't be bypassed by editing the address bar. No other requests are modified.
```

`storage`
```
Stores the badge link the user enters in the popup (chrome.storage.sync) and a cached copy of the badge image with its download time (chrome.storage.local). Nothing else is stored.
```

`alarms`
```
Refreshes the cached badge image every 6 hours so the streak count stays current. Downloading on a timer instead of when a search page loads keeps the badge site from learning when the user searched.
```

Host permissions (Google search domains, trackerapi.nofap.com, tracker.nofap.com)
```
Google search domains: the content script hides the SafeSearch row, banner and "Results hidden" card on search result pages, and the redirect rule needs host access to rewrite safe=off on those domains. The list is Google's published set of search domains.
trackerapi.nofap.com and tracker.nofap.com: the background script downloads the user's badge image from these two hosts only (the first redirects to the second). Other hosts are refused.
```

**Are you using remote code?** No, I am not using remote code.

**Data usage:** tick none of the data types. The extension collects no user
data; the badge link stays in the user's own Chrome storage.

Tick all three certifications:
- I do not sell or transfer user data to third parties, outside of the approved use cases
- I do not use or transfer user data for purposes that are unrelated to my item's single purpose
- I do not use or transfer user data to determine creditworthiness or for lending purposes

**Privacy policy URL:**
https://github.com/ganisen/safesearch-lock-badge/blob/main/PRIVACY.md

## Distribution tab

**Payments:** Free

**Visibility:** Public. Unlisted works too if you only want people with the
link to find it.

**Regions:** All regions

## Package

Upload `dist/safesearch-lock-badge-<version>.zip` from `npm run package`.
