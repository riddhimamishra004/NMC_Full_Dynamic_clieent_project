import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Package, Layers, FolderTree, Image, FileText, Users, UserCog,
  ShoppingCart, Network, BarChart3,
  MessageSquare, Star, X, ChevronDown, Tag,
} from 'lucide-react';

const groups = [
  {
    label: 'Overview',
    items: [{ to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true }],
  },
  {
    label: 'Catalog',
    items: [
      { to: '/admin/products', label: 'Products', icon: Package },
      { to: '/admin/categories', label: 'Categories', icon: Layers },
      { to: '/admin/subcategories', label: 'Sub Categories', icon: FolderTree },
    ],
  },
  {
    label: 'Content (CMS)',
    collapsible: true,
    items: [
      { to: '/admin/banners', label: 'Banners', icon: Image },
      { to: '/admin/about', label: 'About Page', icon: FileText },
      { to: '/admin/testimonials', label: 'Testimonials', icon: Star },
      { to: '/admin/blogs', label: 'Blog', icon: FileText },
    ],
  },
  {
    label: 'Sales',
    items: [
      { to: '/admin/orders', label: 'Orders', icon: ShoppingCart },
      { to: '/admin/customers', label: 'Customers', icon: Users },
      { to: '/admin/contacts', label: 'Contact Messages', icon: MessageSquare },
      { to: '/admin/reviews', label: 'Reviews', icon: Star },
      { to: '/admin/coupons', label: 'Coupons', icon: Tag },
    ],
  },
  {
    label: 'Network (MLM)',
    items: [
      { to: '/admin/distributors', label: 'Distributors', icon: Network },
      { to: '/admin/mlm-settings', label: 'MLM Settings', icon: UserCog },
    ],
  },
  {
    label: 'System',
    items: [
      { to: '/admin/reports', label: 'Reports', icon: BarChart3 },
    ],
  },
];

export default function Sidebar({ open, onClose }) {
  const [collapsed, setCollapsed] = useState({});
  const toggleGroup = (label) => setCollapsed((c) => ({ ...c, [label]: !c[label] }));
  return (
    <>
      {open && (
        <div className="fixed inset-0 bg-black/40 z-40 lg:hidden" onClick={onClose} />
      )}
      <aside
        className={`fixed lg:sticky top-0 left-0 h-screen w-[260px] shrink-0 bg-white dark:bg-[#1B2117] border-r border-forest-700/10 dark:border-gold-300/10 z-50 transition-transform duration-300 overflow-y-auto scrollbar-none
          ${open ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}
      >
        <div className="h-16 flex items-center justify-between px-5 border-b border-forest-700/10 dark:border-gold-300/10">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-forest-700 dark:bg-leaf-500 flex items-center justify-center text-white dark:text-forest-900 font-display font-semibold text-sm">
              N
            </div>
            <span className="font-display font-semibold text-[15px]">NMC Admin</span>
          </div>
          <button onClick={onClose} className="lg:hidden text-ink-900/50 dark:text-cream-100/50">
            <X size={18} />
          </button>
        </div>

        <nav className="py-4 px-3">
          {groups.map((group) => {
            const isCollapsed = group.collapsible && collapsed[group.label];
            return (
            <div key={group.label} className="mb-5">
              {group.collapsible ? (
                <button
                  onClick={() => toggleGroup(group.label)}
                  className="w-full flex items-center justify-between px-2.5 mb-1.5 text-[10.5px] font-bold tracking-widest uppercase text-ink-900/35 dark:text-cream-100/35"
                >
                  {group.label}
                  <ChevronDown size={13} className={`transition-transform ${isCollapsed ? '-rotate-90' : ''}`} />
                </button>
              ) : (
                <div className="px-2.5 mb-1.5 text-[10.5px] font-bold tracking-widest uppercase text-ink-900/35 dark:text-cream-100/35">
                  {group.label}
                </div>
              )}
              <div className={`space-y-0.5 overflow-hidden transition-all ${isCollapsed ? 'max-h-0' : 'max-h-96'}`}>
                {group.items.map(({ to, label, icon: Icon, end }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={end}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-[13.5px] font-medium transition-colors ${
                        isActive
                          ? 'bg-forest-700 text-white dark:bg-leaf-500 dark:text-forest-900'
                          : 'text-ink-900/70 dark:text-cream-100/70 hover:bg-forest-900/5 dark:hover:bg-cream-100/10'
                      }`
                    }
                  >
                    <Icon size={16} strokeWidth={2} />
                    {label}
                  </NavLink>
                ))}
              </div>
            </div>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
