# AI Agent Router & Execution Playbook (`AGENTS.md`)

**Version:** `3.0.0` · **Updated:** `2026-12-03`

Use this file as your **low-token entry router**. Instead of loading all 14 skills into context at once, follow the **3-Rule Agent Protocol** below and load only the **1–3 `SKILL.md` packages** matching the user's task.

---

## 1. Mandatory 3-Rule Agent Protocol

1. **Always Run Layer 0 Taste Framing First on UI Generation/Redesigns:**
   - Read `DESIGN.md` if one exists in the target repo (incumbent design systems always win).
   - Otherwise, load [`design-taste-anti-slop/SKILL.md`](design-taste-anti-slop/SKILL.md) and state a 1-line design read (`marketing` vs `app` register, archetype, and `DESIGN_VARIANCE` / `MOTION_INTENSITY` / `VISUAL_DENSITY` dials) or run `node design-taste-anti-slop/scripts/deal-direction.mjs`.
2. **Never Emit Raw Hex/Tailwind Palette Slop or Unlayered CSS:**
   - Bind styles to canonical `--color-*`, `--space-*`, `--text-*`, and `--radius-*` tokens from [`design-systems-handoff/src/generated/tokens.css`](design-systems-handoff/src/generated/tokens.css) (or `tailwind-v4-theme.css`).
   - Declare `@layer reset, tokens, base, layout, primitives, patterns, states, motion, utilities;` at the top of stylesheets.
   - Reference [`production-system/src/ui/`](production-system/README.md) for React 19 RSC-safe primitives and leaf `"use client"` islands.
3. **Gate Every Output Before Finishing the Turn:**
   - Run `node design-taste-anti-slop/scripts/detect-ai-slop.mjs <target-dir> --strict` (`0 P0`, `0 HIGH` required).
   - On refactors/redesigns of existing apps, run `node design-taste-anti-slop/scripts/diff-guard.mjs HEAD` to confirm zero handlers, routes, network calls, or form `name` contracts were accidentally removed.

---

## 2. Intent-to-Skill Routing Table (14 Skills Across 7 Layers)

