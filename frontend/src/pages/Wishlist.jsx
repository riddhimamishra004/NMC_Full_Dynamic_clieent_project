import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Trash2 } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';

export default function Wishlist() {
  const { items, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-6 py-24 text-center">
        <Heart size={40} className="mx-auto mb-4 text-forest-800/30" />
        <h1 className="font-display text-2xl font-semibold mb-3">Your wishlist is empty</h1>
        <p className="text-ink-900/60 dark:text-cream-100/60 mb-6">Save products you love and find them here.</p>
        <Link to="/shop" className="bg-forest-700 dark:bg-leaf-500 text-white dark:text-forest-900 font-bold px-6 py-3 rounded-full">
          Browse products
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      <h1 className="font-display text-3xl font-semibold mb-8">My Wishlist</h1>
      <div className="flex flex-col gap-4">
        {items.map((p) => (
          <div key={p._id} className="flex items-center gap-4 bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-2xl p-4">
            <Link to={`/product/${p._id}`} className="w-16 h-16 rounded-xl overflow-hidden bg-forest-900/5 shrink-0">
              <img src={p.images?.[0] || 'https://loremflickr.com/100/100/herbal,ayurveda,product'} alt={p.name} className="w-full h-full object-cover" />
            </Link>
            <div className="flex-1 min-w-0">
              <Link to={`/product/${p._id}`} className="font-semibold hover:text-forest-700 truncate block">{p.name}</Link>
              <div className="text-forest-700 dark:text-leaf-400 font-display font-semibold">₹{p.price}</div>
            </div>
            <button
              onClick={() => { addToCart(p, 1); removeFromWishlist(p._id); }}
              className="flex items-center gap-1.5 bg-forest-800 text-white text-sm font-semibold px-4 py-2.5 rounded-full hover:bg-forest-900 transition-colors"
            >
              <ShoppingCart size={14} /> Move to cart
            </button>
            <button
              onClick={() => removeFromWishlist(p._id)}
              aria-label="Remove"
              className="w-9 h-9 rounded-full flex items-center justify-center text-forest-800/50 hover:bg-red-50 hover:text-red-500 transition-colors"
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
