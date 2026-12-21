// Named palette fields keep popup swatches and page tokens on the same contract.
export const palettes = {
  Paper: { scheme: 'light', base: '#faf6ed', side: '#f0ebdf', ink: '#302e28', accent: '#ad421f' },
  Chalk: { scheme: 'light', base: '#ffffff', side: '#f3f4f6', ink: '#1d2430', accent: '#245bc0' },
  Sage: { scheme: 'light', base: '#f4f8f0', side: '#e6eee1', ink: '#21382c', accent: '#1c7252' },
  Petal: { scheme: 'light', base: '#fff6f8', side: '#f8e6ed', ink: '#422636', accent: '#a82f60' },
  Mist: { scheme: 'light', base: '#f3f7fc', side: '#e6edf7', ink: '#202f46', accent: '#3454b9' },
  Latte: { scheme: 'light', base: '#f4f1fa', side: '#eae4f2', ink: '#362d48', accent: '#6c3cab' },
  Ink: { scheme: 'dark', base: '#171716', side: '#10100f', ink: '#eeeae2', accent: '#ff9669' },
  Graphite: { scheme: 'dark', base: '#24262b', side: '#1b1d21', ink: '#ebedf0', accent: '#a9c8ff' },
  Ocean: { scheme: 'dark', base: '#111e2d', side: '#0b1622', ink: '#dcebf6', accent: '#63d2f5' },
  Pine: { scheme: 'dark', base: '#13251f', side: '#0d1c17', ink: '#dfefe6', accent: '#8bdeaf' },
  Plum: { scheme: 'dark', base: '#261e30', side: '#1b1424', ink: '#f3e5ff', accent: '#d3a4ff' },
  OLED: { scheme: 'dark', base: '#000000', side: '#0d0d0d', ink: '#f5f5f5', accent: '#ffe08a' }
};

export const fonts = {
  Original: '',
  System: 'system-ui, sans-serif',
  Serif: 'Georgia, serif',
  Book: 'Palatino, "Palatino Linotype", serif',
  Mono: 'ui-monospace, Menlo, monospace'
};

export const sizes = [14, 15, 16, 17, 18, 20, 22];

export const defaults = {
  enabled: true,
  theme: 'Paper',
  font: 'Original',
  size: 0,
  accent: '',
  hideAi: false
};
