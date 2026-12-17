import { Incident } from '../models/Incident.js';
import { Service, SERVICE_STATUSES } from '../models/Service.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';

const ALLOWED_INCIDENT_FIELDS = [
  'title',
  'serviceId',
  'severity',
  'status',
  'summary',
  'resolutionNotes',
  'reportedBy',
];

function pickFields(source, allowed) {
  const result = {};
  for (const key of allowed) {
    if (source[key] !== undefined) {
      result[key] = source[key];
    }
  }
  return result;
}

export const listIncidents = asyncHandler(async (req, res) => {
  const { status, severity, serviceId, q } = req.query;
  const filter = {};

  if (status && status !== 'all') filter.status = status;
  if (severity && severity !== 'all') filter.severity = severity;
  if (serviceId && serviceId !== 'all') filter.serviceId = serviceId;
  if (q && q.trim()) {
    const regex = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ title: regex }, { summary: regex }, { reportedBy: regex }];
  }

  const incidents = await Incident.find(filter)
    .populate('serviceId', 'name environment region status')
    .sort({ createdAt: -1 });

  res.json({ incidents });
});

export const createIncident = asyncHandler(async (req, res) => {
  const payload = pickFields(req.body, ALLOWED_INCIDENT_FIELDS);

  if (!payload.serviceId) {
    throw new AppError('Affected service (serviceId) is required', 400);
  }

  const service = await Service.findById(payload.serviceId);
  if (!service) {
    throw new AppError('Referenced service does not exist', 404);
  }

  if (payload.status === 'resolved') {
    payload.resolvedAt = new Date();
  }

  const incident = await Incident.create(payload);

  const { serviceStatus } = req.body;
  if (serviceStatus && SERVICE_STATUSES.includes(serviceStatus)) {
    service.status = serviceStatus;
    await service.save();
  }

  const populated = await incident.populate('serviceId', 'name environment region status');
  res.status(201).json({ incident: populated });
});

export const updateIncident = asyncHandler(async (req, res) => {
  const existing = await Incident.findById(req.params.id);
  if (!existing) {
    throw new AppError('Incident not found', 404);
  }

  const payload = pickFields(req.body, ALLOWED_INCIDENT_FIELDS);

  if (payload.serviceId && String(payload.serviceId) !== String(existing.serviceId)) {
    const targetService = await Service.findById(payload.serviceId);
    if (!targetService) {
      throw new AppError('Referenced service does not exist', 404);
    }
  }

  if (payload.status === 'resolved' && existing.status !== 'resolved') {
    payload.resolvedAt = new Date();
  } else if (payload.status && payload.status !== 'resolved') {
    payload.resolvedAt = null;
  }

  const updated = await Incident.findByIdAndUpdate(req.params.id, payload, {
    new: true,
    runValidators: true,
  }).populate('serviceId', 'name environment region status');

  const { serviceStatus } = req.body;
  if (serviceStatus && SERVICE_STATUSES.includes(serviceStatus) && updated.serviceId?._id) {
    await Service.findByIdAndUpdate(updated.serviceId._id, { status: serviceStatus }, { runValidators: true });
    updated.serviceId.status = serviceStatus;
  }

  res.json({ incident: updated });
});

export const deleteIncident = asyncHandler(async (req, res) => {
  const incident = await Incident.findByIdAndDelete(req.params.id);
  if (!incident) {
    throw new AppError('Incident not found', 404);
  }

  res.json({ message: 'Incident deleted', deletedId: incident._id });
});
