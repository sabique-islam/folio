import { defaults, fonts, palettes, sizes } from './catalog.js';

export const STORAGE_KEY = 'folio';
export const STYLE_KEYS = ['base', 'side', 'ink', 'accent', 'scheme', 'font', 'size'];

const ACCENT = /^#[0-9a-f]{6}$/i;

export function normalizeSettings(raw) {
  const input = raw && typeof raw === 'object' ? raw : {};
  return {
    enabled: input.enabled === undefined ? defaults.enabled : Boolean(input.enabled),
    theme: Object.hasOwn(palettes, input.theme) ? input.theme : defaults.theme,
    font: Object.hasOwn(fonts, input.font) ? input.font : defaults.font,
    size: sizes.includes(input.size) ? input.size : defaults.size,
    accent: typeof input.accent === 'string' && ACCENT.test(input.accent) ? input.accent : '',
    hideAi: Boolean(input.hideAi)
  };
}

export function resolveAppearance(raw) {
  const settings = normalizeSettings(raw);
  if (!settings.enabled) return { enabled: false, settings };

  const palette = palettes[settings.theme];
  return {
    enabled: true,
    settings,
    theme: settings.theme,
    vars: {
      base: palette.base,
      side: palette.side,
      ink: palette.ink,
      accent: settings.accent || palette.accent,
      scheme: palette.scheme,
      font: fonts[settings.font] || '',
      size: settings.size ? `${settings.size}px` : ''
    }
  };
}
