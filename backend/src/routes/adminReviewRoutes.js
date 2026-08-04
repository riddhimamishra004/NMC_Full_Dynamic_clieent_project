import { Router } from 'express';
import {
  adminListReviews, adminApproveReview, adminRejectReview, adminDeleteReview,
} from '../controllers/reviewController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth, requireRole());

router.get('/', adminListReviews);
router.patch('/:id/approve', adminApproveReview);
router.patch('/:id/reject', adminRejectReview);
router.delete('/:id', adminDeleteReview);

export default router;
