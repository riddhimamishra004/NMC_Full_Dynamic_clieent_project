import mongoose from 'mongoose';
const { Schema } = mongoose;

export const Package = mongoose.model('Package', new Schema({
  name: { type: String, required: true },
  requiredBv: { type: Number, required: true },
  weeklyCapping: { type: Number, required: true },
  price: { type: Number, required: true },
  isActive: { type: Boolean, default: true },
}));

export const LevelSponsorSetting = mongoose.model('LevelSponsorSetting', new Schema({
  levelNumber: { type: Number, required: true },
  levelName: { type: String, required: true },
  percentage: { type: Number, required: true },
}));

export const LeaderRank = mongoose.model('LeaderRank', new Schema({
  rankName: { type: String, required: true },
  leftRatio: { type: Number, required: true },
  rightRatio: { type: Number, required: true },
  prizeAmount: { type: Number, required: true },
  sortOrder: { type: Number, default: 0 },
}));

export const RewardRank = mongoose.model('RewardRank', new Schema({
  rankName: { type: String, required: true },
  matchingThreshold: { type: Number, required: true },
  rewardAmount: { type: Number, default: 0 },
  extraDescription: String,
}));

// Singleton document (key: 'default') for the scalar MLM settings that don't
// belong in their own collection (referral %, matching commission %, wallet rules).
export const MlmConfig = mongoose.model('MlmConfig', new Schema({
  key: { type: String, default: 'default', unique: true },
  referralIncomePercent: { type: Number, default: 10 },
  matchingCommissionPercent: { type: Number, default: 10 },
  bvToInr: { type: Number, default: 9 },
  wallet: {
    minWithdrawal: { type: Number, default: 500 },
    tdsPercent: { type: Number, default: 5 },
    adminChargePercent: { type: Number, default: 5 },
  },
}));
