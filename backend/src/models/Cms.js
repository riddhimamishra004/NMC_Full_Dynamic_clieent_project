import mongoose from 'mongoose';
const { Schema } = mongoose;

export const Banner = mongoose.model('Banner', new Schema({
  title: String,
  subtitle: String,
  buttonText: String,
  buttonLink: String,
  mediaType: { type: String, enum: ['image', 'video'], default: 'image' },
  desktopImage: { type: String, required: true }, // holds an image URL, or a video URL when mediaType === 'video'
  mobileImage: String,
  sortOrder: { type: Number, default: 0 },
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },
}, { timestamps: true }));

// Singleton document (key: 'default') holding every editable About-page section.
export const AboutPage = mongoose.model('AboutPage', new Schema({
  key: { type: String, default: 'default', unique: true },
  aboutCompany: { type: String, default: '' },
  cmdMessage: { type: String, default: '' },
  cmdName: { type: String, default: '' },
  cmdDesignation: { type: String, default: '' },
  cmdPhoto: String,
  mission: { type: String, default: '' },
  missionStatement: { type: String, default: '' },
  missionPoints: [{ type: String }],
  vision: { type: String, default: '' },
  visionStatement: { type: String, default: '' },
  visionPoints: [{ type: String }],
  coreValues: [{
    title: String,
    description: String,
    icon: String,
  }],
  whyChooseUs: [{
    title: String,
    description: String,
    icon: String,
  }],
  companyImages: [{ type: String }],
}, { timestamps: true }));

export const Team = mongoose.model('Team', new Schema({
  name: { type: String, required: true },
  designation: String,
  photo: String,
  description: String,
  socialLinks: {
    facebook: String,
    instagram: String,
    twitter: String,
    linkedin: String,
  },
  sortOrder: { type: Number, default: 0 },
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },
}, { timestamps: true }));

export const Testimonial = mongoose.model('Testimonial', new Schema({
  customerName: { type: String, required: true },
  image: String,
  rating: { type: Number, min: 1, max: 5, default: 5 },
  review: { type: String, required: true },
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },
}, { timestamps: true }));

export const Blog = mongoose.model('Blog', new Schema({
  title: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  thumbnail: String,
  content: { type: String, required: true },
  category: String,
  tags: [{ type: String }],
  seoTitle: String,
  seoDescription: String,
  publishDate: { type: Date, default: Date.now },
  status: { type: String, enum: ['published', 'draft'], default: 'draft' },
}, { timestamps: true }));

export const Faq = mongoose.model('Faq', new Schema({
  question: { type: String, required: true },
  answer: { type: String, required: true },
  sortOrder: { type: Number, default: 0 },
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },
}, { timestamps: true }));

export const Contact = mongoose.model('Contact', new Schema({
  name: { type: String, required: true },
  email: String,
  phone: String,
  subject: String,
  message: { type: String, required: true },
  isRead: { type: Boolean, default: false },
}, { timestamps: true }));

export const Gallery = mongoose.model('Gallery', new Schema({
  type: { type: String, enum: ['image', 'video'], default: 'image' },
  url: { type: String, required: true },
  title: String,
  sortOrder: { type: Number, default: 0 },
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },
}, { timestamps: true }));

export const Notification = mongoose.model('Notification', new Schema({
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { type: String, enum: ['push', 'announcement'], default: 'announcement' },
  audience: { type: String, enum: ['all', 'customers', 'distributors'], default: 'all' },
  status: { type: String, enum: ['draft', 'sent'], default: 'draft' },
  sentAt: Date,
}, { timestamps: true }));

// Singleton document (key: 'default') for company/site settings.
export const SiteSettings = mongoose.model('SiteSettings', new Schema({
  key: { type: String, default: 'default', unique: true },
  companyName: { type: String, default: 'NMC' },
  logo: String,
  favicon: String,
  email: String,
  phone: String,
  whatsapp: String,
  address: String,
  socialLinks: {
    facebook: String,
    instagram: String,
    twitter: String,
    youtube: String,
    linkedin: String,
  },
  seo: {
    metaTitle: String,
    metaDescription: String,
    keywords: String,
  },
}, { timestamps: true }));
