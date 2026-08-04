import { Router } from 'express';
import { getWallets, getBvHistory, getIncomeHistory, requestWithdrawal } from '../controllers/walletController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);
router.get('/', getWallets);
router.get('/bv-history', getBvHistory);
router.get('/income-history', getIncomeHistory);
router.post('/withdraw', requestWithdrawal);

export default router;
