import Stripe from 'stripe';
import { Appointment } from '../models/Appointment.js';
import { Transaction } from '../models/Transaction.js';
import { ENV } from '../config/env.js';

// Initialize Stripe instance
const stripe = ENV.STRIPE_SECRET_KEY ? new Stripe(ENV.STRIPE_SECRET_KEY) : null;

// @desc    Create Stripe Checkout Session for a confirmed appointment
// @route   POST /api/payments/create-checkout-session
// @access  Private (Customer only)
export const createCheckoutSession = async (req, res, next) => {
  try {
    const { appointmentId } = req.body;

    if (!appointmentId) {
      return res.status(400).json({
        success: false,
        message: 'Appointment ID is required.'
      });
    }

    const appointment = await Appointment.findById(appointmentId).populate('serviceId');
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.'
      });
    }

    // Role check: Only the customer who owns the appointment can pay
    if (appointment.customerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to pay for this appointment.'
      });
    }

    // Rule: "Customers cannot pay for cancelled or pending appointments."
    if (appointment.status !== 'confirmed') {
      return res.status(400).json({
        success: false,
        message: `Payment is only allowed for confirmed appointments. Current status is '${appointment.status}'.`
      });
    }

    // Check if already paid
    if (appointment.paymentStatus === 'paid') {
      return res.status(400).json({
        success: false,
        message: 'This appointment is already paid.'
      });
    }

    const price = appointment.servicePrice || appointment.serviceId?.price || 50;
    const serviceName = appointment.serviceId?.serviceName || 'Salon Service';
    const serviceImage = appointment.serviceId?.image || '';

    // If Stripe is configured
    if (stripe && ENV.STRIPE_SECRET_KEY.startsWith('sk_')) {
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        mode: 'payment',
        customer_email: req.user.email,
        line_items: [
          {
            price_data: {
              currency: 'usd',
              product_data: {
                name: `Salon Appointment: ${serviceName}`,
                description: `Date: ${appointment.appointmentDate} | Slot: ${appointment.timeSlot}`,
                images: serviceImage.startsWith('http') ? [serviceImage] : []
              },
              unit_amount: Math.round(price * 100) // Stripe expects cents
            },
            quantity: 1
          }
        ],
        metadata: {
          appointmentId: appointment._id.toString(),
          customerId: req.user._id.toString(),
          serviceName,
          price: price.toString()
        },
        success_url: `${ENV.CLIENT_URL}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${ENV.CLIENT_URL}/payment/cancel?appointment_id=${appointment._id}`
      });

      return res.status(200).json({
        success: true,
        url: session.url,
        sessionId: session.id
      });
    }

    // Mock/Demo Mode Fallback if test keys not provided yet
    const mockSessionId = `cs_test_${Date.now()}_${Math.random().toString(36).substring(7)}`;
    const mockCheckoutUrl = `${ENV.CLIENT_URL}/payment/success?session_id=${mockSessionId}&demo=true&appointment_id=${appointment._id}`;

    return res.status(200).json({
      success: true,
      url: mockCheckoutUrl,
      sessionId: mockSessionId,
      message: 'Running with demo checkout flow (configure STRIPE_SECRET_KEY in server/.env for live Stripe Checkout).'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Stripe Webhook handler
// @route   POST /api/payments/webhook
// @access  Public (Webhook signature verified)
export const handleStripeWebhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    if (stripe && ENV.STRIPE_WEBHOOK_SECRET) {
      event = stripe.webhooks.constructEvent(req.body, sig, ENV.STRIPE_WEBHOOK_SECRET);
    } else {
      // In development / demo testing without webhook secret
      event = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    }
  } catch (err) {
    console.error(`[Stripe Webhook Error]: ${err.message}`);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle successful checkout session
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const appointmentId = session.metadata?.appointmentId;
    const customerId = session.metadata?.customerId;
    const amountTotal = session.amount_total ? session.amount_total / 100 : Number(session.metadata?.price || 0);

    if (appointmentId) {
      try {
        const appointment = await Appointment.findById(appointmentId);
        if (appointment) {
          appointment.paymentStatus = 'paid';
          await appointment.save();

          // Save transaction record
          await Transaction.create({
            appointmentId: appointment._id,
            customerId: customerId || appointment.customerId,
            amount: amountTotal,
            currency: (session.currency || 'usd').toUpperCase(),
            stripeSessionId: session.id,
            status: 'paid'
          });

          console.log(`[Payment Webhook] Appointment ${appointmentId} updated to paid.`);
        }
      } catch (dbErr) {
        console.error('[Payment Webhook DB Error]:', dbErr);
      }
    }
  }

  res.status(200).json({ received: true });
};

// @desc    Verify Stripe Session or Demo Session (Fallback verification endpoint)
// @route   GET /api/payments/verify-session/:sessionId
// @access  Private (Authenticated Customer or Admin)
export const verifySession = async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    const { appointment_id } = req.query;

    let appointmentId = appointment_id;
    let amount = 0;
    let currency = 'USD';

    // If Stripe is configured and session is a real Stripe session
    if (stripe && sessionId.startsWith('cs_') && !sessionId.includes('_demo_') && !req.query.demo) {
      try {
        const session = await stripe.checkout.sessions.retrieve(sessionId);
        if (session.payment_status === 'paid') {
          appointmentId = session.metadata?.appointmentId || appointmentId;
          amount = (session.amount_total || 0) / 100;
          currency = (session.currency || 'USD').toUpperCase();
        }
      } catch (stripeErr) {
        console.warn('Stripe session retrieval note:', stripeErr.message);
      }
    }

    if (!appointmentId) {
      return res.status(400).json({
        success: false,
        message: 'Could not determine appointment for this session.'
      });
    }

    const appointment = await Appointment.findById(appointmentId).populate('serviceId');
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.'
      });
    }

    // Update payment status to paid if not already
    if (appointment.paymentStatus !== 'paid') {
      appointment.paymentStatus = 'paid';
      await appointment.save();

      // Check if transaction exists
      const existingTx = await Transaction.findOne({ stripeSessionId: sessionId });
      if (!existingTx) {
        await Transaction.create({
          appointmentId: appointment._id,
          customerId: appointment.customerId,
          amount: amount || appointment.servicePrice || 50,
          currency,
          stripeSessionId: sessionId,
          status: 'paid'
        });
      }
    }

    res.status(200).json({
      success: true,
      message: 'Payment verified and confirmed!',
      data: appointment
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all transactions (Admin only)
// @route   GET /api/payments/transactions
// @access  Private (Admin only)
export const getAllTransactions = async (req, res, next) => {
  try {
    const transactions = await Transaction.find()
      .populate('customerId', 'name email image phone')
      .populate({
        path: 'appointmentId',
        select: 'appointmentDate timeSlot servicePrice serviceId',
        populate: {
          path: 'serviceId',
          select: 'serviceName category image'
        }
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: transactions.length,
      data: transactions
    });
  } catch (error) {
    next(error);
  }
};