| User Intent / Task Trigger | Primary Skill (`SKILL.md`) | Companion Skills (Load Only If Needed) | CLI / Code Entrypoint |
| --- | --- | --- | --- |
| **"Make it look less AI / less generic"**, new page art direction, redesign critique, `DESIGN.md`, slop audit | [`design-taste-anti-slop`](design-taste-anti-slop/SKILL.md) | `visual-hierarchy-system`, `typography-system` | `node design-taste-anti-slop/scripts/deal-direction.mjs` · `detect-ai-slop.mjs` |
| **Token compilation**, W3C DTCG JSON, Tailwind v4 `@theme inline`, TypeScript token unions, Figma Code Connect, SemVer | [`design-systems-handoff`](design-systems-handoff/SKILL.md) | `color-token-system` | `node design-systems-handoff/scripts/compile-tokens.mjs` |
| **Page shell, 12-col grids, spacing rhythm**, `@container` queries, bento spans, dashboard split panes | [`grid-spacing-system`](grid-spacing-system/SKILL.md) | `responsive-behavior-system` | `grid-spacing-system/src/styles/` |
| **Landing hero hierarchy, CTA focal budget**, pricing tiers, card density, Gestalt grouping | [`visual-hierarchy-system`](visual-hierarchy-system/SKILL.md) | `design-taste-anti-slop`, `typography-system` | `visual-hierarchy-system/src/styles/` |
| **AppShell sidebar, topbar, breadcrumbs, tabs**, multi-step wizard, command palette, skip links | [`navigation-flows-system`](navigation-flows-system/SKILL.md) | `accessibility-a11y-system` | `navigation-flows-system/src/styles/` |
| **Light/dark mode theming, OKLCH palettes**, status badge contrast, `forced-colors` high contrast | [`color-token-system`](color-token-system/SKILL.md) | `design-systems-handoff` | `color-token-system/src/scripts/contrast-audit.js` |
| **Font pairings, `clamp()` fluid scale**, `tabular-nums`, line-length measure, `text-box-trim` | [`typography-system`](typography-system/SKILL.md) | `design-taste-anti-slop` | `typography-system/src/styles/` |
| **Shadows, dark-mode tonal elevation**, `1px` hairlines, concentric nested border-radius, sticky blur | [`surface-elevation-system`](surface-elevation-system/SKILL.md) | `color-token-system` | `surface-elevation-system/src/scripts/elevation-geometry-calc.js` |
| **Buttons, inputs, selects, checkboxes, `<dialog>` modals**, popovers, tooltips, 8 interaction states | [`core-ui-primitives`](core-ui-primitives/SKILL.md) | `accessibility-a11y-system`, `production-system/src/ui/primitives/` | `production-system/src/ui/primitives/` |
| **Data tables, KPI strips, skeletons, empty states**, error retry panels, pagination, filters | [`interactive-data-states`](interactive-data-states/SKILL.md) | `ui-feedback-system`, `production-system/src/ui/patterns/` | `production-system/src/ui/patterns/AsyncRegion.tsx` |
| **Toasts, inline `"Saved"` indicators, banners**, destructive `alertdialog` confirmations, validation timing | [`ui-feedback-system`](ui-feedback-system/SKILL.md) | `core-ui-primitives` | `ui-feedback-system/src/scripts/toast-manager.js` |
| **Hover/press physics, `@starting-style` entry/exit**, accordions, view transitions, `prefers-reduced-motion` | [`transitions-micro-interactions`](transitions-micro-interactions/SKILL.md) | `core-ui-primitives` | `transitions-micro-interactions/src/styles/` |
| **Mobile `320px` reflow, `100dvh`, notch safe-areas**, responsive tables, iOS auto-zoom prevention | [`responsive-behavior-system`](responsive-behavior-system/SKILL.md) | `grid-spacing-system` | `responsive-behavior-system/src/styles/` |
| **WCAG 2.2 AA audit, keyboard roving tabindex**, `:focus-visible`, ARIA live regions, target sizes (`2.5.8`) | [`accessibility-a11y-system`](accessibility-a11y-system/SKILL.md) | `core-ui-primitives` | `accessibility-a11y-system/src/scripts/` |

---

## 3. Common Multi-Skill Recipes

- **Build a SaaS / Fintech / DevTools Operational Dashboard (`app` register):**
  1. `design-taste-anti-slop` (`deal-direction.mjs --surface app` -> `VISUAL_DENSITY: 7–8`, hairline `.cockpit-strip`, zero box-in-box cards)
  2. `navigation-flows-system` (`AppShell` landmarks + `aria-current="page"`)
  3. `interactive-data-states` (`AsyncRegion` 4-state contract + `tabular-nums` data table)
  4. Gate with `detect-ai-slop.mjs --strict`.

- **Build a High-Craft Product Launch / Marketing Page (`marketing` register):**
  1. `design-taste-anti-slop` (`deal-direction.mjs --surface marketing` -> asymmetric `.hero-split` + `.bento-diverse`, zero fake `"10,000+ teams"` proof, zero emoji pills)
  2. `typography-system` + `surface-elevation-system` (`clamp()` display scale, `text-box-trim`, concentric radii)
  3. `responsive-behavior-system` + `accessibility-a11y-system` (`320px` reflow, `4.5:1` contrast, `:focus-visible`)
  4. Gate with `detect-ai-slop.mjs --strict`.

- **Author or Update a Skill in This Repository:**
  Follow [`AI_Agentic_Skill_Format.md`](AI_Agentic_Skill_Format.md) and [`SKILL_TEMPLATE.md`](SKILL_TEMPLATE.md), then run `npm test` (`node scripts/verify-workspace.mjs`) to verify `< 500` lines, frontmatter parity, `code-refs.md` line numbers, CSS `@layer` order, OKLCH contrast, and zero AI-slop violations.
