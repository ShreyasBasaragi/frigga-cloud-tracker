export function SummaryCards({ summary }) {
  if (!summary) return null;

  const { services, avgUptime, incidents } = summary;
  const healthyPct =
    services.total > 0 ? Math.round((services.operational / services.total) * 100) : 100;

  return (
    <section className="summary-grid" aria-label="Platform summary">
      <div className="summary-card">
        <div className="summary-label">Monitored Services</div>
        <div className="summary-value">{services.total}</div>
        <div className="summary-sub">
          {services.operational} operational · {services.degraded + services.outage} impacted
        </div>
      </div>

      <div className="summary-card">
        <div className="summary-label">Fleet Health</div>
        <div className="summary-value">{healthyPct}%</div>
        <div className="summary-sub">{services.maintenance} in scheduled maintenance</div>
      </div>

      <div className="summary-card">
        <div className="summary-label">Mean Uptime</div>
        <div className="summary-value">{avgUptime}%</div>
        <div className="summary-sub">Across all registered environments</div>
      </div>

      <div className="summary-card">
        <div className="summary-label">Active Incidents</div>
        <div className="summary-value">{incidents.active}</div>
        <div className="summary-sub">
          {incidents.criticalActive} critical · {incidents.resolved} resolved
        </div>
      </div>
    </section>
  );
}
