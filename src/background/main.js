import { api } from '../shared/browser.js';
import { ensureFolioOnOpenTabs } from '../shared/inject.js';

function attachOpenNotionTabs() {
  ensureFolioOnOpenTabs(api).catch(() => {});
}

api.runtime.onInstalled.addListener(attachOpenNotionTabs);
api.runtime.onStartup.addListener(attachOpenNotionTabs);
