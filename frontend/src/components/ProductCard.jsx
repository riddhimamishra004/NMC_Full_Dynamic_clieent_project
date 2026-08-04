import { Link, useNavigate } from 'react-router-dom';
import { Heart, Plus, Star } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { token } = useAuth();
  const navigate = useNavigate();
  const wishlisted = isWishlisted(product._id);

  const requireLogin = () => {
    navigate(`/login?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`);
  };

  const handleAddToCart = () => {
    if (!token) return requireLogin();
    addToCart(product, 1);
  };

  const handleToggleWishlist = () => {
    if (!token) return requireLogin();
    toggleWishlist(product);
  };

  return (
    <div className="group bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-[20px] overflow-hidden flex flex-col transition-all hover:-translate-y-1 hover:shadow-xl hover:border-gold-400/50">
      <Link to={`/product/${product._id}`} className="relative h-[170px] flex items-center justify-center bg-gradient-to-br from-forest-900/5 to-transparent dark:from-cream-100/5 overflow-hidden">
        {product.isBestSeller && (
          <span className="absolute top-3 left-3 text-[10.5px] font-bold px-2.5 py-1 rounded-full text-white bg-forest-900 z-10">
            Best Seller
          </span>
        )}
        {product.isNewArrival && !product.isBestSeller && (
          <span className="absolute top-3 left-3 text-[10.5px] font-bold px-2.5 py-1 rounded-full text-white bg-gold-600 z-10">
            New
          </span>
        )}
        {product.stock === 0 && (
          <span className="absolute top-3 left-3 text-[10.5px] font-bold px-2.5 py-1 rounded-full text-white bg-red-500 z-10">
            Out of Stock
          </span>
        )}
        {product.stock > 0 && product.stock <= 5 && (
          <span className="absolute top-3 left-3 text-[10.5px] font-bold px-2.5 py-1 rounded-full text-white bg-gold-500 z-10">
            Only {product.stock} left
          </span>
        )}
        <button
          onClick={(e) => { e.preventDefault(); handleToggleWishlist(); }}
          aria-label="Toggle wishlist"
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white dark:bg-[#111510] border border-forest-700/10 dark:border-gold-300/10 flex items-center justify-center z-10"
        >
          <Heart size={14} className={wishlisted ? 'text-red-500' : ''} fill={wishlisted ? 'currentColor' : 'none'} />
        </button>
        <img
          src={product.images?.[0] || 'https://loremflickr.com/300/300/herbal,ayurveda,product'}
          alt={product.name}
          className="w-full h-full object-cover"
        />
      </Link>
      <div className="p-4 flex flex-col gap-1.5 flex-1">
        <div className="text-[11px] uppercase tracking-wide text-ink-900/50 dark:text-cream-100/50">
          {product.categoryId?.name || ''}
        </div>
        <Link to={`/product/${product._id}`} className="font-display font-semibold text-[16px] leading-snug hover:text-forest-700 dark:hover:text-leaf-400">
          {product.name}
        </Link>
        {product.rating && (
          <div className="flex items-center gap-1 text-gold-500 text-xs">
            <Star size={12} fill="currentColor" strokeWidth={0} />
            {product.rating}
            {product.reviews && <span className="text-ink-900/40 dark:text-cream-100/40 ml-1">({product.reviews})</span>}
          </div>
        )}
        <div className="flex items-center justify-between mt-auto pt-2">
          <div className="font-display text-lg font-semibold text-forest-700 dark:text-leaf-400">
            ₹{product.price}
            {product.mrp > product.price && (
              <span className="font-body text-xs text-ink-900/40 dark:text-cream-100/40 line-through font-medium ml-1.5">
                ₹{product.mrp}
              </span>
            )}
          </div>
          <button
            onClick={handleAddToCart}
            disabled={product.stock === 0}
            className="w-9 h-9 rounded-full bg-forest-700 dark:bg-leaf-500 text-white dark:text-forest-900 flex items-center justify-center hover:bg-gold-500 dark:hover:bg-gold-400 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Plus size={17} />
          </button>
        </div>
      </div>
    </div>
  );
}