import { useState } from 'react';

export function ServiceModal({ initialService, onClose, onSave }) {
  const isEdit = Boolean(initialService?._id);
  const [form, setForm] = useState({
    name: initialService?.name || '',
    environment: initialService?.environment || 'production',
    region: initialService?.region || 'us-east-1',
    owner: initialService?.owner || 'Platform Team',
    status: initialService?.status || 'operational',
    uptimePct: initialService?.uptimePct ?? 99.95,
    endpointUrl: initialService?.endpointUrl || '',
    description: initialService?.description || '',
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await onSave({
        ...form,
        uptimePct: Number(form.uptimePct),
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save service');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal">
        <h2>{isEdit ? 'Edit Cloud Service' : 'Register Cloud Service'}</h2>
        {error && <div className="banner-error">{error}</div>}
        <form className="form-grid" onSubmit={handleSubmit}>
          <div className="field">
            <label>Service Name *</label>
            <input
              className="input"
              required
              minLength={2}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Frigga Billing API"
            />
          </div>

          <div className="form-row">
            <div className="field">
              <label>Environment</label>
              <select
                className="select"
                value={form.environment}
                onChange={(e) => setForm({ ...form, environment: e.target.value })}
              >
                <option value="production">production</option>
                <option value="staging">staging</option>
                <option value="development">development</option>
              </select>
            </div>
            <div className="field">
              <label>Status</label>
              <select
                className="select"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option value="operational">operational</option>
                <option value="degraded">degraded</option>
                <option value="outage">outage</option>
                <option value="maintenance">maintenance</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="field">
              <label>Region *</label>
              <input
                className="input"
                required
                value={form.region}
                onChange={(e) => setForm({ ...form, region: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Owner Team *</label>
              <input
                className="input"
                required
                value={form.owner}
                onChange={(e) => setForm({ ...form, owner: e.target.value })}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="field">
              <label>Uptime (%)</label>
              <input
                className="input"
                type="number"
                step="0.01"
                min="0"
                max="100"
                value={form.uptimePct}
                onChange={(e) => setForm({ ...form, uptimePct: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Health Endpoint URL</label>
              <input
                className="input"
                type="url"
                value={form.endpointUrl}
                onChange={(e) => setForm({ ...form, endpointUrl: e.target.value })}
                placeholder="https://..."
              />
            </div>
          </div>

          <div className="field">
            <label>Description</label>
            <textarea
              className="textarea"
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Role of this service in the cloud architecture"
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Service'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
