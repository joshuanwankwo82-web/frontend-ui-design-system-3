# Codebase & Cross-Layer Architecture Reference Index (`design-systems-handoff`)

Exact workspace paths, exported functions, generated artifacts, and cross-layer links for **The 6th Layer — Design Systems & Handoff**.

## 1. Local Package Structure (`design-systems-handoff/`)

| File Path | Lines | Key Symbols / Selectors & Line Ranges | Role |
| --- | ---: | --- | --- |
| `scripts/compile-tokens.mjs` | 259 | `flattenDtcgTree`, `resolveTokenMap`, `loadResolverContext`, `buildFiles` | Zero-dependency Node.js DTCG `2025.10` resolver-driven validator & multi-target compiler emitting `@layer` CSS, Tailwind v4 `@theme inline` bridge, TypeScript unions, and ESM runtime helpers |
| `src/tokens/primitives.tokens.json` | 139 | `color.*`, `space.*`, `font.*`, `text.*`, `radius.*`, `z.*`, `duration.*`, `target.*` | Tier 1 perceptual OKLCH palette, spacing, fluid typography, elevation, z-index, motion, and hit-target foundation values |
| `src/tokens/semantic.light.tokens.json` | 126 | `color.brand.*`, `color.surface.*`, `color.text.*`, `color.border.*`, `color.status.*` | Tier 2 Light-mode intent tokens using `{group.token}` aliases exclusively |
| `src/tokens/semantic.dark.tokens.json` | 45 | `color.brand.*`, `color.surface.*`, `color.text.*`, `color.border.*`, `color.status.*` | Tier 2 Dark-mode semantic overrides consumed by OS dark mode & `[data-theme="dark"]` |
| `src/tokens/design-system.resolver.json` | 29 | `sets`, `modifiers.theme`, `resolutionOrder` | W3C DTCG Resolver Module `2025.10` manifest mapping `light` and `dark` contexts |
| `src/generated/tokens.css` | 213 | `@layer` order, `:root`, `@media (prefers-color-scheme: dark)`, `[data-theme="dark"]`, `forced-colors`, `prefers-reduced-motion` | Deterministically compiled CSS custom properties preserving `var(--...)` semantic indirection |
| `src/generated/tailwind-v4-theme.css` | 55 | `@custom-variant dark`, `@theme inline`, `--color-*: initial;` | Tailwind CSS v4.3+ semantic bridge wiping default Tailwind colors to block arbitrary AI-slop classes |
| `src/generated/tokens.d.ts` | 121 | `DesignTokenCssVar`, `CssVarReference`, `SEMANTIC_TOKENS`, `tokenVar` | Auto-generated TypeScript union preventing misspelled `--*` variable names in JS/TS components |
| `src/generated/tokens.mjs` | 34 | `SEMANTIC_TOKENS`, `tokenVar` | Zero-dependency ESM runtime token helper for Canvas, SVG, and chart rendering |
| `src/components/ds-button.css` | 84 | `@layer primitives`, `.ds-btn`, `[data-variant="secondary\|danger"]`, `:focus-visible` | Canonical `.ds-btn` Tier 3 component stylesheet bound strictly to semantic CSS custom properties |
| `src/components/ds-button.figma.ts` | 36 | `default` Code Connect export | Figma Code Connect contract mapping Figma `Variant`/`Size`/`Disabled`/`Loading` properties to `<Button>` |
| `demo/index.html` | 693 | Live DTCG Compiler, Code Connect Inspector, SemVer & Handoff Gate | Self-contained offline interactive token compiler, Figma-to-code prop mapper, and SemVer governance workbench |

## 2. Cross-Layer Spine — Sibling Skill Packages Governed by Layer 6

Master end-to-end execution order lives in [`../../FRONTEND_UI_DESIGN_SYSTEM_ROADMAP.md`](../../FRONTEND_UI_DESIGN_SYSTEM_ROADMAP.md) and [`../../AGENTS.md`](../../AGENTS.md). Layer 6 (`design-systems-handoff`) packages, versions, and syncs the decisions defined across Layer 0 (`design-taste-anti-slop`) and UI Layers 1–5:

| UI Layer Folder Concept | Sibling Skill Packages | How `design-systems-handoff` Connects |
| --- | --- | --- |
| **Layer 0 · `taste-and-craft/`** | [`design-taste-anti-slop`](../../design-taste-anti-slop/SKILL.md) | Supplies `--color-*` semantic hooks for `[data-archetype]` & `[data-density]` and locks Tailwind v4 `--color-*: initial` |
| **Layer 1 · `layout/`** | [`grid-spacing-system`](../../grid-spacing-system/SKILL.md), [`visual-hierarchy-system`](../../visual-hierarchy-system/SKILL.md), [`navigation-flows-system`](../../navigation-flows-system/SKILL.md) | Supplies `--space-*`, container max-widths, `--z-*` scales, and landmark/shell layout contracts |
| **Layer 2 · `visual-and-brand/`** | [`color-token-system`](../../color-token-system/SKILL.md), [`typography-system`](../../typography-system/SKILL.md), [`surface-elevation-system`](../../surface-elevation-system/SKILL.md) | Compiles perceptual OKLCH primitive + semantic `--color-*`, fluid `--text-*`, `--radius-*`, and elevation tokens into CSS/TS |
| **Layer 3 · `components-and-states/`** | [`core-ui-primitives`](../../core-ui-primitives/SKILL.md), [`interactive-data-states`](../../interactive-data-states/SKILL.md), [`ui-feedback-system`](../../ui-feedback-system/SKILL.md) | Enforces canonical `.ds-btn` / primitive prop naming, Code Connect files, and mandatory 8-state handoff specs |
| **Layer 4 · `interaction-and-motion/`** | [`transitions-micro-interactions`](../../transitions-micro-interactions/SKILL.md) | Codifies `--duration-*` and `--ease-*` tokens plus mandatory `prefers-reduced-motion` component fallbacks |
| **Layer 5 · `responsiveness-and-accessibility/`** | [`responsive-behavior-system`](../../responsive-behavior-system/SKILL.md), [`accessibility-a11y-system`](../../accessibility-a11y-system/SKILL.md) | Gates every release on WCAG 2.2 AA contrast (`4.5:1` / `3:1`), `--target-comfortable` (`44px`), and keyboard/ARIA specs |
