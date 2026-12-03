# Frontend UI/UX Design System — Master 7-Layer Agentic Architecture & Implementation Roadmap

**Version:** `3.0.0` · **Updated:** `2026-12-03` · **Target Workflow:** AI Coding Agents, Design Engineers & Production Frontend Teams

This document is the **master orchestration blueprint** for the **14-skill Frontend UI/UX Design System Workspace** and its **Zone 2 Production Reference Package (`production-system/`)**. It unites deterministic **W3C DTCG `2025.10` OKLCH tokens**, **Tailwind CSS v4.3 `@theme inline` anti-slop bridges**, **researched Taste Calibration & Direction Dealing (`design-taste-anti-slop`)**, **WCAG 2.2 AA accessibility**, and **React 19 / Server-Component-safe primitives** into one cohesive engineering pipeline.

> **Fast AI Agent Routing:** If you only need to fix, audit, or extend a single concern (e.g., deal an aesthetic direction, run the anti-AI-slop linter, build a modal, or compile tokens), jump to [`AGENTS.md`](AGENTS.md) and load **only** the 1–3 relevant `SKILL.md` files to preserve context window budget.

---

## 1. The 7-Layer System Architecture (Why Technical Tokens Need Layer 0 Taste)

A real-world production design system fails if it only solves **technical compliance** (valid HTML + contrast) while regressing to the **statistical average of LLM training data** (`Inter` + `indigo-500 -> purple-500 -> pink-500` gradients + rocket emojis in buttons + 3 identical icon-in-circle cards + nested card-in-card dashboards).

Version `3.0.0` solves both problems simultaneously across **7 cooperating layers**:

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ LAYER 0 · CREATIVE DIRECTION, TASTE DIALS & ANTI-AI-SLOP GATE (design-taste-anti-slop) │
│   Step 0A (Pre-Code): Brief Read -> Register Split (Marketing vs App) -> Deal Archetype │
│                       -> Set 3 Taste Dials (Variance/Motion/Density) -> Emit DESIGN.md │
│   Step 14 (Pre-Ship): 15-Rule Static Slop Gate + Visual Diff Guard + DOM Craft Audit   │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ LAYER 6 · DESIGN SYSTEMS, DTCG COMPILER & HANDOFF SPINE (design-systems-handoff)       │
│   Step 0B: W3C DTCG 2025.10 OKLCH Resolver -> tokens.css + tailwind-v4-theme.css       │
│            (--color-*: initial palette lock) + tokens.d.ts + tokens.mjs + Code Connect │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ LAYER 1 · LAYOUT & STRUCTURE        │ grid-spacing · visual-hierarchy · navigation     │
│ LAYER 2 · VISUAL & BRAND            │ color-token · typography · surface-elevation     │
│ LAYER 3 · COMPONENTS & DATA STATES  │ core-ui-primitives · data-states · ui-feedback   │
│ LAYER 4 · INTERACTION & MOTION      │ transitions-micro-interactions                   │
│ LAYER 5 · RESPONSIVE & A11Y QA      │ responsive-behavior · accessibility-a11y-system  │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Two-Zone Workspace Model: Agent Skills vs. Production Codebase

Do **not** copy all 14 skill folders into your application bundle. Operate in two distinct zones:

1. **Zone 1 — Agent Knowledge & Automated CI Gates (This Workspace):**
   - **14 Modular Skill Packages** (`<skill-name>/SKILL.md` strictly `< 500` lines per [`AI_Agentic_Skill_Format.md`](AI_Agentic_Skill_Format.md)) with `references/code-refs.md`, `references/urls.md`, `src/`, and offline `demo/index.html` workbenches.
   - **Zero-Dependency Node.js CLI Gates (`npm test`):**
     - `design-systems-handoff/scripts/compile-tokens.mjs` — Compiles DTCG `2025.10` JSON into CSS, Tailwind v4 `@theme inline`, TypeScript `.d.ts`, and ESM helpers.
     - `design-taste-anti-slop/scripts/deal-direction.mjs` — Deals domain-calibrated archetypes, OKLCH accents, font pairings, and `DESIGN.md` contracts.
     - `design-taste-anti-slop/scripts/detect-ai-slop.mjs` — Scans `.html/.jsx/.tsx/.vue/.svelte/.css` against 15 `P0`/`HIGH`/`MEDIUM` AI-slop tells in `<350ms`.
     - `design-taste-anti-slop/scripts/diff-guard.mjs` — Ensures visual redesign passes never silently delete event handlers, network calls, routes, or form `name` contracts.
     - `scripts/verify-workspace.mjs` — Master 6-gate CI verifier.

2. **Zone 2 — Unified Application UI Tree ([`production-system/`](production-system/README.md)):**
   Demonstrates how a real-world React 19 / Next.js App Router / TypeScript / Tailwind v4 product wires all 7 layers into a single clean `src/ui/` tree:

