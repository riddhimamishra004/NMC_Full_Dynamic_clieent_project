import StatusBadge from '../components/StatusBadge';

const statusOptions = [{ value: 'active', label: 'Active' }, { value: 'inactive', label: 'Inactive' }];

export const categoryConfig = {
  title: 'Categories',
  endpoint: '/categories',
  searchPlaceholder: 'Search categories…',
  defaultValues: { name: '', description: '', image: '', status: 'active' },
  columns: [
    { key: 'image', header: 'Image', render: (r) => r.image ? <img src={r.image} className="w-9 h-9 rounded-lg object-cover" /> : '—' },
    { key: 'name', header: 'Name' },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ],
  fields: [
    { name: 'name', label: 'Category Name', required: true },
    { name: 'description', label: 'Description', type: 'textarea' },
    { name: 'image', label: 'Image', type: 'image' },
    { name: 'status', label: 'Status', type: 'select', options: statusOptions },
  ],
};

export const subCategoryConfig = {
  title: 'Sub Categories',
  endpoint: '/subcategories',
  searchPlaceholder: 'Search sub categories…',
  defaultValues: { name: '', categoryId: '', description: '', image: '', status: 'active', sortOrder: 0 },
  columns: [
    { key: 'name', header: 'Name' },
    { key: 'category', header: 'Category', render: (r) => r.categoryId?.name || '—' },
    { key: 'sortOrder', header: 'Order' },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ],
  fields: [
    { name: 'name', label: 'Sub Category Name', required: true },
    { name: 'categoryId', label: 'Parent Category', type: 'relation', relationEndpoint: '/categories', relationLabelKey: 'name', required: true },
    { name: 'description', label: 'Description', type: 'textarea' },
    { name: 'image', label: 'Image', type: 'image' },
    { name: 'sortOrder', label: 'Sort Order', type: 'number' },
    { name: 'status', label: 'Status', type: 'select', options: statusOptions },
  ],
};

export const bannerConfig = {
  title: 'Banners',
  endpoint: '/banners',
  searchPlaceholder: 'Search banners…',
  defaultValues: { title: '', subtitle: '', buttonText: '', buttonLink: '', mediaType: 'image', desktopImage: '', mobileImage: '', status: 'active', sortOrder: 0 },
  columns: [
    { key: 'desktopImage', header: 'Media', render: (r) => r.mediaType === 'video'
      ? <video src={r.desktopImage} className="w-14 h-9 rounded-lg object-cover" muted />
      : (r.desktopImage ? <img src={r.desktopImage} className="w-14 h-9 rounded-lg object-cover" /> : '—') },
    { key: 'title', header: 'Title' },
    { key: 'mediaType', header: 'Type' },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ],
  fields: [
    { name: 'title', label: 'Title' },
    { name: 'subtitle', label: 'Subtitle' },
    { name: 'buttonText', label: 'Button Text' },
    { name: 'buttonLink', label: 'Button Link' },
    { name: 'mediaType', label: 'Media Type', type: 'select', options: [{ value: 'image', label: 'Image' }, { value: 'video', label: 'Video' }] },
    { name: 'desktopImage', label: 'Hero Media (Image or Video)', type: 'media', required: true },
    { name: 'mobileImage', label: 'Mobile Image (optional)', type: 'image' },
    { name: 'sortOrder', label: 'Sort Order', type: 'number' },
    { name: 'status', label: 'Status', type: 'select', options: statusOptions },
  ],
};

export const teamConfig = {
  title: 'Team',
  endpoint: '/team',
  searchPlaceholder: 'Search team members…',
  defaultValues: { name: '', designation: '', photo: '', description: '', status: 'active', sortOrder: 0 },
  columns: [
    { key: 'photo', header: 'Photo', render: (r) => r.photo ? <img src={r.photo} className="w-9 h-9 rounded-full object-cover" /> : '—' },
    { key: 'name', header: 'Name' },
    { key: 'designation', header: 'Designation' },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ],
  fields: [
    { name: 'name', label: 'Name', required: true },
    { name: 'designation', label: 'Designation' },
    { name: 'photo', label: 'Photo', type: 'image' },
    { name: 'description', label: 'Description', type: 'textarea' },
    { name: 'sortOrder', label: 'Sort Order', type: 'number' },
    { name: 'status', label: 'Status', type: 'select', options: statusOptions },
  ],
};

export const testimonialConfig = {
  title: 'Testimonials',
  endpoint: '/testimonials',
  searchPlaceholder: 'Search testimonials…',
  defaultValues: { customerName: '', image: '', rating: 5, review: '', status: 'active' },
  columns: [
    { key: 'image', header: 'Photo', render: (r) => r.image ? <img src={r.image} className="w-9 h-9 rounded-full object-cover" /> : '—' },
    { key: 'customerName', header: 'Customer' },
    { key: 'rating', header: 'Rating' },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ],
  fields: [
    { name: 'customerName', label: 'Customer Name', required: true },
    { name: 'image', label: 'Photo', type: 'image' },
    { name: 'rating', label: 'Rating (1-5)', type: 'number' },
    { name: 'review', label: 'Review', type: 'textarea', required: true },
    { name: 'status', label: 'Status', type: 'select', options: statusOptions },
  ],
};

