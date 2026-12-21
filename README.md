# Folio for Notion | Chrome and Firefox

One extension for both browsers. Source lives in `src/`. Chrome and Helium load `dist/`. Firefox loads `dist-firefox/`.

---

## Project layout

```
src/
  manifest.json          Extension manifest copied into dist/
  shared/                Palettes, defaults, and settings normalization
  content/               Page theme application and Notion CSS
  background/            Reinjects Folio into already-open Notion tabs
  popup/                 Toolbar popup UI
  assets/icons/          Toolbar and store icons
scripts/build.mjs        Bundles content and background scripts, copies static files
tests/                   Settings and injection contract checks
dist/                    Chrome and Helium unpacked extension
dist-firefox/            Firefox unpacked extension
```

Shared modules are plain ES modules. The popup loads them with `<script type="module">`. Chrome and Firefox still inject content scripts as classic scripts, so the build bundles `src/content/main.js` into `dist/content.js` and `src/background/main.js` into `dist/background.js`. The Chrome manifest uses `background.service_worker`. The Firefox manifest uses `background.scripts`. Content scripts keep `run_at: document_start`.

---

## Develop

```
npm install
npm test
npm run build
```

`npm run watch` rebuilds `dist/` and `dist-firefox/` after source changes.

## Chrome 123+
Run `npm run build`. Open chrome://extensions, enable Developer mode and select Load unpacked. Choose the `dist` folder. Keep that folder in place.

## Firefox 142+
Run `npm run build`. 
Open 
```
about:debugging#/runtime/this-firefox
```
and select `Load Temporary Add-on`. Choose `dist-firefox/manifest.json`. 
This unsigned build must be loaded again after restarting Firefox.

---

## Using Folio
Select Folio for Notion from the Extensions menu. Open Notion tabs pick up the current palette without a manual refresh. Settings are local to each browser.

Paper is the initial palette. The switch restores native appearance while keeping your choices. Hide Ask Notion AI removes the Ask Notion AI bar without changing the palette. Reset all restores Paper with original typography. A new palette resets the link override.

---

## Scope

Runs on app.notion.com, notion.so, www.notion.so and notion.site subdomains. The desktop Notion app and custom domains are outside this scope. Settings use extension-local storage. No requests, analytics, remote fonts or document edits. Font choices depend on fonts installed on your device.

---

## Maintenance

Notion can change its private CSS tokens. If a surface stays unstyled, inspect its computed color and the nearest theme class. Update `src/content/notion-tokens.css` or `src/content/notion-page.css`, rebuild, reload the extension, and refresh the page.

Add or edit palettes in `src/shared/catalog.js`. Keep each entry on the `{ scheme, base, side, ink, accent }` contract so the popup and content script stay aligned.

---

## Smoke test

Switch Paper to OLED. Check the canvas, links, highlights and callouts. Set Serif and 20 px, then reopen the popup. Disable Folio and verify the original styling returns. Select Reset all to return to Paper.

---
