import assert from 'node:assert/strict';
import test from 'node:test';
import { defaults, palettes } from '../src/shared/catalog.js';
import { normalizeSettings, resolveAppearance } from '../src/shared/settings.js';

test('missing storage falls back to Paper defaults', () => {
  assert.deepEqual(normalizeSettings(undefined), defaults);
});

test('unknown theme, font, size, and accent are rejected', () => {
  assert.deepEqual(
    normalizeSettings({
      enabled: true,
      theme: 'Nope',
      font: 'Comic',
      size: 99,
      accent: 'red'
    }),
    defaults
  );
});

test('valid custom accent and dark palette resolve page tokens', () => {
  const appearance = resolveAppearance({
    enabled: true,
    theme: 'OLED',
    font: 'Serif',
    size: 20,
    accent: '#112233'
  });

  assert.equal(appearance.enabled, true);
  assert.equal(appearance.theme, 'OLED');
  assert.equal(appearance.vars.scheme, 'dark');
  assert.equal(appearance.vars.base, palettes.OLED.base);
  assert.equal(appearance.vars.accent, '#112233');
  assert.equal(appearance.vars.size, '20px');
  assert.match(appearance.vars.font, /Georgia/);
});

test('Ask Notion AI stays visible unless the hide switch is on', () => {
  assert.equal(normalizeSettings(undefined).hideAi, false);
  assert.equal(normalizeSettings({ hideAi: true }).hideAi, true);
  assert.equal(normalizeSettings({ hideAi: 'yes' }).hideAi, true);
});

test('disabled settings skip page tokens', () => {
  const appearance = resolveAppearance({ ...defaults, enabled: false, theme: 'Ink' });
  assert.equal(appearance.enabled, false);
  assert.equal(appearance.vars, undefined);
});
