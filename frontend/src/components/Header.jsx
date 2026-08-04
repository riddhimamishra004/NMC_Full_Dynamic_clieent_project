import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Search, Heart, ShoppingCart, Menu, X, User, ChevronDown } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import api from '../api';

const productLinks = [
  { to: '/shop', label: 'All Products' },
  { to: '/shop?bestSeller=true', label: 'Best Sellers' },
  { to: '/shop?featured=true', label: 'Featured Products' },
  { to: '/shop?newArrival=true', label: 'New Arrivals' },
  { to: '/shop?offers=true', label: 'Offers' },
];

const agricultureLinks = [
  { to: '/shop?cat=agro&search=organic farming', label: 'Organic Farming' },
  { to: '/shop?cat=agro&search=seeds', label: 'Seeds' },
  { to: '/shop?cat=agro&search=nutrition', label: 'Plant Nutrition' },
  { to: '/shop?cat=agro&search=fertilizer', label: 'Organic Fertilizers' },
  { to: '/shop?cat=agro&search=farmer', label: 'Farmer Support' },
  { to: '/shop?cat=agro&search=medicinal', label: 'Medicinal Plants' },
];

const wellnessLinks = [
  { to: '/shop?cat=wellness&search=immunity', label: 'Immunity' },
  { to: '/shop?cat=wellness&search=hair', label: 'Hair' },
  { to: '/shop?cat=wellness&search=skin', label: 'Skin' },
  { to: '/shop?cat=wellness&search=digestive', label: 'Digestive Care' },
  { to: '/shop?cat=wellness&search=women', label: "Women's Health" },
  { to: '/shop?cat=wellness&search=joint', label: 'Joint Care' },
  { to: '/shop?cat=wellness&search=respiratory', label: 'Respiratory Care' },
];

// Generic hoverable dropdown used for Products / Categories / Agriculture / Wellness
function NavDropdown({ label, isOpen, onEnter, onLeave, width = 'w-56', children }) {
  return (
    <div className="relative" onMouseEnter={onEnter} onMouseLeave={onLeave}>
      <button className="flex items-center gap-1 text-[13.5px] font-semibold pb-1 border-b-2 border-transparent text-[#D6D2C8]/75 hover:text-[#F5F1E7] transition-colors">
        {label} <ChevronDown size={14} className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      <div
        className={`absolute top-full left-1/2 -translate-x-1/2 pt-3 transition-all duration-200 ${
          isOpen ? 'opacity-100 translate-y-0 pointer-events-auto' : 'opacity-0 -translate-y-1 pointer-events-none'
        }`}
      >
        <div className={`bg-[#1B2117] rounded-2xl shadow-2xl shadow-black/40 border border-[#555C48]/40 py-2 ${width} overflow-hidden`}>
          {children}
        </div>
      </div>
    </div>
  );
}

