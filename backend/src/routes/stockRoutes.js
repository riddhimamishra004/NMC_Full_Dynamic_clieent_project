import { Router } from 'express';
import { stockIn, lowStockAlerts, stockLedger, listWarehouses } from '../controllers/stockController.js';
import { requireAuth, requireFranchise } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth, requireFranchise);

router.post('/in', stockIn);
router.get('/alerts', lowStockAlerts);
router.get('/ledger/:productId', stockLedger);
router.get('/warehouses', listWarehouses);

export default router;
