import { Router } from 'express';
import { Banner, Team, Testimonial, Blog, Faq, Gallery, SubCategory } from '../models/index.js';
import { getAbout, getSettings } from '../controllers/cmsController.js';
import { submitContact } from '../controllers/contactController.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.get('/about', getAbout);
router.get('/settings', getSettings);

router.get('/banners', asyncHandler(async (req, res) => {
  const banners = await Banner.find({ status: 'active' }).sort({ sortOrder: 1 });
  res.json({ banners });
}));

router.get('/team', asyncHandler(async (req, res) => {
  const team = await Team.find({ status: 'active' }).sort({ sortOrder: 1 });
  res.json({ team });
}));

router.get('/testimonials', asyncHandler(async (req, res) => {
  const testimonials = await Testimonial.find({ status: 'active' }).sort({ createdAt: -1 });
  res.json({ testimonials });
}));

router.get('/blogs', asyncHandler(async (req, res) => {
  const blogs = await Blog.find({ status: 'published' }).sort({ publishDate: -1 });
  res.json({ blogs });
}));

router.get('/blogs/:slug', asyncHandler(async (req, res) => {
  const blog = await Blog.findOne({ slug: req.params.slug, status: 'published' });
  if (!blog) return res.status(404).json({ message: 'Blog not found' });
  res.json({ blog });
}));

router.get('/faqs', asyncHandler(async (req, res) => {
  const faqs = await Faq.find({ status: 'active' }).sort({ sortOrder: 1 });
  res.json({ faqs });
}));

router.get('/gallery', asyncHandler(async (req, res) => {
  const gallery = await Gallery.find({ status: 'active' }).sort({ sortOrder: 1 });
  res.json({ gallery });
}));

router.get('/subcategories', asyncHandler(async (req, res) => {
  const { category } = req.query;
  const filter = { status: 'active' };
  if (category) filter.categoryId = category;
  const subcategories = await SubCategory.find(filter).sort({ sortOrder: 1 });
  res.json({ subcategories });
}));

router.post('/contact', submitContact);

export default router;
