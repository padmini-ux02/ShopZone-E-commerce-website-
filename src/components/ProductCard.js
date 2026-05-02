import React from 'react';
import { Link } from 'react-router-dom';

/**
 * ProductCard — displays product info with add-to-cart action
 */
const ProductCard = ({ product, onAddToCart }) => {
  const effectivePrice =
    product.discountPrice > 0 ? product.discountPrice : product.price;
  const discount =
    product.discountPrice > 0
      ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
      : 0;

  return (
    <div className="card h-100 shadow-sm border-0 product-card">
      {/* Product Image */}
      <div className="position-relative overflow-hidden" style={{ height: '220px' }}>
        <img
          src={product.images?.[0]?.url || 'https://via.placeholder.com/300x220?text=No+Image'}
          alt={product.images?.[0]?.alt || product.name}
          className="card-img-top w-100 h-100 object-fit-cover product-img"
          style={{ transition: 'transform 0.3s ease' }}
        />
        {discount > 0 && (
          <span className="badge bg-danger position-absolute top-0 start-0 m-2">
            -{discount}%
          </span>
        )}
        {product.stock === 0 && (
          <div className="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center bg-dark bg-opacity-50">
            <span className="badge bg-secondary fs-6">Out of Stock</span>
          </div>
        )}
      </div>

      <div className="card-body d-flex flex-column">
        {/* Category badge */}
        <span className="badge bg-light text-secondary mb-1 align-self-start small">
          {product.category}
        </span>

        {/* Product name */}
        <h6 className="card-title fw-semibold mb-1 text-truncate" title={product.name}>
          {product.name}
        </h6>

        {/* Ratings */}
        <div className="d-flex align-items-center gap-1 mb-2">
          {[...Array(5)].map((_, i) => (
            <i
              key={i}
              className={`bi bi-star${i < Math.round(product.ratings?.average || 0) ? '-fill' : ''} text-warning small`}
            ></i>
          ))}
          <small className="text-muted">({product.ratings?.count || 0})</small>
        </div>

        {/* Price */}
        <div className="mt-auto">
          <div className="d-flex align-items-center gap-2 mb-2">
            <span className="fw-bold text-dark fs-5">₹{effectivePrice.toLocaleString()}</span>
            {discount > 0 && (
              <span className="text-muted text-decoration-line-through small">
                ₹{product.price.toLocaleString()}
              </span>
            )}
          </div>

          {/* Actions */}
          <div className="d-flex gap-2">
            <Link
              to={`/products/${product._id}`}
              className="btn btn-outline-dark btn-sm flex-grow-1"
              id={`btn-view-${product._id}`}
            >
              View
            </Link>
            <button
              className="btn btn-warning btn-sm flex-grow-1 fw-semibold"
              onClick={() => onAddToCart(product)}
              disabled={product.stock === 0}
              id={`btn-cart-${product._id}`}
            >
              <i className="bi bi-cart-plus me-1"></i>Add
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
