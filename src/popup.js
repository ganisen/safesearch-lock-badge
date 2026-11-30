const input = document.getElementById("badge");
const preview = document.getElementById("preview");
const status = document.getElementById("status");
const WAIT_MS = 10000;

function showPreview(dataUrl) {
  preview.replaceChildren();
  if (!dataUrl) return;
  const img = document.createElement("img");
  img.src = dataUrl;
  img.alt = "badge preview";
  preview.append(img);
}

function describe({ badgeData, badgeFetchedAt, badgeError }, badgeUrl) {
  if (!badgeUrl) return "No badge set: SafeSearch notices are hidden.";
  if (badgeError) return `Couldn't fetch badge: ${badgeError}`;
  if (badgeData && badgeFetchedAt) return `Badge cached ${new Date(badgeFetchedAt).toLocaleString()}.`;
  return "Fetching badge…";
}

async function render() {
  const { badgeUrl } = await chrome.storage.sync.get("badgeUrl");
  const local = await chrome.storage.local.get(["badgeData", "badgeFetchedAt", "badgeError"]);
  if (badgeUrl && document.activeElement !== input) input.value = badgeUrl;
  showPreview(local.badgeData);
  status.textContent = describe(local, badgeUrl);
}

// background.js writes the result to storage.local; re-render when it lands.
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local") render();
});

document.getElementById("save").addEventListener("click", async () => {
  const url = SSB.toBadgeUrl(input.value);
  if (!url) {
    status.textContent = "Enter a badge number or a trackerapi.nofap.com link.";
    return;
  }
  input.value = url;
  status.textContent = "Fetching badge…";
  const { badgeUrl: previous } = await chrome.storage.sync.get("badgeUrl");
  if (previous === url) {
    await chrome.runtime.sendMessage({ type: "refresh-badge" });
    render();
  } else {
    await chrome.storage.sync.set({ badgeUrl: url });
    setTimeout(render, WAIT_MS);
  }
});

document.getElementById("clear").addEventListener("click", async () => {
  input.value = "";
  await chrome.storage.sync.remove("badgeUrl");
  render();
});

input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") document.getElementById("save").click();
});

render();
