---
name: design-taste-anti-slop
description: Establishes deliberate frontend aesthetic direction, quantitative taste dials (variance, motion, density), brand-vs-app register discipline, living DESIGN.md contracts, and deterministic anti-AI-slop static/DOM gates (Layer 0). Use before designing any new page, dashboard, or redesign, or when auditing interfaces that look generic, templated, or AI-generated. Triggers on: "design taste", "anti-slop", "AI slop", "make it look premium", "less generic", "art direction", "taste dials", "redesign audit", "DESIGN.md". Do not use for raw W3C DTCG JSON compilation (see design-systems-handoff) or low-level WCAG ARIA widget wiring alone (see accessibility-a11y-system).
license: MIT
compatibility: Node.js 20+ for zero-dependency scripts/deal-direction.mjs, scripts/detect-ai-slop.mjs, and scripts/diff-guard.mjs; modern browsers supporting CSS @layer, oklch(), @container, and progressive text-box-trim.
metadata:
  version: "3.0.0"
  author: "Senior Frontend Engineering"
  tags: [design-taste, anti-slop, art-direction, archetypes, density, linting, frontend-craft]
  updated: "2026-12-03"
---

# Design Taste, Direction Dealing & Anti-AI-Slop Gate (Layer 0)

Technical token and accessibility compliance is necessary—but not sufficient—for studio-grade interfaces. Left unguided, LLMs regress to the statistical average of their training data: `Inter` + `indigo-500 -> purple-500 -> pink-500` gradients, rocket/sparkle emojis in buttons, centered 3-equal-card feature rows, fabricated `"Trusted by 10,000+ teams"` claims, and nested card-in-card dashboards.

**Layer 0** bookends the entire design system:
1. **Before writing code (Step 0A):** Read the brief, separate **Brand/Marketing** vs. **Product/App** registers, deal a domain-calibrated **Aesthetic Archetype** (`scripts/deal-direction.mjs`), set the **3 Quantitative Taste Dials**, and pin decisions in `DESIGN.md`.
2. **Before shipping code (Step 13B):** Run the deterministic **15-Rule Anti-AI-Slop Detector** (`scripts/detect-ai-slop.mjs`), **Visual-Only Diff Guard** (`scripts/diff-guard.mjs`), and **DOM Geometry Auditor** (`src/scripts/taste-audit.js`).

---

## 1. Mandatory Pre-Code Protocol: Brief Read & Register Split

Never emit CSS or markup from a blank aesthetic. Infer these 5 inputs from the user's request and repository (ask only if genuinely ambiguous):
1. **Surface Register:** `marketing` (persuade/storytell: landing page, portfolio, launch page) vs. `app` (operate/work: dashboard, SaaS workspace, ledger, admin queue, settings).
2. **Audience & Sector:** `devtools`, `fintech`, `saas`, `editorial`, `commerce`, or `healthcare`.
3. **Incumbent System Check (Precedence Rule):** If the project already ships an official system (`Fluent`, `Carbon`, `Polaris`, `Primer`, or an existing `DESIGN.md` / token set), **preserve and extend it**—never overwrite a coherent design system without explicit approval.
4. **Quiet Constraints Override Taste:** Regulated, clinical, public-sector, or accessibility-critical contexts automatically cap `DESIGN_VARIANCE <= 3` and `MOTION_INTENSITY <= 2`.
5. **One-Line Design Read:** State before coding:
   > *"Reading this as a `<surface>` interface for `<sector/audience>`, using the `<archetype>` direction (`DESIGN_VARIANCE: X`, `MOTION_INTENSITY: Y`, `VISUAL_DENSITY: Z`)."*

### Brand Experience vs. Product App Register Rules

| Dimension | `marketing` Register (Landing / Brand) | `app` Register (Workspace / Dashboard) |
| --- | --- | --- |
| **Viewport Pacing** | 1 primary thesis per screen; asymmetric 7/5 split or varied bento spans | Immediate task density above the fold; persistent `AppShell` navigation |
| **Surface Separation** | Tonal plane shifts (`canvas` vs `sunken` vs `brand-subtle`) + crisp 1px seams | Quiet hairline rules (`border-block-start`), negative space; **ban box-in-box cards** |
| **Visual Proof** | Live interactive HTML/CSS product fragment or authentic photography | Real domain columns, `tabular-nums`, explicit units, Y-axis zero-anchored charts |
| **Hard Bans** | No sparkle/emoji pills, no 3 identical icon-in-circle cards, no fake social proof | No hero banners inside workspaces, no decorative mesh blobs, no rainbow KPI cards |

---

## 2. Deal an Archetype & Set the Three Quantitative Dials

Run the deterministic dealer instead of improvising defaults:

```bash
node design-taste-anti-slop/scripts/deal-direction.mjs --sector fintech --surface app --emit-design-md DESIGN.md
```

### The Three Taste Dials (`1–10`)

| Dial | Low (`1–3`) | Medium (`4–6`) | High (`7–10`) | DOM / CSS Binding |
| --- | --- | --- | --- | --- |
| **`DESIGN_VARIANCE`** | Strict symmetric grid tracks, predictable clinical/enterprise scan | Balanced 12-col Swiss grid, 7/5 split hero | Asymmetric editorial spans, bold scale contrast (ban centered H1) | `.hero-split`, `.bento-diverse` |
| **`MOTION_INTENSITY`** | Instant/near-static (`90ms` press, `0` scroll effects) | Compositor micro-physics (`150ms–240ms`, `@starting-style`) | Choreographed view transitions & isolated client islands (`"use client"`) | `--duration-*` |
| **`VISUAL_DENSITY`** | Gallery breathing room (`--density-pad-block: 1.25rem`) | Standard SaaS workspace (`0.75rem` / `1rem`) | Operational cockpit (`0.375rem` rows; **ban rounded card wrappers around single metrics**) | `[data-density="spacious\|comfortable\|compact"]` |

