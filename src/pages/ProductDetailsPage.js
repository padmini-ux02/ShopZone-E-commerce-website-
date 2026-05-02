import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { productService } from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const ProductDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isLoggedIn } = useAuth();

  const [product, setProduct]   = useState(null);
  const [loading, setLoading]   = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [activeImg, setActiveImg] = useState(0);
  const [review, setReview]     = useState({ rating: 5, comment: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const { data } = await productService.getById(id);
        setProduct(data.product);
      } catch {
        toast.error('Product not found');
        navigate('/products');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id, navigate]);

  const handleAddToCart = () => {
    addToCart(product, quantity);
    toast.success(`${quantity}x ${product.name} added to cart!`);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isLoggedIn) return toast.error('Please login to add a review');
    if (!review.comment.trim()) return toast.error('Please write a comment');
    setSubmitting(true);
    try {
      const { data } = await productService.addReview(id, review);
      setProduct(data.product);
      setReview({ rating: 5, comment: '' });
      toast.success('Review submitted!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not submit review');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="container py-5 text-center">
      <div className="spinner-border text-warning" role="status"></div>
    </div>
  );
  if (!product) return null;

  const effectivePrice = product.discountPrice > 0 ? product.discountPrice : product.price;
  const discount = product.discountPrice > 0
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100) : 0;

  return (
    <div className="container py-5">
      <nav aria-label="breadcrumb" className="mb-4">
        <ol className="breadcrumb">
          <li className="breadcrumb-item"><a href="/" className="text-decoration-none">Home</a></li>
          <li className="breadcrumb-item"><a href="/products" className="text-decoration-none">Products</a></li>
          <li className="breadcrumb-item active">{product.name}</li>
        </ol>
      </nav>

      <div className="row g-5">
        <div className="col-md-5">
          <div className="rounded-3 overflow-hidden mb-3 bg-light d-flex align-items-center justify-content-center" style={{ height: '380px' }}>
            <img
              src={product.images?.[activeImg]?.url || 'https://via.placeholder.com/400x380?text=No+Image'}
              alt={product.name}
              className="img-fluid"
              style={{ maxHeight: '100%', objectFit: 'contain' }}
            />
          </div>
          {product.images?.length > 1 && (
            <div className="d-flex gap-2 overflow-auto pb-2">
              {product.images.map((img, i) => (
                <img key={i} src={img.url} alt={img.alt}
                  onClick={() => setActiveImg(i)}
                  className={`rounded border ${activeImg === i ? 'border-warning border-2' : ''}`}
                  style={{ width: '70px', height: '70px', objectFit: 'cover', cursor: 'pointer' }}
                />
              ))}
            </div>
          )}
        </div>

        <div className="col-md-7">
          <span className="badge bg-warning text-dark mb-2">{product.category}</span>
          <h1 className="fw-bold fs-3 mb-2">{product.name}</h1>
          <p className="text-muted small mb-2">Brand: <strong>{product.brand}</strong></p>
          <div className="d-flex align-items-center gap-2 mb-3">
            {[...Array(5)].map((_, i) => (
              <i key={i} className={`bi bi-star${i < Math.round(product.ratings?.average || 0) ? '-fill' : ''} text-warning`}></i>
            ))}
            <span className="text-muted small">({product.ratings?.count || 0} reviews)</span>
          </div>
          <div className="mb-3">
            <span className="fs-2 fw-bold">₹{effectivePrice.toLocaleString()}</span>
            {discount > 0 && (
              <>
                <span className="text-muted text-decoration-line-through ms-2">₹{product.price.toLocaleString()}</span>
                <span className="badge bg-success ms-2">{discount}% OFF</span>
              </>
            )}
          </div>
          <div className="mb-3">
            {product.stock > 0
              ? <span className="text-success fw-semibold"><i className="bi bi-check-circle me-1"></i>In Stock ({product.stock} left)</span>
              : <span className="text-danger fw-semibold"><i className="bi bi-x-circle me-1"></i>Out of Stock</span>
            }
          </div>
          <p className="text-secondary mb-4">{product.description}</p>
          {product.stock > 0 && (
            <div className="d-flex align-items-center gap-3 mb-4">
              <div className="input-group" style={{ width: '130px' }}>
                <button className="btn btn-outline-secondary" onClick={() => setQuantity(Math.max(1, quantity - 1))}>−</button>
                <input type="number" className="form-control text-center" value={quantity} min={1} max={product.stock}
                  onChange={(e) => setQuantity(Math.max(1, Math.min(product.stock, parseInt(e.target.value) || 1)))}
                />
                <button className="btn btn-outline-secondary" onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}>+</button>
              </div>
              <button className="btn btn-warning fw-bold px-4 py-2" onClick={handleAddToCart} id="btn-add-to-cart">
                <i className="bi bi-cart-plus me-2"></i>Add to Cart
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="mt-5">
        <h4 className="fw-bold mb-4"><i className="bi bi-chat-quote me-2 text-warning"></i>Reviews ({product.reviews?.length || 0})</h4>
        {isLoggedIn && (
          <div className="card border-0 shadow-sm mb-4">
            <div className="card-body">
              <h6 className="fw-semibold mb-3">Write a Review</h6>
              <form onSubmit={handleReviewSubmit}>
                <div className="mb-3">
                  <select className="form-select form-select-sm w-auto" value={review.rating}
                    onChange={(e) => setReview({ ...review, rating: parseInt(e.target.value) })} id="review-rating">
                    {[5, 4, 3, 2, 1].map((r) => <option key={r} value={r}>{'⭐'.repeat(r)} ({r} stars)</option>)}
                  </select>
                </div>
                <div className="mb-3">
                  <textarea className="form-control" rows={3} placeholder="Share your experience..."
                    value={review.comment} onChange={(e) => setReview({ ...review, comment: e.target.value })}
                    id="review-comment" required></textarea>
                </div>
                <button type="submit" className="btn btn-warning btn-sm" disabled={submitting} id="btn-submit-review">
                  {submitting ? 'Submitting...' : 'Submit Review'}
                </button>
              </form>
            </div>
          </div>
        )}
        {product.reviews?.length === 0
          ? <p className="text-muted">No reviews yet. Be the first!</p>
          : (
            <div className="row g-3">
              {product.reviews.map((rev, i) => (
                <div key={i} className="col-md-6">
                  <div className="card border-0 shadow-sm h-100">
                    <div className="card-body">
                      <div className="d-flex align-items-center gap-2 mb-2">
                        <div className="rounded-circle bg-warning text-dark fw-bold d-flex align-items-center justify-content-center"
                          style={{ width: 36, height: 36, fontSize: 14 }}>
                          {rev.name[0].toUpperCase()}
                        </div>
                        <div>
                          <div className="fw-semibold small">{rev.name}</div>
                          <div>{[...Array(5)].map((_, j) => (
                            <i key={j} className={`bi bi-star${j < rev.rating ? '-fill' : ''} text-warning small`}></i>
                          ))}</div>
                        </div>
                      </div>
                      <p className="text-secondary small mb-0">{rev.comment}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )
        }
      </div>
    </div>
  );
};

export default ProductDetailsPage;
