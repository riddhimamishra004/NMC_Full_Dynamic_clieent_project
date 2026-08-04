import { Router } from 'express';
import { getMyTree, getDashboardSummary } from '../controllers/treeController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);
router.get('/', getMyTree);
router.get('/dashboard-summary', getDashboardSummary);

export default router;
