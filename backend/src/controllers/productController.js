import { Product, Category, StockLevel } from '../models/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// ---------------- Storefront (public) ----------------

export async function listProducts(req, res) {
  const { category, search, sort, featured, bestSeller, newArrival, offers } = req.query;
  const filter = { isActive: true };

  if (category) {
    const cat = await Category.findOne({ slug: category });
    if (!cat) return res.json({ products: [] });
    filter.categoryId = cat._id;
  }
  if (search) {
    filter.name = { $regex: search, $options: 'i' };
  }
  if (featured === 'true') filter.isFeatured = true;
  if (bestSeller === 'true') filter.isBestSeller = true;
  if (newArrival === 'true') filter.isNewArrival = true;
  if (offers === 'true') filter.$expr = { $gt: ['$mrp', '$price'] };

  let query = Product.find(filter).populate('categoryId', 'name slug');
  if (sort === 'price-asc') query = query.sort({ price: 1 });
  else if (sort === 'price-desc') query = query.sort({ price: -1 });
  else query = query.sort({ createdAt: -1 });

  const products = await query;
  res.json({ products });
}

export async function getProduct(req, res) {
  const product = await Product.findById(req.params.id).populate('categoryId', 'name slug');
  if (!product) return res.status(404).json({ message: 'Product not found' });

  const stockAgg = await StockLevel.aggregate([
    { $match: { productId: product._id } },
    { $group: { _id: null, total: { $sum: '$currentQty' } } },
  ]);

  // Fall back to the product's own `stock` field when no warehouse-level
  // StockLevel records exist yet (e.g. fresh seed data / simple catalog use).
  const stock = stockAgg.length ? stockAgg[0].total : product.stock;

  res.json({ product: { ...product.toObject(), stock } });
}

export async function listCategories(req, res) {
  const categories = await Category.find({ status: 'active' }).sort({ sortOrder: 1 });
  res.json({ categories });
}

// ---------------- Admin: product management ----------------

const ADMIN_FIELDS = [
  'name', 'productCode', 'sku', 'categoryId', 'subCategoryId', 'brand',
  'description', 'shortDescription', 'benefits', 'ingredients', 'usage', 'images',
  'mrp', 'price', 'distributorPrice', 'bvValue', 'stock', 'weight', 'tags',
  'isFeatured', 'isBestSeller', 'isNewArrival', 'status',
  'seoTitle', 'seoDescription', 'variants',
];

export const adminListProducts = asyncHandler(async (req, res) => {
  const {
    page = 1, limit = 20, search = '', sort = '-createdAt',
    categoryId, status, isFeatured, isBestSeller, isNewArrival,
  } = req.query;

  const query = {};
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { sku: { $regex: search, $options: 'i' } },
      { productCode: { $regex: search, $options: 'i' } },
    ];
  }
  if (categoryId) query.categoryId = categoryId;
  if (status) query.status = status;
  if (isFeatured !== undefined) query.isFeatured = isFeatured === 'true';
  if (isBestSeller !== undefined) query.isBestSeller = isBestSeller === 'true';
  if (isNewArrival !== undefined) query.isNewArrival = isNewArrival === 'true';

  const pageNum = Math.max(Number(page) || 1, 1);
  const limitNum = Math.min(Number(limit) || 20, 200);

  const [items, total] = await Promise.all([
    Product.find(query)
      .populate('categoryId', 'name')
      .populate('subCategoryId', 'name')
      .sort(sort)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Product.countDocuments(query),
  ]);

  res.json({ items, total, page: pageNum, pages: Math.max(Math.ceil(total / limitNum), 1) });
});

export const adminGetProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id)
    .populate('categoryId', 'name')
    .populate('subCategoryId', 'name');
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json(product);
});

export const adminCreateProduct = asyncHandler(async (req, res) => {
  const data = {};
  ADMIN_FIELDS.forEach((f) => { if (req.body[f] !== undefined) data[f] = req.body[f]; });
  const product = await Product.create(data);
  res.status(201).json(product);
});

export const adminUpdateProduct = asyncHandler(async (req, res) => {
  const updates = {};
  ADMIN_FIELDS.forEach((f) => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });
  if (!Object.keys(updates).length) return res.status(400).json({ message: 'No fields to update' });

  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  Object.assign(product, updates);
  await product.save(); // triggers pre-save hook to sync isActive
  res.json(product);
});

export const adminDeleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json({ message: 'Product deleted' });
});

export const adminBulkDeleteProducts = asyncHandler(async (req, res) => {
  const { ids = [] } = req.body;
  if (!ids.length) return res.status(400).json({ message: 'No ids provided' });
  await Product.deleteMany({ _id: { $in: ids } });
  res.json({ message: `${ids.length} product(s) deleted` });
});

export const adminBulkStatusProducts = asyncHandler(async (req, res) => {
  const { ids = [], status } = req.body;
  if (!ids.length || !status) return res.status(400).json({ message: 'ids and status are required' });
  const docs = await Product.find({ _id: { $in: ids } });
  await Promise.all(docs.map((d) => { d.status = status; return d.save(); }));
  res.json({ message: `${ids.length} product(s) updated` });
});
