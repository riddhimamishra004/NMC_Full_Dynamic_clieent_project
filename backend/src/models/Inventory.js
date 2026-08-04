import mongoose from 'mongoose';
const { Schema } = mongoose;

export const Franchise = mongoose.model('Franchise', new Schema({
  name: { type: String, required: true },
  ownerName: String,
  region: String,
  pincode: String,
  contact: String,
  kycStatus: { type: String, enum: ['pending', 'verified', 'rejected'], default: 'pending' },
}, { timestamps: true }));

export const Warehouse = mongoose.model('Warehouse', new Schema({
  name: { type: String, required: true },
  location: String,
}));

const stockLevelSchema = new Schema({
  productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
  warehouseId: { type: Schema.Types.ObjectId, ref: 'Warehouse', default: null },
  franchiseId: { type: Schema.Types.ObjectId, ref: 'Franchise', default: null },
  currentQty: { type: Number, default: 0 },
  reservedQty: { type: Number, default: 0 },
  reorderLevel: { type: Number, default: 10 },
});
stockLevelSchema.index({ productId: 1, warehouseId: 1, franchiseId: 1 }, { unique: true });
export const StockLevel = mongoose.model('StockLevel', stockLevelSchema);

export const StockLedger = mongoose.model('StockLedger', new Schema({
  productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
  warehouseId: { type: Schema.Types.ObjectId, ref: 'Warehouse', default: null },
  franchiseId: { type: Schema.Types.ObjectId, ref: 'Franchise', default: null },
  changeQty: { type: Number, required: true },
  type: { type: String, enum: ['in', 'out', 'transfer'], required: true },
  referenceId: { type: Schema.Types.ObjectId, default: null },
}, { timestamps: true }));
