import express from 'express';
import {
  createAppointment,
  getMyAppointments,
  getAllAppointments,
  getAppointmentById,
  cancelAppointment,
  confirmAppointment
} from '../controllers/appointmentController.js';
import { authenticate } from '../middlewares/auth.js';
import { requireAdmin, requireCustomer } from '../middlewares/role.js';

const router = express.Router();

// Customer only - create appointment
router.post('/', authenticate, requireCustomer, createAppointment);

// Customer only - get own appointments
router.get('/my', authenticate, requireCustomer, getMyAppointments);

// Admin only - get all appointments
router.get('/', authenticate, requireAdmin, getAllAppointments);

// Single appointment details (Owner or Admin)
router.get('/:id', authenticate, getAppointmentById);

// Cancel appointment (Customer can cancel pending own; Admin can cancel pending or confirmed)
router.patch('/:id/cancel', authenticate, cancelAppointment);

// Admin only - confirm pending appointment
router.patch('/:id/confirm', authenticate, requireAdmin, confirmAppointment);

export default router;
