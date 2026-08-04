import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, ChevronRight } from 'lucide-react';
import api from '../api';

export default function CategoryShowcase() {
  const [categories, setCategories] = useState([]);
  const [active, setActive] = useState('All');

  useEffect(() => {
    api.get('/products/categories').then((res) => setCategories(res.data.categories || [])).catch(() => {});
  }, []);

  const pills = ['All', ...categories.map((c) => c.name)];
  const visible = active === 'All' ? categories : categories.filter((c) => c.name === active);

  return (
    <section className="max-w-7xl mx-auto px-6 py-20">
      <div className="flex flex-wrap items-start justify-between gap-6 mb-10">
        <div>
          <h2 className="font-['Cormorant_Garamond',serif] text-[38px] sm:text-[46px] text-[#F5F1E7] leading-tight">
            Explore Our Categories
          </h2>
          <p className="text-[13.5px] text-[#D6D2C8]/55 mt-2 max-w-md">
            Whatever your wellness needs, we have the perfect Unani, Ayurvedic, and organic
            products to bring nature into your home.
          </p>
        </div>
        <Link
          to="/shop"
          className="flex items-center gap-1.5 text-[13px] font-semibold text-[#111510] bg-[#9DAA5A] hover:bg-[#C8A85A] px-5 py-3 rounded-full transition-colors shrink-0"
        >
          Shop All <ChevronRight size={14} />
        </Link>
      </div>

      <div className="flex flex-wrap gap-2.5 mb-10">
        {pills.map((p) => (
          <button
            key={p}
            onClick={() => setActive(p)}
            className={`text-[12.5px] font-semibold px-4 py-2 rounded-full border transition-colors ${
              active === p
                ? 'bg-[#9DAA5A] border-[#9DAA5A] text-[#111510]'
                : 'border-[#555C48]/40 text-[#D6D2C8]/70 hover:border-[#9DAA5A]/50 hover:text-[#F5F1E7]'
            }`}
          >
            {p}
          </button>
        ))}
      </div>

      {categories.length === 0 ? (
        <p className="text-[#D6D2C8]/40 text-sm">No categories yet.</p>
      ) : (
        <AnimatePresence mode="wait">
          <motion.div
            key={active}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5"
          >
            {visible.map((c) => (
              <Link
                key={c._id}
                to={`/shop?cat=${c.slug}`}
                className="group block bg-[#F5F1E7] rounded-2xl overflow-hidden shadow-lg shadow-black/20 hover:-translate-y-1 transition-transform duration-300"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#E7E1CF]">
                  <img
                    src={c.image || `https://loremflickr.com/400/300/${encodeURIComponent(c.name)},herbal`}
                    alt={c.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-4 flex items-center justify-between gap-2">
                  <h3 className="font-display font-semibold text-[14.5px] text-[#1B2117] truncate">{c.name}</h3>
                  <span className="shrink-0 w-9 h-9 rounded-full bg-[#111510] text-[#F5F1E7] flex items-center justify-center group-hover:bg-[#9DAA5A] transition-colors">
                    <ArrowUpRight size={15} />
                  </span>
                </div>
              </Link>
            ))}
          </motion.div>
        </AnimatePresence>
      )}
    </section>
  );
}