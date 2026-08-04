import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, Sun, Moon, LogOut, UserCircle, ChevronDown } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAdminAuth } from '../context/AdminAuthContext';

export default function Topbar({ onMenuClick }) {
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAdminAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="h-16 sticky top-0 z-30 bg-white/90 dark:bg-[#1B2117]/90 backdrop-blur border-b border-forest-700/10 dark:border-gold-300/10 flex items-center justify-between px-4 sm:px-6">
      <button onClick={onMenuClick} className="lg:hidden text-ink-900/70 dark:text-cream-100/70">
        <Menu size={20} />
      </button>
      <div className="hidden lg:block" />

      <div className="flex items-center gap-2 sm:gap-3">
        <button
          onClick={toggleTheme}
          className="w-9 h-9 rounded-full flex items-center justify-center text-ink-900/60 dark:text-cream-100/60 hover:bg-forest-900/5 dark:hover:bg-cream-100/10"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
        </button>

        <div className="relative">
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full hover:bg-forest-900/5 dark:hover:bg-cream-100/10"
          >
            <div className="w-7 h-7 rounded-full bg-forest-700 dark:bg-leaf-500 flex items-center justify-center text-white dark:text-forest-900 text-[12px] font-display font-semibold">
              {(user?.name || 'A').charAt(0).toUpperCase()}
            </div>
            <span className="hidden sm:block text-[13px] font-medium">{user?.name}</span>
            <ChevronDown size={14} className="text-ink-900/40 dark:text-cream-100/40" />
          </button>

          {menuOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
              <div className="absolute right-0 mt-2 w-52 bg-white dark:bg-[#30352C] border border-forest-700/10 dark:border-gold-300/10 rounded-2xl shadow-xl py-1.5 z-20">
                <div className="px-3.5 py-2 border-b border-forest-700/10 dark:border-gold-300/10">
                  <div className="text-[13px] font-semibold truncate">{user?.name}</div>
                  <div className="text-[11.5px] text-ink-900/50 dark:text-cream-100/50 capitalize">{user?.role}</div>
                </div>
                <Link
                  to="/admin/profile"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 px-3.5 py-2 text-[13px] hover:bg-forest-900/5 dark:hover:bg-cream-100/10"
                >
                  <UserCircle size={15} /> My Profile
                </Link>
                <button
                  onClick={logout}
                  className="w-full flex items-center gap-2 px-3.5 py-2 text-[13px] text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10"
                >
                  <LogOut size={15} /> Logout
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
