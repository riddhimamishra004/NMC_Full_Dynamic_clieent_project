import { Router } from 'express';
import {
  adminListProducts, adminGetProduct, adminCreateProduct,
  adminUpdateProduct, adminDeleteProduct, adminBulkDeleteProducts, adminBulkStatusProducts,
} from '../controllers/productController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth, requireRole());

router.get('/', adminListProducts);
router.get('/:id', adminGetProduct);
router.post('/', adminCreateProduct);
router.post('/bulk-delete', adminBulkDeleteProducts);
router.post('/bulk-status', adminBulkStatusProducts);
router.put('/:id', adminUpdateProduct);
router.delete('/:id', adminDeleteProduct);

export default router;
