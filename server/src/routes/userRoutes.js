import express from 'express';
import {
  getAllUsers,
  getUserById,
  blockUser,
  unblockUser
} from '../controllers/userController.js';
import { authenticate } from '../middlewares/auth.js';
import { requireAdmin } from '../middlewares/role.js';

const router = express.Router();

// All routes require Admin role
router.use(authenticate, requireAdmin);

router.get('/', getAllUsers);
router.get('/:id', getUserById);
router.patch('/:id/block', blockUser);
router.patch('/:id/unblock', unblockUser);

export default router;
