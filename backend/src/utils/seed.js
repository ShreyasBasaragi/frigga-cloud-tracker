import { Service } from '../models/Service.js';
import { Incident } from '../models/Incident.js';

export async function seedIfEmpty() {
  const existingCount = await Service.countDocuments();
  if (existingCount > 0) return false;

  const services = await Service.insertMany([
    {
      name: 'Frigga API Gateway',
      environment: 'production',
      region: 'us-east-1',
      owner: 'Core Edge Team',
      status: 'operational',
      uptimePct: 99.99,
      endpointUrl: 'https://api.frigga.example.com/health',
      description: 'Primary ingress router and rate-limiting gateway for all cloud tenants.',
    },
    {
      name: 'Auth & Token Service',
      environment: 'production',
      region: 'eu-west-1',
      owner: 'Identity Team',
      status: 'degraded',
      uptimePct: 99.42,
      endpointUrl: 'https://auth.frigga.example.com/status',
      description: 'OAuth2 and JWT issuance service for workspace authentication.',
    },
    {
      name: 'Build Runner Cluster',
      environment: 'staging',
      region: 'us-west-2',
      owner: 'DevEx Infra',
      status: 'operational',
      uptimePct: 99.85,
      endpointUrl: 'https://runner.staging.frigga.example.com',
      description: 'Ephemeral container fleet executing CI/CD pipelines.',
    },
    {
      name: 'Telemetry Ingestion Worker',
      environment: 'production',
      region: 'ap-south-1',
      owner: 'Observability Team',
      status: 'maintenance',
      uptimePct: 99.71,
      endpointUrl: 'https://metrics.frigga.example.com/ready',
      description: 'Streams service heartbeats and latency metrics into time-series storage.',
    },
  ]);

  const authService = services.find((s) => s.name === 'Auth & Token Service');
  const gatewayService = services.find((s) => s.name === 'Frigga API Gateway');

  await Incident.insertMany([
    {
      title: 'Elevated JWT signing latency in eu-west-1',
      serviceId: authService._id,
      severity: 'high',
      status: 'investigating',
      summary: 'P95 token issuance latency spiked from 45ms to 620ms after key rotation.',
      resolutionNotes: 'Scaling signing workers and verifying HSM connection pool limits.',
      reportedBy: 'S. Basaragi',
    },
    {
      title: 'Brief TLS handshake timeout on edge PoP',
      serviceId: gatewayService._id,
      severity: 'medium',
      status: 'resolved',
      summary: 'Intermittent 502 responses observed for 4 minutes on edge-pop-03.',
      resolutionNotes: 'Drained unhealthy node and refreshed OCSP stapling cache.',
      reportedBy: 'Auto-Monitor',
      resolvedAt: new Date(Date.now() - 1000 * 60 * 60 * 6),
    },
  ]);

  return true;
}
