import { STYLE_KEYS, resolveAppearance } from '../shared/settings.js';

export function applySettings(root, raw) {
  const appearance = resolveAppearance(raw);
  root.toggleAttribute('data-folio-hide-ai', appearance.settings.hideAi);
  if (!appearance.enabled) {
    root.removeAttribute('data-folio');
    root.removeAttribute('data-folio-font');
    root.removeAttribute('data-folio-size');
    for (const key of STYLE_KEYS) root.style.removeProperty(`--folio-${key}`);
    return;
  }

  const { vars, theme } = appearance;
  for (const key of STYLE_KEYS) root.style.setProperty(`--folio-${key}`, vars[key]);
  root.toggleAttribute('data-folio-font', Boolean(vars.font));
  root.toggleAttribute('data-folio-size', Boolean(vars.size));
  root.dataset.folio = theme;
}
