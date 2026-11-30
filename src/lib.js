// Shared by content script, popup, service worker and the node tests.
// `var` so a second injection into the same isolated world doesn't throw.
var SSB = (() => {
  // Keep in sync with hide.css; test/targets.test.js checks this.
  const TARGET_SELECTORS = [
    '#oFNiHe:has([data-key="off"])',
    "#oFNiHe:has([data-psd-safe-search-state])",
    '#oFNiHe:has([data-notice^="SAFESEARCH"])',
    '[data-notice^="SAFESEARCH"]',
    '.mnr-c:has(a[href*="/safesearch"])',
    '#botstuff > div > div:has(a[href*="/safesearch"])',
  ];

  // The row sits 2 levels above the chip today. The cap stops a stray match
  // from climbing to #center_col and hiding every result.
  const MAX_CLIMB = 6;

  // Must match host_permissions in manifest.json. Limited to nofap.com so the
  // extension doesn't need broad host access (slower Web Store review).
  const BADGE_HOSTS = ["trackerapi.nofap.com", "tracker.nofap.com"];

  // Accepts a bare badge number or an https link on a badge host.
  function toBadgeUrl(raw) {
    const v = String(raw ?? "").trim();
    if (!v) return null;
    if (/^\d+$/.test(v)) return `https://trackerapi.nofap.com/xf/badge/${v}`;
    try {
      const u = new URL(v);
      return u.protocol === "https:" && BADGE_HOSTS.includes(u.hostname) ? u.href : null;
    } catch {
      return null;
    }
  }

  // Only an "Off" chip whose group also has Filter and Blur counts, so some
  // other Google widget using data-key="off" is ignored.
  function isSafeSearchChip(chip) {
    const group = chip.closest('[role="group"]') || chip.parentElement;
    return Boolean(
      group && group.querySelector('[data-key="filter"]') && group.querySelector('[data-key="blur"]')
    );
  }

  // Fallback for when Google renames #oFNiHe: climb from the chip to the
  // smallest ancestor that also holds the row's three-dot menu (data-psd-*),
  // so the label and menu go too. The "SafeSearch" text check is a backup in
  // case the menu loads lazily.
  function findRow(chip) {
    if (!isSafeSearchChip(chip)) return null;
    const body = chip.ownerDocument.body;
    let textMatch = null;
    let el = chip.parentElement;
    for (let i = 0; el && el !== body && i < MAX_CLIMB; i++, el = el.parentElement) {
      if (el.querySelector("[data-psd-safe-search-state]")) return el;
      if (!textMatch && /SafeSearch/i.test(el.textContent)) textMatch = el;
    }
    return textMatch;
  }

  function collectTargets(doc) {
    const set = new Set(doc.querySelectorAll(TARGET_SELECTORS.join(",")));
    for (const chip of doc.querySelectorAll('[role="button"][data-key="off"]')) {
      const row = findRow(chip);
      if (row) set.add(row);
    }
    // One badge per spot: drop targets nested inside another target.
    const all = [...set];
    return all.filter((t) => !all.some((o) => o !== t && o.contains(t)));
  }

  return { TARGET_SELECTORS, MAX_CLIMB, BADGE_HOSTS, toBadgeUrl, findRow, collectTargets };
})();

if (typeof module === "object" && module.exports) module.exports = SSB;
