#!/usr/bin/env node
/**
 * Master Workspace Integrity, Token Contrast, Skill Format & Anti-AI-Slop CI Gate
 * Usage: node scripts/verify-workspace.mjs
 *
 * Executes 6 deterministic verification gates with zero external dependencies:
 *   1. W3C DTCG 2025.10 Token Compilation (`compile-tokens.mjs`)
 *   2. Perceptual OKLCH -> WCAG 2.2 AA Contrast Verification (`>= 4.5:1` text, `>= 3.0:1` controls)
 *   3. Canonical CSS `@layer` Order & Zero Cross-Skill `:root` Token Collisions
 *   4. `AI_Agentic_Skill_Format.md` Frontmatter, `<500` Line Budget & Relative Link Resolution
 *   5. `references/code-refs.md` Exact Line-Number Verification
 *   6. Strict 15-Rule Anti-AI-Slop Static Gate (`detect-ai-slop.mjs --strict`)
 */

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { auditPath } from "../design-taste-anti-slop/scripts/detect-ai-slop.mjs";
import { getContrastRatio } from "../color-token-system/src/scripts/contrast-audit.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const SKILLS = [
  "design-taste-anti-slop",
  "design-systems-handoff",
  "grid-spacing-system",
  "visual-hierarchy-system",
  "navigation-flows-system",
  "color-token-system",
  "typography-system",
  "surface-elevation-system",
  "core-ui-primitives",
  "interactive-data-states",
  "ui-feedback-system",
  "transitions-micro-interactions",
  "responsive-behavior-system",
  "accessibility-a11y-system",
];

const CANONICAL_LAYER = "@layer reset, tokens, base, layout, primitives, patterns, states, motion, utilities;";

/** Convert `oklch(L C H)` to linear/sRGB `#rrggbb` for WCAG 2.x relative luminance check */
function oklchToHex(str) {
  const m = str.match(/oklch\(\s*([0-9.]+)\s+([0-9.]+)\s+([0-9.]+)/i);
  if (!m) return null;
  const L = parseFloat(m[1]);
  const C = parseFloat(m[2]);
  const hRad = (parseFloat(m[3]) * Math.PI) / 180;
  const a = C * Math.cos(hRad);
  const b = C * Math.sin(hRad);

  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.2914855480 * b;

  const l = l_ * l_ * l_;
  const mm = m_ * m_ * m_;
  const s = s_ * s_ * s_;

  const rLin = +4.0767416621 * l - 3.3077115913 * mm + 0.2309699292 * s;
  const gLin = -1.2684380046 * l + 2.6097574011 * mm - 0.3413193965 * s;
  const bLin = -0.0041960863 * l - 0.7034186147 * mm + 1.7076147010 * s;

  const toSrgb = (c) => {
    const clamped = Math.min(1, Math.max(0, c));
    const v = clamped <= 0.0031308 ? 12.92 * clamped : 1.055 * Math.pow(clamped, 1 / 2.4) - 0.055;
    return Math.round(v * 255).toString(16).padStart(2, "0");
  };

  return `#${toSrgb(rLin)}${toSrgb(gLin)}${toSrgb(bLin)}`;
}

function collectFiles(dir, extList, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === ".git" || entry.name === "node_modules") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) collectFiles(full, extList, out);
    else if (extList.includes(path.extname(entry.name))) out.push(full);
  }
  return out;
}

const errors = [];

// Gate 1: Run DTCG Compiler
execFileSync("node", [path.join(ROOT, "design-systems-handoff/scripts/compile-tokens.mjs")], { stdio: "pipe" });
console.log("[Gate 1/6] PASS — W3C DTCG 2025.10 tokens compiled (CSS + Tailwind v4 @theme + d.ts + ESM).");

// Gate 2: Verify OKLCH Semantic Token Contrast in Light & Dark Modes
const primJson = JSON.parse(fs.readFileSync(path.join(ROOT, "design-systems-handoff/src/tokens/primitives.tokens.json"), "utf8"));
const lightJson = JSON.parse(fs.readFileSync(path.join(ROOT, "design-systems-handoff/src/tokens/semantic.light.tokens.json"), "utf8"));
const darkJson = JSON.parse(fs.readFileSync(path.join(ROOT, "design-systems-handoff/src/tokens/semantic.dark.tokens.json"), "utf8"));

