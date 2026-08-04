import { Router } from 'express';
import {
  getStats, getRevenueChart, getLatestOrders, getLowStock, getRecentActivity,
} from '../controllers/dashboardController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth, requireRole());

router.get('/stats', getStats);
router.get('/revenue-chart', getRevenueChart);
router.get('/latest-orders', getLatestOrders);
router.get('/low-stock', getLowStock);
router.get('/recent-activity', getRecentActivity);

export default router;
