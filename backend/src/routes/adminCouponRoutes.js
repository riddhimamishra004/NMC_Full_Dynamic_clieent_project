import { Router } from 'express';
import {
  adminListCoupons, adminCreateCoupon, adminUpdateCoupon, adminDeleteCoupon,
} from '../controllers/couponController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth, requireRole());

router.get('/', adminListCoupons);
router.post('/', adminCreateCoupon);
router.put('/:id', adminUpdateCoupon);
router.delete('/:id', adminDeleteCoupon);

export default router;
