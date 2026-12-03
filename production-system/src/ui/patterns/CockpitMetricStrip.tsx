export interface MetricItem {
  id: string;
  label: string;
  value: string;
  delta?: string;
}

export interface CockpitMetricStripProps {
  ariaLabel: string;
  metrics: readonly MetricItem[];
}

/**
 * Server-Component-Safe High-Density Telemetry Strip (`VISUAL_DENSITY >= 7`).
 * Replaces AI-slop "4 rainbow cards with tinted icon squares" with crisp
 * border-grouped hairline columns and `font-variant-numeric: tabular-nums`.
 */
export function CockpitMetricStrip({ ariaLabel, metrics }: CockpitMetricStripProps) {
  return (
    <section className="cockpit-strip" aria-label={ariaLabel}>
      {metrics.map((metric) => (
        <div key={metric.id} className="cockpit-metric">
          <span className="cockpit-metric__label">{metric.label}</span>
          <strong className="cockpit-metric__value">{metric.value}</strong>
          {metric.delta ? (
            <span style={{ fontSize: "var(--text-xs)", color: "var(--color-text-muted)" }}>
              {metric.delta}
            </span>
          ) : null}
        </div>
      ))}
    </section>
  );
}
