import { api } from '../shared/browser.js';
import { defaults, fonts, palettes, sizes } from '../shared/catalog.js';
import { ensureFolioOnOpenTabs } from '../shared/inject.js';
import { STORAGE_KEY, normalizeSettings } from '../shared/settings.js';

const el = (id) => document.getElementById(id);
let state = { ...defaults };

for (const [name, palette] of Object.entries(palettes)) {
  const button = document.createElement('button');
  button.textContent = name;
  Object.assign(button.style, { background: palette.base, color: palette.ink });
  button.style.setProperty('--dot', palette.accent);
  button.onclick = () => save({ theme: name, accent: '' });
  el('grid').append(button);
}

for (const name of Object.keys(fonts)) el('font').add(new Option(name, name));
for (const size of sizes) el('size').add(new Option(`${size} px`, size));

function render() {
  const { enabled, theme, font, size, accent } = state;
  const palette = palettes[theme];
  const vars = {
    bg: palette.base,
    rail: palette.side,
    ink: palette.ink,
    link: accent || palette.accent,
    face: fonts[font] || 'ui-monospace, Menlo, Consolas, monospace',
    size: `${size || 16}px`
  };
  for (const [key, value] of Object.entries(vars)) {
    document.body.style.setProperty(`--${key}`, value);
  }
  el('enabled').checked = enabled;
  document.querySelector('fieldset').disabled = !enabled;
  for (const button of el('grid').children) {
    button.setAttribute('aria-pressed', String(theme === button.textContent));
  }
  el('font').value = font;
  el('size').value = size;
  el('accent').value = vars.link;
  el('hideAi').checked = state.hideAi;
  el('status').textContent = enabled ? `${theme} · Saved locally` : 'Using Notion defaults';
}

async function save(diff) {
  state = normalizeSettings({ ...state, ...diff });
  render();
  try {
    await api.storage.local.set({ [STORAGE_KEY]: state });
  } catch {
    el('status').textContent = 'Could not save settings';
    return;
  }
  try {
    await ensureFolioOnOpenTabs();
  } catch {}
}

el('enabled').onchange = (event) => save({ enabled: event.target.checked });
el('font').onchange = (event) => save({ font: event.target.value });
el('size').onchange = (event) => save({ size: Number(event.target.value) });
el('accent').onchange = (event) => save({ accent: event.target.value });
el('hideAi').onchange = (event) => save({ hideAi: event.target.checked });
el('clear').onclick = () => save({ accent: '' });
el('reset').onclick = () => save(defaults);

api.storage.local.get(STORAGE_KEY).then(({ [STORAGE_KEY]: stored }) => {
  state = normalizeSettings({ ...defaults, ...stored });
  render();
});

ensureFolioOnOpenTabs().catch(() => {});
