import mongoose from 'mongoose';
const { Schema } = mongoose;

const cartSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
  quantity: { type: Number, default: 1, min: 1 },
}, { timestamps: true });

cartSchema.index({ userId: 1, productId: 1 }, { unique: true });

export default mongoose.model('Cart', cartSchema);
