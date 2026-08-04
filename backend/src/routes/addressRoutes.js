import { Router } from 'express';
import {
  listAddresses, createAddress, updateAddress, deleteAddress, setDefaultAddress,
} from '../controllers/addressController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);
router.get('/', listAddresses);
router.post('/', createAddress);
router.put('/:id', updateAddress);
router.delete('/:id', deleteAddress);
router.patch('/:id/default', setDefaultAddress);

export default router;
