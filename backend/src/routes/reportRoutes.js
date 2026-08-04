import { Router } from 'express';
import { generateReport, previewReport } from '../controllers/reportController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth, requireRole());

router.get('/:type/preview', previewReport);
router.get('/:type', generateReport);

export default router;
