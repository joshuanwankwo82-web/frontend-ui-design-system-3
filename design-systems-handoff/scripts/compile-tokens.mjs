#!/usr/bin/env node
/**
 * Deterministic DTCG 2025.10 Resolver-Driven Token Validator & Multi-Target Compiler
 * Usage: node scripts/compile-tokens.mjs
 *
 * 1. Reads `src/tokens/design-system.resolver.json` (W3C DTCG Resolver Module 2025.10).
 * 2. Parses DTCG JSON sets (`$value`, inherited `$type`, `$description`, `$deprecated`).
 * 3. Validates every `{group.token}` alias reference (catching missing targets & cycles).
 * 4. Enforces semantic-tier purity (rejects hardcoded literals in semantic sets).
 * 5. Emits 4 production artifacts in `src/generated/`:
 *    - `tokens.css` (Canonical `@layer` CSS custom properties across Light, OS Dark, `[data-theme="dark"]`, `forced-colors`, & `prefers-reduced-motion`)
 *    - `tailwind-v4-theme.css` (Tailwind CSS v4.3 `@theme inline` bridge with `--color-*: initial;` anti-slop palette lock)
 *    - `tokens.d.ts` (TypeScript `DesignTokenCssVar` & `CssVarReference` union types)
 *    - `tokens.mjs` (Zero-dependency ESM runtime token dictionary & `tokenVar()` helper for Canvas/SVG/Charts)
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const TOKENS_DIR = path.join(ROOT, "src", "tokens");
const OUT_DIR = path.join(ROOT, "src", "generated");

const ALIAS_RE = /^\{([a-zA-Z0-9_.-]+)\}$/;

function toKebab(segment) {
  return segment.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
}

function dotPathToCssVar(dotPath) {
  return "--" + dotPath.split(".").map(toKebab).join("-");
}

export function flattenDtcgTree(obj, prefix = [], inheritedType = undefined, out = new Map()) {
  const currentType = obj.$type ?? inheritedType;

  for (const [key, val] of Object.entries(obj)) {
    if (key.startsWith("$")) continue;
    const nextPath = [...prefix, key];
    if (val && typeof val === "object" && "$value" in val) {
      const dotPath = nextPath.join(".");
      const tokenType = val.$type ?? currentType;
      if (!tokenType) {
        throw new Error(`DTCG Validation Error: Token "${dotPath}" is missing an explicit or inherited "$type".`);
      }
      out.set(dotPath, {
        path: dotPath,
        cssVar: dotPathToCssVar(dotPath),
        value: String(val.$value),
        type: tokenType,
        description: val.$description ?? "",
        deprecated: val.$deprecated ?? false,
      });
    } else if (val && typeof val === "object") {
      flattenDtcgTree(val, nextPath, currentType, out);
    }
  }
  return out;
}

export function resolveTokenMap(combinedMap, semanticKeys = new Set()) {
  const resolved = new Map();

  function verifyNoCycle(dotPath, chain = new Set()) {
    if (chain.has(dotPath)) {
      throw new Error(`Circular token alias detected: ${[...chain, dotPath].join(" -> ")}`);
    }
    const entry = combinedMap.get(dotPath);
    if (!entry) {
      throw new Error(`Dangling token alias "{${dotPath}}" — target token does not exist.`);
    }
    const match = entry.value.match(ALIAS_RE);
    if (match) {
      const nextChain = new Set(chain);
      nextChain.add(dotPath);
      return verifyNoCycle(match[1], nextChain);
    }
    return entry.value;
  }

  for (const [dotPath, entry] of combinedMap.entries()) {
    const match = entry.value.match(ALIAS_RE);
    if (semanticKeys.has(dotPath) && !match) {
      throw new Error(`Semantic Purity Error: "${dotPath}" hardcodes "${entry.value}" instead of aliasing a primitive.`);
    }
    const terminalValue = verifyNoCycle(dotPath);
    const cssValue = match ? `var(${dotPathToCssVar(match[1])})` : entry.value;
    resolved.set(dotPath, { ...entry, cssValue, terminalValue });
  }

  return resolved;
}

function loadResolverContext(resolver, contextName) {
  const setNames = resolver.modifiers?.theme?.contexts?.[contextName];
  if (!Array.isArray(setNames) || setNames.length === 0) {
    throw new Error(`Resolver Error: Missing theme context "${contextName}" in design-system.resolver.json`);
  }

  const combined = new Map();
  const semanticKeys = new Set();
  const primitiveKeys = new Set();

  for (const setName of setNames) {
    const setDef = resolver.sets?.[setName];
    if (!setDef || !Array.isArray(setDef.sources)) {
      throw new Error(`Resolver Error: Unknown token set "${setName}"`);
    }
    const isPrimitive = setName === "primitives";
    for (const relSource of setDef.sources) {
      const absSource = path.resolve(TOKENS_DIR, relSource);
      const parsed = JSON.parse(fs.readFileSync(absSource, "utf8"));
      const flat = flattenDtcgTree(parsed);
      for (const [k, v] of flat.entries()) {
        combined.set(k, v);
        if (isPrimitive) primitiveKeys.add(k);
        else semanticKeys.add(k);
      }
    }
  }

  return { resolved: resolveTokenMap(combined, semanticKeys), primitiveKeys, semanticKeys };
}

function buildFiles() {
  const resolverPath = path.join(TOKENS_DIR, "design-system.resolver.json");
  const resolver = JSON.parse(fs.readFileSync(resolverPath, "utf8"));

  const lightCtx = loadResolverContext(resolver, "light");
  const darkCtx = loadResolverContext(resolver, "dark");

  const darkOverrides = [];
  for (const dotPath of darkCtx.semanticKeys) {
    const token = darkCtx.resolved.get(dotPath);
    darkOverrides.push(`${token.cssVar}: ${token.cssValue};`);
  }

  // 1. Emit canonical `tokens.css`
  const cssLines = [
    "/* AUTO-GENERATED BY scripts/compile-tokens.mjs — DO NOT EDIT MANUALLY */",
    "/* Source of truth: src/tokens/design-system.resolver.json (W3C DTCG 2025.10) */",
    "",
    "@layer reset, tokens, base, layout, primitives, patterns, states, motion, utilities;",
    "",
    "@layer tokens {",
    "  :root,",
    '  [data-theme="light"] {',
    "    color-scheme: light;",
  ];

  for (const token of lightCtx.resolved.values()) {
    const comment = token.description ? ` /* ${token.description} */` : "";
    cssLines.push(`    ${token.cssVar}: ${token.cssValue};${comment}`);
  }
  cssLines.push("  }", "");

  cssLines.push("  @media (prefers-color-scheme: dark) {");
  cssLines.push('    :root:not([data-theme="light"]) {');
  cssLines.push("      color-scheme: dark;");
  for (const line of darkOverrides) cssLines.push(`      ${line}`);
  cssLines.push("    }");
  cssLines.push("  }", "");

  cssLines.push('  [data-theme="dark"] {');
  cssLines.push("    color-scheme: dark;");
  for (const line of darkOverrides) cssLines.push(`    ${line}`);
  cssLines.push("  }", "");

  cssLines.push("  @media (forced-colors: active) {");
  cssLines.push("    :root {");
  cssLines.push("      --color-surface-canvas: Canvas;");
  cssLines.push("      --color-surface-raised: Canvas;");
  cssLines.push("      --color-surface-floating: Canvas;");
  cssLines.push("      --color-text-primary: CanvasText;");
  cssLines.push("      --color-text-muted: CanvasText;");
  cssLines.push("      --color-border-subtle: CanvasText;");
  cssLines.push("      --color-border-control: ButtonBorder;");
  cssLines.push("      --color-border-focus: Highlight;");
  cssLines.push("    }");
  cssLines.push("  }", "");

  cssLines.push("  @media (prefers-reduced-motion: reduce) {");
  cssLines.push("    :root {");
  cssLines.push("      --duration-press: 0.01ms;");
  cssLines.push("      --duration-hover: 80ms;");
  cssLines.push("      --duration-micro: 80ms;");
  cssLines.push("      --duration-exit: 80ms;");
  cssLines.push("      --duration-enter: 100ms;");
  cssLines.push("    }");
  cssLines.push("  }");
  cssLines.push("}", "");

  // 2. Emit Tailwind CSS v4.3 `@theme inline` bridge (`tailwind-v4-theme.css`)
  // Clears default Tailwind palette (`--color-*: initial;`) so LLMs cannot emit `bg-indigo-500` slop!
  const twLines = [
    "/* AUTO-GENERATED BY scripts/compile-tokens.mjs — Tailwind CSS v4.3+ Semantic Bridge */",
    "@layer reset, tokens, base, layout, primitives, patterns, states, motion, utilities;",
    '@import "./tokens.css";',
    "",
    '@custom-variant dark (&:where([data-theme="dark"], [data-theme="dark"] *));',
    "",
    "@theme inline {",
    "  /* Wipe default Tailwind palette so product code can ONLY use verified semantic tokens */",
    "  --color-*: initial;",
    "",
  ];
  for (const dotPath of lightCtx.semanticKeys) {
    const t = lightCtx.resolved.get(dotPath);
    twLines.push(`  ${t.cssVar}: var(${t.cssVar});`);
  }
  for (const dotPath of lightCtx.primitiveKeys) {
    const t = lightCtx.resolved.get(dotPath);
    if (dotPath.startsWith("font.") || dotPath.startsWith("radius.") || dotPath.startsWith("text.")) {
      twLines.push(`  ${t.cssVar}: var(${t.cssVar});`);
    }
  }
  twLines.push("}", "");

  // 3. Emit TypeScript declarations (`tokens.d.ts`)
  const allCssVars = Array.from(lightCtx.resolved.values()).map((t) => t.cssVar);
  const dtsLines = [
    "// AUTO-GENERATED BY scripts/compile-tokens.mjs — DO NOT EDIT MANUALLY",
    "export type DesignTokenCssVar =",
    ...allCssVars.map((v, i) => `  | "${v}"${i === allCssVars.length - 1 ? ";" : ""}`),
    "",
    "export type CssVarReference = `var(${DesignTokenCssVar})`;",
    "export declare const SEMANTIC_TOKENS: readonly DesignTokenCssVar[];",
    "export declare function tokenVar(name: DesignTokenCssVar): CssVarReference;",
    "",
  ];

  // 4. Emit ESM runtime helper (`tokens.mjs`)
  const semCssVars = Array.from(lightCtx.semanticKeys).map((k) => lightCtx.resolved.get(k).cssVar);
  const mjsLines = [
    "// AUTO-GENERATED BY scripts/compile-tokens.mjs — Runtime Token Helper (Charts / Canvas / SVG)",
    `export const SEMANTIC_TOKENS = Object.freeze(${JSON.stringify(semCssVars, null, 2)});`,
    "",
    "export function tokenVar(name) {",
    "  return `var(${name})`;",
    "}",
    "",
  ];

  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(path.join(OUT_DIR, "tokens.css"), cssLines.join("\n"), "utf8");
  fs.writeFileSync(path.join(OUT_DIR, "tailwind-v4-theme.css"), twLines.join("\n"), "utf8");
  fs.writeFileSync(path.join(OUT_DIR, "tokens.d.ts"), dtsLines.join("\n"), "utf8");
  fs.writeFileSync(path.join(OUT_DIR, "tokens.mjs"), mjsLines.join("\n"), "utf8");

  console.log(
    `Compiled ${lightCtx.primitiveKeys.size} primitive + ${lightCtx.semanticKeys.size} semantic tokens -> tokens.css, tailwind-v4-theme.css, tokens.d.ts, tokens.mjs`
  );
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  buildFiles();
}