export default function Header() {
  const { count, setDrawerOpen } = useCart();
  const { token } = useAuth();
  const { count: wishlistCount } = useWishlist();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState(null); // 'products' | 'categories' | 'agriculture' | 'wellness' | null
  const [openMenu, setOpenMenu] = useState(null); // 'products' | 'categories' | 'agriculture' | 'wellness' | null
  const [categories, setCategories] = useState([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const closeTimer = useRef(null);

  useEffect(() => {
    api.get('/products/categories').then((res) => {
      setCategories(res.data.categories || []);
    }).catch(() => {});
  }, []);

  const openNav = (key) => { clearTimeout(closeTimer.current); setOpenMenu(key); };
  const closeNav = () => { closeTimer.current = setTimeout(() => setOpenMenu(null), 150); };

  const submitSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setMobileOpen(false);
    }
  };

  const navLinkClass = ({ isActive }) =>
    `text-[13.5px] font-semibold pb-1 border-b-2 transition-colors ${
      isActive
        ? 'text-[#F5F1E7] border-[#9DAA5A]'
        : 'text-[#D6D2C8]/75 border-transparent hover:text-[#F5F1E7]'
    }`;

  const dropdownItemClass = 'block px-4 py-2.5 text-[13.5px] font-medium text-[#D6D2C8]/85 hover:bg-[#30352C] hover:text-[#F5F1E7] transition-colors';

  return (
    <>
      <header className="sticky top-4 z-40 px-4">
        <div className="max-w-7xl mx-auto bg-[#111510]/90 backdrop-blur-md border border-[#555C48]/40 rounded-full shadow-2xl shadow-black/30 h-[68px] flex items-center gap-6 px-5 lg:px-7">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <img src="/logo.jpeg" alt="NMC" className="h-12 w-12 rounded-full object-contain" />
            <div className="hidden sm:block leading-tight">
              <div className="font-display font-bold text-base text-[#F5F1E7]">NMC</div>
              <div className="text-[9px] tracking-[0.16em] uppercase text-[#9DAA5A]">
                Unani · Ayurveda · Agro
              </div>
            </div>
          </Link>

          {/* Nav links */}
          <nav className="hidden lg:flex items-center gap-6 mx-auto">
            <NavLink to="/" end className={navLinkClass}>Home</NavLink>
            <NavLink to="/about" className={navLinkClass}>About</NavLink>

            <NavDropdown label="Products" isOpen={openMenu === 'products'} onEnter={() => openNav('products')} onLeave={closeNav}>
              {productLinks.map((l) => (
                <Link key={l.label} to={l.to} className={dropdownItemClass}>{l.label}</Link>
              ))}
            </NavDropdown>

            <NavDropdown label="Categories" isOpen={openMenu === 'categories'} onEnter={() => openNav('categories')} onLeave={closeNav} width="w-[560px]">
              <div className="grid grid-cols-3 gap-x-6 gap-y-1 p-3">
                {categories.length === 0 ? (
                  <div className="col-span-3 text-sm text-[#D6D2C8]/50 py-4 text-center">No categories yet</div>
                ) : (
                  categories.map((c) => (
                    <Link
                      key={c._id || c.slug}
                      to={`/shop?cat=${c.slug}`}
                      className="flex items-center gap-2 px-2 py-2.5 rounded-lg text-[13.5px] font-medium text-[#D6D2C8]/85 hover:bg-[#30352C] hover:text-[#F5F1E7] transition-colors"
                    >
                      {c.image && <img src={c.image} alt="" className="w-6 h-6 rounded-full object-cover shrink-0" />}
                      {c.name}
                    </Link>
                  ))
                )}
              </div>
            </NavDropdown>

            <NavDropdown label="Agriculture" isOpen={openMenu === 'agriculture'} onEnter={() => openNav('agriculture')} onLeave={closeNav} width="w-60">
              {agricultureLinks.map((l) => (
                <Link key={l.label} to={l.to} className={dropdownItemClass}>{l.label}</Link>
              ))}
            </NavDropdown>

            <NavDropdown label="Wellness" isOpen={openMenu === 'wellness'} onEnter={() => openNav('wellness')} onLeave={closeNav} width="w-60">
              {wellnessLinks.map((l) => (
                <Link key={l.label} to={l.to} className={dropdownItemClass}>{l.label}</Link>
              ))}
            </NavDropdown>

            {/* <NavLink to="/register" className={navLinkClass}>Become Distributor</NavLink> */}
            <NavLink to="/contact" className={navLinkClass}>Contact</NavLink>
          </nav>

          {/* Right icons */}
          <div className="flex items-center gap-3 ml-auto lg:ml-0">
            <button
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Search"
              className="hidden sm:flex w-10 h-10 rounded-full items-center justify-center text-[#D6D2C8]/75 hover:bg-[#30352C] hover:text-[#F5F1E7] transition-colors"
            >
              <Search size={19} />
            </button>

            <Link
              to={token ? '/profile' : '/login'}
              aria-label="Account"
              className="hidden sm:flex w-10 h-10 rounded-full items-center justify-center text-[#D6D2C8]/75 hover:bg-[#30352C] hover:text-[#F5F1E7] transition-colors"
            >
              <User size={19} />
            </Link>

            <Link
              to="/wishlist"
              aria-label="Wishlist"
              className="relative flex w-10 h-10 rounded-full items-center justify-center text-[#D6D2C8]/75 hover:bg-[#30352C] hover:text-[#F5F1E7] transition-colors"
            >
              <Heart size={19} />
              {wishlistCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-[#9DAA5A] text-[#111510] text-[10px] font-bold w-[18px] h-[18px] rounded-full flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <button
              onClick={() => setDrawerOpen(true)}
              aria-label="Cart"
              className="relative flex w-10 h-10 rounded-full items-center justify-center text-[#D6D2C8]/75 hover:bg-[#30352C] hover:text-[#F5F1E7] transition-colors"
            >
              <ShoppingCart size={19} />
              {count > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-[#9DAA5A] text-[#111510] text-[10px] font-bold w-[18px] h-[18px] rounded-full flex items-center justify-center">
                  {count}
                </span>
              )}
            </button>

            <button
              className="lg:hidden w-10 h-10 rounded-full flex items-center justify-center text-[#D6D2C8]/75 hover:bg-[#30352C] hover:text-[#F5F1E7] transition-colors"
              onClick={() => setMobileOpen(true)}
              aria-label="Menu"
            >
              <Menu size={20} />
            </button>
          </div>
        </div>

        {/* Desktop search bar */}
        <div
          className={`max-w-7xl mx-auto transition-all duration-200 overflow-hidden ${
            searchOpen ? 'max-h-16 mt-2 opacity-100' : 'max-h-0 opacity-0'
          }`}
        >
          <form onSubmit={submitSearch} className="bg-[#111510]/90 backdrop-blur-md border border-[#555C48]/40 rounded-full shadow-lg flex items-center gap-2 px-5 py-3">
            <Search size={16} className="text-[#D6D2C8]/60" />
            <input
              autoFocus={searchOpen}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products…"
              className="bg-transparent outline-none text-sm w-full text-[#F5F1E7] placeholder:text-[#D6D2C8]/40"
            />
          </form>
        </div>
      </header>

      {/* Mobile panel */}
      <div
        className={`fixed inset-0 z-50 bg-[#111510] p-6 transition-transform duration-300 lg:hidden overflow-y-auto ${
          mobileOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex justify-between items-center mb-8">
          <img src="/logo.jpeg" alt="NMC" className="h-10 w-10 rounded-full object-contain" />
          <button
            onClick={() => setMobileOpen(false)}
            className="w-10 h-10 rounded-full bg-[#30352C] flex items-center justify-center text-[#F5F1E7]"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={submitSearch} className="flex items-center gap-2 bg-[#30352C] rounded-full px-4 py-3 mb-6">
          <Search size={16} className="text-[#D6D2C8]/60" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search products…"
            className="bg-transparent outline-none text-sm w-full text-[#F5F1E7] placeholder:text-[#D6D2C8]/40"
          />
        </form>

        <nav className="flex flex-col">
          <Link to="/" onClick={() => setMobileOpen(false)} className="font-display text-lg py-3.5 border-b border-[#555C48]/30 text-[#F5F1E7]">Home</Link>
          <Link to="/about" onClick={() => setMobileOpen(false)} className="font-display text-lg py-3.5 border-b border-[#555C48]/30 text-[#F5F1E7]">About</Link>

          {[
            { key: 'products', label: 'Products', links: productLinks },
            { key: 'categories', label: 'Categories', links: categories.map((c) => ({ to: `/shop?cat=${c.slug}`, label: c.name })) },
            { key: 'agriculture', label: 'Agriculture', links: agricultureLinks },
            { key: 'wellness', label: 'Wellness', links: wellnessLinks },
          ].map((section) => (
            <div key={section.key}>
              <button
                onClick={() => setMobileSection((s) => (s === section.key ? null : section.key))}
                className="w-full flex items-center justify-between font-display text-lg py-3.5 border-b border-[#555C48]/30 text-[#F5F1E7]"
              >
                {section.label}
                <ChevronDown size={18} className={`transition-transform ${mobileSection === section.key ? 'rotate-180' : ''}`} />
              </button>
              <div className={`overflow-hidden transition-all ${mobileSection === section.key ? 'max-h-96 overflow-y-auto' : 'max-h-0'}`}>
                {section.links.length === 0 ? (
                  <div className="pl-4 py-2.5 text-sm text-[#D6D2C8]/40">Nothing here yet</div>
                ) : (
                  section.links.map((l) => (
                    <Link key={l.label} to={l.to} onClick={() => setMobileOpen(false)} className="block pl-4 py-2.5 text-sm text-[#D6D2C8]/70">
                      {l.label}
                    </Link>
                  ))
                )}
              </div>
            </div>
          ))}

          {/* <Link to="/register" onClick={() => setMobileOpen(false)} className="font-display text-lg py-3.5 border-b border-[#555C48]/30 text-[#F5F1E7]">Become Distributor</Link> */}
          <Link to="/contact" onClick={() => setMobileOpen(false)} className="font-display text-lg py-3.5 border-b border-[#555C48]/30 text-[#F5F1E7]">Contact</Link>

          <Link
            to={token ? '/profile' : '/login'}
            onClick={() => setMobileOpen(false)}
            className="mt-6 text-center bg-[#9DAA5A] text-[#111510] font-semibold py-3 rounded-full hover:bg-[#9DAA5A]/85 transition-colors"
          >
            {token ? 'My Profile' : 'Sign in'}
          </Link>
        </nav>
      </div>
    </>
  );
}