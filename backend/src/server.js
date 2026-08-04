import path from 'path';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';

import { connectDB } from './config/db.js';
import { scheduleCronJobs } from './cron/index.js';

import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import couponRoutes from './routes/couponRoutes.js';
import cartRoutes from './routes/cartRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import addressRoutes from './routes/addressRoutes.js';
import userUploadRoutes from './routes/userUploadRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import walletRoutes from './routes/walletRoutes.js';
import treeRoutes from './routes/treeRoutes.js';
import franchiseRoutes from './routes/franchiseRoutes.js';
import stockRoutes from './routes/stockRoutes.js';

// Public storefront content (CMS-backed)
import publicContentRoutes from './routes/publicContentRoutes.js';

// Admin panel
import adminAuthRoutes from './routes/adminAuthRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import adminProductRoutes from './routes/adminProductRoutes.js';
import adminOrderRoutes from './routes/adminOrderRoutes.js';
import adminCustomerRoutes from './routes/adminCustomerRoutes.js';
import distributorRoutes from './routes/distributorRoutes.js';
import cmsRoutes from './routes/cmsRoutes.js';
import mlmSettingsRoutes from './routes/mlmSettingsRoutes.js';
import reportRoutes from './routes/reportRoutes.js';
import adminCrudRoutes from './routes/adminCrudRoutes.js';
import adminReviewRoutes from './routes/adminReviewRoutes.js';
import adminCouponRoutes from './routes/adminCouponRoutes.js';

dotenv.config();

const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json());
app.use(morgan('dev'));
app.use('/uploads', express.static(path.join(process.cwd(), 'public', 'uploads')));

app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'NMC backend' }));

// ---- Storefront APIs ----
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/coupons', couponRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/addresses', addressRoutes);
app.use('/api/upload', userUploadRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/wallet', walletRoutes);
app.use('/api/tree', treeRoutes);
app.use('/api/franchises', franchiseRoutes);
app.use('/api/stock', stockRoutes);
app.use('/api', publicContentRoutes); // /api/about, /api/banners, /api/team, /api/blogs, /api/contact ...

// ---- Admin panel APIs (all protected by requireAuth + requireRole inside each router) ----
app.use('/api/admin/auth', adminAuthRoutes);
app.use('/api/admin/dashboard', dashboardRoutes);
app.use('/api/admin/upload', uploadRoutes);
app.use('/api/admin/products', adminProductRoutes);
app.use('/api/admin/orders', adminOrderRoutes);
app.use('/api/admin/customers', adminCustomerRoutes);
app.use('/api/admin/distributors', distributorRoutes);
app.use('/api/admin', cmsRoutes); // /api/admin/about, /api/admin/settings, /api/admin/settings/seo
app.use('/api/admin/mlm-settings', mlmSettingsRoutes);
app.use('/api/admin/reports', reportRoutes);
app.use('/api/admin/reviews', adminReviewRoutes);
app.use('/api/admin/coupons', adminCouponRoutes);
app.use('/api/admin', adminCrudRoutes); // /api/admin/categories, /banners, /team, /testimonials, /blogs, /faqs, /gallery, /notifications, /contacts, /subcategories

app.use((req, res) => res.status(404).json({ message: 'Route not found' }));
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);

  // Mongoose validation error (missing required field, bad enum value, etc.)
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map((e) => e.message).join('; ');
    return res.status(400).json({ message });
  }

  // Invalid ObjectId in a route param/body
  if (err.name === 'CastError') {
    return res.status(400).json({ message: `Invalid value for "${err.path}"` });
  }

  // Duplicate key (unique index violation — slug, sku, email, etc.)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    return res.status(409).json({ message: `${field} already exists — please use a different value` });
  }

  res.status(err.status || 500).json({ message: err.message || 'Internal server error' });
});

const PORT = process.env.PORT || 4000;

async function start() {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`🌿 NMC backend running on http://localhost:${PORT}`);
    scheduleCronJobs();
  });
}

start();
