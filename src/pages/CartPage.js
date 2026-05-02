import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { toast } from 'react-toastify';

const CartPage = () => {
  const { cartItems, cartSubtotal, shippingFee, taxAmount, cartTotal, updateQuantity, removeFromCart, clearCart } = useCart();
  const navigate = useNavigate();

  if (cartItems.length === 0) {
    return (
      <div className="container py-5 text-center">
        <i className="bi bi-cart-x" style={{ fontSize: '80px', color: '#ccc' }}></i>
        <h3 className="mt-4 fw-bold">Your cart is empty</h3>
        <p className="text-muted">Browse our products and add something you love!</p>
        <Link to="/products" className="btn btn-warning btn-lg fw-bold mt-2" id="btn-browse-products">
          <i className="bi bi-bag me-2"></i>Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold mb-0"><i className="bi bi-cart3 me-2 text-warning"></i>Shopping Cart</h2>
        <button className="btn btn-outline-danger btn-sm" onClick={() => { clearCart(); toast.info('Cart cleared'); }} id="btn-clear-cart">
          <i className="bi bi-trash me-1"></i>Clear All
        </button>
      </div>

      <div className="row g-4">
        {/* Cart Items */}
        <div className="col-lg-8">
          {cartItems.map((item) => (
            <div key={item.productId} className="card border-0 shadow-sm mb-3">
              <div className="card-body">
                <div className="row align-items-center g-3">
                  <div className="col-3 col-md-2">
                    <img
                      src={item.image || 'https://via.placeholder.com/80?text=Item'}
                      alt={item.name}
                      className="img-fluid rounded"
                      style={{ height: '70px', objectFit: 'cover' }}
                    />
                  </div>
                  <div className="col-9 col-md-5">
                    <h6 className="fw-semibold mb-1">{item.name}</h6>
                    <span className="text-warning fw-bold">₹{item.price.toLocaleString()}</span>
                  </div>
                  <div className="col-6 col-md-3">
                    <div className="input-group input-group-sm">
                      <button className="btn btn-outline-secondary" onClick={() => updateQuantity(item.productId, item.quantity - 1)}>−</button>
                      <input type="number" className="form-control text-center" value={item.quantity} min={1} max={item.stock}
                        onChange={(e) => updateQuantity(item.productId, parseInt(e.target.value) || 1)} />
                      <button className="btn btn-outline-secondary" onClick={() => updateQuantity(item.productId, item.quantity + 1)}>+</button>
                    </div>
                  </div>
                  <div className="col-4 col-md-1 text-end fw-bold">
                    ₹{(item.price * item.quantity).toLocaleString()}
                  </div>
                  <div className="col-2 col-md-1 text-end">
                    <button className="btn btn-sm text-danger p-0 border-0" onClick={() => { removeFromCart(item.productId); toast.info('Item removed'); }}>
                      <i className="bi bi-x-lg"></i>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary */}
        <div className="col-lg-4">
          <div className="card border-0 shadow-sm sticky-top" style={{ top: '80px' }}>
            <div className="card-header bg-dark text-white fw-semibold">Order Summary</div>
            <div className="card-body">
              <div className="d-flex justify-content-between mb-2">
                <span className="text-muted">Subtotal ({cartItems.reduce((s, i) => s + i.quantity, 0)} items)</span>
                <span>₹{cartSubtotal.toLocaleString()}</span>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span className="text-muted">Shipping</span>
                <span className={shippingFee === 0 ? 'text-success' : ''}>
                  {shippingFee === 0 ? 'FREE' : `₹${shippingFee}`}
                </span>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span className="text-muted">GST (18%)</span>
                <span>₹{taxAmount.toLocaleString()}</span>
              </div>
              <hr />
              <div className="d-flex justify-content-between fw-bold fs-5">
                <span>Total</span>
                <span className="text-warning">₹{cartTotal.toLocaleString()}</span>
              </div>
              {cartSubtotal < 500 && (
                <small className="text-muted d-block mt-2">
                  Add ₹{(500 - cartSubtotal).toFixed(0)} more for FREE shipping!
                </small>
              )}
              <button
                className="btn btn-warning w-100 fw-bold mt-3 py-2"
                onClick={() => navigate('/checkout')}
                id="btn-checkout"
              >
                <i className="bi bi-credit-card me-2"></i>Proceed to Checkout
              </button>
              <Link to="/products" className="btn btn-outline-secondary w-100 mt-2 btn-sm">
                <i className="bi bi-arrow-left me-1"></i>Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
