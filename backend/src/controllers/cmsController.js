import { AboutPage, SiteSettings } from '../models/index.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// ---------- About Page CMS ----------

// GET /api/about  and  GET /api/admin/about
export const getAbout = asyncHandler(async (req, res) => {
  let doc = await AboutPage.findOne({ key: 'default' });
  if (!doc) doc = await AboutPage.create({ key: 'default' });
  res.json(doc);
});

// PUT /api/admin/about
export const updateAbout = asyncHandler(async (req, res) => {
  const updates = { ...req.body };
  delete updates.key;
  const doc = await AboutPage.findOneAndUpdate({ key: 'default' }, updates, {
    new: true,
    upsert: true,
    runValidators: true,
  });
  res.json(doc);
});

// ---------- Site Settings ----------

// GET /api/settings  and  GET /api/admin/settings
export const getSettings = asyncHandler(async (req, res) => {
  let doc = await SiteSettings.findOne({ key: 'default' });
  if (!doc) doc = await SiteSettings.create({ key: 'default' });
  res.json(doc);
});

// PUT /api/admin/settings
export const updateSettings = asyncHandler(async (req, res) => {
  const updates = { ...req.body };
  delete updates.key;
  delete updates.seo; // handled by updateSeo
  const doc = await SiteSettings.findOneAndUpdate({ key: 'default' }, updates, {
    new: true,
    upsert: true,
    runValidators: true,
  });
  res.json(doc);
});

// PUT /api/admin/settings/seo  { metaTitle, metaDescription, keywords }
export const updateSeo = asyncHandler(async (req, res) => {
  const { metaTitle, metaDescription, keywords } = req.body;
  const doc = await SiteSettings.findOneAndUpdate(
    { key: 'default' },
    { $set: { 'seo.metaTitle': metaTitle, 'seo.metaDescription': metaDescription, 'seo.keywords': keywords } },
    { new: true, upsert: true, runValidators: true }
  );
  res.json(doc);
});
