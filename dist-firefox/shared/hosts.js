// Keep these lists aligned with src/manifest.json content_scripts and host_permissions.
export const NOTION_MATCHES = [
  'https://app.notion.com/*',
  'https://www.notion.so/*',
  'https://notion.so/*',
  'https://*.notion.site/*'
];

export const CONTENT_JS = ['content.js'];
export const CONTENT_CSS = ['content/notion-tokens.css', 'content/notion-page.css'];
