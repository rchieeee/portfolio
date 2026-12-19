# Apple HIG Tokens & Tailwind v4 Recipes

Reference implementation tokens for pairing Apple Light (`#F5F5F7`) and Apple Dark (`#000000`) modes in Tailwind CSS v4.

## 1. CSS Custom Properties (`src/index.css`)

```css
@theme {
  --font-sans: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', 'Geist', system-ui, sans-serif;
  --font-mono: 'Geist Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
}

:root {
  --bg: #f5f5f7;
  --surface: #ffffff;
  --surface-subtle: #f5f5f7;
  --surface-well: #efeff2;
  --ink: #1d1d1f;
  --ink-secondary: #6e6e73;
  --ink-tertiary: #86868b;
  --hairline: rgba(0, 0, 0, 0.06);
  --hairline-strong: rgba(0, 0, 0, 0.13);
  --apple-blue: #0071e3;
  --apple-blue-hover: #0077ed;
  --card-shadow: 0 1px 2px rgba(0, 0, 0, 0.03), 0 12px 32px -14px rgba(0, 0, 0, 0.08);
  --card-shadow-hover: 0 2px 6px rgba(0, 0, 0, 0.04), 0 20px 44px -16px rgba(0, 0, 0, 0.12);
  color-scheme: light;
}

html.dark,
:root[data-theme='dark'] {
  --bg: #000000;
  --surface: #161617;
  --surface-subtle: #1d1d1f;
  --surface-well: #111113;
  --ink: #f5f5f7;
  --ink-secondary: #a1a1a6;
  --ink-tertiary: #6e6e73;
  --hairline: rgba(255, 255, 255, 0.09);
  --hairline-strong: rgba(255, 255, 255, 0.18);
  --apple-blue: #2997ff;
  --apple-blue-hover: #40a6ff;
  --card-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.06), 0 16px 40px -18px rgba(0, 0, 0, 0.7);
  --card-shadow-hover: inset 0 1px 0 rgba(255, 255, 255, 0.1), 0 24px 52px -18px rgba(0, 0, 0, 0.85);
  color-scheme: dark;
}
```

## 2. Reusable Surface & Typography Utility Classes

```css
.apple-bento {
  background-color: var(--surface);
  border: 1px solid var(--hairline);
  box-shadow: var(--card-shadow);
  transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1),
              box-shadow 0.4s cubic-bezier(0.22, 1, 0.36, 1),
              border-color 0.25s ease,
              background-color 0.3s ease;
}

.apple-bento-interactive:hover {
  transform: translateY(-2px);
  border-color: var(--hairline-strong);
  box-shadow: var(--card-shadow-hover);
}

.apple-glass-bar {
  backdrop-filter: saturate(180%) blur(20px);
  -webkit-backdrop-filter: saturate(180%) blur(20px);
}

.apple-eyebrow {
  font-size: 0.75rem;
  font-weight: 500;
  letter-spacing: 0.02em;
  color: var(--ink-secondary);
}

.apple-h2 {
  font-size: clamp(1.75rem, 3vw, 2.375rem);
  font-weight: 600;
  line-height: 1.1;
  letter-spacing: -0.03em;
  color: var(--ink);
}

.apple-pill-primary {
  background-color: var(--apple-blue);
  color: #ffffff;
  border-radius: 9999px;
  font-weight: 500;
  transition: background-color 0.2s ease, transform 0.2s cubic-bezier(0.22, 1, 0.36, 1);
}
.apple-pill-primary:hover {
  background-color: var(--apple-blue-hover);
}
.apple-pill-primary:active {
  transform: scale(0.97);
}
```
