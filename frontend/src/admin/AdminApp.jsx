import { Routes, Route } from 'react-router-dom';
import { AdminAuthProvider } from './context/AdminAuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import AdminLayout from './components/AdminLayout';
import CrudPage from './components/CrudPage';

import Login from './pages/auth/Login';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';

import Dashboard from './pages/Dashboard';
import ProductList from './pages/products/ProductList';
import OrderList from './pages/orders/OrderList';
import OrderDetail from './pages/orders/OrderDetail';
import CustomerList from './pages/customers/CustomerList';
import CustomerDetail from './pages/customers/CustomerDetail';
import DistributorList from './pages/distributors/DistributorList';
import DistributorDetail from './pages/distributors/DistributorDetail';
import AboutCms from './pages/AboutCms';
import SiteSettings from './pages/SiteSettings';
import SeoSettings from './pages/SeoSettings';
import MlmSettings from './pages/MlmSettings';
import Reports from './pages/Reports';
import Contacts from './pages/Contacts';
import Reviews from './pages/Reviews';
import Profile from './pages/Profile';

import {
  categoryConfig, subCategoryConfig, bannerConfig, teamConfig, testimonialConfig,
  blogConfig, faqConfig, galleryConfig, notificationConfig, couponConfig,
} from './configs/crudConfigs';

export default function AdminApp() {
  return (
    <AdminAuthProvider>
      <Routes>
        <Route path="login" element={<Login />} />
        <Route path="forgot-password" element={<ForgotPassword />} />
        <Route path="reset-password" element={<ResetPassword />} />

        <Route element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
          <Route index element={<Dashboard />} />

          <Route path="products" element={<ProductList />} />
          <Route path="categories" element={<CrudPage config={categoryConfig} />} />
          <Route path="subcategories" element={<CrudPage config={subCategoryConfig} />} />

          <Route path="banners" element={<CrudPage config={bannerConfig} />} />
          <Route path="about" element={<AboutCms />} />
          <Route path="team" element={<CrudPage config={teamConfig} />} />
          <Route path="testimonials" element={<CrudPage config={testimonialConfig} />} />
          <Route path="blogs" element={<CrudPage config={blogConfig} />} />
          <Route path="faqs" element={<CrudPage config={faqConfig} />} />
          <Route path="gallery" element={<CrudPage config={galleryConfig} />} />

          <Route path="orders" element={<OrderList />} />
          <Route path="orders/:id" element={<OrderDetail />} />
          <Route path="customers" element={<CustomerList />} />
          <Route path="customers/:id" element={<CustomerDetail />} />
          <Route path="contacts" element={<Contacts />} />
          <Route path="reviews" element={<Reviews />} />
          <Route path="coupons" element={<CrudPage config={couponConfig} />} />

          <Route path="distributors" element={<DistributorList />} />
          <Route path="distributors/:id" element={<DistributorDetail />} />
          <Route path="mlm-settings" element={<MlmSettings />} />

          <Route path="notifications" element={<CrudPage config={notificationConfig} />} />
          <Route path="reports" element={<Reports />} />
          <Route path="settings" element={<SiteSettings />} />
          <Route path="seo" element={<SeoSettings />} />
          <Route path="profile" element={<Profile />} />
        </Route>
      </Routes>
    </AdminAuthProvider>
  );
}
