import express from 'express';
import {
  getAllServices,
  getServiceById,
  getCategories,
  createService,
  updateService,
  deleteService,
  toggleServiceStatus
} from '../controllers/serviceController.js';
import { authenticate } from '../middlewares/auth.js';
import { requireAdmin } from '../middlewares/role.js';

const router = express.Router();

// Optional auth helper to let admin see inactive services on GET
const optionalAuth = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authenticate(req, res, next);
  }
  next();
};

router.get('/categories', getCategories);
router.get('/', optionalAuth, getAllServices);
router.get('/:id', getServiceById);

// Admin-only endpoints
router.post('/', authenticate, requireAdmin, createService);
router.put('/:id', authenticate, requireAdmin, updateService);
router.delete('/:id', authenticate, requireAdmin, deleteService);
router.patch('/:id/status', authenticate, requireAdmin, toggleServiceStatus);

export default router;
