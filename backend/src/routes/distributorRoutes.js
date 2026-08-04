import { Router } from 'express';
import {
  listDistributors, getDistributor, updateKycStatus, updateDistributorStatus,
} from '../controllers/distributorController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth, requireRole());

router.get('/', listDistributors);
router.get('/:id', getDistributor);
router.patch('/:id/kyc', updateKycStatus);
router.patch('/:id/status', updateDistributorStatus);

export default router;
