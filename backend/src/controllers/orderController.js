import mongoose from 'mongoose';
import { Cart, Order, StockLevel, StockLedger, Wallet, BvTransaction, Coupon } from '../models/index.js';

export async function placeOrder(req, res) {
  const {
    address, paymentMethod, franchiseId,
    items: bodyItems, couponCode, discountAmount = 0,
  } = req.body;

  try {
    let items;

    if (Array.isArray(bodyItems) && bodyItems.length) {
      // Frontend sends its own cart (localStorage-based). Re-validate against DB for price/stock integrity.
      const Product = mongoose.model('Product');
      const ids = bodyItems.map((i) => i.productId || i._id);
      const dbProducts = await Product.find({ _id: { $in: ids } });
      const byId = new Map(dbProducts.map((p) => [String(p._id), p]));

      const missing = [];
      items = bodyItems
        .map((i) => {
          const pid = i.productId || i._id;
          const product = byId.get(String(pid));
          if (!product) { missing.push(pid); return null; }
          return {
            productId: product._id,
            name: product.name,
            quantity: i.qty || i.quantity || 1,
            price: product.price,
            bvValue: product.bvValue || 0,
          };
        })
        .filter(Boolean);

      if (missing.length) {
        return res.status(400).json({
          message: 'One or more items in your cart are no longer available. Please remove them and try again.',
          missingProductIds: missing,
        });
      }
      if (!items.length) {
        return res.status(400).json({ message: 'Cart is empty' });
      }
    } else {
      const cartItems = await Cart.find({ userId: req.user.id }).populate('productId');
      if (!cartItems.length) {
        return res.status(400).json({ message: 'Cart is empty' });
      }
      items = cartItems.map((c) => ({
        productId: c.productId._id,
        name: c.productId.name,
        quantity: c.quantity,
        price: c.productId.price,
        bvValue: c.productId.bvValue,
      }));
    }

    const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
    const shippingCharge = subtotal > 999 || subtotal === 0 ? 0 : 49;
    const taxAmount = Math.round(subtotal * 0.05 * 100) / 100; // 5% GST placeholder
    const totalAmount = Math.max(subtotal + shippingCharge + taxAmount - Number(discountAmount || 0), 0);
    const totalBv = items.reduce((s, i) => s + i.bvValue * i.quantity, 0);

    // NOTE: true multi-document ACID transactions require MongoDB running as a
    // replica set. These writes run sequentially so the app also works against
    // a standalone `mongod` — if you deploy with a replica set, wrap this in a
    // mongoose.startSession()/withTransaction() block for full atomicity.
    const order = await Order.create({
      userId: req.user.id,
      franchiseId: franchiseId || null,
      items,
      status: 'placed',
      totalAmount,
      subtotal,
      shippingCharge,
      taxAmount,
      discountAmount: Number(discountAmount || 0),
      couponCode: couponCode || undefined,
      paymentStatus: paymentMethod === 'cod' ? 'pending' : 'pending',
      shippingAddress: address || {},
      paymentMethod: paymentMethod || 'online',
    });

    // Decrement the storefront-facing stock field directly — this is the
    // number customers actually see on product pages, so it must move
    // when an order is placed (separate from the optional warehouse-level
    // StockLevel ledger below, which only applies once warehouses are set up).
    const Product = mongoose.model('Product');
    await Promise.all(items.map((item) =>
      Product.updateOne(
        { _id: item.productId, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } }
      )
    ));

    if (couponCode) {
      await Coupon.updateOne({ code: String(couponCode).trim().toUpperCase() }, { $inc: { usedCount: 1 } });
    }

    for (const item of items) {
      const stockDoc = await StockLevel.findOneAndUpdate(
        { productId: item.productId },
        { $inc: { currentQty: -item.quantity } },
        { sort: { currentQty: -1 } }
      );
      await StockLedger.create({
        productId: item.productId,
        warehouseId: stockDoc?.warehouseId || null,
        changeQty: -item.quantity,
        type: 'out',
        referenceId: order._id,
      });
    }

    await BvTransaction.create({ userId: req.user.id, source: 'purchase', bvAmount: totalBv });
    await Wallet.findOneAndUpdate(
      { userId: req.user.id, walletType: 'bv' },
      { $inc: { balance: totalBv } }
    );

    await Cart.deleteMany({ userId: req.user.id });

    res.status(201).json({ message: 'Order placed', orderId: order._id, totalAmount, bvCredited: totalBv });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Order failed', error: err.message });
  }
}

