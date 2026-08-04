import mongoose from 'mongoose';

const { Schema } = mongoose;

const userSchema = new Schema({
  name: { type: String, required: true, trim: true },
  mobile: { type: String, required: true, unique: true, index: true },
  email: { type: String, trim: true },
  passwordHash: { type: String, required: true },
  referralCode: { type: String, unique: true, sparse: true },
  role: {
    type: String,
    enum: ['customer', 'distributor', 'franchise', 'admin', 'superadmin', 'editor'],
    default: 'customer',
  },
  avatar: String,
  resetPasswordToken: String,
  resetPasswordExpires: Date,

  // Sponsor / upline (referral relationship — who invited whom)
  sponsorId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  placementSide: { type: String, enum: ['left', 'right', null], default: null },

  // Binary tree placement (actual tree position — may differ from sponsor due to spillover)
  parentId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  position: { type: String, enum: ['left', 'right', null], default: null },
  leftChildId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  rightChildId: { type: Schema.Types.ObjectId, ref: 'User', default: null },

  status: { type: String, enum: ['inactive', 'active'], default: 'inactive' },
  packageId: { type: Schema.Types.ObjectId, ref: 'Package', default: null },
  kycStatus: { type: String, enum: ['pending', 'submitted', 'verified', 'rejected'], default: 'pending' },

  leftLegBv: { type: Number, default: 0 },
  rightLegBv: { type: Number, default: 0 },
  leftCarryForward: { type: Number, default: 0 },
  rightCarryForward: { type: Number, default: 0 },

  totalLifetimeMatchings: { type: Number, default: 0 },
  currentRewardRankId: { type: Schema.Types.ObjectId, ref: 'RewardRank', default: null },
  currentLeaderRankId: { type: Schema.Types.ObjectId, ref: 'LeaderRank', default: null },

  kyc: {
    aadharNumber: String,
    aadharDocUrl: String,
    panNumber: String,
    panDocUrl: String,
    bankAccountNumber: String,
    bankIfsc: String,
    bankHolderName: String,
  },
}, { timestamps: true });

export default mongoose.model('User', userSchema);
