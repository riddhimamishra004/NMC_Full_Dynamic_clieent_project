import { Router } from 'express';
import { uploadSingle, uploadMultiple } from '../controllers/uploadController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { upload } from '../utils/multer.js';

const router = Router();
router.use(requireAuth, requireRole());

router.post('/single', upload.single('image'), uploadSingle);
router.post('/multiple', upload.array('images', 10), uploadMultiple);

export default router;
