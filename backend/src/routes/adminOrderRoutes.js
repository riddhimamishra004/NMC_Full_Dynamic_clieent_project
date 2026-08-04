import { Router } from 'express';
import { adminListOrders, adminGetOrder, adminGetInvoice, updateOrderStatus } from '../controllers/orderController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth, requireRole());

router.get('/', adminListOrders);
router.get('/:id', adminGetOrder);
router.get('/:id/invoice', adminGetInvoice);
router.patch('/:id/status', updateOrderStatus);

export default router;
