import { api } from '../shared/browser.js';
import { STORAGE_KEY } from '../shared/settings.js';
import { applySettings } from './apply.js';

const root = document.documentElement;
const runtimeId = api?.runtime?.id ?? 'folio';

function readAndApply() {
  if (!api?.storage?.local) {
    applySettings(root, undefined);
    return Promise.resolve();
  }
  return api.storage.local.get(STORAGE_KEY).then(({ [STORAGE_KEY]: stored }) => {
    applySettings(root, stored);
  }).catch(() => {
    applySettings(root, undefined);
  });
}

function bind() {
  let updated = false;
  api.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes[STORAGE_KEY]) {
      updated = true;
      applySettings(root, changes[STORAGE_KEY].newValue);
    }
  });
  api.storage.local.get(STORAGE_KEY).then(({ [STORAGE_KEY]: stored }) => {
    if (!updated) applySettings(root, stored);
  }).catch(() => {
    if (!updated) applySettings(root, undefined);
  });
}

if (!api?.storage?.onChanged) {
  applySettings(root, undefined);
} else if (globalThis.__folioRuntime !== runtimeId) {
  globalThis.__folioRuntime = runtimeId;
  applySettings(root, undefined);
  bind();
} else {
  readAndApply();
}
