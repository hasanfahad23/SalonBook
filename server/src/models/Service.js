import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema(
  {
    serviceName: {
      type: String,
      required: [true, 'Service name is required'],
      trim: true,
      maxlength: [150, 'Service name cannot exceed 150 characters']
    },
    category: {
      type: String,
      required: [true, 'Service category is required'],
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Service description is required'],
      trim: true
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [1, 'Price must be a positive number']
    },
    duration: {
      type: Number,
      required: [true, 'Estimated duration is required'],
      min: [5, 'Duration must be at least 5 minutes']
    },
    image: {
      type: String,
      required: [true, 'Service image is required']
    },
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active'
    }
  },
  {
    timestamps: true
  }
);

// Indexes for fast searching and filtering
serviceSchema.index({ serviceName: 'text', description: 'text' });
serviceSchema.index({ category: 1, status: 1 });
serviceSchema.index({ price: 1 });

export const Service = mongoose.model('Service', serviceSchema);
