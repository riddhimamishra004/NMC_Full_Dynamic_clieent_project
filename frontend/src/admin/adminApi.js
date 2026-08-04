import axios from 'axios';

const adminApi = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL || 'http://localhost:4000/api'}/admin`,
});

adminApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('nmc-admin-token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

adminApi.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('nmc-admin-token');
      if (!location.pathname.startsWith('/admin/login')) {
        location.href = '/admin/login';
      }
    }
    return Promise.reject(err);
  }
);

export default adminApi;
