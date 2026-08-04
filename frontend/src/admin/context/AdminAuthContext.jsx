import { createContext, useContext, useEffect, useState } from 'react';
import adminApi from '../adminApi';

const AdminAuthContext = createContext();

export function AdminAuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('nmc-admin-token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    adminApi
      .get('/auth/me')
      .then((res) => setUser(res.data.user))
      .catch(() => {
        setToken(null);
        localStorage.removeItem('nmc-admin-token');
      })
      .finally(() => setLoading(false));
  }, [token]);

  const login = async (identifier, password) => {
    const res = await adminApi.post('/auth/login', { identifier, password });
    localStorage.setItem('nmc-admin-token', res.data.token);
    setToken(res.data.token);
    setUser(res.data.user);
    return res.data.user;
  };

  const logout = () => {
    localStorage.removeItem('nmc-admin-token');
    setToken(null);
    setUser(null);
  };

  const forgotPassword = (identifier) => adminApi.post('/auth/forgot-password', { identifier }).then((r) => r.data);
  const resetPassword = (payload) => adminApi.post('/auth/reset-password', payload).then((r) => r.data);
  const changePassword = (payload) => adminApi.post('/auth/change-password', payload).then((r) => r.data);
  const updateProfile = (payload) =>
    adminApi.put('/auth/profile', payload).then((r) => {
      setUser(r.data.user);
      return r.data.user;
    });

  return (
    <AdminAuthContext.Provider
      value={{ user, token, loading, login, logout, forgotPassword, resetPassword, changePassword, updateProfile }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export const useAdminAuth = () => useContext(AdminAuthContext);
