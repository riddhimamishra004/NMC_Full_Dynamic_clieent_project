import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Minus, Plus, ShoppingCart, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function CartDrawer() {
  const { items, changeQty, removeFromCart, subtotal, drawerOpen, setDrawerOpen } = useCart();

  return (
    <>
      <div
        onClick={() => setDrawerOpen(false)}
        className={`fixed inset-0 bg-black/60 z-[98] transition-opacity ${
          drawerOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />
      <div
        className={`fixed top-0 right-0 h-full w-[480px] max-w-[94vw] bg-[#111510] z-[99] shadow-2xl shadow-black/50 flex flex-col transition-transform duration-300 border-l border-[#555C48]/30 ${
          drawerOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-7 py-6 border-b border-[#555C48]/25">
          <div>
            <h3 className="font-display text-xl font-semibold text-[#F5F1E7]">Your Cart</h3>
            <p className="text-[12px] text-[#D6D2C8]/50 mt-0.5">
              {items.length} item{items.length === 1 ? '' : 's'}
            </p>
          </div>
          <button
            onClick={() => setDrawerOpen(false)}
            className="w-10 h-10 rounded-full bg-[#30352C] hover:bg-[#3a4033] flex items-center justify-center text-[#F5F1E7] transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-4">
          {items.length === 0 && (
            <div className="text-center py-20 text-[#D6D2C8]/50">
              <ShoppingCart size={40} className="mx-auto mb-4 opacity-60" />
              Your cart is empty. <br /> Add some natural goodness!
            </div>
          )}
          <AnimatePresence initial={false}>
            {items.map((item, i) => {
              const key = item._id || item.id;
              return (
                <motion.div
                  key={key}
                  layout
                  initial={{ opacity: 0, y: 16, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, x: 40, scale: 0.95 }}
                  transition={{ duration: 0.3, delay: i * 0.03 }}
                  whileHover={{ y: -2 }}
                  className="group flex gap-4 bg-[#1B2117] border border-[#555C48]/25 rounded-2xl p-4 hover:border-[#9DAA5A]/50 hover:shadow-lg hover:shadow-black/30 transition-all duration-300"
                >
                  <Link
                    to={`/product/${item._id || item.id}`}
                    onClick={() => setDrawerOpen(false)}
                    className="w-24 h-24 rounded-xl bg-[#30352C] overflow-hidden shrink-0"
                  >
                    <img
                      src={item.images?.[0] || item.image || 'https://loremflickr.com/200/200/herbal,ayurveda,product'}
                      alt={item.name || item.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  </Link>

                  <div className="flex-1 min-w-0 flex flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/product/${item._id || item.id}`}
                        onClick={() => setDrawerOpen(false)}
                        className="text-[14.5px] font-semibold text-[#F5F1E7] leading-snug hover:text-[#C8A85A] transition-colors line-clamp-1"
                      >
                        {item.name || item.title}
                      </Link>
                      <button
                        onClick={() => removeFromCart(key)}
                        aria-label="Remove"
                        className="shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-[#D6D2C8]/40 hover:bg-red-500/10 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>

                    {item.shortDescription && (
                      <p className="text-[12px] text-[#D6D2C8]/50 leading-snug line-clamp-2 mt-1">
                        {item.shortDescription}
                      </p>
                    )}

                    <div className="flex items-center justify-between mt-auto pt-2.5">
                      <div className="flex items-center gap-2.5 bg-[#111510] rounded-full px-1 py-1 border border-[#555C48]/25">
                        <button
                          onClick={() => changeQty(key, -1)}
                          className="w-6 h-6 rounded-full flex items-center justify-center text-[#D6D2C8]/70 hover:bg-[#30352C] transition-colors"
                        >
                          <Minus size={11} />
                        </button>
                        <span className="text-[13px] w-4 text-center text-[#F5F1E7]">{item.qty}</span>
                        <button
                          onClick={() => changeQty(key, 1)}
                          className="w-6 h-6 rounded-full flex items-center justify-center text-[#D6D2C8]/70 hover:bg-[#30352C] transition-colors"
                        >
                          <Plus size={11} />
                        </button>
                      </div>
                      <span className="font-display font-semibold text-[15px] text-[#C8A85A]">
                        ₹{item.price * item.qty}
                      </span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        <div className="px-7 py-6 border-t border-[#555C48]/25">
          <div className="flex justify-between text-sm text-[#D6D2C8]/60 mb-4">
            <span>Subtotal</span>
            <b className="font-display text-lg text-[#F5F1E7]">₹{subtotal}</b>
          </div>
          <Link
            to="/checkout"
            onClick={() => setDrawerOpen(false)}
            className="w-full flex items-center justify-center gap-2 bg-[#9DAA5A] hover:bg-[#C8A85A] text-[#111510] font-bold py-3.5 rounded-full transition-colors"
          >
            Proceed to checkout →
          </Link>
        </div>
      </div>
    </>
  );
}
