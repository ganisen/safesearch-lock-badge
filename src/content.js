// hide.css hides the SafeSearch elements at document_start so nothing flashes.
// This script finds the same elements and, if a badge is cached, puts it in
// their place. The badge is a data: URL fetched by background.js, so showing
// it makes no network request from the Google page.
(() => {
  const BADGE_CLASS = "ssb-badge";
  let badgeData = null;
  let badgeBroken = false;

  function makeBadge() {
    const wrap = document.createElement("div");
    wrap.className = BADGE_CLASS;
    const img = document.createElement("img");
    img.alt = "NoFap badge";
    img.onerror = () => {
      // Stop re-inserting a badge that can't render; the notice stays hidden.
      badgeBroken = true;
      document.querySelectorAll("." + BADGE_CLASS).forEach((b) => b.remove());
    };
    img.src = badgeData;
    wrap.append(img);
    return wrap;
  }

  function apply() {
    for (const target of SSB.collectTargets(document)) {
      if (target.style.display !== "none") {
        target.style.setProperty("display", "none", "important");
      }
      const prev = target.previousElementSibling;
      const hasBadge = prev && prev.classList.contains(BADGE_CLASS);
      if (badgeData && !badgeBroken && !hasBadge) target.before(makeBadge());
    }
  }

  // Google mutates the page a lot; batch rescans to one per frame.
  let queued = false;
  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      apply();
    });
  }

  chrome.storage.local.get("badgeData", (data) => {
    badgeData = data.badgeData || null;
    schedule();
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local" || !("badgeData" in changes)) return;
    badgeData = changes.badgeData.newValue || null;
    badgeBroken = false;
    document.querySelectorAll("." + BADGE_CLASS).forEach((b) => b.remove());
    schedule();
  });

  new MutationObserver(schedule).observe(document.documentElement, {
    childList: true,
    subtree: true,
  });
  document.addEventListener("DOMContentLoaded", schedule);
})();
