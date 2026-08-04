export const categories = [
  { slug: 'unani', name: 'Unani', tagline: 'Classical medicine', count: 64, gradient: 'from-forest-600 to-forest-900' },
  { slug: 'ayurveda', name: 'Ayurveda', tagline: 'Herbal wellness', count: 122, gradient: 'from-leaf-500 to-forest-700' },
  { slug: 'agro', name: 'Agro', tagline: 'Farm & field', count: 58, gradient: 'from-gold-500 to-gold-600' },
];

export const products = [
  { id: 1, cat: 'unani', icon: '🫙', title: 'Unani Joint Care Oil', price: 349, old: 399, tag: 'Bestseller', bv: 18, stock: 42, rating: 4.6, reviews: 120, desc: 'A classical Unani formulation blended with sesame and herbal extracts to soothe joint discomfort and improve mobility.' },
  { id: 2, cat: 'ayurveda', icon: '🌿', title: 'Ashwagandha Capsules', price: 499, old: 599, tag: 'New', bv: 25, stock: 80, rating: 4.8, reviews: 340, desc: 'Pure Ashwagandha root extract capsules to support stress relief, energy and overall vitality.' },
  { id: 3, cat: 'agro', icon: '🌾', title: 'Organic Bio-Fertilizer 1kg', price: 279, old: null, tag: 'Farm Fresh', bv: 12, stock: 150, rating: 4.4, reviews: 58, desc: 'Chemical-free bio-fertilizer that improves soil health and boosts crop yield naturally.' },
  { id: 4, cat: 'unani', icon: '🍯', title: 'Unani Immunity Syrup', price: 225, old: 260, tag: null, bv: 10, stock: 65, rating: 4.5, reviews: 91, desc: 'Herbal Unani syrup crafted to strengthen natural immunity and daily vitality.' },
  { id: 5, cat: 'ayurveda', icon: '🧴', title: 'Herbal Hair Growth Oil', price: 399, old: null, tag: 'Bestseller', bv: 20, stock: 55, rating: 4.7, reviews: 210, desc: 'A nourishing blend of Bhringraj, Amla and coconut oil to strengthen roots and reduce hair fall.' },
  { id: 6, cat: 'agro', icon: '🌱', title: 'Neem-based Pest Spray', price: 329, old: 379, tag: null, bv: 15, stock: 90, rating: 4.3, reviews: 44, desc: 'Organic neem-based pest control spray, safe for crops, humans and the environment.' },
  { id: 7, cat: 'ayurveda', icon: '🍃', title: 'Triphala Churna 200g', price: 199, old: 249, tag: null, bv: 9, stock: 120, rating: 4.6, reviews: 175, desc: 'Traditional Triphala powder for digestion, detoxification and gut health.' },
  { id: 8, cat: 'unani', icon: '💧', title: 'Unani Digestive Drops', price: 275, old: null, tag: 'New', bv: 11, stock: 38, rating: 4.2, reviews: 30, desc: 'Fast-acting Unani drops formulated to relieve indigestion and bloating naturally.' },
  { id: 9, cat: 'agro', icon: '🌻', title: 'Organic Seed Starter Kit', price: 449, old: 499, tag: 'Bestseller', bv: 22, stock: 30, rating: 4.9, reviews: 65, desc: 'Everything you need to start an organic kitchen garden — seeds, soil booster and guide.' },
  { id: 10, cat: 'ayurveda', icon: '🫚', title: 'Turmeric Wellness Blend', price: 259, old: null, tag: null, bv: 13, stock: 100, rating: 4.5, reviews: 88, desc: 'A potent blend of turmeric, black pepper and ginger to support immunity and inflammation response.' },
  { id: 11, cat: 'unani', icon: '🧪', title: 'Unani Skin Elixir', price: 389, old: 429, tag: null, bv: 19, stock: 27, rating: 4.4, reviews: 52, desc: 'Time-tested Unani skin tonic for clear, radiant and healthy-looking skin.' },
  { id: 12, cat: 'agro', icon: '🪴', title: 'Vermicompost 5kg', price: 349, old: null, tag: 'Farm Fresh', bv: 16, stock: 70, rating: 4.6, reviews: 40, desc: 'Nutrient-rich vermicompost to naturally enrich soil and boost plant growth.' },
];

export const getProduct = (id) => products.find((p) => String(p.id) === String(id));