Apply the dealt attributes directly on `<html>`:

```html
<html lang="en" data-theme="light" data-archetype="institutional-cockpit" data-density="compact">
```

See [`src/styles/tokens/taste-archetypes.css`](src/styles/tokens/taste-archetypes.css) for the 5 calibrated archetypes (`precision-swiss`, `industrial-mono`, `institutional-cockpit`, `warm-editorial`, `organic-commerce`) plus Baseline 2026 optical cap-height trimming (`@supports (text-box-trim: trim-both)`).

---

## 3. The 15-Rule Anti-AI-Slop Identification Matrix

Every tell below is enforced statically by [`scripts/detect-ai-slop.mjs`](scripts/detect-ai-slop.mjs). **Any `P0` tell or `3+ HIGH` tells blocks delivery.**

| ID | Severity | AI-Slop Tell | Deterministic Engineering Fix |
| --- | --- | --- | --- |
| `SLOP-001` | **P0** | Emoji (`🚀`, `✨`, `🔥`, `⚡`) inside buttons, badges, headings, or `<nav>` | Use `currentColor` optical SVG primitives (`aria-hidden="true"`); allow emojis only in user-generated content |
| `SLOP-002` | **P0** | Unmotivated `indigo-500 -> purple-500 -> pink-500` gradient or neon glow | Use neutral OKLCH surfaces (`--color-surface-*`) + **1** deliberate `--color-brand-primary` accent |
| `SLOP-003` | **P0** | `<div onClick>` / `<span onClick>` pseudo-buttons | Use native `<button type="button">` or `<a href="...">` |
| `SLOP-004` | **P0** | `outline: none` / `focus:outline-none` without `:focus-visible` | Render a 3:1 two-color `:focus-visible` ring + inner halo |
| `SLOP-005` | **P0** | `transition: all` / `transition-all` | Transition explicit compositor properties (`transform`, `opacity`) or color tokens only |
| `SLOP-006` | **P0** | `/placeholder.svg`, `Lorem ipsum`, or `"Acme / SmartFlow / Cloudly"` filler | Write domain-specific copy and real SVG/aspect-ratio frames |
| `SLOP-007` | **HIGH** | Hollow buzzwords (`"Supercharge"`, `"Unleash"`, `"Elevate your workflow"`) | Name the concrete mechanism, latency, or outcome in plain prose |
| `SLOP-008` | **HIGH** | Heavy machine-cadence em-dash (`—`) chaining across UI copy | Split into periods, colons, or concise clauses |
| `SLOP-009` | **HIGH** | Textbook eyebrows (`SECTION 01`, `WHY CHOOSE US`, `OUR FEATURES`) | Delete redundant labels or state specific domain context |
| `SLOP-010` | **HIGH** | Fabricated social proof (`"Trusted by 10,000+ teams"`, fake reviews) | Omit unverified proof (`NO-PROOF`) or label sample telemetry `(Sample)` |
| `SLOP-011` | **HIGH** | Arbitrary hex utilities (`bg-[#...]`) or pure `#000000` dark canvas | Use semantic `--color-*` tokens (`oklch(0.145 0.014 250)` dark canvas) |
| `SLOP-012` | **HIGH** | Floating `blur-3xl` neon blobs or stacked `backdrop-filter` cards | Separate planes with tonal lightness steps (`--color-surface-raised`) |
| `SLOP-013` | **HIGH** | `window.addEventListener('scroll', ... setState)` main-thread jank | Use CSS `position: sticky`, `IntersectionObserver`, or isolated leaf islands |
| `SLOP-014` | **MEDIUM** | Unguarded `:hover { transform: translateY(...) }` | Wrap pointer hover lifts in `@media (hover: hover) and (pointer: fine)` |
| `SLOP-015` | **MEDIUM** | Nested bordered `.card` inside `.card` ("box-in-box" bloat) | Replace inner boxes with `.cockpit-strip` hairlines or `--color-surface-sunken` |

---

## 4. Verification & Redesign Safety Commands

1. **Static Anti-Slop Gate (CI & Pre-Commit):**
   ```bash
   node design-taste-anti-slop/scripts/detect-ai-slop.mjs src/ --strict
   ```
2. **Visual-Only Diff Guard (Mandatory on Redesigns / Polish Tasks):**
   Verify that restyling did not accidentally delete `onClick`/`onSubmit` handlers, `fetch()` calls, routes, or form `name` attributes:
   ```bash
   node design-taste-anti-slop/scripts/diff-guard.mjs HEAD
   ```
3. **Runtime DOM Geometry Audit (`1440px`, `768px`, `390px`):**
   Import `runDomTasteAudit` from [`src/scripts/taste-audit.js`](src/scripts/taste-audit.js) to catch horizontal overflow, wrapped multi-line buttons, box-in-box nesting, and `>3`-line desktop headlines.

## References

- **Curated Industry & Spec Links:** [`references/urls.md`](references/urls.md)
- **Exact File & Line-Number Index:** [`references/code-refs.md`](references/code-refs.md)
- **Interactive Offline Workbench:** [`demo/index.html`](demo/index.html)
