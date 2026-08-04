import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal } from 'lucide-react';
import api from '../api';
import ProductCard from '../components/ProductCard';

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const activeCat = params.get('cat') || 'all';
  const bestSeller = params.get('bestSeller') === 'true';
  const featured = params.get('featured') === 'true';
  const newArrival = params.get('newArrival') === 'true';
  const offers = params.get('offers') === 'true';
  const [sort, setSort] = useState('featured');
  const [query, setQuery] = useState(params.get('search') || '');
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Keep the search box in sync when the URL's ?search= changes from
  // elsewhere (e.g. navbar dropdown links) while already on this page.
  useEffect(() => {
    setQuery(params.get('search') || '');
  }, [params]);

  const setCat = (slug) => {
    if (slug === 'all') setParams({});
    else setParams({ cat: slug });
  };

  const activeFilterLabel = bestSeller ? 'Best Sellers'
    : featured ? 'Featured'
    : newArrival ? 'New Arrivals'
    : offers ? 'Offers'
    : null;

  // Load categories once
  useEffect(() => {
    api.get('/products/categories').then((res) => {
      setCategories(res.data.categories || []);
    }).catch(() => {});
  }, []);

  // Load products whenever filters change
  const loadProducts = useCallback(() => {
    setLoading(true);
    const sortParam = sort === 'price-asc' ? 'price-asc' : sort === 'price-desc' ? 'price-desc' : undefined;
    api.get('/products', {
      params: {
        category: activeCat !== 'all' ? activeCat : undefined,
        search: query.trim() || undefined,
        sort: sortParam,
        bestSeller: bestSeller || undefined,
        featured: featured || undefined,
        newArrival: newArrival || undefined,
        offers: offers || undefined,
      },
    })
      .then((res) => setProducts(res.data.products || []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [activeCat, sort, query, bestSeller, featured, newArrival, offers]);

  useEffect(() => { loadProducts(); }, [loadProducts]);

  // Client-side fallback: rating sort isn't supported by the API, so handle it here.
  const displayed = sort === 'rating'
    ? [...products].sort((a, b) => (b.rating || 0) - (a.rating || 0))
    : products;

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-semibold">
          {activeFilterLabel || 'Shop all products'}
        </h1>
        <p className="text-ink-900/60 dark:text-cream-100/60 text-sm mt-1.5">
          {displayed.length} products across Unani, Ayurveda &amp; Agro
        </p>
      </div>

      <div className="flex flex-wrap gap-3 items-center justify-between mb-8">
        <div className="flex flex-wrap gap-2.5">
          {[{ slug: 'all', name: 'All' }, ...categories].map((c) => (
            <button
              key={c.slug}
              onClick={() => setCat(c.slug)}
              className={`px-4.5 px-[18px] py-2 rounded-full text-[13px] font-semibold border transition-colors ${
                activeCat === c.slug
                  ? 'bg-forest-700 dark:bg-leaf-500 text-white dark:text-forest-900 border-forest-700 dark:border-leaf-500'
                  : 'bg-white dark:bg-[#30352C] text-ink-900/60 dark:text-cream-100/60 border-forest-700/10 dark:border-gold-300/10 hover:border-gold-400'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>

        <div className="flex gap-2.5 items-center">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search…"
            className="bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-full px-4 py-2 text-sm outline-none w-40"
          />
          <div className="flex items-center gap-2 bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-full px-3.5 py-2">
            <SlidersHorizontal size={14} />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="bg-transparent text-sm outline-none"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-24 text-ink-900/50 dark:text-cream-100/50">
          Loading products…
        </div>
      ) : displayed.length === 0 ? (
        <div className="text-center py-24 text-ink-900/50 dark:text-cream-100/50">
          No products found. Try a different search or category.
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {displayed.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}