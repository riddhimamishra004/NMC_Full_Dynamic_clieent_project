import { Franchise, StockLevel, Order, StockLedger } from '../models/index.js';

// ---- Admin: manage franchises ----
export async function createFranchise(req, res) {
  const { name, ownerName, region, pincode, contact } = req.body;
  const franchise = await Franchise.create({ name, ownerName, region, pincode, contact, kycStatus: 'pending' });
  res.status(201).json({ id: franchise._id });
}

export async function listFranchises(req, res) {
  const franchises = await Franchise.find().sort({ createdAt: -1 });
  res.json({ franchises });
}

// ---- Franchise: own dashboard ----
export async function getFranchiseStock(req, res) {
  const stock = await StockLevel.find({ franchiseId: req.params.id }).populate('productId', 'name sku');
  res.json({ stock });
}

export async function getFranchiseOrders(req, res) {
  const orders = await Order.find({ franchiseId: req.params.id }).sort({ createdAt: -1 });
  res.json({ orders });
}

export async function requestStockTransfer(req, res) {
  const { productId, quantity, direction } = req.body; // direction: 'to_franchise' | 'to_warehouse'
  const ledger = await StockLedger.create({
    productId,
    franchiseId: req.params.id,
    changeQty: direction === 'to_franchise' ? quantity : -quantity,
    type: 'transfer',
  });
  res.status(201).json({ message: 'Stock transfer request logged', id: ledger._id });
}
