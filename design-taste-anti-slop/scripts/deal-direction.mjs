#!/usr/bin/env node
/**
 * Deterministic Design Direction & Taste Dealer (`deal-direction.mjs`)
 * Prevents LLM regression-to-the-mean (Inter + Indigo-500 + centered 3-card hero)
 * by dealing a domain-researched archetype, OKLCH accent, typography pairing,
 * and quantitative Taste Dials, plus optional `DESIGN.md` contract generation.
 *
 * Usage:
 *   node design-taste-anti-slop/scripts/deal-direction.mjs --sector devtools --surface app
 *   node design-taste-anti-slop/scripts/deal-direction.mjs --sector fintech --surface marketing --emit-design-md DESIGN.md
 *   node design-taste-anti-slop/scripts/deal-direction.mjs --list
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ARCHETYPE_LIBRARY = {
  devtools: {
    archetype: "industrial-mono",
    label: "Industrial Technical & Precision Mono",
    referenceBar: "Linear, Vercel, Raycast, Zed",
    fonts: {
      display: '"Geist", "Inter Fallback", system-ui, sans-serif',
      body: '"Geist", "Inter Fallback", system-ui, sans-serif',
      mono: '"Geist Mono", "JetBrains Mono", ui-monospace, monospace',
    },
    tokens: {
      lightBrand: "oklch(0.320 0.020 255)",
      darkBrand: "oklch(0.880 0.015 255)",
      accentSignal: "oklch(0.580 0.190 250)",
      radiusMd: "0.375rem",
    },
    dials: {
      marketing: { variance: 7, motion: 5, density: 4, densityAttr: "comfortable" },
      app: { variance: 2, motion: 3, density: 8, densityAttr: "compact" },
    },
    composition: {
      marketing: "Asymmetric 7/5 split hero with live interactive CLI/diff frame; hairline grid seams; zero decorative blobs.",
      app: "Border-separated command workspace; keyboard shortcut kbd hints; zero card-in-card wrappers.",
    },
    bans: [
      "No purple-to-pink glowing gradients or floating mesh orbs",
      "No serif display headings inside developer workspaces",
      "No stock photos of people pointing at laptops; render real code/diff/telemetry UI",
    ],
  },
  fintech: {
    archetype: "institutional-cockpit",
    label: "High-Trust Institutional & Financial Ledger",
    referenceBar: "Stripe, Mercury, Ramp, Wise",
    fonts: {
      display: '"Plus Jakarta Sans", "Inter Fallback", system-ui, sans-serif',
      body: '"Inter Variable", "Inter Fallback", system-ui, sans-serif',
      mono: '"IBM Plex Mono", ui-monospace, monospace',
    },
    tokens: {
      lightBrand: "oklch(0.440 0.145 165)",
      darkBrand: "oklch(0.740 0.145 165)",
      accentSignal: "oklch(0.480 0.140 150)",
      radiusMd: "0.5rem",
    },
    dials: {
      marketing: { variance: 5, motion: 4, density: 5, densityAttr: "comfortable" },
      app: { variance: 2, motion: 2, density: 9, densityAttr: "compact" },
    },
    composition: {
      marketing: "Left-anchored value thesis paired with live ledger/settlement preview; verified fee/rate breakdown table.",
      app: "Tabular-nums ledger strip with top hairline rules; Y-axis zero-anchored charts; explicit settlement timestamps.",
    },
    bans: [
      "Never omit font-variant-numeric: tabular-nums on currency, basis points, or deltas",
      "Never fabricate regulatory badges (SOC2, FDIC, PCI) unless explicitly supplied",
      "Never hide chart axes or require hover-only tooltips to read primary balances",
    ],
  },
  editorial: {
    archetype: "warm-editorial",
    label: "Warm Tactile Craft & Editorial Publishing",
    referenceBar: "Claude, Notion, Read.cv, Stripe Press",
    fonts: {
      display: '"Instrument Serif", Georgia, Cambria, serif',
      body: '"Source Sans 3", system-ui, -apple-system, sans-serif',
      mono: '"IBM Plex Mono", ui-monospace, monospace',
    },
    tokens: {
      lightBrand: "oklch(0.465 0.135 42)",
      darkBrand: "oklch(0.760 0.125 48)",
      accentSignal: "oklch(0.520 0.145 38)",
      radiusMd: "0.625rem",
    },
    dials: {
      marketing: { variance: 8, motion: 4, density: 3, densityAttr: "spacious" },
      app: { variance: 4, motion: 3, density: 5, densityAttr: "comfortable" },
    },
    composition: {
      marketing: "Warm paper canvas (hue 75-85 low chroma), editorial serif display paired with 65ch crisp sans body, generous negative space.",
      app: "Calm document-first canvas with recessive chrome; serif reserved strictly for document titles, never dense table controls.",
    },
    bans: [
      "No cold blue-slate defaults on warm editorial surfaces",
      "No heavy drop-shadows; separate planes via warm tonal shifts and 1px ink hairlines",
      "No serif fonts on small buttons, badges, or dense data table cells",
    ],
  },
  saas: {
    archetype: "precision-swiss",
    label: "Swiss Utilitarian Product Architecture",
    referenceBar: "Figma, Pitch, Cron, Attio",
    fonts: {
      display: '"Plus Jakarta Sans", "Inter Fallback", system-ui, sans-serif',
      body: '"Inter Variable", "Inter Fallback", system-ui, sans-serif',
      mono: '"SFMono-Regular", Menlo, Consolas, monospace',
    },
    tokens: {
      lightBrand: "oklch(0.505 0.190 258)",
      darkBrand: "oklch(0.680 0.175 258)",
      accentSignal: "oklch(0.545 0.215 262)",
      radiusMd: "0.5rem",
    },
    dials: {
      marketing: { variance: 7, motion: 5, density: 4, densityAttr: "comfortable" },
      app: { variance: 3, motion: 3, density: 7, densityAttr: "compact" },
    },
    composition: {
      marketing: "12-column Swiss grid with asymmetric 2:1 bento cells (at least 2 cells carry real UI interactive states), single primary CTA.",
      app: "Split AppShell (16rem local rail + fluid workspace), @container-adaptive widgets, finite loading/empty/error slots.",
    },
    bans: [
      "No centered sparkle-pill + 3 identical icon-in-circle feature cards",
      "No rainbow status badges competing on the same row",
      "No 'Supercharge / Unleash / Elevate your workflow' placeholder copy", // slop-ignore-line
    ],
  },
  commerce: {
    archetype: "organic-commerce",
    label: "Tactile Merchandising & High-Clarity Commerce",
    referenceBar: "Aesop, Teenage Engineering, Apple Store, Tracksmith",
    fonts: {
      display: '"Outfit", system-ui, sans-serif',
      body: '"Inter Variable", system-ui, sans-serif',
      mono: '"Space Mono", ui-monospace, monospace',
    },
    tokens: {
      lightBrand: "oklch(0.360 0.085 152)",
      darkBrand: "oklch(0.760 0.110 152)",
      accentSignal: "oklch(0.450 0.120 150)",
      radiusMd: "0.375rem",
    },
    dials: {
      marketing: { variance: 8, motion: 5, density: 3, densityAttr: "spacious" },
      app: { variance: 4, motion: 4, density: 6, densityAttr: "comfortable" },
    },
    composition: {
      marketing: "Product photography leads at 4:5 or 16:10 aspect-ratio with zero CLS; price, stock, and primary Buy action visible without scroll.",
      app: "Sticky order summary with tabular-nums totals, clear shipping/tax disclosure, and 44px +/- quantity steppers.",
    },
    bans: [
      "No fake countdown urgency timers or fabricated '27 people viewing this' popups",
      "No obstructing newsletter modals on initial landing",
      "No truncated product titles hiding variant/size differentiators",
    ],
  },
  healthcare: {
    archetype: "precision-swiss",
    label: "Calm Clinical & High-Contrast Accessible Care",
    referenceBar: "One Medical, NHS Digital, Oscar",
    fonts: {
      display: '"Source Sans 3", system-ui, sans-serif',
      body: '"Source Sans 3", system-ui, sans-serif',
      mono: '"IBM Plex Mono", ui-monospace, monospace',
    },
    tokens: {
      lightBrand: "oklch(0.450 0.125 215)",
      darkBrand: "oklch(0.750 0.120 215)",
      accentSignal: "oklch(0.450 0.125 215)",
      radiusMd: "0.5rem",
    },
    dials: {
      marketing: { variance: 3, motion: 2, density: 4, densityAttr: "spacious" },
      app: { variance: 2, motion: 2, density: 5, densityAttr: "comfortable" },
    },
    composition: {
      marketing: "AAA-leaning contrast (>= 7:1 body ink), plain 8th-grade reading level copy, immediate appointment/triage primary action.",
      app: "Explicit <label> forms with zero placeholder-only fields, non-color clinical status icons, generous 44px+ hit targets.",
    },
    bans: [
      "Quiet constraint override: accessibility & cognitive calm override experimental layout variance",
      "Never convey abnormal lab/triage status by red/green color alone",
      "Never block paste or password managers in patient authentication (WCAG 3.3.8)",
    ],
  },
};

export function dealDirection({ sector = "saas", surface = "app" } = {}) {
  const key = ARCHETYPE_LIBRARY[sector] ? sector : "saas";
  const surf = surface === "marketing" ? "marketing" : "app";
  const entry = ARCHETYPE_LIBRARY[key];
  const dials = entry.dials[surf];

  return {
    sector: key,
    surface: surf,
    designRead: `Reading this as a ${surf} interface for ${key}, using the "${entry.label}" (${entry.archetype}) direction at ${dials.densityAttr} density.`,
    htmlAttributes: {
      "data-archetype": entry.archetype,
      "data-density": dials.densityAttr,
      "data-surface": surf,
    },
    dials: {
      DESIGN_VARIANCE: dials.variance,
      MOTION_INTENSITY: dials.motion,
      VISUAL_DENSITY: dials.density,
    },
    referenceBar: entry.referenceBar,
    fonts: entry.fonts,
    tokens: entry.tokens,
    composition: entry.composition[surf],
    bans: entry.bans,
  };
}

export function renderDesignMd(deal) {
  return `# DESIGN.md — Living Design System Contract

> Generated by \`design-taste-anti-slop/scripts/deal-direction.mjs\`. Read before modifying UI components.

## 1. Design Read & Register
- **Declaration:** ${deal.designRead}
- **Reference Bar:** ${deal.referenceBar}
- **Root HTML Attributes:** \`data-archetype="${deal.htmlAttributes["data-archetype"]}" data-density="${deal.htmlAttributes["data-density"]}"\`

## 2. Quantitative Taste Dials
| Dial | Score (1–10) | Operational Rule |
| --- | ---: | --- |
| \`DESIGN_VARIANCE\` | **${deal.dials.DESIGN_VARIANCE}** | ${deal.dials.DESIGN_VARIANCE >= 6 ? "Asymmetric split / varied bento spans; ban centered 3-equal-card rows" : "Strict optical alignment & predictable grid tracks"} |
| \`MOTION_INTENSITY\` | **${deal.dials.MOTION_INTENSITY}** | Compositor-only \`transform\`/\`opacity\`; collapse cleanly under \`prefers-reduced-motion\` |
| \`VISUAL_DENSITY\` | **${deal.dials.VISUAL_DENSITY}** | ${deal.dials.VISUAL_DENSITY >= 7 ? "High-density cockpit: use hairline dividers & tabular-nums, ban box-in-box cards" : "Balanced breathing room & 65ch prose measure"} |

## 3. Token & Typography Bindings
- **Display Font:** \`${deal.fonts.display}\`
- **Body Font:** \`${deal.fonts.body}\`
- **Monospace Font:** \`${deal.fonts.mono}\`
- **Brand Primary (Light / Dark):** \`${deal.tokens.lightBrand}\` / \`${deal.tokens.darkBrand}\`
- **Base Control Radius (\`--radius-md\`):** \`${deal.tokens.radiusMd}\`

## 4. Composition & Anti-Slop Hard Bans
- **Layout Thesis:** ${deal.composition}
${deal.bans.map((b) => `- **Ban:** ${b}`).join("\n")}
`;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.includes("--list")) {
    console.log("Available sectors:", Object.keys(ARCHETYPE_LIBRARY).join(", "));
    console.log("Available surfaces: app, marketing");
    process.exit(0);
  }

  const getArg = (flag, fallback) => {
    const i = args.indexOf(flag);
    return i !== -1 && args[i + 1] ? args[i + 1] : fallback;
  };

  const sector = getArg("--sector", "saas");
  const surface = getArg("--surface", "app");
  const emitPath = getArg("--emit-design-md", "");

  const deal = dealDirection({ sector, surface });
  if (emitPath) {
    const abs = path.resolve(emitPath);
    fs.writeFileSync(abs, renderDesignMd(deal), "utf8");
    console.log(`Wrote living design contract -> ${abs}`);
  } else {
    console.log(JSON.stringify(deal, null, 2));
  }
}