export const blogConfig = {
  title: 'Blog',
  endpoint: '/blogs',
  searchPlaceholder: 'Search posts…',
  defaultValues: { title: '', slug: '', thumbnail: '', content: '', category: '', tags: [], status: 'draft' },
  columns: [
    { key: 'thumbnail', header: 'Thumb', render: (r) => r.thumbnail ? <img src={r.thumbnail} className="w-12 h-9 rounded-lg object-cover" /> : '—' },
    { key: 'title', header: 'Title' },
    { key: 'category', header: 'Category' },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ],
  fields: [
    { name: 'title', label: 'Title', required: true },
    { name: 'slug', label: 'Slug', required: true },
    { name: 'thumbnail', label: 'Thumbnail', type: 'image' },
    { name: 'category', label: 'Category' },
    { name: 'tags', label: 'Tags', type: 'tags' },
    { name: 'content', label: 'Content', type: 'textarea', required: true },
    { name: 'seoTitle', label: 'SEO Title' },
    { name: 'seoDescription', label: 'SEO Description', type: 'textarea' },
    { name: 'status', label: 'Status', type: 'select', options: [{ value: 'draft', label: 'Draft' }, { value: 'published', label: 'Published' }] },
  ],
};

export const faqConfig = {
  title: 'FAQs',
  endpoint: '/faqs',
  searchPlaceholder: 'Search FAQs…',
  defaultValues: { question: '', answer: '', sortOrder: 0, status: 'active' },
  columns: [
    { key: 'question', header: 'Question' },
    { key: 'sortOrder', header: 'Order' },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ],
  fields: [
    { name: 'question', label: 'Question', required: true },
    { name: 'answer', label: 'Answer', type: 'textarea', required: true },
    { name: 'sortOrder', label: 'Sort Order', type: 'number' },
    { name: 'status', label: 'Status', type: 'select', options: statusOptions },
  ],
};

export const galleryConfig = {
  title: 'Gallery',
  endpoint: '/gallery',
  searchPlaceholder: 'Search gallery…',
  defaultValues: { type: 'image', url: '', title: '', sortOrder: 0, status: 'active' },
  columns: [
    { key: 'url', header: 'Preview', render: (r) => r.type === 'image' ? <img src={r.url} className="w-12 h-9 rounded-lg object-cover" /> : '🎬' },
    { key: 'title', header: 'Title' },
    { key: 'type', header: 'Type' },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ],
  fields: [
    { name: 'title', label: 'Title' },
    { name: 'type', label: 'Type', type: 'select', options: [{ value: 'image', label: 'Image' }, { value: 'video', label: 'Video' }] },
    { name: 'url', label: 'Image (upload) or paste video URL manually after saving', type: 'image', required: true },
    { name: 'sortOrder', label: 'Sort Order', type: 'number' },
    { name: 'status', label: 'Status', type: 'select', options: statusOptions },
  ],
};

export const notificationConfig = {
  title: 'Notifications',
  endpoint: '/notifications',
  searchPlaceholder: 'Search notifications…',
  defaultValues: { title: '', message: '', type: 'announcement', audience: 'all', status: 'draft' },
  columns: [
    { key: 'title', header: 'Title' },
    { key: 'type', header: 'Type' },
    { key: 'audience', header: 'Audience' },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ],
  fields: [
    { name: 'title', label: 'Title', required: true },
    { name: 'message', label: 'Message', type: 'textarea', required: true },
    { name: 'type', label: 'Type', type: 'select', options: [{ value: 'announcement', label: 'Announcement' }, { value: 'push', label: 'Push' }] },
    { name: 'audience', label: 'Audience', type: 'select', options: [{ value: 'all', label: 'All' }, { value: 'customers', label: 'Customers' }, { value: 'distributors', label: 'Distributors' }] },
    { name: 'status', label: 'Status', type: 'select', options: [{ value: 'draft', label: 'Draft' }, { value: 'sent', label: 'Sent' }] },
  ],
};

export const couponConfig = {
  title: 'Coupons',
  endpoint: '/coupons',
  searchPlaceholder: 'Search coupon codes…',
  defaultValues: { code: '', type: 'percentage', value: 10, minOrderValue: 0, maxDiscount: null, usageLimit: null, status: 'active' },
  columns: [
    { key: 'code', header: 'Code' },
    { key: 'type', header: 'Type' },
    { key: 'value', header: 'Value', render: (r) => (r.type === 'percentage' ? `${r.value}%` : `₹${r.value}`) },
    { key: 'usedCount', header: 'Used' },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ],
  fields: [
    { name: 'code', label: 'Coupon Code (e.g. NMC10)', required: true },
    { name: 'type', label: 'Discount Type', type: 'select', options: [{ value: 'percentage', label: 'Percentage (%)' }, { value: 'flat', label: 'Flat (₹)' }] },
    { name: 'value', label: 'Discount Value', type: 'number', required: true },
    { name: 'minOrderValue', label: 'Minimum Order Value (₹)', type: 'number' },
    { name: 'maxDiscount', label: 'Max Discount Cap (₹, optional)', type: 'number' },
    { name: 'usageLimit', label: 'Usage Limit (optional)', type: 'number' },
    { name: 'status', label: 'Status', type: 'select', options: statusOptions },
  ],
};
