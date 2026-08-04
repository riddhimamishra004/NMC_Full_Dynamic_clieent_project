import { Coupon } from '../models/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// POST /api/coupons/apply  { code, subtotal }
export const applyCoupon = asyncHandler(async (req, res) => {
  const { code, subtotal = 0 } = req.body;
  if (!code) return res.status(400).json({ message: 'Coupon code is required' });

  const coupon = await Coupon.findOne({ code: String(code).trim().toUpperCase() });
  if (!coupon || coupon.status !== 'active') {
    return res.status(404).json({ message: 'Invalid coupon code' });
  }
  if (coupon.expiresAt && coupon.expiresAt < new Date()) {
    return res.status(400).json({ message: 'This coupon has expired' });
  }
  if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
    return res.status(400).json({ message: 'This coupon has reached its usage limit' });
  }
  if (subtotal < coupon.minOrderValue) {
    return res.status(400).json({ message: `Minimum order value ₹${coupon.minOrderValue} required for this coupon` });
  }

  let discount = coupon.type === 'percentage' ? Math.round((subtotal * coupon.value) / 100) : coupon.value;
  if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
  discount = Math.min(discount, subtotal);

  res.json({
    valid: true,
    code: coupon.code,
    type: coupon.type,
    value: coupon.value,
    discountAmount: discount,
    message: `Coupon applied! You saved ₹${discount}`,
  });
});

// ---------------- Admin ----------------

export const adminListCoupons = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, search = '' } = req.query;
  const query = search ? { code: { $regex: search, $options: 'i' } } : {};
  const pageNum = Math.max(Number(page) || 1, 1);
  const limitNum = Math.min(Number(limit) || 20, 100);

  const [items, total] = await Promise.all([
    Coupon.find(query).sort({ createdAt: -1 }).skip((pageNum - 1) * limitNum).limit(limitNum),
    Coupon.countDocuments(query),
  ]);
  res.json({ items, total, page: pageNum, pages: Math.max(Math.ceil(total / limitNum), 1) });
});

export const adminCreateCoupon = asyncHandler(async (req, res) => {
  const { code, type, value, minOrderValue, maxDiscount, usageLimit, expiresAt, status } = req.body;
  const coupon = await Coupon.create({ code, type, value, minOrderValue, maxDiscount, usageLimit, expiresAt, status });
  res.status(201).json(coupon);
});

export const adminUpdateCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!coupon) return res.status(404).json({ message: 'Coupon not found' });
  res.json(coupon);
});

export const adminDeleteCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findByIdAndDelete(req.params.id);
  if (!coupon) return res.status(404).json({ message: 'Coupon not found' });
  res.json({ message: 'Coupon deleted' });
});