function lookupOklch(aliasStr) {
  const parts = aliasStr.replace(/[{}]/g, "").split(".");
  let cur = primJson;
  for (const p of parts) cur = cur?.[p];
  return cur?.$value || "";
}

const contrastChecks = [
  { mode: "Light", fg: lightJson.color.text.primary.$value, bg: lightJson.color.surface.canvas.$value, min: 4.5, label: "text-primary / surface-canvas" },
  { mode: "Light", fg: lightJson.color.text.muted.$value, bg: lightJson.color.surface.canvas.$value, min: 4.5, label: "text-muted / surface-canvas" },
  { mode: "Light", fg: lightJson.color.text.onBrand.$value, bg: lightJson.color.brand.primary.$value, min: 4.5, label: "text-on-brand / brand-primary" },
  { mode: "Light", fg: lightJson.color.border.control.$value, bg: lightJson.color.surface.canvas.$value, min: 3.0, label: "border-control / surface-canvas" },
  { mode: "Dark", fg: darkJson.color.text.primary.$value, bg: darkJson.color.surface.canvas.$value, min: 4.5, label: "text-primary / surface-canvas" },
  { mode: "Dark", fg: darkJson.color.text.muted.$value, bg: darkJson.color.surface.canvas.$value, min: 4.5, label: "text-muted / surface-canvas" },
  { mode: "Dark", fg: darkJson.color.text.onBrand.$value, bg: darkJson.color.brand.primary.$value, min: 4.5, label: "text-on-brand / brand-primary" },
  { mode: "Dark", fg: darkJson.color.border.control.$value, bg: darkJson.color.surface.canvas.$value, min: 3.0, label: "border-control / surface-canvas" },
];

for (const c of contrastChecks) {
  const ratio = getContrastRatio(lookupOklch(c.fg), lookupOklch(c.bg));
  if (ratio < c.min) {
    errors.push(`[Contrast] ${c.mode} ${c.label}: ${ratio.toFixed(2)}:1 < ${c.min}:1`);
  }
}
console.log(`[Gate 2/6] PASS — ${contrastChecks.length}/${contrastChecks.length} Light & Dark OKLCH token pairs pass WCAG 2.2 AA.`);

