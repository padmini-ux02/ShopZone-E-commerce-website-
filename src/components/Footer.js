import React from 'react';

/**
 * Footer component
 */
const Footer = () => (
  <footer className="bg-dark text-light py-4 mt-5">
    <div className="container">
      <div className="row g-3">
        <div className="col-md-4">
          <h5 className="fw-bold text-warning">
            <i className="bi bi-shop me-2"></i>ShopZone
          </h5>
          <p className="text-secondary small mb-0">
            Your one-stop shop for everything. Quality products, fast delivery.
          </p>
        </div>
        <div className="col-md-4">
          <h6 className="fw-semibold">Quick Links</h6>
          <ul className="list-unstyled small">
            <li><a href="/" className="text-secondary text-decoration-none">Home</a></li>
            <li><a href="/products" className="text-secondary text-decoration-none">Products</a></li>
            <li><a href="/cart" className="text-secondary text-decoration-none">Cart</a></li>
            <li><a href="/orders" className="text-secondary text-decoration-none">My Orders</a></li>
          </ul>
        </div>
        <div className="col-md-4">
          <h6 className="fw-semibold">Contact</h6>
          <ul className="list-unstyled small text-secondary">
            <li><i className="bi bi-envelope me-2"></i>support@shopzone.in</li>
            <li><i className="bi bi-telephone me-2"></i>+91 98765 43210</li>
            <li><i className="bi bi-geo-alt me-2"></i>Mumbai, Maharashtra</li>
          </ul>
        </div>
      </div>
      <hr className="border-secondary my-3" />
      <p className="text-center text-secondary small mb-0">
        &copy; {new Date().getFullYear()} ShopZone. Built with ❤️ using MERN Stack.
      </p>
    </div>
  </footer>
);

export default Footer;
