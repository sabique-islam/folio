(() => {
  // src/shared/browser.js
  var api = globalThis.browser ?? globalThis.chrome;

  // src/shared/catalog.js
  var palettes = {
    Paper: { scheme: "light", base: "#faf6ed", side: "#f0ebdf", ink: "#302e28", accent: "#ad421f" },
    Chalk: { scheme: "light", base: "#ffffff", side: "#f3f4f6", ink: "#1d2430", accent: "#245bc0" },
    Sage: { scheme: "light", base: "#f4f8f0", side: "#e6eee1", ink: "#21382c", accent: "#1c7252" },
    Petal: { scheme: "light", base: "#fff6f8", side: "#f8e6ed", ink: "#422636", accent: "#a82f60" },
    Mist: { scheme: "light", base: "#f3f7fc", side: "#e6edf7", ink: "#202f46", accent: "#3454b9" },
    Latte: { scheme: "light", base: "#f4f1fa", side: "#eae4f2", ink: "#362d48", accent: "#6c3cab" },
    Ink: { scheme: "dark", base: "#171716", side: "#10100f", ink: "#eeeae2", accent: "#ff9669" },
    Graphite: { scheme: "dark", base: "#24262b", side: "#1b1d21", ink: "#ebedf0", accent: "#a9c8ff" },
    Ocean: { scheme: "dark", base: "#111e2d", side: "#0b1622", ink: "#dcebf6", accent: "#63d2f5" },
    Pine: { scheme: "dark", base: "#13251f", side: "#0d1c17", ink: "#dfefe6", accent: "#8bdeaf" },
    Plum: { scheme: "dark", base: "#261e30", side: "#1b1424", ink: "#f3e5ff", accent: "#d3a4ff" },
    OLED: { scheme: "dark", base: "#000000", side: "#0d0d0d", ink: "#f5f5f5", accent: "#ffe08a" }
  };
  var fonts = {
    Original: "",
    System: "system-ui, sans-serif",
    Serif: "Georgia, serif",
    Book: 'Palatino, "Palatino Linotype", serif',
    Mono: "ui-monospace, Menlo, monospace"
  };
  var sizes = [14, 15, 16, 17, 18, 20, 22];
  var defaults = {
    enabled: true,
    theme: "Paper",
    font: "Original",
    size: 0,
    accent: "",
    hideAi: false
  };

  // src/shared/settings.js
  var STORAGE_KEY = "folio";
  var STYLE_KEYS = ["base", "side", "ink", "accent", "scheme", "font", "size"];
  var ACCENT = /^#[0-9a-f]{6}$/i;
  function normalizeSettings(raw) {
    const input = raw && typeof raw === "object" ? raw : {};
    return {
      enabled: input.enabled === void 0 ? defaults.enabled : Boolean(input.enabled),
      theme: Object.hasOwn(palettes, input.theme) ? input.theme : defaults.theme,
      font: Object.hasOwn(fonts, input.font) ? input.font : defaults.font,
      size: sizes.includes(input.size) ? input.size : defaults.size,
      accent: typeof input.accent === "string" && ACCENT.test(input.accent) ? input.accent : "",
      hideAi: Boolean(input.hideAi)
    };
  }
  function resolveAppearance(raw) {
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
        font: fonts[settings.font] || "",
        size: settings.size ? `${settings.size}px` : ""
      }
    };
  }

  // src/content/apply.js
  function applySettings(root2, raw) {
    const appearance = resolveAppearance(raw);
    root2.toggleAttribute("data-folio-hide-ai", appearance.settings.hideAi);
    if (!appearance.enabled) {
      root2.removeAttribute("data-folio");
      root2.removeAttribute("data-folio-font");
      root2.removeAttribute("data-folio-size");
      for (const key of STYLE_KEYS) root2.style.removeProperty(`--folio-${key}`);
      return;
    }
    const { vars, theme } = appearance;
    for (const key of STYLE_KEYS) root2.style.setProperty(`--folio-${key}`, vars[key]);
    root2.toggleAttribute("data-folio-font", Boolean(vars.font));
    root2.toggleAttribute("data-folio-size", Boolean(vars.size));
    root2.dataset.folio = theme;
  }

  // src/content/main.js
  var root = document.documentElement;
  var runtimeId = api?.runtime?.id ?? "folio";
  function readAndApply() {
    if (!api?.storage?.local) {
      applySettings(root, void 0);
      return Promise.resolve();
    }
    return api.storage.local.get(STORAGE_KEY).then(({ [STORAGE_KEY]: stored }) => {
      applySettings(root, stored);
    }).catch(() => {
      applySettings(root, void 0);
    });
  }
  function bind() {
    let updated = false;
    api.storage.onChanged.addListener((changes, area) => {
      if (area === "local" && changes[STORAGE_KEY]) {
        updated = true;
        applySettings(root, changes[STORAGE_KEY].newValue);
      }
    });
    api.storage.local.get(STORAGE_KEY).then(({ [STORAGE_KEY]: stored }) => {
      if (!updated) applySettings(root, stored);
    }).catch(() => {
      if (!updated) applySettings(root, void 0);
    });
  }
  if (!api?.storage?.onChanged) {
    applySettings(root, void 0);
  } else if (globalThis.__folioRuntime !== runtimeId) {
    globalThis.__folioRuntime = runtimeId;
    applySettings(root, void 0);
    bind();
  } else {
    readAndApply();
  }
})();