export async function myOrders(req, res) {
  const orders = await Order.find({ userId: req.user.id }).sort({ createdAt: -1 });
  res.json({ orders });
}

export async function getOrder(req, res) {
  const order = await Order.findOne({ _id: req.params.id, userId: req.user.id });
  if (!order) return res.status(404).json({ message: 'Order not found' });
  res.json({ order, items: order.items });
}

// PATCH /api/orders/:id/cancel — self-service cancellation, only while the
// order hasn't left the warehouse yet.
const CANCELLABLE_STATUSES = ['placed', 'confirmed', 'packed'];

export async function cancelOrder(req, res) {
  const order = await Order.findOne({ _id: req.params.id, userId: req.user.id });
  if (!order) return res.status(404).json({ message: 'Order not found' });

  if (!CANCELLABLE_STATUSES.includes(order.status)) {
    return res.status(400).json({ message: `This order can no longer be cancelled (current status: ${order.status})` });
  }

  order.status = 'cancelled';
  await order.save();

  // Restore stock for the cancelled items.
  const Product = mongoose.model('Product');
  await Promise.all(order.items.map((item) =>
    Product.updateOne({ _id: item.productId }, { $inc: { stock: item.quantity } })
  ));

  res.json({ message: 'Order cancelled successfully', order });
}

// GET /api/orders/:id/invoice — customer's own invoice
export async function myInvoice(req, res) {
  const order = await Order.findOne({ _id: req.params.id, userId: req.user.id }).populate('userId', 'name mobile email');
  if (!order) return res.status(404).json({ message: 'Order not found' });

  res.json({
    invoiceNumber: `INV-${String(order._id).slice(-8).toUpperCase()}`,
    date: order.createdAt,
    customer: order.userId,
    shippingAddress: order.shippingAddress,
    items: order.items,
    subtotal: order.subtotal,
    shippingCharge: order.shippingCharge,
    taxAmount: order.taxAmount,
    discountAmount: order.discountAmount,
    totalAmount: order.totalAmount,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    status: order.status,
  });
}

// ---- Admin / Franchise: order management ----
export async function updateOrderStatus(req, res) {
  const { status, trackingNumber } = req.body;
  const allowed = ['placed', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled', 'returned'];
  if (!allowed.includes(status)) return res.status(400).json({ message: 'Invalid status' });

  await Order.findByIdAndUpdate(req.params.id, { status, trackingNumber: trackingNumber || null });
  res.json({ message: 'Order status updated' });
}

// ---- Admin: full order list / detail / invoice ----

export async function adminListOrders(req, res) {
  const { page = 1, limit = 20, search = '', status, paymentStatus, sort = '-createdAt' } = req.query;

  const query = {};
  if (status) query.status = status;
  if (paymentStatus) query.paymentStatus = paymentStatus;

  let userIds = null;
  if (search) {
    const matchingUsers = await mongoose.model('User').find({
      $or: [
        { name: { $regex: search, $options: 'i' } },
        { mobile: { $regex: search, $options: 'i' } },
      ],
    }).select('_id');
    userIds = matchingUsers.map((u) => u._id);
    query.$or = [
      { userId: { $in: userIds } },
      { trackingNumber: { $regex: search, $options: 'i' } },
    ];
  }

  const pageNum = Math.max(Number(page) || 1, 1);
  const limitNum = Math.min(Number(limit) || 20, 200);

  const [items, total] = await Promise.all([
    Order.find(query)
      .populate('userId', 'name mobile email')
      .sort(sort)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Order.countDocuments(query),
  ]);

  res.json({ items, total, page: pageNum, pages: Math.max(Math.ceil(total / limitNum), 1) });
}

export async function adminGetOrder(req, res) {
  const order = await Order.findById(req.params.id).populate('userId', 'name mobile email');
  if (!order) return res.status(404).json({ message: 'Order not found' });
  res.json(order);
}

// Simple JSON "invoice" payload — the frontend renders/prints this as an invoice view.
export async function adminGetInvoice(req, res) {
  const order = await Order.findById(req.params.id).populate('userId', 'name mobile email');
  if (!order) return res.status(404).json({ message: 'Order not found' });

  res.json({
    invoiceNumber: `INV-${String(order._id).slice(-8).toUpperCase()}`,
    date: order.createdAt,
    customer: order.userId,
    shippingAddress: order.shippingAddress,
    items: order.items,
    totalAmount: order.totalAmount,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    status: order.status,
  });
}