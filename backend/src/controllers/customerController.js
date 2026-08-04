import { User, Order } from '../models/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// GET /api/admin/customers?search=&status=&page=&limit=
export const listCustomers = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, search = '', status, sort = '-createdAt' } = req.query;

  const query = { role: 'customer' };
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { mobile: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }
  if (status) query.status = status;

  const pageNum = Math.max(Number(page) || 1, 1);
  const limitNum = Math.min(Number(limit) || 20, 200);

  const [items, total] = await Promise.all([
    User.find(query)
      .select('-passwordHash -resetPasswordToken -resetPasswordExpires')
      .sort(sort)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    User.countDocuments(query),
  ]);

  res.json({ items, total, page: pageNum, pages: Math.max(Math.ceil(total / limitNum), 1) });
});

// GET /api/admin/customers/:id  (profile + order history)
export const getCustomer = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('-passwordHash');
  if (!user) return res.status(404).json({ message: 'Customer not found' });

  const orders = await Order.find({ userId: user._id }).sort({ createdAt: -1 });
  res.json({ user, orders });
});

// PATCH /api/admin/customers/:id/status  { status }
export const updateCustomerStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['active', 'inactive'].includes(status)) return res.status(400).json({ message: 'Invalid status' });
  const user = await User.findByIdAndUpdate(req.params.id, { status }, { new: true }).select('-passwordHash');
  if (!user) return res.status(404).json({ message: 'Customer not found' });
  res.json({ user });
});
