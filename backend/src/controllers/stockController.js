import { StockLevel, StockLedger, Warehouse } from '../models/index.js';

export async function stockIn(req, res) {
  const { productId, warehouseId, quantity } = req.body;

  await StockLedger.create({ productId, warehouseId, changeQty: quantity, type: 'in' });

  await StockLevel.findOneAndUpdate(
    { productId, warehouseId, franchiseId: null },
    { $inc: { currentQty: quantity } },
    { upsert: true, new: true }
  );

  res.status(201).json({ message: 'Stock added' });
}

export async function lowStockAlerts(req, res) {
  const alerts = await StockLevel.find({ $expr: { $lte: ['$currentQty', '$reorderLevel'] } })
    .populate('productId', 'name');
  res.json({ alerts });
}

export async function stockLedger(req, res) {
  const ledger = await StockLedger.find({ productId: req.params.productId })
    .sort({ createdAt: -1 })
    .limit(100);
  res.json({ ledger });
}

export async function listWarehouses(req, res) {
  const warehouses = await Warehouse.find();
  res.json({ warehouses });
}
