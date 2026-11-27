import express from 'express';
import {
  createCheckoutSession,
  handleStripeWebhook,
  verifySession,
  getAllTransactions
} from '../controllers/paymentController.js';
import { authenticate } from '../middlewares/auth.js';
import { requireAdmin, requireCustomer } from '../middlewares/role.js';

const router = express.Router();

// Stripe Checkout Session creation (Customer only)
router.post('/create-checkout-session', authenticate, requireCustomer, createCheckoutSession);

// Stripe Webhook (Handled at raw level in app.js or here)
router.post('/webhook', handleStripeWebhook);

// Session verification (Fallback for testing / client confirmation)
router.get('/verify-session/:sessionId', authenticate, verifySession);

// Transactions log (Admin only)
router.get('/transactions', authenticate, requireAdmin, getAllTransactions);

export default router;
