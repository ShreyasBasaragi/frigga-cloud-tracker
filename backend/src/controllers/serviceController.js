import { Service } from '../models/Service.js';
import { Incident } from '../models/Incident.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';

const ALLOWED_SERVICE_FIELDS = [
  'name',
  'environment',
  'region',
  'owner',
  'status',
  'uptimePct',
  'endpointUrl',
  'description',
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

export const listServices = asyncHandler(async (req, res) => {
  const { status, environment, q } = req.query;
  const filter = {};

  if (status && status !== 'all') filter.status = status;
  if (environment && environment !== 'all') filter.environment = environment;
  if (q && q.trim()) {
    const regex = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: regex }, { owner: regex }, { region: regex }];
  }

  const services = await Service.find(filter).sort({ createdAt: -1 });
  res.json({ services });
});

export const getServiceById = asyncHandler(async (req, res) => {
  const service = await Service.findById(req.params.id);
  if (!service) {
    throw new AppError('Service not found', 404);
  }

  const incidents = await Incident.find({ serviceId: service._id }).sort({ createdAt: -1 });
  res.json({ service, incidents });
});

export const createService = asyncHandler(async (req, res) => {
  const payload = pickFields(req.body, ALLOWED_SERVICE_FIELDS);
  const service = await Service.create(payload);
  res.status(201).json({ service });
});

export const updateService = asyncHandler(async (req, res) => {
  const payload = pickFields(req.body, ALLOWED_SERVICE_FIELDS);
  if (Object.keys(payload).length === 0) {
    throw new AppError('No valid fields provided for update', 400);
  }

  const service = await Service.findByIdAndUpdate(req.params.id, payload, {
    new: true,
    runValidators: true,
  });

  if (!service) {
    throw new AppError('Service not found', 404);
  }

  res.json({ service });
});

export const deleteService = asyncHandler(async (req, res) => {
  const service = await Service.findByIdAndDelete(req.params.id);
  if (!service) {
    throw new AppError('Service not found', 404);
  }

  const { deletedCount } = await Incident.deleteMany({ serviceId: service._id });
  res.json({
    message: 'Service deleted',
    deletedId: service._id,
    deletedIncidentsCount: deletedCount,
  });
});