```text
production-system/
├── DESIGN.md                           # Living aesthetic contract emitted by deal-direction.mjs
└── src/
    └── ui/
        ├── styles/
        │   └── index.css               # Single @layer entry importing tokens, archetypes & text-box-trim
        ├── primitives/
        │   ├── Button.tsx              # RSC-safe .ds-btn with 0-CLS CSS Grid label stack (loading/saved)
        │   ├── Field.tsx               # Auto-wired useId() label + aria-describedby + SVG error alert
        │   └── Dialog.tsx              # Isolated "use client" leaf island over native top-layer <dialog>
        ├── patterns/
        │   ├── AsyncRegion.tsx         # Finite 4-state contract: loading | empty | error | populated
        │   └── CockpitMetricStrip.tsx  # High-density hairline telemetry with tabular-nums (zero box-in-box)
        └── index.ts                    # Clean barrel export (@/ui)
```

---

## 3. Canonical CSS `@layer` Order & Token Naming Contract

Every stylesheet across all 14 skills and `production-system/` declares the exact same **9-layer cascade order** as its first statement so component overrides never rely on selector-specificity wars or `!important`:

```css
@layer reset, tokens, base, layout, primitives, patterns, states, motion, utilities;
```

### Canonical Semantic Token Vocabulary (`design-systems-handoff`)

| Token Category | Canonical CSS Custom Properties | Invariants & Guardrails |
| --- | --- | --- |
| **Brand & Interactive** | `--color-brand-primary`, `--color-brand-primary-hover`, `--color-brand-subtle`, `--color-text-on-brand` | **One** primary brand CTA per viewport; `>= 4.5:1` contrast with `--color-text-on-brand` |
| **Surfaces (Light & Dark)** | `--color-surface-sunken`, `--color-surface-canvas`, `--color-surface-raised`, `--color-surface-floating`, `--color-surface-subtle` | Dark mode steps **upward** in perceptual OKLCH lightness (`0.145 -> 0.210 -> 0.255`), never pure `#000000` |
| **Text & Ink** | `--color-text-primary`, `--color-text-muted`, `--color-text-on-brand` | Never use `opacity` to mute text; `--color-text-muted` maintains `>= 4.5:1` AA contrast |
| **Borders & Focus** | `--color-border-subtle`, `--color-border-control`, `--color-border-focus`, `--color-focus-halo` | Interactive control borders (`--color-border-control`) maintain `>= 3:1` contrast (`WCAG 1.4.11`) |
| **Semantic Status** | `--color-status-{danger,success,warning,info}` + `-bg` + `-fg` | Always pair status color with an optical SVG icon and explicit label (`WCAG 1.4.1`) |
| **Density & Scale** | `--density-pad-block`, `--density-pad-inline`, `--density-gap`, `--space-*`, `--text-*`, `--radius-*` | Controlled at runtime via `[data-density="spacious\|comfortable\|compact"]` and `[data-archetype]` |
| **Motion & Hit Targets** | `--duration-{press,hover,enter,exit,micro}`, `--ease-{enter,exit,standard}`, `--target-comfortable` (`2.75rem`) | Collapses automatically under `@media (prefers-reduced-motion: reduce)` |

### Tailwind CSS v4.3+ Semantic Lock (`tailwind-v4-theme.css`)

When using Tailwind CSS v4+, import `design-systems-handoff/src/generated/tailwind-v4-theme.css`. It resets `--color-*: initial;` inside `@theme inline` so LLMs and contributors **cannot** emit `bg-indigo-500` or `from-purple-500 to-pink-500`—only verified semantic utilities (`bg-surface-canvas`, `bg-surface-raised`, `text-text-primary`, `bg-brand-primary`, `border-border-control`) exist.

---

## 4. End-to-End 15-Step Execution Sequence (`0A` through `14`)

Execute these steps in order when building a greenfield product or conducting a full-stack UI overhaul:

