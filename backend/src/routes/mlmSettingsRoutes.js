import { Router } from 'express';
import { getMlmConfig, updateMlmConfig } from '../controllers/mlmSettingsController.js';
import { crudRouter } from '../utils/crudFactory.js';
import { Package, LevelSponsorSetting, LeaderRank, RewardRank } from '../models/index.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth, requireRole());

router.get('/config', getMlmConfig);
router.put('/config', updateMlmConfig);

router.use('/packages', crudRouter(Package, { searchFields: ['name'] }));
router.use('/level-income', crudRouter(LevelSponsorSetting, { searchFields: ['levelName'], defaultSort: 'levelNumber' }));
router.use('/leader-ranks', crudRouter(LeaderRank, { searchFields: ['rankName'], defaultSort: 'sortOrder' }));
router.use('/reward-ranks', crudRouter(RewardRank, { searchFields: ['rankName'] }));

export default router;
