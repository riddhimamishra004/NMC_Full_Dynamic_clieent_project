import { Router } from 'express';
import {
  createFranchise, listFranchises, getFranchiseStock,
  getFranchiseOrders, requestStockTransfer,
} from '../controllers/franchiseController.js';
import { requireAuth, requireAdmin, requireFranchise } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

router.post('/', requireAdmin, createFranchise);
router.get('/', requireAdmin, listFranchises);
router.get('/:id/stock', requireFranchise, getFranchiseStock);
router.get('/:id/orders', requireFranchise, getFranchiseOrders);
router.post('/:id/transfer', requireFranchise, requestStockTransfer);

export default router;
