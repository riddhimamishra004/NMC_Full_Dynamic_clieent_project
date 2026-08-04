import { Navigate, useLocation } from 'react-router-dom';
import { useAdminAuth } from '../context/AdminAuthContext';

export default function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAdminAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream-50 dark:bg-[#111510]">
        <div className="w-8 h-8 rounded-full border-2 border-forest-700/30 border-t-forest-700 dark:border-t-leaf-400 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream-50 dark:bg-[#111510] text-center px-6">
        <div>
          <h1 className="font-display text-2xl font-semibold mb-2">Access restricted</h1>
          <p className="text-ink-900/60 dark:text-cream-100/60 text-sm">
            Your role ({user.role}) doesn't have permission to view this page.
          </p>
        </div>
      </div>
    );
  }

  return children;
}
