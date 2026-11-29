import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Providers
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';

// Layout
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import AdminLayout from './components/admin/AdminLayout';
import { ProtectedRoute, AdminRoute } from './components/common/ProtectedRoute';

// Customer pages
import HomePage from './pages/customer/HomePage';
import ProductsPage from './pages/customer/ProductsPage';
import ProductDetailPage from './pages/customer/ProductDetailPage';
import CartPage from './pages/customer/CartPage';
import CheckoutPage from './pages/customer/CheckoutPage';
import OrderConfirmationPage from './pages/customer/OrderConfirmationPage';
import MyOrdersPage from './pages/customer/MyOrdersPage';
import WishlistPage from './pages/customer/WishlistPage';
import LoginPage from './pages/customer/LoginPage';
import RegisterPage from './pages/customer/RegisterPage';
import ProfilePage from './pages/customer/ProfilePage';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import { AdminProductList, AdminProductForm } from './pages/admin/AdminProducts';
import AdminOrders from './pages/admin/AdminOrders';
import AdminUsers from './pages/admin/AdminUsers';

// 404
import NotFoundPage from './pages/NotFoundPage';

function CustomerLayout({ children }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar />
      <main style={{ flex: 1 }}>{children}</main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <WishlistProvider>
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 3000,
                style: { fontFamily: 'Inter, sans-serif', fontSize: '0.875rem', borderRadius: '0.5rem' },
                success: { iconTheme: { primary: '#16a34a', secondary: 'white' } },
                error: { iconTheme: { primary: '#dc2626', secondary: 'white' } },
              }}
            />

            <Routes>
              {/* ─── Customer routes ─── */}
              <Route path="/" element={<CustomerLayout><HomePage /></CustomerLayout>} />
              <Route path="/products" element={<CustomerLayout><ProductsPage /></CustomerLayout>} />
              <Route path="/products/:id" element={<CustomerLayout><ProductDetailPage /></CustomerLayout>} />
              <Route path="/cart" element={<CustomerLayout><CartPage /></CustomerLayout>} />
              <Route path="/wishlist" element={<CustomerLayout><WishlistPage /></CustomerLayout>} />
              <Route path="/login" element={<CustomerLayout><LoginPage /></CustomerLayout>} />
              <Route path="/register" element={<CustomerLayout><RegisterPage /></CustomerLayout>} />

              {/* Protected customer routes */}
              <Route path="/checkout" element={<CustomerLayout><ProtectedRoute><CheckoutPage /></ProtectedRoute></CustomerLayout>} />
              <Route path="/order-confirmation" element={<CustomerLayout><ProtectedRoute><OrderConfirmationPage /></ProtectedRoute></CustomerLayout>} />
              <Route path="/orders" element={<CustomerLayout><ProtectedRoute><MyOrdersPage /></ProtectedRoute></CustomerLayout>} />
              <Route path="/profile" element={<CustomerLayout><ProtectedRoute><ProfilePage /></ProtectedRoute></CustomerLayout>} />

              {/* ─── Admin routes ─── */}
              <Route path="/admin" element={<AdminRoute><AdminLayout><AdminDashboard /></AdminLayout></AdminRoute>} />
              <Route path="/admin/products" element={<AdminRoute><AdminLayout><AdminProductList /></AdminLayout></AdminRoute>} />
              <Route path="/admin/products/new" element={<AdminRoute><AdminLayout><AdminProductForm /></AdminLayout></AdminRoute>} />
              <Route path="/admin/products/:id/edit" element={<AdminRoute><AdminLayout><AdminProductForm /></AdminLayout></AdminRoute>} />
              <Route path="/admin/orders" element={<AdminRoute><AdminLayout><AdminOrders /></AdminLayout></AdminRoute>} />
              <Route path="/admin/users" element={<AdminRoute><AdminLayout><AdminUsers /></AdminLayout></AdminRoute>} />
              <Route path="/dashboard" element={<Navigate to="/admin" replace />} />

              {/* 404 */}
              <Route path="*" element={<CustomerLayout><NotFoundPage /></CustomerLayout>} />
            </Routes>
          </WishlistProvider>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
