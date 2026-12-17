import { useState } from 'react';

export function IncidentModal({ initialIncident, services, defaultServiceId, onClose, onSave }) {
  const isEdit = Boolean(initialIncident?._id);
  const [form, setForm] = useState({
    title: initialIncident?.title || '',
    serviceId:
      initialIncident?.serviceId?._id ||
      initialIncident?.serviceId ||
      defaultServiceId ||
      services[0]?._id ||
      '',
    severity: initialIncident?.severity || 'medium',
    status: initialIncident?.status || 'open',
    summary: initialIncident?.summary || '',
    resolutionNotes: initialIncident?.resolutionNotes || '',
    reportedBy: initialIncident?.reportedBy || 'On-Call Engineer',
    serviceStatus: '',
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const payload = { ...form };
      if (!payload.serviceStatus) delete payload.serviceStatus;
      await onSave(payload);
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save incident');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal">
        <h2>{isEdit ? 'Update Incident' : 'Report New Incident'}</h2>
        {error && <div className="banner-error">{error}</div>}
        <form className="form-grid" onSubmit={handleSubmit}>
          <div className="field">
            <label>Incident Title *</label>
            <input
              className="input"
              required
              minLength={3}
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Elevated 5xx rate on API Gateway"
            />
          </div>

          <div className="form-row">
            <div className="field">
              <label>Affected Service *</label>
              <select
                className="select"
                required
                value={form.serviceId}
                onChange={(e) => setForm({ ...form, serviceId: e.target.value })}
              >
                {services.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.name} ({s.environment})
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Reported By</label>
              <input
                className="input"
                value={form.reportedBy}
                onChange={(e) => setForm({ ...form, reportedBy: e.target.value })}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="field">
              <label>Severity</label>
              <select
                className="select"
                value={form.severity}
                onChange={(e) => setForm({ ...form, severity: e.target.value })}
              >
                <option value="low">low</option>
                <option value="medium">medium</option>
                <option value="high">high</option>
                <option value="critical">critical</option>
              </select>
            </div>
            <div className="field">
              <label>Incident Status</label>
              <select
                className="select"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option value="open">open</option>
                <option value="investigating">investigating</option>
                <option value="mitigated">mitigated</option>
                <option value="resolved">resolved</option>
              </select>
            </div>
          </div>

          <div className="field">
            <label>Also Update Service Status (Optional)</label>
            <select
              className="select"
              value={form.serviceStatus}
              onChange={(e) => setForm({ ...form, serviceStatus: e.target.value })}
            >
              <option value="">Keep current service status</option>
              <option value="operational">operational</option>
              <option value="degraded">degraded</option>
              <option value="outage">outage</option>
              <option value="maintenance">maintenance</option>
            </select>
          </div>

          <div className="field">
            <label>Incident Summary *</label>
            <textarea
              className="textarea"
              required
              minLength={5}
              rows={3}
              value={form.summary}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
              placeholder="Describe impact, symptoms, and affected regions"
            />
          </div>

          <div className="field">
            <label>Resolution / Mitigation Notes</label>
            <textarea
              className="textarea"
              rows={2}
              value={form.resolutionNotes}
              onChange={(e) => setForm({ ...form, resolutionNotes: e.target.value })}
              placeholder="Root cause, mitigation steps, or post-mortem notes"
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : isEdit ? 'Update Incident' : 'Create Incident'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
