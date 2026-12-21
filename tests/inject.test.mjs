import assert from 'node:assert/strict';
import test from 'node:test';
import { CONTENT_CSS, CONTENT_JS, NOTION_MATCHES } from '../src/shared/hosts.js';
import { ensureFolioOnOpenTabs, ensureFolioOnTab } from '../src/shared/inject.js';
import manifest from '../src/manifest.json' with { type: 'json' };

function createApi({ injectError } = {}) {
  const calls = [];
  return {
    calls,
    scripting: {
      async removeCSS(details) {
        calls.push(['removeCSS', details]);
      },
      async insertCSS(details) {
        calls.push(['insertCSS', details]);
        if (injectError) throw injectError;
      },
      async executeScript(details) {
        calls.push(['executeScript', details]);
      }
    },
    tabs: {
      async query(details) {
        calls.push(['query', details]);
        return [{ id: 7 }, { id: 9 }];
      },
      async reload(tabId) {
        calls.push(['reload', tabId]);
      }
    }
  };
}

test('manifest host access matches the Notion injection lists', () => {
  assert.deepEqual(manifest.host_permissions, NOTION_MATCHES);
  assert.deepEqual(manifest.content_scripts[0].matches, NOTION_MATCHES);
  assert.deepEqual(manifest.content_scripts[0].js, CONTENT_JS);
  assert.deepEqual(manifest.content_scripts[0].css, CONTENT_CSS);
  assert.equal(manifest.permissions.includes('scripting'), true);
  assert.equal(manifest.background.service_worker, 'background.js');
  assert.equal(manifest.background.scripts, undefined);
});

test('open Notion tabs receive Folio CSS and the content script', async () => {
  const api = createApi();
  await ensureFolioOnOpenTabs(api);
  assert.deepEqual(api.calls[0], ['query', { url: NOTION_MATCHES }]);
  assert.equal(api.calls.filter(([name]) => name === 'insertCSS').length, 2);
  assert.equal(api.calls.filter(([name]) => name === 'executeScript').length, 2);
  assert.equal(api.calls.some(([name]) => name === 'reload'), false);
});

test('a blocked injection reloads that Notion tab', async () => {
  const api = createApi({ injectError: new Error('blocked') });
  const injected = await ensureFolioOnTab(7, api);
  assert.equal(injected, true);
  assert.deepEqual(api.calls.at(-1), ['reload', 7]);
});
