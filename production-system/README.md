# Zone 2 Real-World Production Blueprint (`production-system/`)

While the 14 root skill directories serve as **Zone 1 (Agent Knowledge & Executable Gates)**, `production-system/` demonstrates **Zone 2 (Real-World Application Integration)** for React 19, Next.js App Router (RSC + Client Leaf Islands), Tailwind CSS v4.3+, and TypeScript teams.

## Architecture Highlights

1. **Living Design Contract (`DESIGN.md`):** Generated deterministically by `node ../design-taste-anti-slop/scripts/deal-direction.mjs --sector fintech --surface app --emit-design-md DESIGN.md`. Pins the archetype (`institutional-cockpit`), OKLCH accent, font pairing, and 3 quantitative Taste Dials (`DESIGN_VARIANCE`, `MOTION_INTENSITY`, `VISUAL_DENSITY`).
2. **Single `@layer` Stylesheet Entry (`src/ui/styles/index.css`):** Imports W3C DTCG compiled tokens (`tokens.css`), `[data-archetype]` / `[data-density]` overrides, Baseline 2026 `text-box-trim`, WCAG 2.4.11 sticky-focus `scroll-margin-block`, and canonical `.ds-btn` / `.ui-dialog` / `.cockpit-strip` rules.
3. **Tailwind v4 Anti-Slop Bridge (`../design-systems-handoff/src/generated/tailwind-v4-theme.css`):** Uses `@theme inline` with `--color-*: initial;` so arbitrary Tailwind palette classes (`bg-indigo-500`, `from-purple-500`) fail immediately in favor of semantic tokens (`bg-surface-canvas`, `text-text-primary`, `bg-brand-primary`).
4. **RSC-Safe Primitives & Leaf Client Islands (`src/ui/`):**
   - `Button.tsx` — Server-Component-safe `.ds-btn` with CSS Grid 1/1 label stacking (`0px` width jump when toggling `loading` or `saved`).
   - `Field.tsx` — Automatic `useId()` wiring for `<label htmlFor>`, `aria-describedby` (hint + SVG error alert), and `aria-invalid` without blocking paste/autofill.
   - `Dialog.tsx` — Isolated `"use client"` leaf island wrapping native top-layer `<dialog>` (`showModal()`, `Escape`, backdrop close, `@starting-style` transitions).
   - `AsyncRegion.tsx` — Finite 4-state contract (`loading | empty | error | populated`) eliminating happy-path blindness.
   - `CockpitMetricStrip.tsx` — Hairline-grouped `tabular-nums` telemetry replacing nested KPI card bloat.
