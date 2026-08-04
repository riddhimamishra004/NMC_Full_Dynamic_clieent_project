import mongoose from 'mongoose';
const { Schema } = mongoose;

const walletSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  walletType: { type: String, enum: ['bv', 'income'], required: true },
  balance: { type: Number, default: 0 },
}, { timestamps: true });

walletSchema.index({ userId: 1, walletType: 1 }, { unique: true });

export default mongoose.model('Wallet', walletSchema);
