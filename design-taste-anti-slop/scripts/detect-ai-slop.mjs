#!/usr/bin/env node
/**
 * Deterministic Anti-AI-Slop & Design Craft Static Detector (`detect-ai-slop.mjs`)
 * Zero-dependency CLI & CI gate inspired by impeccable detect, AntiSlopUI, and taste-skill.
 *
 * Usage:
 *   node design-taste-anti-slop/scripts/detect-ai-slop.mjs <file-or-dir> [--json] [--strict]
 *
 * Exit codes:
 *   0 = Passed gate (0 P0 tells, <3 HIGH tells)
 *   1 = Blocked by gate (>=1 P0 tell, >=3 HIGH tells, or >=1 HIGH with --strict)
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SUPPORTED_EXTS = new Set([".html", ".htm", ".css", ".js", ".mjs", ".jsx", ".ts", ".tsx", ".vue", ".svelte"]);
const IGNORE_DIRS = new Set([".git", "node_modules", "dist", "build", ".next", "coverage"]);

const CHROME_EMOJI_RE = /[\u{1F680}\u{2728}\u{1F525}\u{26A1}\u{1F4A1}\u{1F389}\u{1F3AF}\u{1F48E}\u{1F916}\u{1F9E0}\u{1F449}\u{1F6E1}]/u;

/**
 * Strips comments while preserving exact newline positions so line numbers remain 1:1.
 */
function stripCommentsPreserveLines(src) {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\r\n]/g, " "))
    .replace(/<!--[\s\S]*?-->/g, (m) => m.replace(/[^\r\n]/g, " "))
    .replace(/(^|[^:])\/\/.*$/gm, "$1");
}

function stripEmbeddedStyleAndScript(html) {
  return html
    .replace(/<style\b[\s\S]*?<\/style>/gi, (m) => m.replace(/[^\r\n]/g, " "))
    .replace(/<script\b[\s\S]*?<\/script>/gi, (m) => m.replace(/[^\r\n]/g, " "));
}

