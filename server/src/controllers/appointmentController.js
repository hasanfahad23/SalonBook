import { Appointment } from '../models/Appointment.js';
import { Service } from '../models/Service.js';

// @desc    Create new appointment request
// @route   POST /api/appointments
// @access  Private (Customer only)
export const createAppointment = async (req, res, next) => {
  try {
    const { serviceId, appointmentDate, timeSlot, message } = req.body;

    // Check user role: Only customer can submit
    if (req.user.role !== 'customer') {
      return res.status(403).json({
        success: false,
        message: 'Administrators cannot book appointments. Please use a customer account.'
      });
    }

    if (!serviceId || !appointmentDate || !timeSlot) {
      return res.status(400).json({
        success: false,
        message: 'Service, appointment date, and time slot are required.'
      });
    }

    // Check service exists and is active
    const service = await Service.findById(serviceId);
    if (!service) {
      return res.status(404).json({
        success: false,
        message: 'Selected salon service was not found.'
      });
    }

    if (service.status !== 'active') {
      return res.status(400).json({
        success: false,
        message: 'This service is currently inactive and unavailable for booking.'
      });
    }

    // Check conflict: Prevent duplicate active appointments for same date and time slot
    const existingConflict = await Appointment.findOne({
      serviceId,
      appointmentDate,
      timeSlot,
      status: { $in: ['pending', 'confirmed'] }
    });

    if (existingConflict) {
      return res.status(409).json({
        success: false,
        message: 'This time slot is already booked for the selected date. Please choose another time slot.'
      });
    }

    // Create appointment
    const newAppointment = await Appointment.create({
      serviceId,
      customerId: req.user._id,
      appointmentDate,
      timeSlot,
      message: message ? message.trim() : '',
      servicePrice: service.price,
      paymentStatus: 'unpaid',
      status: 'pending'
    });

    const populatedAppointment = await Appointment.findById(newAppointment._id)
      .populate('serviceId', 'serviceName category image duration price')
      .populate('customerId', 'name email image phone');

    res.status(201).json({
      success: true,
      message: 'Appointment request submitted successfully!',
      data: populatedAppointment
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get customer's own appointments
// @route   GET /api/appointments/my
// @access  Private (Customer only)
export const getMyAppointments = async (req, res, next) => {
  try {
    const { status, paymentStatus } = req.query;

    const query = { customerId: req.user._id };

    if (status && status !== 'all') {
      query.status = status;
    }

    if (paymentStatus && paymentStatus !== 'all') {
      query.paymentStatus = paymentStatus;
    }

    const appointments = await Appointment.find(query)
      .populate('serviceId', 'serviceName category image duration price')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: appointments.length,
      data: appointments
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all appointments (Admin)
// @route   GET /api/appointments
// @access  Private (Admin only)
export const getAllAppointments = async (req, res, next) => {
  try {
    const { status, paymentStatus, search } = req.query;

    const query = {};

    if (status && status !== 'all') {
      query.status = status;
    }

    if (paymentStatus && paymentStatus !== 'all') {
      query.paymentStatus = paymentStatus;
    }

    const appointments = await Appointment.find(query)
      .populate('serviceId', 'serviceName category image duration price')
      .populate('customerId', 'name email image phone')
      .sort({ createdAt: -1 });

    // Optional in-memory search filter by customer name or service name
    let filtered = appointments;
    if (search && search.trim() !== '') {
      const q = search.trim().toLowerCase();
      filtered = appointments.filter((app) => {
        const custName = app.customerId?.name?.toLowerCase() || '';
        const custEmail = app.customerId?.email?.toLowerCase() || '';
        const servName = app.serviceId?.serviceName?.toLowerCase() || '';
        return custName.includes(q) || custEmail.includes(q) || servName.includes(q);
      });
    }

    res.status(200).json({
      success: true,
      count: filtered.length,
      data: filtered
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single appointment details
// @route   GET /api/appointments/:id
// @access  Private (Customer owner or Admin)
export const getAppointmentById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const appointment = await Appointment.findById(id)
      .populate('serviceId', 'serviceName category image duration price description')
      .populate('customerId', 'name email image phone');

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.'
      });
    }

    // Role check: Only the owner customer or an admin can access
    const isOwner = appointment.customerId._id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized. You cannot view another customer’s appointment.'
      });
    }

    res.status(200).json({
      success: true,
      data: appointment
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel appointment request
// @route   PATCH /api/appointments/:id/cancel
// @access  Private (Customer can cancel own pending; Admin can cancel pending or confirmed)
export const cancelAppointment = async (req, res, next) => {
  try {
    const { id } = req.params;

    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.'
      });
    }

    const isOwner = appointment.customerId.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Unauthorized to cancel this appointment.'
      });
    }

    // Customer rules:
    // "Customers cannot cancel an already confirmed or cancelled appointment."
    if (!isAdmin) {
      if (appointment.status !== 'pending') {
        return res.status(400).json({
          success: false,
          message: `Cannot cancel an appointment that is already ${appointment.status}. Contact salon admin.`
        });
      }
    } else {
      // Admin rules:
      // "Cancel pending or confirmed appointments"
      if (appointment.status === 'cancelled') {
        return res.status(400).json({
          success: false,
          message: 'This appointment is already cancelled.'
        });
      }
    }

    appointment.status = 'cancelled';
    await appointment.save();

    res.status(200).json({
      success: true,
      message: 'Appointment cancelled successfully.',
      data: appointment
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Confirm pending appointment
// @route   PATCH /api/appointments/:id/confirm
// @access  Private (Admin only)
export const confirmAppointment = async (req, res, next) => {
  try {
    const { id } = req.params;

    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.'
      });
    }

    // Rules: "Only pending appointments can be confirmed."
    if (appointment.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: `Only pending appointments can be confirmed. Current status: ${appointment.status}.`
      });
    }

    appointment.status = 'confirmed';
    await appointment.save();

    res.status(200).json({
      success: true,
      message: 'Appointment confirmed successfully!',
      data: appointment
    });
  } catch (error) {
    next(error);
  }
};
