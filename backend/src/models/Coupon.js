import mongoose from 'mongoose';
const { Schema } = mongoose;

const couponSchema = new Schema({
  code: { type: String, required: true, unique: true, uppercase: true, trim: true },
  type: { type: String, enum: ['percentage', 'flat'], default: 'percentage' },
  value: { type: Number, required: true }, // percentage (0-100) or flat rupee amount
  minOrderValue: { type: Number, default: 0 },
  maxDiscount: { type: Number, default: null }, // caps percentage discounts
  usageLimit: { type: Number, default: null }, // null = unlimited
  usedCount: { type: Number, default: 0 },
  expiresAt: { type: Date, default: null },
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },
}, { timestamps: true });

export default mongoose.model('Coupon', couponSchema);
