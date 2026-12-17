import { describe, it, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import mongoose from 'mongoose';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { createApp } from '../src/app.js';
import { Service } from '../src/models/Service.js';
import { Incident } from '../src/models/Incident.js';

const app = createApp();

describe('Frigga Pulse API Integration Tests', () => {
  before(async () => {
    await connectDB({ useInMemory: true });
  });

  after(async () => {
    await disconnectDB();
  });

  beforeEach(async () => {
    await Incident.deleteMany({});
    await Service.deleteMany({});
  });

  it('GET /api/health returns connected database status', async () => {
    const res = await request(app).get('/api/health').expect(200);
    assert.equal(res.body.status, 'ok');
    assert.equal(res.body.dbState, 'connected');
  });

  it('creates, validates, filters, and updates services', async () => {
    const createRes = await request(app)
      .post('/api/services')
      .send({
        name: 'Payments Core',
        environment: 'production',
        region: 'us-east-1',
        owner: 'Billing Team',
        status: 'operational',
        uptimePct: 99.98,
        endpointUrl: 'https://payments.frigga.example.com/health',
      })
      .expect(201);

    const serviceId = createRes.body.service._id;
    assert.equal(createRes.body.service.name, 'Payments Core');

    // Duplicate name should return 409
    await request(app)
      .post('/api/services')
      .send({ name: 'Payments Core', region: 'us-west-2' })
      .expect(409);

    // Invalid URL and uptime should return 400
    const badRes = await request(app)
      .post('/api/services')
      .send({
        name: 'Broken Config Service',
        uptimePct: 120,
        endpointUrl: 'ftp://invalid-url',
      })
      .expect(400);
    assert.equal(badRes.body.error, 'Validation failed');

    // Search & filter
    const listRes = await request(app)
      .get('/api/services?environment=production&q=Payments')
      .expect(200);
    assert.equal(listRes.body.services.length, 1);

    // Update service
    const patchRes = await request(app)
      .patch(`/api/services/${serviceId}`)
      .send({ status: 'maintenance', uptimePct: 99.5 })
      .expect(200);
    assert.equal(patchRes.body.service.status, 'maintenance');
    assert.equal(patchRes.body.service.uptimePct, 99.5);
  });

  it('manages incident lifecycle, service status sync, and summary metrics', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    await request(app)
      .post('/api/incidents')
      .send({
        title: 'Orphaned incident',
        serviceId: fakeId,
        summary: 'Should fail because service does not exist',
      })
      .expect(404);

    const { body: svcBody } = await request(app)
      .post('/api/services')
      .send({ name: 'Auth Edge', environment: 'production', uptimePct: 99.9 })
      .expect(201);

    const serviceId = svcBody.service._id;

    // Create incident and mark service as outage
    const incRes = await request(app)
      .post('/api/incidents')
      .send({
        title: '503 spike on /oauth/token',
        serviceId,
        severity: 'critical',
        status: 'investigating',
        summary: 'Redis session cache became unreachable after failover.',
        serviceStatus: 'outage',
      })
      .expect(201);

    const incidentId = incRes.body.incident._id;
    assert.equal(incRes.body.incident.serviceId.name, 'Auth Edge');

    // Verify service status synced to outage
    const svcAfterInc = await request(app).get(`/api/services/${serviceId}`).expect(200);
    assert.equal(svcAfterInc.body.service.status, 'outage');
    assert.equal(svcAfterInc.body.incidents.length, 1);

    // Verify summary counts active critical incident
    const summaryBefore = await request(app).get('/api/summary').expect(200);
    assert.equal(summaryBefore.body.services.outage, 1);
    assert.equal(summaryBefore.body.incidents.active, 1);
    assert.equal(summaryBefore.body.incidents.criticalActive, 1);

    // Resolve incident and restore service to operational
    const resolveRes = await request(app)
      .patch(`/api/incidents/${incidentId}`)
      .send({
        status: 'resolved',
        resolutionNotes: 'Failed over Redis primary and cleared stale connection pool.',
        serviceStatus: 'operational',
      })
      .expect(200);

    assert.equal(resolveRes.body.incident.status, 'resolved');
    assert.ok(resolveRes.body.incident.resolvedAt);
    assert.equal(resolveRes.body.incident.serviceId.status, 'operational');

    // Reopen incident clears resolvedAt
    const reopenRes = await request(app)
      .patch(`/api/incidents/${incidentId}`)
      .send({ status: 'open' })
      .expect(200);
    assert.equal(reopenRes.body.incident.resolvedAt, null);

    // Delete service cascades to its incidents
    const delRes = await request(app).delete(`/api/services/${serviceId}`).expect(200);
    assert.equal(delRes.body.deletedIncidentsCount, 1);

    const remainingIncidents = await request(app).get('/api/incidents').expect(200);
    assert.equal(remainingIncidents.body.incidents.length, 0);
  });

  it('returns 404 JSON for unknown routes and 400 for invalid ObjectId', async () => {
    await request(app).get('/api/does-not-exist').expect(404);
    await request(app).get('/api/services/not-a-valid-id').expect(400);
  });
});
