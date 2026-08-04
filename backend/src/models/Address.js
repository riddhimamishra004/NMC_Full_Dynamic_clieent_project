import mongoose from 'mongoose';
const { Schema } = mongoose;

const addressSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  label: { type: String, default: 'Home' }, // Home / Work / Other
  name: { type: String, required: true },
  mobile: { type: String, required: true },
  line: { type: String, required: true },
  city: { type: String, required: true },
  state: String,
  pincode: { type: String, required: true },
  isDefault: { type: Boolean, default: false },
}, { timestamps: true });

export default mongoose.model('Address', addressSchema);
