/**
 * Seed script — populates MongoDB with the minimal starter data needed
 * for the app to run: categories, sample products (with images), a default
 * warehouse, packages, and the MLM configuration tables (level sponsor %,
 * leader ranks, reward ranks).
 *
 * Run with: npm run seed
 */
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import { connectDB } from '../config/db.js';
import mongoose from 'mongoose';
import {
  Category, SubCategory, Warehouse, Package, LevelSponsorSetting, LeaderRank, RewardRank,
  User, MlmConfig, SiteSettings, AboutPage, Product, Testimonial, Banner,
} from '../models/index.js';

dotenv.config();

async function seed() {
  await connectDB();

  console.log('🌱 Seeding database...');

  // Default super admin — change this password immediately after first login.
  const adminExists = await User.findOne({ mobile: '9999999999' });
  if (!adminExists) {
    await User.create({
      name: 'Super Admin',
      mobile: '9999999999',
      email: 'admin@nmc.local',
      passwordHash: await bcrypt.hash('Admin@123', 10),
      role: 'superadmin',
      status: 'active',
    });
    console.log('👤 Default admin created — email: admin@nmc.local / mobile: 9999999999 / password: Admin@123');
  }

  // Default demo customer — for testing the storefront login without registering.
  const customerExists = await User.findOne({ mobile: '8888888888' });
  if (!customerExists) {
    await User.create({
      name: 'Demo Customer',
      mobile: '8888888888',
      email: 'customer@nmc.local',
      passwordHash: await bcrypt.hash('Customer@123', 10),
      role: 'customer',
      status: 'active',
    });
    console.log('👤 Default customer created — mobile: 8888888888 / password: Customer@123');
  }

  await MlmConfig.findOneAndUpdate({ key: 'default' }, {}, { upsert: true });
  await SiteSettings.findOneAndUpdate({ key: 'default' }, { companyName: 'NMC' }, { upsert: true });
  await AboutPage.findOneAndUpdate({ key: 'default' }, {}, { upsert: true });

  await Category.deleteMany({});
  const categories = await Category.insertMany([
    { name: 'Unani', slug: 'unani', sortOrder: 1 },
    { name: 'Ayurveda', slug: 'ayurveda', sortOrder: 2 },
    { name: 'Agro', slug: 'agro', sortOrder: 3 },
    { name: 'Wellness', slug: 'wellness', sortOrder: 4 },
  ]);
  const catBySlug = Object.fromEntries(categories.map((c) => [c.slug, c]));

  await SubCategory.deleteMany({});
  const subCategories = await SubCategory.insertMany([
    { name: 'Joint & Pain Care', slug: 'unani-joint-pain-care', categoryId: catBySlug.unani._id, sortOrder: 1 },
    { name: 'Immunity & Wellness', slug: 'unani-immunity-wellness', categoryId: catBySlug.unani._id, sortOrder: 2 },
    { name: 'Skin & Hair Care', slug: 'unani-skin-hair-care', categoryId: catBySlug.unani._id, sortOrder: 3 },
    { name: 'Digestive Care', slug: 'ayurveda-digestive-care', categoryId: catBySlug.ayurveda._id, sortOrder: 1 },
    { name: 'Stress & Vitality', slug: 'ayurveda-stress-vitality', categoryId: catBySlug.ayurveda._id, sortOrder: 2 },
    { name: 'Hair Care', slug: 'ayurveda-hair-care', categoryId: catBySlug.ayurveda._id, sortOrder: 3 },
  ]);
  const subCatBySlug = Object.fromEntries(subCategories.map((s) => [s.slug, s]));

  await Product.deleteMany({});
  await Product.insertMany([
    {
      name: 'Unani Joint Care Oil', sku: 'UNI-001', categoryId: catBySlug.unani._id,
      subCategoryId: subCatBySlug['unani-joint-pain-care']._id,
      brand: 'NMC', shortDescription: 'Herbal oil for joint & muscle relief',
      description: 'A traditional Unani formulation blended with natural herbs to soothe joint and muscle discomfort.',
      benefits: ['Relieves joint pain', 'Improves mobility', 'Non-greasy'],
      ingredients: ['Sesame oil', 'Nirgundi', 'Ajwain'], usage: 'Massage gently twice daily.',
      images: ['https://loremflickr.com/500/500/oil,herbal,bottle'],
      mrp: 399, price: 299, distributorPrice: 249, bvValue: 30, stock: 120,
      isFeatured: true, isBestSeller: true, status: 'active',
    },
    {
      name: 'Unani Immunity Booster Syrup', sku: 'UNI-002', categoryId: catBySlug.unani._id,
      subCategoryId: subCatBySlug['unani-immunity-wellness']._id,
      brand: 'NMC', shortDescription: 'Herbal syrup to strengthen immunity',
      description: 'Unani immunity syrup crafted from time-tested herbs to support the body\u2019s natural defences.',
      benefits: ['Boosts immunity', 'Improves appetite'],
      ingredients: ['Amla', 'Mulethi', 'Sonth'], usage: '10ml twice daily after meals.',
      images: ['https://loremflickr.com/500/500/herbal,syrup,medicine'],
      mrp: 299, price: 249, distributorPrice: 199, bvValue: 25, stock: 80,
      isNewArrival: true, status: 'active',
    },
    {
      name: 'Ayurvedic Ashwagandha Capsules', sku: 'AYU-001', categoryId: catBySlug.ayurveda._id,
      subCategoryId: subCatBySlug['ayurveda-stress-vitality']._id,
      brand: 'NMC', shortDescription: 'Stress relief & vitality capsules',
      description: 'Pure Ashwagandha root extract capsules to help manage stress and support overall vitality.',
      benefits: ['Reduces stress', 'Boosts energy', 'Supports sleep'],
      ingredients: ['Ashwagandha root extract'], usage: '1 capsule twice daily with water.',
      images: ['https://loremflickr.com/500/500/ashwagandha,herbal,capsule'],
      mrp: 599, price: 449, distributorPrice: 375, bvValue: 45, stock: 150,
      isFeatured: true, isBestSeller: true, status: 'active',
    },
    {
      name: 'Ayurvedic Triphala Churna', sku: 'AYU-002', categoryId: catBySlug.ayurveda._id,
      subCategoryId: subCatBySlug['ayurveda-digestive-care']._id,
      brand: 'NMC', shortDescription: 'Digestive wellness powder',
      description: 'A classic Ayurvedic blend of three fruits that supports healthy digestion and detoxification.',
      benefits: ['Aids digestion', 'Natural detox'],
      ingredients: ['Amalaki', 'Bibhitaki', 'Haritaki'], usage: '1 tsp with warm water before bed.',
      images: ['https://loremflickr.com/500/500/ayurveda,powder,herbal'],
      mrp: 249, price: 199, distributorPrice: 159, bvValue: 20, stock: 200,
      status: 'active',
    },
    {
      name: 'Ayurvedic Hair Growth Oil', sku: 'AYU-003', categoryId: catBySlug.ayurveda._id,
      subCategoryId: subCatBySlug['ayurveda-hair-care']._id,
      brand: 'NMC', shortDescription: 'Nourishing oil for hair & scalp',
      description: 'Blend of Ayurvedic herbs and oils formulated to nourish the scalp and strengthen hair roots.',
      benefits: ['Reduces hair fall', 'Nourishes scalp'],
      ingredients: ['Bhringraj', 'Amla', 'Coconut oil'], usage: 'Massage into scalp 2\u20133 times a week.',
      images: ['https://loremflickr.com/500/500/hairoil,herbal,bottle'],
      mrp: 349, price: 279, distributorPrice: 229, bvValue: 28, stock: 100,
      isNewArrival: true, status: 'active',
    },
    {
      name: 'Organic Wheat Grass Powder', sku: 'AGR-001', categoryId: catBySlug.agro._id,
      brand: 'NMC Agro', shortDescription: 'Farm-fresh organic superfood',
      description: 'Naturally grown and sun-dried wheat grass powder, rich in chlorophyll and nutrients.',
      benefits: ['Rich in nutrients', 'Supports detox'],
      ingredients: ['100% organic wheat grass'], usage: '1 tsp in water or juice daily.',
      images: ['https://loremflickr.com/500/500/wheatgrass,organic,powder'],
      mrp: 299, price: 229, distributorPrice: 189, bvValue: 22, stock: 90,
      isFeatured: true, status: 'active',
    },
    {
      name: 'Cold-Pressed Mustard Oil', sku: 'AGR-002', categoryId: catBySlug.agro._id,
      brand: 'NMC Agro', shortDescription: 'Pure farm cold-pressed oil',
      description: 'Traditionally cold-pressed mustard oil sourced directly from partner farms.',
      benefits: ['No preservatives', 'Rich aroma & flavour'],
      ingredients: ['100% mustard seeds'], usage: 'Use for everyday cooking.',
      images: ['https://loremflickr.com/500/500/mustardoil,cookingoil'],
      mrp: 259, price: 219, distributorPrice: 179, bvValue: 20, stock: 140,
      isBestSeller: true, status: 'active',
    },
    {
      name: 'Wellness Herbal Green Tea', sku: 'WEL-001', categoryId: catBySlug.wellness._id,
      brand: 'NMC Wellness', shortDescription: 'Antioxidant-rich herbal tea',
      description: 'A soothing herbal green tea blend crafted to support daily wellness routines.',
      benefits: ['Rich in antioxidants', 'Calms the mind'],
      ingredients: ['Green tea leaves', 'Tulsi', 'Lemongrass'], usage: 'Steep 1 bag in hot water for 3\u20134 minutes.',
      images: ['https://loremflickr.com/500/500/greentea,herbal,cup'],
      mrp: 249, price: 199, distributorPrice: 159, bvValue: 18, stock: 160,
      isNewArrival: true, isFeatured: true, status: 'active',
    },
    {
      name: 'Wellness Multivitamin Gummies', sku: 'WEL-002', categoryId: catBySlug.wellness._id,
      brand: 'NMC Wellness', shortDescription: 'Daily multivitamin gummies',
      description: 'Tasty multivitamin gummies formulated to support everyday nutritional needs.',
      benefits: ['Daily essential vitamins', 'Great taste'],
      ingredients: ['Vitamin C', 'Vitamin D3', 'Zinc'], usage: '2 gummies daily.',
      images: ['https://loremflickr.com/500/500/vitamins,gummy,supplement'],
      mrp: 449, price: 349, distributorPrice: 289, bvValue: 32, stock: 110,
      isBestSeller: true, status: 'active',
    },
  ]);

  await Warehouse.deleteMany({});
  await Warehouse.create({ name: 'Central Warehouse - Bhopal', location: 'Bhopal, MP' });

  await Banner.deleteMany({});
 await Banner.insertMany([
  {
    title: 'Rooted in Nature', subtitle: 'Premium Unani and Ayurvedic wellness crafted with time-honoured herbal wisdom.',
    buttonText: 'Explore Products', buttonLink: '/shop', mediaType: 'image',
    desktopImage: 'https://loremflickr.com/1920/1080/ayurveda,herbs,forest',
    rightImage: 'https://loremflickr.com/500/500/ayurveda,bottle,herbal',
    sortOrder: 1, status: 'active',
  },
  {
    title: 'From Farm to Formula', subtitle: 'Organic agriculture and medicinal plants, grown sustainably across India.',
    buttonText: 'Shop Agriculture', buttonLink: '/shop?cat=agro', mediaType: 'image',
    desktopImage: 'https://loremflickr.com/1920/1080/organic,farm,agriculture',
    rightImage: 'https://loremflickr.com/500/500/ayurveda,bottle,herbal',
    sortOrder: 2, status: 'active',
  },
  {
    title: 'Ancient Wisdom, Modern Wellness', subtitle: 'Discover Unani remedies trusted for centuries, reimagined for today.',
    buttonText: 'Shop Unani', buttonLink: '/shop?cat=unani', mediaType: 'image',
    desktopImage: 'https://loremflickr.com/1920/1080/herbal,medicine,nature',
    rightImage: 'https://loremflickr.com/500/500/unani,medicine,jar',
    sortOrder: 3, status: 'active',
  },
]);

  await Testimonial.deleteMany({});
  await Testimonial.insertMany([
    {
      customerName: 'Ritika Sharma', rating: 5,
      review: 'The Ashwagandha capsules genuinely helped with my stress levels within a few weeks. Great quality!',
      image: 'https://loremflickr.com/100/100/portrait,woman?lock=1', status: 'active',
    },
    {
      customerName: 'Manoj Verma', rating: 5,
      review: 'Unani joint oil worked wonders for my father\u2019s knee pain. Authentic and effective.',
      image: 'https://loremflickr.com/100/100/portrait,man?lock=2', status: 'active',
    },
    {
      customerName: 'Ayesha Khan', rating: 4,
      review: 'Love the organic wheat grass powder — noticeably more energy every morning.',
      image: 'https://loremflickr.com/100/100/portrait,woman?lock=3', status: 'active',
    },
  ]);

  await Package.deleteMany({});
  await Package.insertMany([
    { name: 'Starter', requiredBv: 1000, weeklyCapping: 5000, price: 2000, isActive: true },
    { name: 'Silver', requiredBv: 3000, weeklyCapping: 15000, price: 6000, isActive: true },
    { name: 'Gold', requiredBv: 6000, weeklyCapping: 30000, price: 12000, isActive: true },
  ]);

  await LevelSponsorSetting.deleteMany({});
  await LevelSponsorSetting.insertMany([
    { levelNumber: 1, levelName: 'Level 1', percentage: 5 },
    { levelNumber: 2, levelName: 'Level 2', percentage: 3 },
    { levelNumber: 3, levelName: 'Level 3', percentage: 2 },
  ]);

  await LeaderRank.deleteMany({});
  await LeaderRank.insertMany([
    { rankName: 'Bronze Leader', leftRatio: 50, rightRatio: 50, prizeAmount: 2500, sortOrder: 1 },
    { rankName: 'Silver Leader', leftRatio: 150, rightRatio: 150, prizeAmount: 7500, sortOrder: 2 },
    { rankName: 'Gold Leader', leftRatio: 400, rightRatio: 400, prizeAmount: 20000, sortOrder: 3 },
  ]);

  await RewardRank.deleteMany({});
  await RewardRank.insertMany([
    { rankName: 'Achiever', matchingThreshold: 25, rewardAmount: 1000, extraDescription: 'Cash bonus' },
    { rankName: 'Star Performer', matchingThreshold: 75, rewardAmount: 5000, extraDescription: 'Cash bonus + certificate' },
    { rankName: 'Elite Tour', matchingThreshold: 200, rewardAmount: 0, extraDescription: 'Domestic tour package (fulfilled offline by admin)' },
  ]);

  console.log('✅ Seed complete.');
  await mongoose.connection.close();
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
