import assert from 'node:assert/strict';
import test from 'node:test';
import { applySettings } from '../src/content/apply.js';

function createRoot() {
  const attributes = new Set();
  const properties = new Map();
  return {
    dataset: {},
    attributes,
    properties,
    style: {
      setProperty(name, value) { properties.set(name, value); },
      removeProperty(name) { properties.delete(name); }
    },
    toggleAttribute(name, force) {
      if (force) attributes.add(name);
      else attributes.delete(name);
    },
    removeAttribute(name) {
      attributes.delete(name);
      if (name === 'data-folio') delete this.dataset.folio;
    }
  };
}

test('enabled Paper settings write Folio tokens onto the root', () => {
  const root = createRoot();
  applySettings(root, { enabled: true, theme: 'Paper', font: 'Original', size: 0, accent: '' });
  assert.equal(root.dataset.folio, 'Paper');
  assert.equal(root.properties.get('--folio-base'), '#faf6ed');
  assert.equal(root.properties.get('--folio-scheme'), 'light');
  assert.equal(root.attributes.has('data-folio-font'), false);
  assert.equal(root.attributes.has('data-folio-size'), false);
});

test('hiding Ask Notion AI survives turning the theme off', () => {
  const root = createRoot();
  applySettings(root, { enabled: false, hideAi: true });
  assert.equal(root.dataset.folio, undefined);
  assert.equal(root.properties.size, 0);
  assert.equal(root.attributes.has('data-folio-hide-ai'), true);
});

test('disabled settings clear Folio attributes and tokens', () => {
  const root = createRoot();
  applySettings(root, { enabled: true, theme: 'OLED', font: 'Serif', size: 20, accent: '' });
  applySettings(root, { enabled: false });
  assert.equal(root.dataset.folio, undefined);
  assert.equal(root.properties.size, 0);
  assert.equal(root.attributes.has('data-folio-font'), false);
  assert.equal(root.attributes.has('data-folio-size'), false);
});
