import { useEffect, useState, useCallback } from 'react';
import { api } from './api/client.js';
import { SummaryCards } from './components/SummaryCards.jsx';
import { ServiceList } from './components/ServiceList.jsx';
import { ServiceModal } from './components/ServiceModal.jsx';
import { IncidentBoard } from './components/IncidentBoard.jsx';
import { IncidentModal } from './components/IncidentModal.jsx';

export default function App() {
  const [activeTab, setActiveTab] = useState('services');
  const [health, setHealth] = useState(null);
  const [summary, setSummary] = useState(null);
  const [services, setServices] = useState([]);
  const [allServices, setAllServices] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [serviceFilters, setServiceFilters] = useState({
    q: '',
    environment: 'all',
    status: 'all',
  });
  const [incidentFilters, setIncidentFilters] = useState({
    q: '',
    severity: 'all',
    status: 'all',
  });

  const [serviceModal, setServiceModal] = useState({ open: false, data: null });
  const [incidentModal, setIncidentModal] = useState({
    open: false,
    data: null,
    defaultServiceId: '',
  });

  const loadData = useCallback(async () => {
    try {
      setError('');
      const [healthRes, summaryRes, svcRes, allSvcRes, incRes] = await Promise.all([
        api.getHealth(),
        api.getSummary(),
        api.listServices(serviceFilters),
        api.listServices(),
        api.listIncidents(incidentFilters),
      ]);
      setHealth(healthRes);
      setSummary(summaryRes);
      setServices(svcRes.services);
      setAllServices(allSvcRes.services);
      setIncidents(incRes.incidents);
    } catch (err) {
      setError(err.message || 'Unable to load platform data');
    } finally {
      setLoading(false);
    }
  }, [serviceFilters, incidentFilters]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleSaveService(payload) {
    if (serviceModal.data?._id) {
      await api.updateService(serviceModal.data._id, payload);
    } else {
      await api.createService(payload);
    }
    await loadData();
  }

  async function handleQuickServiceStatus(id, status) {
    try {
      await api.updateService(id, { status });
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeleteService(svc) {
    if (!window.confirm(`Delete "${svc.name}" and its linked incidents?`)) return;
    try {
      await api.deleteService(svc._id);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleSaveIncident(payload) {
    if (incidentModal.data?._id) {
      await api.updateIncident(incidentModal.data._id, payload);
    } else {
      await api.createIncident(payload);
    }
    await loadData();
  }

  async function handleResolveQuick(inc) {
    try {
      await api.updateIncident(inc._id, {
        status: 'resolved',
        serviceStatus: 'operational',
      });
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeleteIncident(inc) {
    if (!window.confirm(`Delete incident "${inc.title}"?`)) return;
    try {
      await api.deleteIncident(inc._id);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">FP</div>
          <div>
            <h1>Frigga Pulse</h1>
            <p>Cloud Service Health &amp; Incident Tracker</p>
          </div>
        </div>

        <div className="topbar-actions">
          <span className="health-pill">
            <span className={`dot ${health?.dbState === 'connected' ? '' : 'warn'}`} />
            API {health?.status === 'ok' ? 'Online' : 'Checking'} · DB {health?.dbState || '...'}
          </span>
          <button
            className="btn"
            onClick={() => setServiceModal({ open: true, data: null })}
          >
            + Register Service
          </button>
          <button
            className="btn btn-primary"
            disabled={allServices.length === 0}
            onClick={() =>
              setIncidentModal({
                open: true,
                data: null,
                defaultServiceId: allServices[0]?._id || '',
              })
            }
          >
            + Report Incident
          </button>
        </div>
      </header>

      {error && (
        <div className="banner-error">
          <span>{error}</span>
          <button className="btn btn-sm" onClick={() => setError('')}>
            Dismiss
          </button>
        </div>
      )}

      <SummaryCards summary={summary} />

      <nav className="tabs" aria-label="Workspace views">
        <button
          className={`tab-btn ${activeTab === 'services' ? 'active' : ''}`}
          onClick={() => setActiveTab('services')}
        >
          Services ({services.length})
        </button>
        <button
          className={`tab-btn ${activeTab === 'incidents' ? 'active' : ''}`}
          onClick={() => setActiveTab('incidents')}
        >
          Incidents ({incidents.length})
        </button>
      </nav>

      {loading ? (
        <div className="empty-state">Loading cloud telemetry...</div>
      ) : activeTab === 'services' ? (
        <ServiceList
          services={services}
          filters={serviceFilters}
          onFilterChange={setServiceFilters}
          onQuickStatusChange={handleQuickServiceStatus}
          onEdit={(svc) => setServiceModal({ open: true, data: svc })}
          onDelete={handleDeleteService}
          onReportIncident={(serviceId) => {
            setIncidentModal({ open: true, data: null, defaultServiceId: serviceId });
          }}
        />
      ) : (
        <IncidentBoard
          incidents={incidents}
          filters={incidentFilters}
          onFilterChange={setIncidentFilters}
          onEdit={(inc) => setIncidentModal({ open: true, data: inc, defaultServiceId: '' })}
          onResolveQuick={handleResolveQuick}
          onDelete={handleDeleteIncident}
        />
      )}

      {serviceModal.open && (
        <ServiceModal
          initialService={serviceModal.data}
          onClose={() => setServiceModal({ open: false, data: null })}
          onSave={handleSaveService}
        />
      )}

      {incidentModal.open && (
        <IncidentModal
          initialIncident={incidentModal.data}
          services={allServices}
          defaultServiceId={incidentModal.defaultServiceId}
          onClose={() =>
            setIncidentModal({ open: false, data: null, defaultServiceId: '' })
          }
          onSave={handleSaveIncident}
        />
      )}
    </div>
  );
}
