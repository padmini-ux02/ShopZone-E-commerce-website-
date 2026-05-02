import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { orderService, paymentService } from '../services/api';
import { toast } from 'react-toastify';

const CheckoutPage = () => {
  const { cartItems, cartTotal, cartSubtotal, shippingFee, taxAmount, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [step, setStep]       = useState(1); // 1=address, 2=payment
  const [loading, setLoading] = useState(false);
  const [address, setAddress] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    street: user?.address?.street || '',
    city: user?.address?.city || '',
    state: user?.address?.state || '',
    pincode: user?.address?.pincode || '',
    country: 'India',
  });

  const handleAddressChange = (e) =>
    setAddress((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const validateAddress = () => {
    const required = ['fullName', 'phone', 'street', 'city', 'state', 'pincode'];
    for (const field of required) {
      if (!address[field]) { toast.error(`Please fill in ${field}`); return false; }
    }
    return true;
  };

  const handlePlaceOrder = async (paymentMethod = 'razorpay') => {
    if (!validateAddress()) return;
    setLoading(true);
    try {
      // 1. Create order in DB
      const { data: orderData } = await orderService.placeOrder({
        items: cartItems.map((i) => ({
          productId: i.productId,
          name: i.name,
          price: i.price,
          quantity: i.quantity,
          image: i.image,
        })),
        shippingAddress: address,
      });

      const orderId = orderData.order._id;

      if (paymentMethod === 'cod') {
        clearCart();
        toast.success('Order placed! Pay on delivery.');
        navigate(`/orders/${orderId}`);
        return;
      }

      // 2. Create Razorpay payment order
      const { data: payData } = await paymentService.createOrder({
        amount: cartTotal,
        orderId,
      });

      // 3. Open Razorpay checkout
      if (payData.key === 'mock_key' || payData.key.includes('XXX')) {
        // Mock payment flow for demo purposes when no real keys are provided
        setTimeout(async () => {
          try {
            await orderService.updatePayment(orderId, {
              razorpayOrderId: payData.razorpayOrder.id,
              razorpayPaymentId: `mock_pay_${Date.now()}`,
              razorpaySignature: 'mock_signature_for_demo',
            });
            clearCart();
            toast.success('Mock Payment successful! Order confirmed.');
            navigate(`/orders/${orderId}`);
          } catch (e) {
            toast.error('Payment update failed.');
          }
        }, 1500);
        toast.info('Simulating Razorpay payment (Demo Mode)...');
        return;
      }

      const options = {
        key: payData.key,
        amount: payData.razorpayOrder.amount,
        currency: 'INR',
        name: 'ShopZone',
        description: `Order #${orderId}`,
        order_id: payData.razorpayOrder.id,
        handler: async (response) => {
          try {
            // 4. Verify payment
            await paymentService.verify({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              orderId,
            });
            // 5. Update order payment info
            await orderService.updatePayment(orderId, {
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });
            clearCart();
            toast.success('Payment successful! Order confirmed.');
            navigate(`/orders/${orderId}`);
          } catch {
            toast.error('Payment verification failed. Contact support.');
          }
        },
        prefill: { name: address.fullName, contact: address.phone },
        theme: { color: '#f5a623' },
        modal: {
          ondismiss: () => toast.info('Payment cancelled. Your order is saved.'),
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Order placement failed');
    } finally {
      setLoading(false);
    }
  };

  if (cartItems.length === 0) {
    navigate('/cart');
    return null;
  }

  return (
    <div className="container py-5">
      <h2 className="fw-bold mb-4"><i className="bi bi-bag-check me-2 text-warning"></i>Checkout</h2>

      {/* Step indicator */}
      <div className="d-flex align-items-center mb-5">
        {['Shipping Address', 'Payment'].map((label, i) => (
          <React.Fragment key={label}>
            <div className={`d-flex align-items-center gap-2 ${step === i + 1 ? 'fw-bold text-warning' : 'text-muted'}`}>
              <div className={`rounded-circle d-flex align-items-center justify-content-center fw-bold`}
                style={{ width: 32, height: 32, fontSize: 14,
                  background: step === i + 1 ? '#f5a623' : step > i + 1 ? '#198754' : '#dee2e6',
                  color: step === i + 1 || step > i + 1 ? '#fff' : '#6c757d' }}>
                {step > i + 1 ? <i className="bi bi-check"></i> : i + 1}
              </div>
              <span className="d-none d-sm-inline">{label}</span>
            </div>
            {i < 1 && <div className="flex-grow-1 border-top mx-3"></div>}
          </React.Fragment>
        ))}
      </div>

      <div className="row g-4">
        <div className="col-lg-7">
          {/* Step 1 — Address */}
          {step === 1 && (
            <div className="card border-0 shadow-sm">
              <div className="card-header bg-dark text-white fw-semibold">
                <i className="bi bi-geo-alt me-2"></i>Shipping Address
              </div>
              <div className="card-body">
                <div className="row g-3">
                  {[
                    { name: 'fullName', label: 'Full Name', col: 6 },
                    { name: 'phone', label: 'Phone Number', col: 6 },
                    { name: 'street', label: 'Street Address', col: 12 },
                    { name: 'city', label: 'City', col: 4 },
                    { name: 'state', label: 'State', col: 4 },
                    { name: 'pincode', label: 'PIN Code', col: 4 },
                  ].map((f) => (
                    <div key={f.name} className={`col-${f.col}`}>
                      <label className="form-label small fw-semibold">{f.label}</label>
                      <input
                        type={f.name === 'phone' ? 'tel' : 'text'}
                        name={f.name}
                        className="form-control"
                        value={address[f.name]}
                        onChange={handleAddressChange}
                        id={`checkout-${f.name}`}
                        required
                      />
                    </div>
                  ))}
                </div>
                <button
                  className="btn btn-warning w-100 fw-bold mt-4 py-2"
                  onClick={() => { if (validateAddress()) setStep(2); }}
                  id="btn-continue-to-payment"
                >
                  Continue to Payment <i className="bi bi-arrow-right ms-2"></i>
                </button>
              </div>
            </div>
          )}

          {/* Step 2 — Payment */}
          {step === 2 && (
            <div className="card border-0 shadow-sm">
              <div className="card-header bg-dark text-white fw-semibold">
                <i className="bi bi-credit-card me-2"></i>Select Payment Method
              </div>
              <div className="card-body">
                <div className="d-grid gap-3">
                  <button
                    className="btn btn-warning btn-lg fw-bold py-3"
                    onClick={() => handlePlaceOrder('razorpay')}
                    disabled={loading}
                    id="btn-pay-razorpay"
                  >
                    {loading ? <span className="spinner-border spinner-border-sm me-2"></span> : <i className="bi bi-credit-card me-2"></i>}
                    Pay with Razorpay (UPI / Card / Wallet)
                  </button>
                  <div className="text-center text-muted small">— OR —</div>
                  <button
                    className="btn btn-outline-dark btn-lg py-3"
                    onClick={() => handlePlaceOrder('cod')}
                    disabled={loading}
                    id="btn-pay-cod"
                  >
                    <i className="bi bi-cash me-2"></i>Cash on Delivery
                  </button>
                </div>
                <button className="btn btn-link text-muted mt-3 p-0" onClick={() => setStep(1)}>
                  <i className="bi bi-arrow-left me-1"></i>Back to Address
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Order Summary */}
        <div className="col-lg-5">
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-dark text-white fw-semibold">Order Summary</div>
            <div className="card-body">
              {cartItems.map((item) => (
                <div key={item.productId} className="d-flex justify-content-between align-items-center mb-2 small">
                  <span className="text-truncate me-2" style={{ maxWidth: '65%' }}>
                    {item.name} × {item.quantity}
                  </span>
                  <span className="fw-semibold">₹{(item.price * item.quantity).toLocaleString()}</span>
                </div>
              ))}
              <hr />
              <div className="d-flex justify-content-between small mb-1">
                <span className="text-muted">Subtotal</span><span>₹{cartSubtotal.toLocaleString()}</span>
              </div>
              <div className="d-flex justify-content-between small mb-1">
                <span className="text-muted">Shipping</span>
                <span className={shippingFee === 0 ? 'text-success' : ''}>{shippingFee === 0 ? 'FREE' : `₹${shippingFee}`}</span>
              </div>
              <div className="d-flex justify-content-between small mb-2">
                <span className="text-muted">GST (18%)</span><span>₹{taxAmount.toLocaleString()}</span>
              </div>
              <hr />
              <div className="d-flex justify-content-between fw-bold fs-5">
                <span>Total</span><span className="text-warning">₹{cartTotal.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
