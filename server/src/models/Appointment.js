import mongoose from 'mongoose';

const appointmentSchema = new mongoose.Schema(
  {
    serviceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service',
      required: [true, 'Service ID is required']
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Customer ID is required']
    },
    appointmentDate: {
      type: String,
      required: [true, 'Appointment date is required']
    },
    timeSlot: {
      type: String,
      required: [true, 'Time slot is required']
    },
    message: {
      type: String,
      default: ''
    },
    servicePrice: {
      type: Number,
      required: [true, 'Service price is required']
    },
    paymentStatus: {
      type: String,
      enum: ['unpaid', 'paid'],
      default: 'unpaid'
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'cancelled'],
      default: 'pending'
    }
  },
  {
    timestamps: true
  }
);

// Prevent duplicate active appointments for same service, date, and time slot
appointmentSchema.index(
  { serviceId: 1, appointmentDate: 1, timeSlot: 1, status: 1 }
);

export const Appointment = mongoose.model('Appointment', appointmentSchema);