export const SLOP_RULES = [
  {
    id: "SLOP-001",
    severity: "P0",
    title: "Emoji used as UI chrome / iconography",
    why: "LLMs inject rocket/sparkle/fire emojis into buttons, badges, headings, and nav links instead of crisp optical SVGs.",
    fix: "Remove emojis from UI chrome; use currentColor SVG primitives (aria-hidden=\"true\") paired with plain copy.",
    testLine(line, ext) {
      if (ext === ".css") return false;
      if (!CHROME_EMOJI_RE.test(line)) return false;
      return /<(button|a|h[1-6]|nav|th|span|label|summary)\b/i.test(line) || /class(Name)?=["'][^"']*(btn|badge|pill|nav|chip|tab)/i.test(line);
    },
  },
  {
    id: "SLOP-002",
    severity: "P0",
    title: "Unmotivated AI purple/indigo-to-pink/violet gradient reflex",
    why: "Tailwind indigo-500 -> purple-500 -> pink-500 cascades and neon violet glows are the #1 statistical LLM cliché.",
    fix: "Use neutral tonal surfaces with at most one deliberate brand accent via semantic --color-brand-* tokens.",
    testLine(line) {
      return (
        /(from-(indigo|purple|violet|fuchsia)-[456]00\s+(via-[a-z]+-\d+\s+)?to-(purple|pink|fuchsia|cyan|indigo)-[456]00)/i.test(line) ||
        (line.includes("linear-gradient(") && /(#8b5cf6|#a855f7|#6366f1|blueviolet|magenta)/i.test(line) && /(#ec4899|#06b6d4|#d946ef)/i.test(line))
      );
    },
  },
  {
    id: "SLOP-003",
    severity: "P0",
    title: "Unsemantic clickable <div> or <span> control",
    why: "Breaks keyboard Tab order, Enter/Space activation, and assistive technology role announcement.",
    fix: "Replace with native <button type=\"button\"> or <a href=\"...\">.",
    testLine(line, ext) {
      if (ext === ".css") return false;
      if (!/<(div|span)\b[^>]*\b(onClick|onclick|@click)\s*=/i.test(line)) return false;
      return !/\brole=["'](button|link|tab|menuitem|option|switch)["']/i.test(line);
    },
  },
  {
    id: "SLOP-004",
    severity: "P0",
    title: "Focus indicator stripped without :focus-visible replacement",
    why: "Removing focus outlines blinds keyboard and switch-device users (violates WCAG 2.2 SC 2.4.7).",
    fix: "Never set outline: none without an accompanying :focus-visible 3:1 dual-ring indicator.",
    testFile(cleanContent, ext) {
      const findings = [];
      const lines = cleanContent.split(/\r?\n/);
      const hasFocusVisible = cleanContent.includes("focus-visible");
      lines.forEach((line, idx) => {
        if (ext !== ".css" && /\bfocus:outline-none\b/.test(line) && !/\bfocus-visible:(ring|outline)/.test(line)) {
          findings.push({ line: idx + 1, snippet: line.trim() });
        }
        if (ext === ".css" && /outline\s*:\s*(none|0)\b/.test(line) && !hasFocusVisible) {
          findings.push({ line: idx + 1, snippet: line.trim() });
        }
      });
      return findings;
    },
  },
  {
    id: "SLOP-005",
    severity: "P0",
    title: "Layout-thrashing transition: all",
    why: "Animating 'all' triggers main-thread layout/paint recalculations on resize/theme switch and causes jank.",
    fix: "Restrict transitions explicitly to compositor-safe properties (transform, opacity) or specific color tokens.",
    testLine(line) {
      return /transition\s*:\s*all\b/i.test(line) || /\btransition-all\b/.test(line);
    },
  },
  {
    id: "SLOP-006",
    severity: "P0",
    title: "Hallucinated placeholder asset or startup-slop brand filler",
    why: "Broken /placeholder.svg paths, Lorem Ipsum, and 'Acme Corp / SmartFlow / Cloudly' signal unfinished template output.",
    fix: "Use domain-authentic copy, explicit SVG/aspect-ratio frames, or label sample records transparently.",
    testLine(line, ext) {
      if (ext === ".css") return false;
      return (
        /(\/placeholder\.(svg|jpg|png)|via\.placeholder\.com|lorem ipsum)/i.test(line) ||
        /\b(SmartFlow|CloudlyAI|NexusSync|SynergyAI|Acme\s+Corp)\b/.test(line)
      );
    },
  },
  {
    id: "SLOP-007",
    severity: "HIGH",
    title: "Generic AI marketing buzzword cliché",
    why: "Empty superlatives ('Supercharge', 'Unleash', 'Elevate your workflow', 'Revolutionize') erode product credibility.",
    fix: "State plainly what the product does, for whom, and with what concrete mechanism.",
    testLine(line, ext) {
      if (ext === ".css") return false;
      return /\b(supercharge your|unleash the power|elevate your workflow|unlock the full potential|seamlessly integrate|next-gen(eration)?\s+ai|revolutionize the way)\b/i.test(
        line
      );
    },
  },
  {
    id: "SLOP-008",
    severity: "HIGH",
    title: "Machine-cadence em-dash overuse in UI copy",
    why: "Heavy em-dash chaining in visible UI copy is a telltale LLM prose cadence.",
    fix: "Split into crisp periods, colons, or concise clauses; reserve em-dashes for rare emphasis.",
    testFile(cleanContent, ext) {
      if (![".html", ".htm", ".jsx", ".tsx", ".vue", ".svelte"].includes(ext)) return [];
      const markupOnly = stripEmbeddedStyleAndScript(cleanContent);
      const lines = markupOnly.split(/\r?\n/);
      let emCount = 0;
      let firstLine = 1;
      let firstSnippet = "";
      lines.forEach((line, idx) => {
        const matches = line.match(/—|&mdash;/g);
        if (matches) {
          if (emCount === 0) {
            firstLine = idx + 1;
            firstSnippet = line.trim().slice(0, 110);
          }
          emCount += matches.length;
        }
      });
      if (emCount >= 6) {
        return [{ line: firstLine, snippet: `${emCount} em-dashes in UI markup (first: "${firstSnippet}")` }];
      }
      return [];
    },
  },
  {
    id: "SLOP-009",
    severity: "HIGH",
    title: "Textbook chapter-numbering or generic section eyebrow",
    why: "Labels like 'SECTION 01', 'WHY CHOOSE US', or 'OUR FEATURES' above self-evident headings add visual noise.",
    fix: "Delete redundant eyebrows or replace with specific domain context.",
    testLine(line, ext) {
      if (ext === ".css") return false;
      return />\s*(SECTION\s*0?\d|CHAPTER\s*0?\d|WHY\s+CHOOSE\s+US|OUR\s+FEATURES)\s*</i.test(line);
    },
  },
  {
    id: "SLOP-010",
    severity: "HIGH",
    title: "Suspicious unverified vanity social proof",
    why: "LLMs routinely fabricate 'Trusted by 10,000+ teams' claims not provided in the brief.",
    fix: "Omit social proof when none was supplied (record NO-PROOF) or cite verified product telemetry.",
    testLine(line, ext) {
      if (ext === ".css") return false;
      return /\b(trusted by (10,000|50,000|100,000|\d+k)\+?\s+(teams|companies|developers|users)|no credit card required\s*•\s*14-day free trial)\b/i.test(
        line
      );
    },
  },
  {
    id: "SLOP-011",
    severity: "HIGH",
    title: "Arbitrary hex utility or raw #000000 canvas bypassing semantic tokens",
    why: "Hardcoded Tailwind bg-[#...] utilities and pure #000000 dark backgrounds break theme parity and cause halation.",
    fix: "Bind surfaces and ink to semantic --color-surface-* and --color-text-* OKLCH tokens.",
    testLine(line, ext) {
      if (/\b(bg|text|border|ring)-\[#[0-9a-fA-F]{3,8}\]/.test(line)) return true;
      if (ext === ".css" && /background(-color)?\s*:\s*#000(000)?\s*;/.test(line)) return true;
      return false;
    },
  },
  {
    id: "SLOP-012",
    severity: "HIGH",
    title: "Decorative floating blur-blob / stacked glassmorphism cliché",
    why: "Blurred neon orbs (blur-3xl opacity-30) degrade GPU frame budgets and scream template UI.",
    fix: "Use crisp tonal surface elevation (--color-surface-raised) and guard single sticky blurs with @supports.",
    testLine(line) {
      return /\bblur-3xl\b/.test(line) && /\b(opacity-[234]0|rounded-full)\b/.test(line);
    },
  },
  {
    id: "SLOP-013",
    severity: "HIGH",
    title: "React/DOM scroll listener mutating UI state on main thread",
    why: "Binding window scroll events to React state triggers 60Hz re-renders and breaks sub-200ms INP.",
    fix: "Use CSS sticky, IntersectionObserver, or compositor scroll-driven animations inside isolated leaf islands.",
    testLine(line, ext) {
      if (![".js", ".jsx", ".ts", ".tsx"].includes(ext)) return false;
      return /addEventListener\(\s*["']scroll["']/.test(line) && /set[A-Z][a-zA-Z0-9_]*\(/.test(line);
    },
  },
  {
    id: "SLOP-014",
    severity: "MEDIUM",
    title: "Unguarded :hover transform lift (sticky touch tap bug)",
    why: "Applying :hover translateY/scale outside @media (hover: hover) leaves mobile touch controls stuck in hover state.",
    fix: "Wrap pointer hover transforms inside @media (hover: hover) and (pointer: fine).",
    testFile(cleanContent, ext) {
      if (ext !== ".css") return [];
      if (cleanContent.includes("@media (hover: hover)")) return [];
      const lines = cleanContent.split(/\r?\n/);
      const findings = [];
      lines.forEach((line, idx) => {
        if (/:hover\b/.test(line) && /translateY\(-/.test(lines.slice(idx, idx + 5).join(" "))) {
          findings.push({ line: idx + 1, snippet: line.trim() });
        }
      });
      return findings;
    },
  },
  {
    id: "SLOP-015",
    severity: "MEDIUM",
    title: "Nested card-in-card ('box-in-box') structural bloat",
    why: "Nesting bordered rounded cards inside outer bordered rounded cards wastes horizontal measure and muddies hierarchy.",
    fix: "Use hairline dividers (border-block-start), subtle tonal wells (--color-surface-sunken), or negative space inside a card.",
    testFile(cleanContent, ext) {
      if (![".html", ".htm", ".jsx", ".tsx", ".vue", ".svelte"].includes(ext)) return [];
      const lines = stripEmbeddedStyleAndScript(cleanContent).split(/\r?\n/);
      const cardBorderRe = /class(Name)?=["'][^"']*\b(card|rounded-2xl)\b[^"']*\bborder\b/i;
      let prevMatchLine = -99;
      for (let i = 0; i < lines.length; i++) {
        if (cardBorderRe.test(lines[i])) {
          if (i - prevMatchLine <= 4 && !lines[i - 1]?.includes("</div>") && !lines[i - 1]?.includes("</article>")) {
            return [{ line: i + 1, snippet: lines[i].trim().slice(0, 110) }];
          }
          prevMatchLine = i;
        }
      }
      return [];
    },
  },
];

export function scanContent(rawContent, filePath = "inline.html") {
  const ext = path.extname(filePath).toLowerCase() || ".html";
  if (filePath.endsWith("detect-ai-slop.mjs") || filePath.endsWith("taste-audit.js")) return [];

  // Exclude intentional anti-slop "before" specimens wrapped in <!-- slop-ignore-start --> ... <!-- slop-ignore-end -->
  const rawLines = rawContent.split(/\r?\n/);
  const maskedRaw = rawContent.replace(/<!--\s*slop-ignore-start\s*-->[\s\S]*?<!--\s*slop-ignore-end\s*-->/g, (m) =>
    m.replace(/[^\r\n]/g, " ")
  );
  const cleanContent = stripCommentsPreserveLines(maskedRaw);
  const lines = cleanContent.split(/\r?\n/);
  const findings = [];

  for (const rule of SLOP_RULES) {
    if (typeof rule.testFile === "function") {
      const matches = rule.testFile(cleanContent, ext).filter((m) => !rawLines[m.line - 1]?.includes("slop-ignore-line"));
      for (const m of matches) {
        findings.push({
          ruleId: rule.id,
          severity: rule.severity,
          title: rule.title,
          why: rule.why,
          fix: rule.fix,
          file: filePath,
          line: m.line,
          snippet: m.snippet,
        });
      }
    } else if (typeof rule.testLine === "function") {
      lines.forEach((line, idx) => {
        if (rawLines[idx]?.includes("slop-ignore-line")) return;
        if (rule.testLine(line, ext)) {
          findings.push({
            ruleId: rule.id,
            severity: rule.severity,
            title: rule.title,
            why: rule.why,
            fix: rule.fix,
            file: filePath,
            line: idx + 1,
            snippet: line.trim().slice(0, 120),
          });
        }
      });
    }
  }
  return findings;
}

export function collectFiles(targetPath) {
  const stat = fs.statSync(targetPath);
  if (stat.isFile()) return [targetPath];
  const out = [];
  for (const entry of fs.readdirSync(targetPath, { withFileTypes: true })) {
    if (IGNORE_DIRS.has(entry.name)) continue;
    const full = path.join(targetPath, entry.name);
    if (entry.isDirectory()) {
      out.push(...collectFiles(full));
    } else if (SUPPORTED_EXTS.has(path.extname(entry.name).toLowerCase())) {
      out.push(full);
    }
  }
  return out;
}

export function auditPath(targetPath, { strict = false } = {}) {
  const files = collectFiles(targetPath);
  const findings = [];
  for (const f of files) {
    const content = fs.readFileSync(f, "utf8");
    findings.push(...scanContent(content, f));
  }

  const counts = { P0: 0, HIGH: 0, MEDIUM: 0 };
  for (const item of findings) {
    counts[item.severity] = (counts[item.severity] || 0) + 1;
  }

  const blocked = counts.P0 > 0 || counts.HIGH >= 3 || (strict && counts.HIGH > 0);
  return {
    scannedFiles: files.length,
    counts,
    passed: !blocked,
    findings,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const jsonMode = args.includes("--json");
  const strict = args.includes("--strict");
  const target = args.find((a) => !a.startsWith("--")) || ".";

  const report = auditPath(path.resolve(target), { strict });

  if (jsonMode) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(
      `[Anti-Slop Audit] Scanned ${report.scannedFiles} files -> P0: ${report.counts.P0} | HIGH: ${report.counts.HIGH} | MEDIUM: ${report.counts.MEDIUM} | Gate: ${
        report.passed ? "PASS" : "FAIL"
      }`
    );
    for (const f of report.findings) {
      console.log(`  [${f.severity}] ${f.ruleId} ${f.file}:${f.line} — ${f.title}`);
      console.log(`         Snippet: ${f.snippet}`);
      console.log(`         Fix:     ${f.fix}`);
    }
  }

  process.exit(report.passed ? 0 : 1);
}
