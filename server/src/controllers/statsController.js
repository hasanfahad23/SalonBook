import { User } from '../models/User.js';
import { Service } from '../models/Service.js';
import { Appointment } from '../models/Appointment.js';
import { Transaction } from '../models/Transaction.js';

// @desc    Get Customer Dashboard Statistics
// @route   GET /api/stats/customer
// @access  Private (Customer only)
export const getCustomerStats = async (req, res, next) => {
  try {
    const customerId = req.user._id;

    const [totalRequests, pending, confirmed, cancelled, paidAppointments] = await Promise.all([
      Appointment.countDocuments({ customerId }),
      Appointment.countDocuments({ customerId, status: 'pending' }),
      Appointment.countDocuments({ customerId, status: 'confirmed' }),
      Appointment.countDocuments({ customerId, status: 'cancelled' }),
      Appointment.countDocuments({ customerId, paymentStatus: 'paid' })
    ]);

    // Calculate total spent
    const transactions = await Transaction.find({ customerId, status: 'paid' });
    const totalSpent = transactions.reduce((acc, curr) => acc + (curr.amount || 0), 0);

    res.status(200).json({
      success: true,
      data: {
        totalRequests,
        pending,
        confirmed,
        cancelled,
        paidAppointments,
        totalSpent
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get Admin Dashboard Statistics
// @route   GET /api/stats/admin
// @access  Private (Admin only)
export const getAdminStats = async (req, res, next) => {
  try {
    const [
      totalCustomers,
      totalActiveServices,
      totalServices,
      totalAppointmentRequests,
      pendingAppointments,
      confirmedAppointments,
      cancelledAppointments,
      transactions
    ] = await Promise.all([
      User.countDocuments({ role: 'customer' }),
      Service.countDocuments({ status: 'active' }),
      Service.countDocuments(),
      Appointment.countDocuments(),
      Appointment.countDocuments({ status: 'pending' }),
      Appointment.countDocuments({ status: 'confirmed' }),
      Appointment.countDocuments({ status: 'cancelled' }),
      Transaction.find({ status: 'paid' })
    ]);

    const totalSuccessfulPayments = transactions.length;
    const totalRevenue = transactions.reduce((acc, curr) => acc + (curr.amount || 0), 0);

    res.status(200).json({
      success: true,
      data: {
        totalCustomers,
        totalActiveServices,
        totalServices,
        totalAppointmentRequests,
        pendingAppointments,
        confirmedAppointments,
        cancelledAppointments,
        totalSuccessfulPayments,
        totalRevenue
      }
    });
  } catch (error) {
    next(error);
  }
};
