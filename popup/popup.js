const enableToggle = document.getElementById("enableToggle");
const toggleText = document.getElementById("toggleText");
const siteInput = document.getElementById("siteInput");
const addBtn = document.getElementById("addBtn");
const searchInput = document.getElementById("searchInput");
const siteList = document.getElementById("siteList");
const emptyMsg = document.getElementById("emptyMsg");

let sites = [];
let enabled = true;

function normalizeSite(raw) {
  try {
    const trimmed = raw.trim().toLowerCase();
    if (!trimmed) return null;
    const withProtocol = trimmed.startsWith("http") ? trimmed : `https://${trimmed}`;
    const url = new URL(withProtocol);
    return url.hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

function renderList() {
  const query = searchInput.value.toLowerCase();
  const filtered = sites.filter((s) => s.includes(query));

  siteList.innerHTML = "";

  filtered.forEach((site) => {
    const li = document.createElement("li");
    const span = document.createElement("span");
    span.textContent = site;
    span.title = site;

    const btn = document.createElement("button");
    btn.textContent = "×";
    btn.title = `Remove ${site}`;
    btn.addEventListener("click", () => removeSite(site));

    li.appendChild(span);
    li.appendChild(btn);
    siteList.appendChild(li);
  });

  emptyMsg.style.display = sites.length === 0 ? "block" : "none";
}

function addSite() {
  const site = normalizeSite(siteInput.value);
  if (!site) {
    siteInput.focus();
    return;
  }
  if (sites.includes(site)) {
    siteInput.select();
    return;
  }
  sites.push(site);
  chrome.storage.local.set({ sites });
  siteInput.value = "";
  renderList();
}

function removeSite(site) {
  sites = sites.filter((s) => s !== site);
  chrome.storage.local.set({ sites });
  renderList();
}

function setEnabled(val) {
  enabled = val;
  enableToggle.checked = val;
  toggleText.textContent = val ? "ON" : "OFF";
  chrome.storage.local.set({ enabled: val });
}

// Init
chrome.storage.local.get(["sites", "enabled"], (result) => {
  sites = Array.isArray(result.sites) ? result.sites : [];
  enabled = typeof result.enabled === "boolean" ? result.enabled : true;
  enableToggle.checked = enabled;
  toggleText.textContent = enabled ? "ON" : "OFF";
  renderList();
});

enableToggle.addEventListener("change", () => setEnabled(enableToggle.checked));

addBtn.addEventListener("click", addSite);

siteInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") addSite();
});

searchInput.addEventListener("input", renderList);
