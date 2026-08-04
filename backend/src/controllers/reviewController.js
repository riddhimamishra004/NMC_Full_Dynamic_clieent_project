import { Review, Product } from '../models/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// GET /api/products/:id/reviews  (public - approved only)
export const listProductReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ productId: req.params.id, status: 'approved' }).sort({ createdAt: -1 });
  const count = reviews.length;
  const avgRating = count ? reviews.reduce((s, r) => s + r.rating, 0) / count : 0;
  res.json({ reviews, count, avgRating: Math.round(avgRating * 10) / 10 });
});

// POST /api/products/:id/reviews  (public submit - goes to pending)
export const submitProductReview = asyncHandler(async (req, res) => {
  const { name, rating, comment, images = [] } = req.body;
  if (!name || !rating || !comment) {
    return res.status(400).json({ message: 'Name, rating and comment are required' });
  }
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });

  const review = await Review.create({
    productId: req.params.id,
    userId: req.user?.id || null,
    name,
    rating: Math.min(5, Math.max(1, Number(rating))),
    comment,
    images,
  });
  res.status(201).json({ message: 'Review submitted — it will appear after approval', review });
});

// ---------------- Admin ----------------

export const adminListReviews = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  const query = {};
  if (status) query.status = status;
  const pageNum = Math.max(Number(page) || 1, 1);
  const limitNum = Math.min(Number(limit) || 20, 100);

  const [items, total] = await Promise.all([
    Review.find(query)
      .populate('productId', 'name images')
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Review.countDocuments(query),
  ]);
  res.json({ items, total, page: pageNum, pages: Math.max(Math.ceil(total / limitNum), 1) });
});

export const adminApproveReview = asyncHandler(async (req, res) => {
  const review = await Review.findByIdAndUpdate(req.params.id, { status: 'approved' }, { new: true });
  if (!review) return res.status(404).json({ message: 'Review not found' });
  res.json(review);
});

export const adminRejectReview = asyncHandler(async (req, res) => {
  const review = await Review.findByIdAndUpdate(req.params.id, { status: 'rejected' }, { new: true });
  if (!review) return res.status(404).json({ message: 'Review not found' });
  res.json(review);
});

export const adminDeleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findByIdAndDelete(req.params.id);
  if (!review) return res.status(404).json({ message: 'Review not found' });
  res.json({ message: 'Review deleted' });
});
