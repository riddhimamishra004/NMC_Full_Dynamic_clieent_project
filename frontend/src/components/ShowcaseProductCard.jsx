import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

export default function ShowcaseProductCard({ product }) {
  const image = product.images?.[0] || 'https://loremflickr.com/400/400/herbal,ayurveda,product';

  return (
    <Link
      to={`/product/${product._id}`}
      className="group block bg-[#F5F1E7] rounded-2xl overflow-hidden shadow-lg shadow-black/20 hover:-translate-y-1 transition-transform duration-300"
    >
      <div className="aspect-square overflow-hidden bg-[#E7E1CF]">
        <img
          src={image}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className="p-4 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h3 className="font-display font-semibold text-[14.5px] text-[#1B2117] truncate">{product.name}</h3>
          <span className="text-[13px] text-[#1B2117]/60">₹{product.price}</span>
        </div>
        <span className="shrink-0 w-9 h-9 rounded-full bg-[#111510] text-[#F5F1E7] flex items-center justify-center group-hover:bg-[#9DAA5A] transition-colors">
          <ArrowUpRight size={15} />
        </span>
      </div>
    </Link>
  );
}
