import { Router } from 'express';
import { placeOrder, myOrders, getOrder, updateOrderStatus, cancelOrder, myInvoice } from '../controllers/orderController.js';
import { requireAuth, requireFranchise } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);
router.post('/', placeOrder);
router.get('/', myOrders);
router.get('/:id', getOrder);
router.get('/:id/invoice', myInvoice);
router.patch('/:id/cancel', cancelOrder);
router.patch('/:id/status', requireFranchise, updateOrderStatus);

export default router;
