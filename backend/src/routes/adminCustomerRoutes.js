import { Router } from 'express';
import { listCustomers, getCustomer, updateCustomerStatus } from '../controllers/customerController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth, requireRole());

router.get('/', listCustomers);
router.get('/:id', getCustomer);
router.patch('/:id/status', updateCustomerStatus);

export default router;
