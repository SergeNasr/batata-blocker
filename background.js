const BLOCKED_URL = chrome.runtime.getURL("blocked/blocked.html");

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get(["sites", "enabled"], (result) => {
    const defaults = {};
    if (!Array.isArray(result.sites)) defaults.sites = [];
    if (typeof result.enabled !== "boolean") defaults.enabled = true;
    if (Object.keys(defaults).length > 0) {
      chrome.storage.local.set(defaults);
    }
  });
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== "local") return;
  chrome.storage.local.get(["sites", "enabled"], ({ sites = [], enabled = true }) => {
    if (enabled) {
      buildRules(sites);
    } else {
      clearRules();
    }
  });
});

function buildRules(sites) {
  chrome.declarativeNetRequest.getDynamicRules((existingRules) => {
    const removeIds = existingRules.map((r) => r.id);
    const addRules = sites.map((site, index) => ({
      id: index + 1,
      priority: 1,
      action: {
        type: "redirect",
        redirect: {
          url: `${BLOCKED_URL}?site=${encodeURIComponent(site)}`,
        },
      },
      condition: {
        urlFilter: `||${site}^`,
        resourceTypes: ["main_frame"],
      },
    }));

    chrome.declarativeNetRequest.updateDynamicRules({
      removeRuleIds: removeIds,
      addRules,
    });
  });
}

function clearRules() {
  chrome.declarativeNetRequest.getDynamicRules((existingRules) => {
    const removeIds = existingRules.map((r) => r.id);
    if (removeIds.length > 0) {
      chrome.declarativeNetRequest.updateDynamicRules({ removeRuleIds: removeIds });
    }
  });
}
