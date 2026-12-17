import mongoose from 'mongoose';

export const INCIDENT_SEVERITIES = ['low', 'medium', 'high', 'critical'];
export const INCIDENT_STATUSES = ['open', 'investigating', 'mitigated', 'resolved'];

const incidentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Incident title is required'],
      trim: true,
      minlength: [3, 'Incident title must be at least 3 characters'],
      maxlength: [120, 'Incident title cannot exceed 120 characters'],
    },
    serviceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service',
      required: [true, 'Affected service is required'],
    },
    severity: {
      type: String,
      enum: {
        values: INCIDENT_SEVERITIES,
        message: 'Severity must be low, medium, high, or critical',
      },
      default: 'medium',
    },
    status: {
      type: String,
      enum: {
        values: INCIDENT_STATUSES,
        message: 'Status must be open, investigating, mitigated, or resolved',
      },
      default: 'open',
    },
    summary: {
      type: String,
      required: [true, 'Incident summary is required'],
      trim: true,
      minlength: [5, 'Summary must be at least 5 characters'],
      maxlength: [1000, 'Summary cannot exceed 1000 characters'],
    },
    resolutionNotes: {
      type: String,
      trim: true,
      maxlength: [1000, 'Resolution notes cannot exceed 1000 characters'],
      default: '',
    },
    reportedBy: {
      type: String,
      trim: true,
      maxlength: [60, 'Reporter name cannot exceed 60 characters'],
      default: 'On-Call Engineer',
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

export const Incident = mongoose.model('Incident', incidentSchema);
