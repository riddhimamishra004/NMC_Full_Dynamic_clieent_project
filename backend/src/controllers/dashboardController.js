import { User, Product, Order, Category, StockLevel, Contact } from '../models/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// GET /api/admin/dashboard/stats
export const getStats = asyncHandler(async (req, res) => {
  const [
    totalProducts,
    activeCategories,
    totalOrders,
    pendingOrders,
    completedOrders,
    cancelledOrders,
    totalCustomers,
    totalDistributors,
    revenueAgg,
    unreadContacts,
  ] = await Promise.all([
    Product.countDocuments(),
    Category.countDocuments({ status: 'active' }),
    Order.countDocuments(),
    Order.countDocuments({ status: { $in: ['placed', 'confirmed', 'packed', 'shipped'] } }),
    Order.countDocuments({ status: 'delivered' }),
    Order.countDocuments({ status: { $in: ['cancelled', 'returned'] } }),
    User.countDocuments({ role: 'customer' }),
    User.countDocuments({ role: 'distributor' }),
    Order.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]),
    Contact.countDocuments({ isRead: false }),
  ]);

  res.json({
    totalProducts,
    activeCategories,
    totalOrders,
    pendingOrders,
    completedOrders,
    cancelledOrders,
    totalCustomers,
    totalDistributors,
    totalRevenue: revenueAgg[0]?.total || 0,
    unreadContacts,
  });
});

// GET /api/admin/dashboard/revenue-chart?months=6
export const getRevenueChart = asyncHandler(async (req, res) => {
  const months = Math.min(Number(req.query.months) || 6, 24);
  const since = new Date();
  since.setMonth(since.getMonth() - (months - 1));
  since.setDate(1);
  since.setHours(0, 0, 0, 0);

  const data = await Order.aggregate([
    { $match: { createdAt: { $gte: since } } },
    {
      $group: {
        _id: { y: { $year: '$createdAt' }, m: { $month: '$createdAt' } },
        revenue: { $sum: '$totalAmount' },
        orders: { $sum: 1 },
      },
    },
    { $sort: { '_id.y': 1, '_id.m': 1 } },
  ]);

  const labelFmt = (y, m) =>
    new Date(y, m - 1, 1).toLocaleString('en-IN', { month: 'short', year: '2-digit' });

  res.json({
    series: data.map((d) => ({
      label: labelFmt(d._id.y, d._id.m),
      revenue: d.revenue,
      orders: d.orders,
    })),
  });
});

// GET /api/admin/dashboard/latest-orders?limit=8
export const getLatestOrders = asyncHandler(async (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 8, 50);
  const orders = await Order.find()
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate('userId', 'name mobile email');
  res.json({ orders });
});

// GET /api/admin/dashboard/low-stock?threshold=10
export const getLowStock = asyncHandler(async (req, res) => {
  const threshold = Number(req.query.threshold) || 10;
  const levels = await StockLevel.aggregate([
    { $group: { _id: '$productId', totalQty: { $sum: '$currentQty' } } },
    { $match: { totalQty: { $lte: threshold } } },
    { $sort: { totalQty: 1 } },
    { $limit: 20 },
  ]);

  const productIds = levels.map((l) => l._id);
  const products = await Product.find({ _id: { $in: productIds } }).select('name sku images stock');
  const stockByProduct = Object.fromEntries(levels.map((l) => [String(l._id), l.totalQty]));

  res.json({
    products: products.map((p) => ({
      ...p.toObject(),
      currentQty: stockByProduct[String(p._id)] ?? p.stock,
    })),
  });
});

// GET /api/admin/dashboard/recent-activity?limit=15
// Lightweight activity feed synthesized from recent orders, new users, and contact messages.
export const getRecentActivity = asyncHandler(async (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 15, 50);

  const [orders, users, contacts] = await Promise.all([
    Order.find().sort({ createdAt: -1 }).limit(limit).populate('userId', 'name'),
    User.find().sort({ createdAt: -1 }).limit(limit).select('name role createdAt'),
    Contact.find().sort({ createdAt: -1 }).limit(limit),
  ]);

  const activity = [
    ...orders.map((o) => ({
      type: 'order',
      message: `New order #${String(o._id).slice(-6).toUpperCase()} by ${o.userId?.name || 'a customer'}`,
      amount: o.totalAmount,
      at: o.createdAt,
    })),
    ...users.map((u) => ({
      type: 'user',
      message: `${u.name} joined as ${u.role}`,
      at: u.createdAt,
    })),
    ...contacts.map((c) => ({
      type: 'contact',
      message: `New contact message from ${c.name}`,
      at: c.createdAt,
    })),
  ]
    .sort((a, b) => new Date(b.at) - new Date(a.at))
    .slice(0, limit);

  res.json({ activity });
});
