import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './index.css';

// Bootstrap JS (for dropdowns, collapse etc.)
import 'bootstrap/dist/js/bootstrap.bundle.min';

// Context Providers
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';

// Layout Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import HomePage          from './pages/HomePage';
import LoginPage         from './pages/LoginPage';
import RegisterPage      from './pages/RegisterPage';
import ProductsPage      from './pages/ProductsPage';
import ProductDetailsPage from './pages/ProductDetailsPage';
import CartPage          from './pages/CartPage';
import CheckoutPage      from './pages/CheckoutPage';
import OrdersPage        from './pages/OrdersPage';
import ProfilePage       from './pages/ProfilePage';
import AdminDashboard    from './pages/AdminDashboard';

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <div className="d-flex flex-column min-vh-100">
            <Navbar />

            <main className="flex-grow-1">
              <Routes>
                {/* Public Routes */}
                <Route path="/"                   element={<HomePage />} />
                <Route path="/login"              element={<LoginPage />} />
                <Route path="/register"           element={<RegisterPage />} />
                <Route path="/products"           element={<ProductsPage />} />
                <Route path="/products/:id"       element={<ProductDetailsPage />} />
                <Route path="/cart"               element={<CartPage />} />

                {/* Protected Routes (logged-in users) */}
                <Route path="/checkout" element={
                  <ProtectedRoute><CheckoutPage /></ProtectedRoute>
                } />
                <Route path="/orders" element={
                  <ProtectedRoute><OrdersPage /></ProtectedRoute>
                } />
                <Route path="/orders/:id" element={
                  <ProtectedRoute><OrdersPage /></ProtectedRoute>
                } />
                <Route path="/profile" element={
                  <ProtectedRoute><ProfilePage /></ProtectedRoute>
                } />

                {/* Admin-Only Routes */}
                <Route path="/admin" element={
                  <ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute>
                } />

                {/* 404 Fallback */}
                <Route path="*" element={
                  <div className="container py-5 text-center">
                    <h1 className="display-1 fw-bold text-warning">404</h1>
                    <h4 className="mb-3">Page Not Found</h4>
                    <a href="/" className="btn btn-warning">Go Home</a>
                  </div>
                } />
              </Routes>
            </main>

            <Footer />
          </div>

          {/* Toast Notifications */}
          <ToastContainer
            position="top-right"
            autoClose={3000}
            hideProgressBar={false}
            newestOnTop
            closeOnClick
            pauseOnHover
            theme="colored"
          />
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
