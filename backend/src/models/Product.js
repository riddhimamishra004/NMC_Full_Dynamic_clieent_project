import mongoose from 'mongoose';
const { Schema } = mongoose;

const categorySchema = new Schema({
  name: { type: String, required: true },
  slug: { type: String, unique: true, sparse: true }, // auto-generated from name below
  icon: String,
  image: String,
  description: String,
  stock: { type: Number, default: 0 },
  parentId: { type: Schema.Types.ObjectId, ref: 'Category', default: null },
  sortOrder: { type: Number, default: 0 },
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  seoTitle: String,
  seoDescription: String,
}, { timestamps: true });

categorySchema.pre('validate', function generateSlug() {
  if (!this.slug && this.name) {
    this.slug = this.name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }
});

export const Category = mongoose.model('Category', categorySchema);

const subCategorySchema = new Schema({
  name: { type: String, required: true },
  slug: { type: String, unique: true, sparse: true }, // auto-generated from name below
  categoryId: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
  image: String,
  description: String,
  sortOrder: { type: Number, default: 0 },
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },
}, { timestamps: true });

subCategorySchema.pre('validate', function generateSubCategorySlug() {
  if (!this.slug && this.name) {
    this.slug = this.name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }
});

export const SubCategory = mongoose.model('SubCategory', subCategorySchema);

const productSchema = new Schema({
  name: { type: String, required: true },
  productCode: { type: String, unique: true, sparse: true },
  sku: { type: String, unique: true, sparse: true },
  categoryId: { type: Schema.Types.ObjectId, ref: 'Category', default: null },
  subCategoryId: { type: Schema.Types.ObjectId, ref: 'SubCategory', default: null },
  brand: String,

  description: String,
  shortDescription: String,
  benefits: [{ type: String }],
  ingredients: [{ type: String }],
  usage: String,

  images: [{ type: String }],

  // Pricing
  mrp: { type: Number, default: 0 },
  price: { type: Number, required: true }, // selling price (kept as `price` for storefront compatibility)
  distributorPrice: { type: Number, default: 0 },
  bvValue: { type: Number, default: 0 },

  stock: { type: Number, default: 0 },
  weight: String,
  tags: [{ type: String }],

  isFeatured: { type: Boolean, default: false },
  isBestSeller: { type: Boolean, default: false },
  isNewArrival: { type: Boolean, default: false },

  status: { type: String, enum: ['active', 'inactive', 'draft'], default: 'active' },
  isActive: { type: Boolean, default: true }, // legacy flag, kept in sync with `status`

  seoTitle: String,
  seoDescription: String,

  variants: [{
    variantName: String,
    sku: String,
    priceDelta: { type: Number, default: 0 },
  }],
}, { timestamps: true });

productSchema.pre('save', function syncIsActive() {
  this.isActive = this.status === 'active';
});

export const Product = mongoose.model('Product', productSchema);