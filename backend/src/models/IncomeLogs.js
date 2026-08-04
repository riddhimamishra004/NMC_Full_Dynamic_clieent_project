import mongoose from 'mongoose';
const { Schema } = mongoose;

export const BvTransaction = mongoose.model('BvTransaction', new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  source: { type: String, enum: ['joining', 'purchase'], required: true },
  bvAmount: { type: Number, required: true },
}, { timestamps: true }));

export const MatchingIncomeLog = mongoose.model('MatchingIncomeLog', new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  matchedBv: { type: Number, required: true },
  incomeAmount: { type: Number, required: true },
  weekCycleId: { type: String, required: true },
}, { timestamps: true }));

export const LevelSponsorIncomeLog = mongoose.model('LevelSponsorIncomeLog', new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  fromUserId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  levelNumber: { type: Number, required: true },
  incomeAmount: { type: Number, required: true },
  weekCycleId: { type: String, required: true },
}, { timestamps: true }));

export const LeaderPerformanceLog = mongoose.model('LeaderPerformanceLog', new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  rankId: { type: Schema.Types.ObjectId, ref: 'LeaderRank', required: true },
  incomeAmount: { type: Number, required: true },
  weekCycleId: { type: String, required: true },
}, { timestamps: true }));

export const RewardLog = mongoose.model('RewardLog', new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  rankId: { type: Schema.Types.ObjectId, ref: 'RewardRank', required: true },
  creditedAt: { type: Date, default: Date.now },
}));

export const WithdrawalRequest = mongoose.model('WithdrawalRequest', new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  amount: { type: Number, required: true },
  tdsDeducted: { type: Number, default: 0 },
  status: { type: String, enum: ['pending', 'approved', 'rejected', 'paid'], default: 'pending' },
  requestedAt: { type: Date, default: Date.now },
  processedAt: Date,
}));