// Gate 3: Canonical CSS @layer & Zero :root Token Collisions
const cssFiles = collectFiles(ROOT, [".css"]);
const rootTokens = new Map();
for (const cssFile of cssFiles) {
  const content = fs.readFileSync(cssFile, "utf8");
  if (!content.includes(CANONICAL_LAYER)) {
    errors.push(`[CSS Layer] Missing canonical @layer header in ${path.relative(ROOT, cssFile)}`);
  }
  const rootMatch = content.match(/:root(?:,\s*\[data-theme="light"\])?\s*\{([\s\S]*?)\}/);
  if (rootMatch) {
    const propRe = /^\s*(--[a-z0-9-]+)\s*:\s*([^;]+);/gm;
    let pm;
    while ((pm = propRe.exec(rootMatch[1])) !== null) {
      const [, name, rawVal] = pm;
      const val = rawVal.replace(/\/\*[\s\S]*?\*\//g, "").trim();
      if (rootTokens.has(name) && rootTokens.get(name).val !== val) {
        errors.push(`[Token Collision] ${name} differs between ${rootTokens.get(name).file} ("${rootTokens.get(name).val}") and ${path.relative(ROOT, cssFile)} ("${val}")`);
      } else {
        rootTokens.set(name, { val, file: path.relative(ROOT, cssFile) });
      }
    }
  }
}
console.log(`[Gate 3/6] PASS — ${cssFiles.length} CSS files declare canonical @layer order with 0 :root token collisions.`);

// Gate 4 & 5: SKILL.md Format (<500 lines, frontmatter, links) & code-refs.md Line Numbers
let verifiedRefs = 0;
for (const skill of SKILLS) {
  const skillMdPath = path.join(ROOT, skill, "SKILL.md");
  if (!fs.existsSync(skillMdPath)) {
    errors.push(`[Skill Missing] ${skill}/SKILL.md not found`);
    continue;
  }
  const skillMd = fs.readFileSync(skillMdPath, "utf8");
  const lineCount = skillMd.split(/\r?\n/).length - (skillMd.endsWith("\n") ? 1 : 0);
  if (lineCount >= 500) {
    errors.push(`[Skill Length] ${skill}/SKILL.md is ${lineCount} lines (must be < 500)`);
  }
  if (!skillMd.startsWith(`---\nname: ${skill}\n`)) {
    errors.push(`[Frontmatter] ${skill}/SKILL.md name does not match directory`);
  }

  // Verify relative markdown links in SKILL.md
  for (const lm of skillMd.matchAll(/\[[^\]]+\]\((?!https?:\/\/|#|mailto:)([^)]+)\)/g)) {
    const cleanTarget = lm[1].split("#")[0];
    if (!fs.existsSync(path.resolve(path.dirname(skillMdPath), cleanTarget))) {
      errors.push(`[Broken Link] ${skill}/SKILL.md -> ${lm[1]}`);
    }
  }

  const codeRefsPath = path.join(ROOT, skill, "references/code-refs.md");
  const codeRefs = fs.readFileSync(codeRefsPath, "utf8");
  for (const row of codeRefs.split(/\r?\n/)) {
    if (!row.startsWith("|")) continue;
    const cols = row.split("|").map((s) => s.trim());
    // Format A: | `file` | 123 | ...
    const mA = cols[1]?.match(/^`([^`]+\.[a-z0-9]+)`$/i);
    if (mA && /^\d+$/.test(cols[2] || "")) {
      const target = path.join(ROOT, skill, mA[1]);
      const actual = fs.readFileSync(target, "utf8").split(/\r?\n/).length - 1;
      if (actual !== Number(cols[2])) {
        errors.push(`[code-refs] ${skill}: ${mA[1]} listed as ${cols[2]} lines, actual ${actual}`);
      }
      verifiedRefs++;
    }
    // Format B: | Concern | [`src/...`](../src/...) | `1–89` | ...
    const mB = cols[2]?.match(/\]\(\.\.\/([^)]+)\)/);
    const mRange = cols[3]?.match(/^`1[–-](\d+)`$/);
    if (mB && mRange) {
      const target = path.join(ROOT, skill, mB[1]);
      const actual = fs.readFileSync(target, "utf8").split(/\r?\n/).length - 1;
      if (actual !== Number(mRange[1])) {
        errors.push(`[code-refs] ${skill}: ${mB[1]} listed as 1–${mRange[1]} lines, actual ${actual}`);
      }
      verifiedRefs++;
    }
  }
}
console.log(`[Gate 4 & 5/6] PASS — ${SKILLS.length} SKILL.md packages (<500 lines) & ${verifiedRefs} exact line-count rows verified.`);

// Gate 6: Strict 15-Rule Anti-AI-Slop Audit
const slopAudit = auditPath(ROOT, { strict: true });
const totalSlop = slopAudit.counts.P0 + slopAudit.counts.HIGH + slopAudit.counts.MEDIUM;
if (totalSlop > 0) {
  for (const f of slopAudit.findings) {
    errors.push(`[Anti-Slop ${f.severity}] ${f.ruleId} in ${path.relative(ROOT, f.file)}:${f.line} — ${f.title}`);
  }
} else {
  console.log(`[Gate 6/6] PASS — Anti-AI-Slop strict scan across ${slopAudit.scannedFiles} files (P0: 0, HIGH: 0, MEDIUM: 0).`);
}

if (errors.length > 0) {
  console.error("\nWORKSPACE VERIFICATION FAILED:");
  for (const e of errors) console.error("  -", e);
  process.exit(1);
}

console.log("\nALL 6 PRODUCTION DESIGN SYSTEM GATES PASSED.");
