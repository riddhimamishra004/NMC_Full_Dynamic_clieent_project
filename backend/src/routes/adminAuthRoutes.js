import { Router } from 'express';
import {
  login, forgotPassword, resetPassword, changePassword, me, updateProfile, logout,
} from '../controllers/adminAuthController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);

router.use(requireAuth, requireRole());
router.get('/me', me);
router.put('/profile', updateProfile);
router.post('/change-password', changePassword);
router.post('/logout', logout);

export default router;
