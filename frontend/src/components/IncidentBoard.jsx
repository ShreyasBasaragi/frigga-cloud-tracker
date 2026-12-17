export function IncidentBoard({
  incidents,
  filters,
  onFilterChange,
  onEdit,
  onResolveQuick,
  onDelete,
}) {
  return (
    <div>
      <div className="toolbar">
        <input
          className="input"
          type="search"
          placeholder="Search incidents by title, summary, or reporter..."
          value={filters.q}
          onChange={(e) => onFilterChange({ ...filters, q: e.target.value })}
        />
        <select
          className="select"
          value={filters.severity}
          onChange={(e) => onFilterChange({ ...filters, severity: e.target.value })}
        >
          <option value="all">All Severities</option>
          <option value="critical">Critical</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
        <select
          className="select"
          value={filters.status}
          onChange={(e) => onFilterChange({ ...filters, status: e.target.value })}
        >
          <option value="all">All Statuses</option>
          <option value="open">Open</option>
          <option value="investigating">Investigating</option>
          <option value="mitigated">Mitigated</option>
          <option value="resolved">Resolved</option>
        </select>
      </div>

      {incidents.length === 0 ? (
        <div className="empty-state">
          No incidents found. Everything looks quiet across your services.
        </div>
      ) : (
        <div className="incident-list">
          {incidents.map((inc) => (
            <article key={inc._id} className="card">
              <div className="card-header">
                <div>
                  <h3 className="card-title">{inc.title}</h3>
                  <div className="card-meta">
                    <span>Service: {inc.serviceId?.name || 'Unknown'}</span>
                    <span>· {inc.serviceId?.region || '-'}</span>
                    <span>· Reported by {inc.reportedBy}</span>
                    <span>· {new Date(inc.createdAt).toLocaleString()}</span>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <span className={`badge badge-${inc.severity}`}>{inc.severity}</span>
                  <span className={`badge badge-${inc.status}`}>{inc.status}</span>
                </div>
              </div>

              <p className="card-desc">{inc.summary}</p>

              {inc.resolutionNotes && (
                <div className="incident-notes">
                  <strong>Resolution / Runbook Notes:</strong> {inc.resolutionNotes}
                </div>
              )}

              <div className="card-footer">
                <span className="card-meta">
                  {inc.resolvedAt
                    ? `Resolved at ${new Date(inc.resolvedAt).toLocaleString()}`
                    : 'Active incident'}
                </span>
                <div style={{ display: 'flex', gap: '6px' }}>
                  {inc.status !== 'resolved' && (
                    <button
                      className="btn btn-sm btn-primary"
                      onClick={() => onResolveQuick(inc)}
                    >
                      Mark Resolved
                    </button>
                  )}
                  <button className="btn btn-sm" onClick={() => onEdit(inc)}>
                    Update
                  </button>
                  <button className="btn btn-sm btn-danger" onClick={() => onDelete(inc)}>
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
