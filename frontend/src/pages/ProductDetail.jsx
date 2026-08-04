import { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Star, Minus, Plus, ShieldCheck, Truck, Leaf, Heart, Share2, ZoomIn,
} from 'lucide-react';
import api from '../api';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import ProductCard from '../components/ProductCard';

const TABS = ['Description', 'Ingredients', 'Specifications', 'Shipping', 'Reviews'];

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { token } = useAuth();

  const requireLogin = (redirectTo) => {
    navigate(`/login?redirect=${encodeURIComponent(redirectTo || window.location.pathname)}`);
  };

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [reviewStats, setReviewStats] = useState({ count: 0, avgRating: 0 });
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [activeImage, setActiveImage] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState('Description');

  const [reviewForm, setReviewForm] = useState({ name: '', rating: 5, comment: '' });
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewMsg, setReviewMsg] = useState('');

  const loadReviews = useCallback(() => {
    api.get(`/products/${id}/reviews`).then((res) => {
      setReviews(res.data.reviews || []);
      setReviewStats({ count: res.data.count || 0, avgRating: res.data.avgRating || 0 });
    }).catch(() => {});
  }, [id]);

  useEffect(() => {
    setLoading(true);
    setNotFound(false);
    setActiveImage(0);
    setQty(1);

    api.get(`/products/${id}`)
      .then((res) => {
        const p = res.data.product;
        setProduct(p);
        if (p?.categoryId?.slug) {
          api.get('/products', { params: { category: p.categoryId.slug } })
            .then((r) => setRelated((r.data.products || []).filter((x) => x._id !== p._id).slice(0, 4)))
            .catch(() => {});
        }
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));

    loadReviews();
  }, [id, loadReviews]);

  const submitReview = async (e) => {
    e.preventDefault();
    setReviewMsg('');
    if (!reviewForm.name.trim() || !reviewForm.comment.trim()) {
      setReviewMsg('Please add your name and a comment.');
      return;
    }
    setReviewSubmitting(true);
    try {
      await api.post(`/products/${id}/reviews`, reviewForm);
      setReviewMsg('Thanks! Your review will appear after approval.');
      setReviewForm({ name: '', rating: 5, comment: '' });
    } catch (err) {
      setReviewMsg(err.response?.data?.message || 'Could not submit review.');
    } finally {
      setReviewSubmitting(false);
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try { await navigator.share({ title: product?.name, url }); } catch { /* cancelled */ }
    } else {
      await navigator.clipboard.writeText(url);
      setReviewMsg(''); // no-op, avoid lint
      alert('Product link copied to clipboard!');
    }
  };

  const buyNow = () => {
    addToCart(product, qty, { openDrawer: false });
    if (!token) return requireLogin('/checkout');
    navigate('/checkout');
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-24 text-center text-ink-900/50 dark:text-cream-100/50">
        Loading product…
      </div>
    );
  }

  if (notFound || !product) return <Link to="/shop" replace>Product not found — back to shop</Link>;

  const images = product.images?.length ? product.images : [
    'https://loremflickr.com/500/500/herbal,ayurveda,product',
  ];
  const wishlisted = isWishlisted(product._id);
  const rating = reviewStats.avgRating || 0;

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      <div className="text-sm text-ink-900/50 dark:text-cream-100/50 mb-6">
        <Link to="/">Home</Link> / <Link to="/shop">Shop</Link>
        {product.categoryId && (
          <> / <Link to={`/shop?cat=${product.categoryId.slug}`}>{product.categoryId.name}</Link></>
        )}
        {' '}/ <span className="text-ink-900 dark:text-cream-50">{product.name}</span>
      </div>

      <div className="grid md:grid-cols-2 gap-12">
        {/* Gallery */}
        <div>
          <div
            className="relative bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-[26px] h-[380px] md:h-[440px] overflow-hidden cursor-zoom-in group"
            onClick={() => setZoomed(true)}
          >
            <img src={images[activeImage]} alt={product.name} className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105" />
            <div className="absolute bottom-3 right-3 w-8 h-8 rounded-full bg-white/90 flex items-center justify-center text-forest-800">
              <ZoomIn size={15} />
            </div>
          </div>
          {images.length > 1 && (
            <div className="flex gap-3 mt-4 overflow-x-auto">
              {images.map((img, i) => (
                <button
                  key={img + i}
                  onClick={() => setActiveImage(i)}
                  className={`w-16 h-16 rounded-xl overflow-hidden border-2 shrink-0 transition-colors ${
                    activeImage === i ? 'border-gold-400' : 'border-forest-700/10 dark:border-gold-300/10'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <div className="text-[11px] uppercase tracking-wide text-forest-700 dark:text-leaf-400 font-bold mb-2">
            {product.categoryId?.name || product.brand || ''}
          </div>
          <div className="flex items-start justify-between gap-3">
            <h1 className="font-display text-3xl md:text-[34px] font-semibold leading-tight">{product.name}</h1>
            <div className="flex gap-2 shrink-0">
              <button
                onClick={() => (token ? toggleWishlist(product) : requireLogin())}
                aria-label="Wishlist"
                className="w-11 h-11 rounded-full border border-forest-700/15 dark:border-gold-300/20 flex items-center justify-center"
              >
                <Heart size={17} className={wishlisted ? 'text-red-500' : ''} fill={wishlisted ? 'currentColor' : 'none'} />
              </button>
              <button
                onClick={handleShare}
                aria-label="Share"
                className="w-11 h-11 rounded-full border border-forest-700/15 dark:border-gold-300/20 flex items-center justify-center"
              >
                <Share2 size={16} />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 mt-3 text-sm">
            <div className="flex text-gold-500">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} size={15} fill={i < Math.round(rating) ? 'currentColor' : 'none'} strokeWidth={1.5} />
              ))}
            </div>
            <span className="text-ink-900/50 dark:text-cream-100/50">
              {rating || '—'} · {reviewStats.count} review{reviewStats.count === 1 ? '' : 's'}
            </span>
          </div>

          <div className="flex items-baseline gap-3 mt-5">
            <span className="font-display text-3xl font-semibold text-forest-700 dark:text-leaf-400">
              ₹{product.price}
            </span>
            {product.mrp > product.price && (
              <span className="text-ink-900/40 dark:text-cream-100/40 line-through text-lg">₹{product.mrp}</span>
            )}
            {product.bvValue > 0 && (
              <span className="text-[12px] font-bold bg-gold-500/15 text-gold-600 dark:text-gold-300 px-2.5 py-1 rounded-full">
                +{product.bvValue} BV
              </span>
            )}
          </div>

          <p className="text-ink-900/60 dark:text-cream-100/60 mt-5 leading-relaxed">
            {product.shortDescription || product.description}
          </p>

          <div className="text-sm mt-4">
            {product.stock > 0 ? (
              <span className={`font-semibold ${product.stock <= 5 ? 'text-gold-500' : 'text-leaf-600 dark:text-leaf-400'}`}>
                {product.stock <= 5 ? `⚠ Only ${product.stock} left — order soon!` : `✓ In stock (${product.stock} available)`}
              </span>
            ) : (
              <span className="text-red-500 font-semibold">Out of stock</span>
            )}
          </div>

          <div className="flex items-center gap-4 mt-7">
            <div className="flex items-center border border-forest-700/15 dark:border-gold-300/20 rounded-full">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="w-11 h-11 flex items-center justify-center">
                <Minus size={15} />
              </button>
              <span className="w-8 text-center font-semibold">{qty}</span>
              <button onClick={() => setQty((q) => q + 1)} className="w-11 h-11 flex items-center justify-center">
                <Plus size={15} />
              </button>
            </div>
            <button
              onClick={() => (token ? addToCart(product, qty) : requireLogin())}
              disabled={product.stock <= 0}
              className="flex-1 bg-forest-700 dark:bg-leaf-500 text-white dark:text-forest-900 font-bold py-3.5 rounded-full hover:bg-forest-800 dark:hover:bg-leaf-400 transition-colors disabled:opacity-50"
            >
              Add to cart — ₹{product.price * qty}
            </button>
          </div>

          <button
            onClick={buyNow}
            disabled={product.stock <= 0}
            className="w-full mt-3 border-2 border-forest-700 dark:border-leaf-500 text-forest-700 dark:text-leaf-400 font-bold py-3.5 rounded-full hover:bg-forest-700 hover:text-white dark:hover:bg-leaf-500 dark:hover:text-forest-900 transition-colors disabled:opacity-50"
          >
            Buy now
          </button>

          <div className="grid grid-cols-3 gap-3 mt-8 pt-7 border-t border-forest-700/10 dark:border-gold-300/10 text-center">
            <div>
              <Leaf size={18} className="mx-auto mb-1.5 text-forest-700 dark:text-leaf-400" />
              <div className="text-[11.5px] text-ink-900/60 dark:text-cream-100/60">100% Natural</div>
            </div>
            <div>
              <ShieldCheck size={18} className="mx-auto mb-1.5 text-forest-700 dark:text-leaf-400" />
              <div className="text-[11.5px] text-ink-900/60 dark:text-cream-100/60">Lab Certified</div>
            </div>
            <div>
              <Truck size={18} className="mx-auto mb-1.5 text-forest-700 dark:text-leaf-400" />
              <div className="text-[11.5px] text-ink-900/60 dark:text-cream-100/60">Fast Delivery</div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-16">
        <div className="flex flex-wrap gap-2 border-b border-forest-700/10 dark:border-gold-300/10 mb-6">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setActiveTab(t)}
              className={`px-5 py-3 text-sm font-semibold border-b-2 -mb-px transition-colors ${
                activeTab === t
                  ? 'border-gold-400 text-forest-800 dark:text-cream-50'
                  : 'border-transparent text-ink-900/50 dark:text-cream-100/50 hover:text-forest-800'
              }`}
            >
              {t}{t === 'Reviews' ? ` (${reviewStats.count})` : ''}
            </button>
          ))}
        </div>

        {activeTab === 'Description' && (
          <p className="text-ink-900/70 dark:text-cream-100/70 leading-relaxed max-w-3xl">
            {product.description || 'No description available.'}
          </p>
        )}

        {activeTab === 'Ingredients' && (
          <div className="max-w-3xl">
            {product.ingredients?.length ? (
              <ul className="list-disc list-inside space-y-1.5 text-ink-900/70 dark:text-cream-100/70">
                {product.ingredients.map((ing, i) => <li key={i}>{ing}</li>)}
              </ul>
            ) : <p className="text-ink-900/50 dark:text-cream-100/50">No ingredient information available.</p>}
            {product.benefits?.length > 0 && (
              <>
                <h4 className="font-display font-semibold mt-6 mb-2">Benefits</h4>
                <ul className="list-disc list-inside space-y-1.5 text-ink-900/70 dark:text-cream-100/70">
                  {product.benefits.map((b, i) => <li key={i}>{b}</li>)}
                </ul>
              </>
            )}
            {product.usage && (
              <>
                <h4 className="font-display font-semibold mt-6 mb-2">Usage</h4>
                <p className="text-ink-900/70 dark:text-cream-100/70">{product.usage}</p>
              </>
            )}
          </div>
        )}

        {activeTab === 'Specifications' && (
          <div className="max-w-3xl grid sm:grid-cols-2 gap-y-3 text-sm">
            <SpecRow label="SKU" value={product.sku} />
            <SpecRow label="Brand" value={product.brand} />
            <SpecRow label="Weight" value={product.weight} />
            <SpecRow label="Category" value={product.categoryId?.name} />
            <SpecRow label="Tags" value={product.tags?.join(', ')} />
          </div>
        )}

        {activeTab === 'Shipping' && (
          <div className="max-w-3xl text-ink-900/70 dark:text-cream-100/70 leading-relaxed space-y-2">
            <p>Free shipping on prepaid orders above ₹999. Standard delivery in 3–7 business days across India.</p>
            <p>Cash on Delivery available. Orders are dispatched from the nearest partner warehouse.</p>
          </div>
        )}

        {activeTab === 'Reviews' && (
          <div className="max-w-3xl">
            <div className="flex flex-col gap-5 mb-8">
              {reviews.length === 0 ? (
                <p className="text-ink-900/50 dark:text-cream-100/50">No reviews yet — be the first to review this product.</p>
              ) : (
                reviews.map((r) => (
                  <div key={r._id} className="border-b border-forest-700/10 dark:border-gold-300/10 pb-4">
                    <div className="flex items-center gap-2">
                      <div className="flex text-gold-500">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} size={13} fill={i < r.rating ? 'currentColor' : 'none'} strokeWidth={1.5} />
                        ))}
                      </div>
                      <span className="font-semibold text-sm">{r.name}</span>
                    </div>
                    <p className="text-ink-900/70 dark:text-cream-100/70 text-sm mt-1.5">{r.comment}</p>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={submitReview} className="bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-2xl p-6">
              <h4 className="font-display font-semibold mb-4">Write a review</h4>
              <div className="grid sm:grid-cols-2 gap-4 mb-4">
                <input
                  placeholder="Your name"
                  value={reviewForm.name}
                  onChange={(e) => setReviewForm((f) => ({ ...f, name: e.target.value }))}
                  className="bg-cream-100/60 dark:bg-white/5 border border-forest-700/10 dark:border-gold-300/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-gold-400"
                />
                <select
                  value={reviewForm.rating}
                  onChange={(e) => setReviewForm((f) => ({ ...f, rating: Number(e.target.value) }))}
                  className="bg-cream-100/60 dark:bg-white/5 border border-forest-700/10 dark:border-gold-300/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-gold-400"
                >
                  {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} star{n > 1 ? 's' : ''}</option>)}
                </select>
              </div>
              <textarea
                rows={3}
                placeholder="Share your experience…"
                value={reviewForm.comment}
                onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))}
                className="w-full bg-cream-100/60 dark:bg-white/5 border border-forest-700/10 dark:border-gold-300/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-gold-400 resize-none mb-4"
              />
              {reviewMsg && <div className="text-sm text-forest-700 dark:text-leaf-400 mb-3">{reviewMsg}</div>}
              <button
                type="submit"
                disabled={reviewSubmitting}
                className="bg-forest-800 text-white font-semibold px-6 py-3 rounded-full hover:bg-forest-900 transition-colors disabled:opacity-60"
              >
                {reviewSubmitting ? 'Submitting…' : 'Submit review'}
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Related */}
      {related.length > 0 && (
        <div className="mt-16">
          <h2 className="font-display text-2xl font-semibold mb-6">You may also like</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {related.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        </div>
      )}

      {/* Zoom modal */}
      {zoomed && (
        <div
          onClick={() => setZoomed(false)}
          className="fixed inset-0 bg-black/80 z-[100] flex items-center justify-center p-8 cursor-zoom-out"
        >
          <img src={images[activeImage]} alt={product.name} className="max-w-full max-h-full object-contain rounded-2xl" />
        </div>
      )}
    </div>
  );
}

function SpecRow({ label, value }) {
  if (!value) return null;
  return (
    <div className="flex gap-2">
      <span className="text-ink-900/50 dark:text-cream-100/50 min-w-[110px]">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
