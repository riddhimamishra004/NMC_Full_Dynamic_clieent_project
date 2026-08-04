import { Link } from 'react-router-dom';
import FloatingElements from './FloatingElements';

export default function Footer() {
  return (
    <footer className="relative z-10 bg-forest-900 text-[#DCE6DA] pt-14 pb-6 overflow-hidden">
      <FloatingElements count={5} />
      <div className="relative z-10 max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-10">
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-3 mb-4">
              <img src="/logo.jpeg" alt="NMC" className="h-11 w-11 rounded-full" />
              <b className="font-display text-lg text-white">NMC</b>
            </div>
            <p className="text-[13px] text-[#AEC0AA] leading-relaxed max-w-[280px]">
              NMC brings together the wisdom of Unani medicine, the balance of Ayurveda, and the strength of
              Agro-based living — all under one certified, trusted brand.
            </p>
          </div>
          <div>
            <h5 className="text-[12px] tracking-widest uppercase text-[#9CAD48] mb-4">Shop</h5>
            <ul className="flex flex-col gap-2.5 text-[13.5px] text-[#C7D4C4]">
              <li><a href="/shop?cat=unani" className="hover:text-[#9CAD48]">Unani</a></li>
              <li><a href="/shop?cat=ayurveda" className="hover:text-[#9CAD48]">Ayurveda</a></li>
              <li><a href="/shop?cat=agro" className="hover:text-[#9CAD48]">Agro</a></li>
              <li><Link to="/shop" className="hover:text-[#9CAD48]">All products</Link></li>
            </ul>
          </div>
          <div>
            <h5 className="text-[12px] tracking-widest uppercase text-[#9CAD48] mb-4">Company</h5>
            <ul className="flex flex-col gap-2.5 text-[13.5px] text-[#C7D4C4]">
              <li><Link to="/about" className="hover:text-[#9CAD48]">About us</Link></li>
              <li><Link to="/register" className="hover:text-[#9CAD48]">Become a Distributor</Link></li>
              <li><Link to="/about" className="hover:text-[#9CAD48]">Certifications</Link></li>
              <li><Link to="/contact" className="hover:text-[#9CAD48]">Careers</Link></li>
            </ul>
          </div>
          <div>
            <h5 className="text-[12px] tracking-widest uppercase text-[#9CAD48] mb-4">Support</h5>
            <ul className="flex flex-col gap-2.5 text-[13.5px] text-[#C7D4C4]">
              <li><Link to="/profile?tab=orders" className="hover:text-[#9CAD48]">Track order</Link></li>
              <li><Link to="/contact" className="hover:text-[#9CAD48]">Returns</Link></li>
              <li><Link to="/contact" className="hover:text-[#9CAD48]">Shipping info</Link></li>
              <li><Link to="/contact" className="hover:text-[#9CAD48]">Contact us</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10 pt-5 flex flex-wrap justify-between gap-2 text-[12.5px] text-[#93A490]">
          <span>© 2026 NMC — Unani · Ayurveda · Agro. All rights reserved.</span>
          <span>Made with 🌿 for natural living</span>
        </div>
      </div>
    </footer>
  );
}