#!/usr/bin/env node
/**
 * Visual-Only Redesign Diff Guard (`diff-guard.mjs`)
 * Inspired by anti-slop-ui diff_guard: verifies that a UI polish/redesign pass
 * did not accidentally remove or mutate event handlers, API endpoints, routes,
 * state hooks, or form submission `name` contracts.
 *
 * Usage:
 *   node design-taste-anti-slop/scripts/diff-guard.mjs [base-ref]
 */

import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const FUNCTIONAL_PATTERNS = [
  { id: "HANDLER", label: "Event handler binding", re: /\b(onClick|onSubmit|onChange|onKeyDown|addEventListener)\b/ },
  { id: "NETWORK", label: "API / network call", re: /\b(fetch\(|axios\.|useQuery|useMutation|ServerAction)\b/ },
  { id: "ROUTING", label: "Route navigation contract", re: /\b(router\.(push|replace)|redirect\(|navigate\()/ },
  { id: "FORM_NAME", label: "Form field name/action contract", re: /\b(action=|method=["']post["']|name=["'][a-zA-Z0-9_.-]+["'])/i },
];

export function analyzeUnifiedDiff(diffText) {
  const warnings = [];
  let currentFile = "";

  for (const line of diffText.split(/\r?\n/)) {
    if (line.startsWith("+++ b/")) {
      currentFile = line.slice(6).trim();
      continue;
    }
    if (line.startsWith("---") || line.startsWith("@@")) continue;
    if (line.startsWith("-")) {
      for (const p of FUNCTIONAL_PATTERNS) {
        if (p.re.test(line)) {
          warnings.push({
            type: p.id,
            file: currentFile,
            label: p.label,
            removedLine: line.slice(1).trim().slice(0, 120),
          });
        }
      }
    }
  }
  return warnings;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const baseRef = process.argv[2] || "HEAD";
  let diff = "";
  try {
    diff = execFileSync("git", ["diff", baseRef, "--unified=0"], { encoding: "utf8" });
  } catch {
    console.log("[Diff Guard] Not inside a git diff context or no base commit; skipping.");
    process.exit(0);
  }

  const warnings = analyzeUnifiedDiff(diff);
  if (warnings.length === 0) {
    console.log("[Diff Guard] PASS: Zero functional handlers, network calls, routes, or form contracts removed.");
    process.exit(0);
  }

  console.log(`[Diff Guard] REVIEW REQUIRED: ${warnings.length} functional contract line(s) touched during UI edit:`);
  for (const w of warnings) {
    console.log(`  [${w.type}] ${w.file} — ${w.label}: ${w.removedLine}`);
  }
  process.exit(0);
}
