// Fetches the badge image on a timer and caches it as a data: URL in
// storage.local. Fetching on a schedule instead of when a SafeSearch notice
// appears means the badge host can't tell when an explicit search happened.
importScripts("lib.js");

const ALARM = "refresh-badge";
const REFRESH_MINUTES = 360; // the day counter changes once a day
const MAX_BYTES = 256 * 1024;

function toBase64(buf) {
  const bytes = new Uint8Array(buf);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(bin);
}

async function refreshBadge() {
  const { badgeUrl } = await chrome.storage.sync.get("badgeUrl");
  if (!badgeUrl) {
    await chrome.storage.local.remove(["badgeData", "badgeSource", "badgeFetchedAt", "badgeError"]);
    return;
  }
  try {
    const res = await fetch(badgeUrl, {
      credentials: "omit",
      referrerPolicy: "no-referrer",
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const type = (res.headers.get("content-type") || "").split(";")[0].trim();
    if (!type.startsWith("image/")) throw new Error(`not an image (${type || "no content-type"})`);
    const buf = await res.arrayBuffer();
    if (buf.byteLength > MAX_BYTES) throw new Error("image is larger than 256 KB");
    await chrome.storage.local.set({
      badgeData: `data:${type};base64,${toBase64(buf)}`,
      badgeSource: badgeUrl,
      badgeFetchedAt: Date.now(),
    });
    await chrome.storage.local.remove("badgeError");
  } catch (e) {
    // Keep a stale copy of the same badge; drop one that belongs to an old URL.
    const { badgeSource } = await chrome.storage.local.get("badgeSource");
    if (badgeSource !== badgeUrl) {
      await chrome.storage.local.remove(["badgeData", "badgeSource", "badgeFetchedAt"]);
    }
    await chrome.storage.local.set({ badgeError: String(e.message || e) });
  }
}

function ensureAlarm() {
  chrome.alarms.create(ALARM, { periodInMinutes: REFRESH_MINUTES });
}

chrome.runtime.onInstalled.addListener(() => {
  ensureAlarm();
  refreshBadge();
});
chrome.runtime.onStartup.addListener(() => {
  ensureAlarm();
  refreshBadge();
});
chrome.alarms.onAlarm.addListener((a) => {
  if (a.name === ALARM) refreshBadge();
});
// Fires for popup saves and for changes synced from another device.
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "sync" && "badgeUrl" in changes) refreshBadge();
});
// Popup asks for this when the URL is saved unchanged, since storage
// onChanged doesn't fire for an identical value.
chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg && msg.type === "refresh-badge") {
    refreshBadge().then(() => sendResponse(true));
    return true;
  }
});
