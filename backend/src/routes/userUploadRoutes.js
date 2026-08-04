import { Router } from 'express';
import { uploadSingle } from '../controllers/uploadController.js';
import { requireAuth } from '../middleware/auth.js';
import { upload } from '../utils/multer.js';

const router = Router();
router.use(requireAuth);
router.post('/avatar', upload.single('image'), uploadSingle);

export default router;