| Step | Layer | Skill Package | Primary Engineering Action & Deliverable |
| :--- | :--- | :--- | :--- |
| **0A** | **Layer 0** | [`design-taste-anti-slop`](design-taste-anti-slop/SKILL.md) | **Brief Read & Direction Deal:** Separate `marketing` vs `app` register, honor any incumbent design system, run `deal-direction.mjs` to select an archetype (`precision-swiss`, `industrial-mono`, `institutional-cockpit`, `warm-editorial`, `organic-commerce`) + 3 Taste Dials (`DESIGN_VARIANCE`, `MOTION_INTENSITY`, `VISUAL_DENSITY`), and emit `DESIGN.md`. |
| **0B** | **Layer 6** | [`design-systems-handoff`](design-systems-handoff/SKILL.md) | **Token Spine Compilation:** Run `compile-tokens.mjs` to validate W3C DTCG `2025.10` OKLCH aliases and generate `tokens.css`, `tailwind-v4-theme.css`, `tokens.d.ts`, and `tokens.mjs`. |
| **1** | **Layer 1** | [`grid-spacing-system`](grid-spacing-system/SKILL.md) | **Spatial Rhythm & Container Queries:** Establish `4px`/`8px` spacing scale, 12-col fluid layouts, and `container-type: inline-size` regions (`0px` horizontal overflow). |
| **2** | **Layer 1** | [`visual-hierarchy-system`](visual-hierarchy-system/SKILL.md) | **Focal Budget & Grouping:** Enforce 1 primary CTA per screen, asymmetric `7/5` split or varied bento spans (when `DESIGN_VARIANCE >= 5`), and proximity ratios (`inner gap <= 0.5x outer gap`). |
| **3** | **Layer 1** | [`navigation-flows-system`](navigation-flows-system/SKILL.md) | **Landmarks & Wayfinding:** Wire `<header>`, `<nav>`, `<main id="main-content">`, skip links, `aria-current="page"`, and URL-synced steppers/drawers. |
| **4** | **Layer 2** | [`color-token-system`](color-token-system/SKILL.md) | **Perceptual OKLCH & Contrast:** Bind semantic surface/ink/border tokens across Light, Dark, and `forced-colors: active` modes (`4.5:1` text, `3:1` UI controls). |
| **5** | **Layer 2** | [`typography-system`](typography-system/SKILL.md) | **Fluid Type, `tabular-nums` & Optical Trim:** Apply `clamp()` fluid ramps, `45ch–75ch` prose measure, `tabular-nums` on telemetry/prices, and Baseline 2026 `@supports (text-box-trim: trim-both)`. |
| **6** | **Layer 2** | [`surface-elevation-system`](surface-elevation-system/SKILL.md) | **Z-Planes & Concentric Geometry:** Separate surfaces via tonal lightness or `1px` hairlines (ban nested box-in-box cards), apply `R_inner = max(0px, R_outer - pad)`, and guard hover lifts with `@media (hover: hover) and (pointer: fine)`. |
| **7** | **Layer 3** | [`core-ui-primitives`](core-ui-primitives/SKILL.md) | **RSC-Safe Primitives & Leaf Islands:** Build native `<button type="button">`, `<input>`/`Field`, and `"use client"` `<dialog>`/`popover` islands across all 8 interactive states. |
| **8** | **Layer 3** | [`interactive-data-states`](interactive-data-states/SKILL.md) | **Finite 4-State Async Views:** Implement `loading` (geometry-matched skeletons), `empty` (explanation + primary CTA), `error` (inline `role="alert"` + Retry), and `populated` (`tabular-nums`, sticky headers, bulk-selection bars). |
| **9** | **Layer 3** | [`ui-feedback-system`](ui-feedback-system/SKILL.md) | **Severity Escalation Matrix:** Route passive confirmation to inline width-locked `"Saved"` indicators/polite toasts, warnings to inline banners, and destructive confirmations to `alertdialog`. |
| **10** | **Layer 4** | [`transitions-micro-interactions`](transitions-micro-interactions/SKILL.md) | **Compositor Motion & `@starting-style`:** Animate only `transform` and `opacity` (`90ms` press, `180ms` exit, `240ms` enter), use `allow-discrete` for top-layer overlays, and honor `prefers-reduced-motion: reduce`. |
| **11** | **Layer 5** | [`responsive-behavior-system`](responsive-behavior-system/SKILL.md) | **Reflow, `100dvh` & Safe Areas:** Verify `320px` reflow (`WCAG 1.4.10`), `200%` text zoom, `100dvh` + `env(safe-area-inset-*)`, and `>= 1rem` form font-size on iOS. |
| **12** | **Layer 5** | [`accessibility-a11y-system`](accessibility-a11y-system/SKILL.md) | **WCAG 2.2 AA Sign-Off:** Audit `2.4.11` Focus Not Obscured (`scroll-margin-block`), `2.5.7` Dragging Movements, `2.5.8` Target Size, `3.2.6` Consistent Help, and `3.3.8` Accessible Authentication. |
| **13** | **Layer 6** | [`design-systems-handoff`](design-systems-handoff/SKILL.md) | **Code Connect & SemVer Governance:** Sync `.figma.ts` mappings, verify TypeScript token unions, and classify changes (`PATCH` / `MINOR` / `MAJOR`). |
| **14** | **Layer 0** | [`design-taste-anti-slop`](design-taste-anti-slop/SKILL.md) | **Final Anti-AI-Slop & Diff-Guard Release Gate:** Run `npm test` (`verify-workspace.mjs`), `detect-ai-slop.mjs --strict` (`0 P0`, `0 HIGH`), `diff-guard.mjs` (on refactors), and runtime `taste-audit.js` at `1440px`, `768px`, and `390px`. |

---

## 5. Master Pre-Ship Release Commands

Run the complete zero-dependency verification suite from the workspace root before shipping any UI or skill change:

```bash
# Run all 6 gates: DTCG compiler, OKLCH contrast, @layer collision check, SKILL format, code-refs, and strict Anti-AI-Slop scan
npm test

# Deal a living DESIGN.md direction contract for a new product surface
npm run taste:deal -- --sector devtools --surface app --emit-design-md DESIGN.md

# Audit an external application directory for AI-slop tells
node design-taste-anti-slop/scripts/detect-ai-slop.mjs /path/to/app/src --strict

# Verify a visual redesign PR did not delete handlers, API calls, routes, or form names
npm run audit:diff
```
