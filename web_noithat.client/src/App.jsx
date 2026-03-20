import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';

// Layouts
import CustomerLayout from './components/layout/CustomerLayout';
import AdminLayout from './components/layout/AdminLayout';

// Customer pages
import HomePage from './pages/HomePage';
import ProductListPage from './pages/ProductListPage';
import ProductDetailPage from './pages/ProductDetailPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import AppointmentPage from './pages/AppointmentPage';
import LoginPage from './pages/LoginPage';
import WishlistPage from './pages/WishlistPage';
import PaymentPage from './pages/PaymentPage';
import BlogPage from './pages/BlogPage';
import BlogDetailPage from './pages/BlogDetailPage';
import CollectionPage from './pages/CollectionPage';
import PolicyPage from './pages/PolicyPage';
import MyOrdersPage from './pages/MyOrdersPage';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminProducts from './pages/admin/AdminProducts';
import AdminOrders from './pages/admin/AdminOrders';
import AdminAppointments from './pages/admin/AdminAppointments';
import AdminReviews from './pages/admin/AdminReviews';
import AdminPromotions from './pages/admin/AdminPromotions';
import AdminBlog from './pages/admin/AdminBlog';

export default function App() {
  return (
    <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
      <BrowserRouter>
        <Routes>
          {/* ── Customer routes ── */}
          <Route element={<CustomerLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/danh-muc" element={<ProductListPage />} />
            <Route path="/san-pham/:slug" element={<ProductDetailPage />} />
            <Route path="/gio-hang" element={<CartPage />} />
            <Route path="/thanh-toan" element={<CheckoutPage />} />
            <Route path="/thanh-toan-qr" element={<PaymentPage />} />
            <Route path="/dat-lich" element={<AppointmentPage />} />
            <Route path="/wishlist" element={<WishlistPage />} />
            <Route path="/blog" element={<BlogPage />} />
            <Route path="/blog/:slug" element={<BlogDetailPage />} />
            <Route path="/bo-suu-tap" element={<CollectionPage />} />
            <Route path="/don-hang-cua-toi" element={<MyOrdersPage />} />
            <Route path="/chinh-sach" element={<PolicyPage />} />
            <Route path="/chinh-sach/:type" element={<PolicyPage />} />
          </Route>

          {/* ── Auth (no layout) ── */}
          <Route path="/dang-nhap" element={<LoginPage />} />
          <Route path="/dang-ky" element={<LoginPage />} />

          {/* ── Admin routes ── */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="khach-hang" element={<AdminUsers />} />
            <Route path="san-pham" element={<AdminProducts />} />
            <Route path="don-hang" element={<AdminOrders />} />
            <Route path="lich-hen" element={<AdminAppointments />} />
            <Route path="khuyen-mai" element={<AdminPromotions />} />
            <Route path="danh-gia" element={<AdminReviews />} />
            <Route path="bai-viet" element={<AdminBlog />} />
          </Route>

          {/* ── Fallback ── */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </GoogleOAuthProvider>
  );
}

