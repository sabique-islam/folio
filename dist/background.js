(() => {
  // src/shared/browser.js
  var api = globalThis.browser ?? globalThis.chrome;

  // src/shared/hosts.js
  var NOTION_MATCHES = [
    "https://app.notion.com/*",
    "https://www.notion.so/*",
    "https://notion.so/*",
    "https://*.notion.site/*"
  ];
  var CONTENT_JS = ["content.js"];
  var CONTENT_CSS = ["content/notion-tokens.css", "content/notion-page.css"];

  // src/shared/inject.js
  async function injectTab(api2, tabId) {
    const target = { tabId };
    await api2.scripting.removeCSS({ target, files: CONTENT_CSS }).catch(() => {
    });
    await api2.scripting.insertCSS({ target, files: CONTENT_CSS });
    await api2.scripting.executeScript({
      target,
      files: CONTENT_JS,
      injectImmediately: true
    });
  }
  async function ensureFolioOnTab(tabId, api2 = api) {
    if (tabId == null) return false;
    try {
      await injectTab(api2, tabId);
      return true;
    } catch {
      try {
        await api2.tabs.reload(tabId);
        return true;
      } catch {
        return false;
      }
    }
  }
  async function ensureFolioOnOpenTabs(api2 = api) {
    const tabs = await api2.tabs.query({ url: NOTION_MATCHES });
    await Promise.all(tabs.map((tab) => ensureFolioOnTab(tab.id, api2)));
  }

  // src/background/main.js
  function attachOpenNotionTabs() {
    ensureFolioOnOpenTabs(api).catch(() => {
    });
  }
  api.runtime.onInstalled.addListener(attachOpenNotionTabs);
  api.runtime.onStartup.addListener(attachOpenNotionTabs);
})();
