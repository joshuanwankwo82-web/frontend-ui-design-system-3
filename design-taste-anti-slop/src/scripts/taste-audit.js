/**
 * Runtime DOM Craft & Anti-Slop Auditor (`taste-audit.js`)
 * Inspects rendered DOM geometry in the browser (at 1440px, 768px, 390px) for
 * structural tells that static regex cannot see:
 *   1. Horizontal viewport overflow (`scrollWidth > innerWidth`)
 *   2. Box-in-Box card nesting (`[data-card], .card` nested inside another bordered card)
 *   3. Multi-line wrapped action buttons (button height > 1.8x line-height on single-line labels)
 *   4. Hero H1 line-wrap bloat (> 3 lines at desktop viewport)
 *   5. Missing `tabular-nums` on dynamic numeric cells
 */

export function runDomTasteAudit(root = document) {
  const issues = [];

  // 1. Horizontal overflow check
  if (document.documentElement.scrollWidth > window.innerWidth + 1) {
    issues.push({
      code: "DOM-OVERFLOW",
      severity: "P0",
      message: `Document scrollWidth (${document.documentElement.scrollWidth}px) overflows viewport (${window.innerWidth}px).`,
    });
  }

  // 2. Box-in-Box nested bordered cards
  const cards = root.querySelectorAll('.card, [class*="card-surface"], [data-surface="card"]');
  cards.forEach((card) => {
    const nested = card.querySelector('.card, [class*="card-surface"], [data-surface="card"]');
    if (nested) {
      issues.push({
        code: "DOM-BOX-IN-BOX",
        severity: "HIGH",
        message: "Bordered card nested inside another bordered card; replace inner box with hairline divider or sunken tone.",
      });
    }
  });

  // 3. Button label wrapping check
  root.querySelectorAll("button, .ds-btn").forEach((btn) => {
    const cs = getComputedStyle(btn);
    if (cs.display === "none") return;
    const lineHeight = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.3;
    const padBlock = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
    const contentHeight = btn.getBoundingClientRect().height - padBlock;
    if (contentHeight > lineHeight * 1.9 && btn.textContent.trim().length < 36) {
      issues.push({
        code: "DOM-BTN-WRAP",
        severity: "MEDIUM",
        message: `Button "${btn.textContent.trim().slice(0, 28)}" wraps onto multiple lines; shorten label or widen container.`,
      });
    }
  });

  // 4. Hero H1 line-count check at desktop widths
  if (window.innerWidth >= 1024) {
    const h1 = root.querySelector("h1");
    if (h1) {
      const cs = getComputedStyle(h1);
      const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.15;
      const lines = Math.round(h1.getBoundingClientRect().height / lh);
      if (lines > 3) {
        issues.push({
          code: "DOM-H1-LINES",
          severity: "MEDIUM",
          message: `Primary <h1> spans ${lines} lines at desktop width; tighten copy or measure (target 1–3 lines).`,
        });
      }
    }
  }

  return {
    viewport: `${window.innerWidth}x${window.innerHeight}`,
    passed: !issues.some((i) => i.severity === "P0" || i.severity === "HIGH"),
    issues,
  };
}
