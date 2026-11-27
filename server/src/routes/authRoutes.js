import express from 'express';
import {
  register,
  login,
  googleAuth,
  getMe,
  updateProfile
} from '../controllers/authController.js';
import { authenticate } from '../middlewares/auth.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/google', googleAuth);
router.get('/me', authenticate, getMe);
router.put('/profile', authenticate, updateProfile);

export default router;
