import mongoose from 'mongoose';

export const SERVICE_ENVIRONMENTS = ['production', 'staging', 'development'];
export const SERVICE_STATUSES = ['operational', 'degraded', 'outage', 'maintenance'];

const serviceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Service name is required'],
      trim: true,
      minlength: [2, 'Service name must be at least 2 characters'],
      maxlength: [80, 'Service name cannot exceed 80 characters'],
      unique: true,
    },
    environment: {
      type: String,
      enum: {
        values: SERVICE_ENVIRONMENTS,
        message: 'Environment must be production, staging, or development',
      },
      default: 'production',
    },
    region: {
      type: String,
      required: [true, 'Region is required'],
      trim: true,
      maxlength: [40, 'Region cannot exceed 40 characters'],
      default: 'us-east-1',
    },
    owner: {
      type: String,
      required: [true, 'Owner team is required'],
      trim: true,
      maxlength: [60, 'Owner cannot exceed 60 characters'],
      default: 'Platform Team',
    },
    status: {
      type: String,
      enum: {
        values: SERVICE_STATUSES,
        message: 'Status must be operational, degraded, outage, or maintenance',
      },
      default: 'operational',
    },
    uptimePct: {
      type: Number,
      min: [0, 'Uptime percentage cannot be negative'],
      max: [100, 'Uptime percentage cannot exceed 100'],
      default: 99.95,
    },
    endpointUrl: {
      type: String,
      trim: true,
      default: '',
      validate: {
        validator(val) {
          if (!val) return true;
          try {
            const parsed = new URL(val);
            return parsed.protocol === 'http:' || parsed.protocol === 'https:';
          } catch {
            return false;
          }
        },
        message: 'Endpoint URL must be a valid http or https URL',
      },
    },
    description: {
      type: String,
      trim: true,
      maxlength: [300, 'Description cannot exceed 300 characters'],
      default: '',
    },
  },
  { timestamps: true }
);

export const Service = mongoose.model('Service', serviceSchema);
