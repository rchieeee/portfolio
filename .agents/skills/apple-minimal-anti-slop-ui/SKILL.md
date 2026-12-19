---
name: apple-minimal-anti-slop-ui
description: >-
  Guides the design and refactoring of web UIs, portfolios, dashboards, and landing pages into an
  Apple HIG minimalist aesthetic with disciplined bento grids, optical display typography, subtle
  Apple Blue focal accents, spring-eased motion, and strict anti-AI-slop guardrails. Use when the
  user asks for Apple UI, minimalist polish, bento grids, refined typography, or anti-AI-slop design.
---

# Apple Minimalist & Anti-AI-Slop UI Skill

This skill synthesizes core engineering restraint and Apple Human Interface Guidelines (HIG) craftsmanship drawn from **Impeccable** (`pbakaus/impeccable`), **Taste Skill** (`Leonxlnx/taste-skill`), **Apple Design Skills** (`s1gmamale1/apple-design-skills`), **Apple Bento Grid** (`hubeiqiao/apple-bento-grid`), and **HIG Doctor** (`raintree-technology/hig-doctor`).

Reference tokens & copy-paste CSS recipes live in [apple-tokens.md](./references/apple-tokens.md).

---

## 1. Deterministic Anti-AI-Slop Ban List

Reject generic LLM frontend templates immediately. **Never** include:

1. **Purple-to-Blue Gradient Blobs / Neon Glows**: Avoid gratuitous floating mesh gradients, neon glows on static cards, or rainbow per-icon glow classes.
2. **Mouse-Chasing Spotlights & Gimmicky 3D Perspective Tilt**: Do not attach radial spotlight shaders or `perspective(...) rotateX(...) rotateY(...)` tilt handlers to static bento cards or avatars. Calm surfaces earn trust.
3. **Cards-Inside-Cards Border Soup**: Never nest 3 levels of sharp `1px` borders inside each other. Rely on luminance separation (`#FFFFFF` elevated over `#F5F5F7` light, `#161617` over `#000000` dark) and borderless recessed inner tiles (`#F5F5F7` light / `#1D1D1F` dark).
4. **Monospace Overuse on Prose & Buttons**: Reserve monospace (`ui-monospace`) strictly for code blocks, terminal overlays, keyboard shortcuts (`⌘K`), timestamps, and tabular telemetry. Section eyebrows, buttons, nav items, and metadata belong in crisp system/sans typography.
5. **Mismatched Decorative Font Pairings**: Avoid sprinkling serif quote blocks inside a modern product UI unless part of an editorial publication layout. Stick to one clean sans-serif optical family (`-apple-system`, `SF Pro Display` / `Geist`).
6. **Floating Decorative Widgets Competing with Content**: Eliminate unrequested bottom-corner widgets (physics mode switchers, status chips, particle toys) sitting atop content. Keep navigation unified in one sticky frosted top bar.
7. **Status-Chip & Badge Soup**: Limit card tags to 3–4 calm, borderless recessed pills. Do not stack multi-colored glowing status badges on every metric.

---

## 2. Apple HIG Surfaces, Palette & Concentric Radii

- **Luminance Separation First**:
  - **Light Mode**: Warm off-white canvas `#F5F5F7`, pure white elevated cards `#FFFFFF`, recessed wells `#F5F5F7` / `#EFEFF2`, hairlines `rgba(0, 0, 0, 0.06)`.
  - **Dark Mode**: True matte black canvas `#000000`, elevated charcoal bento surfaces `#161617` with a `1px` top specular edge (`inset 0 1px 0 rgba(255, 255, 255, 0.06)`), recessed wells `#1D1D1F`, hairlines `rgba(255, 255, 255, 0.09)`.
- **Single Focal Accent (`Apple Blue`)**:
  - Reserve `#0071E3` (light) / `#2997FF` (dark) strictly for primary pill CTAs, key interactive links (`Read case study ↗`), active segmented selections, and focus/progress indicators. Never use it as decorative wallpaper.
  - System semantic colors (`#34C759` Apple Green, `#FF9F0A` Amber) apply only to authentic live status dots or data savings metrics.
- **Concentric Squircle Radii**:
  - Sheet / Feature Modals & Closing Hero Cards: `rounded-[28px]` to `rounded-[32px]`
  - Primary Bento Containers & Project Cards: `rounded-[24px]` to `rounded-[26px]`
  - Inner Recessed Tiles / Code Viewports: `rounded-[18px]` to `rounded-[20px]` (`outer_r - padding` visually concentric)
  - CTAs, Segmented Controls, Category Tags: `rounded-full` pill shapes.

---

## 3. Optical Typography & Bento Grid Discipline

- **Font Stack**: `SF Pro Display` / `SF Pro Text` / `-apple-system` / `Geist` (`font-sans`), with `font-variant-numeric: tabular-nums` on every counter, percentage, price, and clock.
- **Scale & Tight Optical Tracking**:
  - Hero Display H1: `38px` mobile → `54px–62px` desktop, `font-semibold` (`600`), `tracking-[-0.038em]`, `leading-[1.06]`.
  - Section H2: `28px–40px`, `font-semibold` (`600`), `tracking-[-0.03em]`, `leading-[1.1]`.
  - Card H3: `19px–22px`, `font-semibold`, `tracking-[-0.022em]`.
  - Section Eyebrow: `12px–13px` sans-serif, `font-medium`, secondary muted ink (`#6E6E73` / `#A1A1A6`), sentence or title case — avoid screaming uppercase monospace tracking.
- **3-Tier Neutral Ink Contrast**:
  - Primary `#1D1D1F` / `#F5F5F7`
  - Secondary `#6E6E73` / `#A1A1A6`
  - Tertiary `#86868B` / `#6E6E73`
- **Asymmetric 12-Column Bento Rhythm**:
  - Container width `66rem` (`1056px`) with generous section vertical cadence (`py-16 sm:py-24`) and clean grid gaps (`gap-5 sm:gap-6`).
  - Vary tile spans (e.g., `lg:col-span-8` + `lg:col-span-4`, `grid-cols-2 sm:grid-cols-4`, `grid-cols-1 sm:grid-cols-2`) so every scroll band feels intentionally composed rather than a repetitive card wall.

---

## 4. Fluid Spring Motion & Accessibility

- Use restrained Apple-style deceleration curves: `cubic-bezier(0.22, 1, 0.36, 1)`.
- Interactive bento tiles get at most a subtle `-2px` vertical lift and deeper soft shadow on hover plus `active:scale-[0.985]` press feedback on pills.
- Always pair CSS transitions with `@media (prefers-reduced-motion: reduce)` to disable transforms, reveals, and looping animations cleanly.
- Maintain accessible focus outlines, keyboard modal escapes, semantic `<header>`, `<main>`, `<section>`, and readable contrast across both Light (`#F5F5F7`) and Dark (`#000000`) modes.

---

## 5. Pre-Delivery Audit Workflow

Before finishing any UI implementation:
1. Check every component for leftover AI-slop tokens (`backdrop-blur` border soup, random rainbow hover utilities, `font-mono` prose, raw mouse spotlight/tilt listeners).
2. Verify Light Mode (`#F5F5F7` canvas + `#FFFFFF` surfaces) and Dark Mode (`#000000` canvas + `#161617` surfaces) separation.
3. Run project lint (`npm run lint` / `eslint` / `oxlint`) and production build (`npm run build`) to confirm **0 warnings, 0 errors**.
4. Verify interactive layout behavior cleanly in a browser (sticky frosted nav alignment, image reveals, modal focus/scrolling, responsive collapse).
