import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import serviceRoutes from './routes/serviceRoutes.js';
import incidentRoutes from './routes/incidentRoutes.js';
import { Service } from './models/Service.js';
import { Incident } from './models/Incident.js';
import { asyncHandler, errorHandler, notFoundHandler } from './middleware/errorHandler.js';

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: process.env.CORS_ORIGIN || '*',
    })
  );
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (req, res) => {
    const states = ['disconnected', 'connected', 'connecting', 'disconnecting'];
    res.json({
      status: 'ok',
      dbState: states[mongoose.connection.readyState] || 'unknown',
      timestamp: new Date().toISOString(),
    });
  });

  app.get(
    '/api/summary',
    asyncHandler(async (req, res) => {
      const [services, incidents] = await Promise.all([
        Service.find({}, 'status uptimePct'),
        Incident.find({}, 'status severity'),
      ]);

      const serviceCounts = {
        total: services.length,
        operational: 0,
        degraded: 0,
        outage: 0,
        maintenance: 0,
      };
      let uptimeSum = 0;

      for (const s of services) {
        if (serviceCounts[s.status] !== undefined) {
          serviceCounts[s.status] += 1;
        }
        uptimeSum += Number(s.uptimePct || 0);
      }

      const avgUptime =
        services.length > 0 ? Number((uptimeSum / services.length).toFixed(2)) : 100;

      const activeIncidents = incidents.filter((i) => i.status !== 'resolved');
      const criticalIncidents = activeIncidents.filter((i) => i.severity === 'critical').length;

      res.json({
        services: serviceCounts,
        avgUptime,
        incidents: {
          total: incidents.length,
          active: activeIncidents.length,
          resolved: incidents.length - activeIncidents.length,
          criticalActive: criticalIncidents,
        },
      });
    })
  );

  app.use('/api/services', serviceRoutes);
  app.use('/api/incidents', incidentRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
