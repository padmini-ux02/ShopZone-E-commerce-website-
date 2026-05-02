import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { productService } from '../services/api';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/ProductCard';
import { toast } from 'react-toastify';

/**
 * HomePage — hero banner, featured categories, product listing
 */
const HomePage = () => {
  const [products, setProducts]     = useState([]);
  const [loading, setLoading]       = useState(true);
  const [categories, setCategories] = useState([]);
  const { addToCart } = useCart();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [prodRes, catRes] = await Promise.all([
          productService.getAll({ limit: 8, sort: '-createdAt' }),
          productService.getCategories(),
        ]);
        setProducts(prodRes.data.products || []);
        setCategories(catRes.data.categories || []);
      } catch (err) {
        toast.error('Failed to load products');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleAddToCart = (product) => {
    addToCart(product);
    toast.success(`${product.name} added to cart!`, { autoClose: 1500 });
  };

  const categoryIcons = {
    Electronics: 'bi-cpu',
    Clothing: 'bi-bag',
    Books: 'bi-book',
    'Home & Kitchen': 'bi-house-heart',
    Sports: 'bi-bicycle',
    Beauty: 'bi-stars',
    Toys: 'bi-controller',
    Automotive: 'bi-car-front',
    Other: 'bi-box',
  };

  return (
    <div>
      {/* ── Hero Banner ──────────────────────────────────── */}
      <section
        className="hero-section text-white d-flex align-items-center"
        style={{
          background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
          minHeight: '480px',
        }}
      >
        <div className="container py-5">
          <div className="row align-items-center">
            <div className="col-lg-7">
              <span className="badge bg-warning text-dark mb-3 px-3 py-2 rounded-pill">
                🔥 New Arrivals 2024
              </span>
              <h1 className="display-4 fw-bold mb-3">
                Shop Smart,<br />
                <span className="text-warning">Shop ShopZone</span>
              </h1>
              <p className="lead text-secondary mb-4">
                Discover thousands of products at unbeatable prices. Fast delivery, easy returns, and secure payments.
              </p>
              <div className="d-flex gap-3 flex-wrap">
                <Link to="/products" className="btn btn-warning btn-lg fw-bold px-4" id="btn-hero-shop">
                  <i className="bi bi-bag-check me-2"></i>Shop Now
                </Link>
                <Link to="/register" className="btn btn-outline-light btn-lg px-4">
                  Join Free
                </Link>
              </div>
              {/* Trust badges */}
              <div className="d-flex gap-4 mt-4 flex-wrap">
                {[
                  { icon: 'bi-shield-check', text: 'Secure Payments' },
                  { icon: 'bi-truck', text: 'Free Delivery ₹500+' },
                  { icon: 'bi-arrow-return-left', text: '7-Day Returns' },
                ].map((badge) => (
                  <div key={badge.text} className="d-flex align-items-center gap-2 text-secondary small">
                    <i className={`bi ${badge.icon} text-warning fs-5`}></i>
                    <span>{badge.text}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="col-lg-5 text-center d-none d-lg-block">
              <div
                style={{ fontSize: '180px', lineHeight: 1 }}
                className="animate-float"
              >
                🛍️
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Categories ───────────────────────────────────── */}
      {categories.length > 0 && (
        <section className="py-5 bg-light">
          <div className="container">
            <h2 className="fw-bold mb-4 text-center">Shop by Category</h2>
            <div className="row g-3 justify-content-center">
              {categories.slice(0, 8).map((cat) => (
                <div key={cat} className="col-6 col-md-3 col-lg-2">
                  <Link
                    to={`/products?category=${encodeURIComponent(cat)}`}
                    className="card border-0 shadow-sm text-center text-decoration-none h-100 category-card"
                    style={{ transition: 'transform 0.2s' }}
                  >
                    <div className="card-body py-3">
                      <i
                        className={`bi ${categoryIcons[cat] || 'bi-box'} fs-2 text-warning d-block mb-2`}
                      ></i>
                      <small className="fw-semibold text-dark">{cat}</small>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Featured Products ─────────────────────────────── */}
      <section className="py-5">
        <div className="container">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2 className="fw-bold mb-0">Latest Products</h2>
            <Link to="/products" className="btn btn-outline-dark btn-sm">
              View All <i className="bi bi-arrow-right ms-1"></i>
            </Link>
          </div>

          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-warning" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-5 text-muted">
              <i className="bi bi-box-open fs-1 d-block mb-3"></i>
              <p>No products yet. Check back soon!</p>
            </div>
          ) : (
            <div className="row g-4">
              {products.map((product) => (
                <div key={product._id} className="col-6 col-md-4 col-lg-3">
                  <ProductCard product={product} onAddToCart={handleAddToCart} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── Why ShopZone ─────────────────────────────────── */}
      <section className="py-5 bg-dark text-white">
        <div className="container">
          <h2 className="text-center fw-bold mb-5">Why Choose ShopZone?</h2>
          <div className="row g-4 text-center">
            {[
              { icon: 'bi-lightning-charge-fill', title: 'Fast Delivery', text: 'Get your orders delivered within 2-5 business days across India.' },
              { icon: 'bi-shield-lock-fill', title: 'Secure Payments', text: 'Pay safely with Razorpay — supports UPI, cards, net banking & wallets.' },
              { icon: 'bi-headset', title: '24/7 Support', text: 'Our customer support team is always here to help you.' },
              { icon: 'bi-award-fill', title: 'Quality Products', text: 'Every product is verified and quality-checked before listing.' },
            ].map((feature) => (
              <div key={feature.title} className="col-6 col-md-3">
                <div className="p-4 rounded-3 bg-white bg-opacity-10 h-100">
                  <i className={`bi ${feature.icon} fs-2 text-warning d-block mb-3`}></i>
                  <h5 className="fw-semibold">{feature.title}</h5>
                  <p className="text-secondary small mb-0">{feature.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
