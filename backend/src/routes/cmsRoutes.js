import { Router } from 'express';
import { getAbout, updateAbout, getSettings, updateSettings, updateSeo } from '../controllers/cmsController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth, requireRole());

router.get('/about', getAbout);
router.put('/about', updateAbout);

router.get('/settings', getSettings);
router.put('/settings', updateSettings);
router.put('/settings/seo', updateSeo);

export default router;
