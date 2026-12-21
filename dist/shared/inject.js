import { api as defaultApi } from './browser.js';
import { CONTENT_CSS, CONTENT_JS, NOTION_MATCHES } from './hosts.js';

async function injectTab(api, tabId) {
  const target = { tabId };
  await api.scripting.removeCSS({ target, files: CONTENT_CSS }).catch(() => {});
  await api.scripting.insertCSS({ target, files: CONTENT_CSS });
  await api.scripting.executeScript({
    target,
    files: CONTENT_JS,
    injectImmediately: true
  });
}

export async function ensureFolioOnTab(tabId, api = defaultApi) {
  if (tabId == null) return false;
  try {
    await injectTab(api, tabId);
    return true;
  } catch {
    try {
      await api.tabs.reload(tabId);
      return true;
    } catch {
      return false;
    }
  }
}

export async function ensureFolioOnOpenTabs(api = defaultApi) {
  const tabs = await api.tabs.query({ url: NOTION_MATCHES });
  await Promise.all(tabs.map((tab) => ensureFolioOnTab(tab.id, api)));
}
