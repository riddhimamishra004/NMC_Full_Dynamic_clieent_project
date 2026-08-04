import { Router } from 'express';
import { listProducts, getProduct, listCategories } from '../controllers/productController.js';
import { listProductReviews, submitProductReview } from '../controllers/reviewController.js';
import { optionalAuth } from '../middleware/auth.js';

const router = Router();
router.get('/', listProducts);
router.get('/categories', listCategories);
router.get('/:id/reviews', listProductReviews);
router.post('/:id/reviews', optionalAuth, submitProductReview);
router.get('/:id', getProduct);

export default router;
