import express from 'express';
import { getCustomerStats, getAdminStats } from '../controllers/statsController.js';
import { authenticate } from '../middlewares/auth.js';
import { requireAdmin, requireCustomer } from '../middlewares/role.js';

const router = express.Router();

router.get('/customer', authenticate, requireCustomer, getCustomerStats);
router.get('/admin', authenticate, requireAdmin, getAdminStats);

export default router;
