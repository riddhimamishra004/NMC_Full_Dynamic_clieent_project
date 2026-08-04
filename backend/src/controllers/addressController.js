import { Address } from '../models/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// GET /api/addresses
export const listAddresses = asyncHandler(async (req, res) => {
  const addresses = await Address.find({ userId: req.user.id }).sort({ isDefault: -1, createdAt: -1 });
  res.json({ addresses });
});

// POST /api/addresses
export const createAddress = asyncHandler(async (req, res) => {
  const { label, name, mobile, line, city, state, pincode, isDefault } = req.body;
  if (!name || !mobile || !line || !city || !pincode) {
    return res.status(400).json({ message: 'Name, mobile, address line, city and pincode are required' });
  }

  if (isDefault) {
    await Address.updateMany({ userId: req.user.id }, { isDefault: false });
  }

  const count = await Address.countDocuments({ userId: req.user.id });
  const address = await Address.create({
    userId: req.user.id, label, name, mobile, line, city, state, pincode,
    isDefault: isDefault || count === 0, // first address is default automatically
  });
  res.status(201).json(address);
});

// PUT /api/addresses/:id
export const updateAddress = asyncHandler(async (req, res) => {
  const address = await Address.findOne({ _id: req.params.id, userId: req.user.id });
  if (!address) return res.status(404).json({ message: 'Address not found' });

  const { label, name, mobile, line, city, state, pincode, isDefault } = req.body;
  if (isDefault) {
    await Address.updateMany({ userId: req.user.id }, { isDefault: false });
  }
  Object.assign(address, {
    ...(label !== undefined && { label }),
    ...(name !== undefined && { name }),
    ...(mobile !== undefined && { mobile }),
    ...(line !== undefined && { line }),
    ...(city !== undefined && { city }),
    ...(state !== undefined && { state }),
    ...(pincode !== undefined && { pincode }),
    ...(isDefault !== undefined && { isDefault }),
  });
  await address.save();
  res.json(address);
});

// DELETE /api/addresses/:id
export const deleteAddress = asyncHandler(async (req, res) => {
  const address = await Address.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
  if (!address) return res.status(404).json({ message: 'Address not found' });

  // If the deleted address was the default, promote the most recent remaining one.
  if (address.isDefault) {
    const next = await Address.findOne({ userId: req.user.id }).sort({ createdAt: -1 });
    if (next) { next.isDefault = true; await next.save(); }
  }
  res.json({ message: 'Address deleted' });
});

// PATCH /api/addresses/:id/default
export const setDefaultAddress = asyncHandler(async (req, res) => {
  const address = await Address.findOne({ _id: req.params.id, userId: req.user.id });
  if (!address) return res.status(404).json({ message: 'Address not found' });

  await Address.updateMany({ userId: req.user.id }, { isDefault: false });
  address.isDefault = true;
  await address.save();
  res.json(address);
});
