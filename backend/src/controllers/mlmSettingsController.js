import { MlmConfig } from '../models/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// GET /api/admin/mlm-settings
export const getMlmConfig = asyncHandler(async (req, res) => {
  let doc = await MlmConfig.findOne({ key: 'default' });
  if (!doc) doc = await MlmConfig.create({ key: 'default' });
  res.json(doc);
});

// PUT /api/admin/mlm-settings
// Body: { referralIncomePercent, matchingCommissionPercent, bvToInr, wallet: { minWithdrawal, tdsPercent, adminChargePercent } }
export const updateMlmConfig = asyncHandler(async (req, res) => {
  const updates = { ...req.body };
  delete updates.key;
  const doc = await MlmConfig.findOneAndUpdate({ key: 'default' }, updates, {
    new: true,
    upsert: true,
    runValidators: true,
  });
  res.json(doc);
});
