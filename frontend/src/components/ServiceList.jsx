const STATUS_OPTIONS = ['operational', 'degraded', 'outage', 'maintenance'];

export function ServiceList({
  services,
  filters,
  onFilterChange,
  onQuickStatusChange,
  onEdit,
  onDelete,
  onReportIncident,
}) {
  return (
    <div>
      <div className="toolbar">
        <input
          className="input"
          type="search"
          placeholder="Search services by name, owner, or region..."
          value={filters.q}
          onChange={(e) => onFilterChange({ ...filters, q: e.target.value })}
        />
        <select
          className="select"
          value={filters.environment}
          onChange={(e) => onFilterChange({ ...filters, environment: e.target.value })}
        >
          <option value="all">All Environments</option>
          <option value="production">Production</option>
          <option value="staging">Staging</option>
          <option value="development">Development</option>
        </select>
        <select
          className="select"
          value={filters.status}
          onChange={(e) => onFilterChange({ ...filters, status: e.target.value })}
        >
          <option value="all">All Statuses</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </option>
          ))}
        </select>
      </div>

      {services.length === 0 ? (
        <div className="empty-state">
          No services match the current filters. Register a cloud service to start tracking.
        </div>
      ) : (
        <div className="card-grid">
          {services.map((svc) => (
            <article key={svc._id} className="card">
              <div className="card-header">
                <div>
                  <h3 className="card-title">{svc.name}</h3>
                  <div className="card-meta">
                    <span>{svc.environment}</span>
                    <span>· {svc.region}</span>
                    <span>· {svc.owner}</span>
                  </div>
                </div>
                <span className={`badge badge-${svc.status}`}>{svc.status}</span>
              </div>

              {svc.description && <p className="card-desc">{svc.description}</p>}

              <div className="card-meta">
                <span>Uptime: {svc.uptimePct}%</span>
                {svc.endpointUrl && (
                  <a
                    href={svc.endpointUrl}
                    target="_blank"
                    rel="noreferrer"
                    style={{ color: '#93c5fd' }}
                  >
                    Health Endpoint ↗
                  </a>
                )}
              </div>

              <div className="card-footer">
                <select
                  aria-label={`Status for ${svc.name}`}
                  className="select"
                  value={svc.status}
                  onChange={(e) => onQuickStatusChange(svc._id, e.target.value)}
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button
                    className="btn btn-sm"
                    onClick={() => onReportIncident(svc._id)}
                    title="Log an incident for this service"
                  >
                    + Incident
                  </button>
                  <button className="btn btn-sm" onClick={() => onEdit(svc)}>
                    Edit
                  </button>
                  <button className="btn btn-sm btn-danger" onClick={() => onDelete(svc)}>
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
