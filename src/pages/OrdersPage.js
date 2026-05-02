import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { orderService } from '../services/api';
import { toast } from 'react-toastify';

const STATUS_COLORS = {
  placed: 'secondary', confirmed: 'primary', processing: 'info',
  shipped: 'warning', delivered: 'success', cancelled: 'danger',
};

const OrdersPage = () => {
  const { id } = useParams(); // if /orders/:id show single order
  const [orders, setOrders]   = useState([]);
  const [order, setOrder]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        if (id) {
          const { data } = await orderService.getById(id);
          setOrder(data.order);
        } else {
          const { data } = await orderService.getMyOrders();
          setOrders(data.orders);
        }
      } catch {
        toast.error('Failed to fetch orders');
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [id]);

  const handleCancel = async (orderId) => {
    try {
      await orderService.cancelOrder(orderId, 'Cancelled by user');
      toast.success('Order cancelled');
      if (id) {
        const { data } = await orderService.getById(id);
        setOrder(data.order);
      } else {
        const { data } = await orderService.getMyOrders();
        setOrders(data.orders);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not cancel order');
    }
  };

  if (loading) return <div className="container py-5 text-center"><div className="spinner-border text-warning"></div></div>;

  // Single order view
  if (id && order) {
    return (
      <div className="container py-5">
        <nav aria-label="breadcrumb" className="mb-4">
          <ol className="breadcrumb">
            <li className="breadcrumb-item"><Link to="/">Home</Link></li>
            <li className="breadcrumb-item"><Link to="/orders">My Orders</Link></li>
            <li className="breadcrumb-item active">#{order._id.slice(-8).toUpperCase()}</li>
          </ol>
        </nav>
        <div className="row g-4">
          <div className="col-lg-8">
            <div className="card border-0 shadow-sm mb-4">
              <div className="card-header bg-dark text-white d-flex justify-content-between align-items-center">
                <span className="fw-semibold">Order #{order._id.slice(-8).toUpperCase()}</span>
                <span className={`badge bg-${STATUS_COLORS[order.orderStatus] || 'secondary'} text-capitalize`}>
                  {order.orderStatus}
                </span>
              </div>
              <div className="card-body">
                {order.items.map((item, i) => (
                  <div key={i} className="d-flex align-items-center gap-3 mb-3 pb-3 border-bottom">
                    <img src={item.image || 'https://via.placeholder.com/60'} alt={item.name}
                      className="rounded" style={{ width: 60, height: 60, objectFit: 'cover' }} />
                    <div className="flex-grow-1">
                      <div className="fw-semibold">{item.name}</div>
                      <small className="text-muted">Qty: {item.quantity} × ₹{item.price.toLocaleString()}</small>
                    </div>
                    <div className="fw-bold">₹{(item.price * item.quantity).toLocaleString()}</div>
                  </div>
                ))}
                <div className="d-flex justify-content-between fw-bold fs-5 mt-2">
                  <span>Total</span>
                  <span className="text-warning">₹{order.totalAmount.toLocaleString()}</span>
                </div>
              </div>
            </div>

            <div className="card border-0 shadow-sm">
              <div className="card-header bg-light fw-semibold">Shipping Address</div>
              <div className="card-body">
                <p className="mb-0 fw-semibold">{order.shippingAddress.fullName}</p>
                <p className="mb-0 text-muted">{order.shippingAddress.street}</p>
                <p className="mb-0 text-muted">{order.shippingAddress.city}, {order.shippingAddress.state} — {order.shippingAddress.pincode}</p>
                <p className="mb-0 text-muted">{order.shippingAddress.phone}</p>
              </div>
            </div>
          </div>

          <div className="col-lg-4">
            <div className="card border-0 shadow-sm mb-3">
              <div className="card-header bg-light fw-semibold">Payment Info</div>
              <div className="card-body">
                <div className="d-flex justify-content-between mb-1 small">
                  <span className="text-muted">Method</span>
                  <span className="text-capitalize">{order.paymentInfo.method || 'Pending'}</span>
                </div>
                <div className="d-flex justify-content-between small">
                  <span className="text-muted">Status</span>
                  <span className={`badge bg-${order.paymentInfo.status === 'paid' ? 'success' : 'warning'} text-capitalize`}>
                    {order.paymentInfo.status}
                  </span>
                </div>
              </div>
            </div>
            {['placed', 'confirmed'].includes(order.orderStatus) && (
              <button className="btn btn-danger w-100" onClick={() => handleCancel(order._id)} id="btn-cancel-order">
                <i className="bi bi-x-circle me-2"></i>Cancel Order
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Orders list
  return (
    <div className="container py-5">
      <h2 className="fw-bold mb-4"><i className="bi bi-box me-2 text-warning"></i>My Orders</h2>
      {orders.length === 0 ? (
        <div className="text-center py-5 text-muted">
          <i className="bi bi-box-open fs-1 d-block mb-3"></i>
          <h5>No orders yet</h5>
          <Link to="/products" className="btn btn-warning mt-2">Start Shopping</Link>
        </div>
      ) : (
        <div className="d-flex flex-column gap-3">
          {orders.map((ord) => (
            <div key={ord._id} className="card border-0 shadow-sm">
              <div className="card-body">
                <div className="row align-items-center g-3">
                  <div className="col-md-3">
                    <div className="small text-muted">Order ID</div>
                    <div className="fw-semibold">#{ord._id.slice(-8).toUpperCase()}</div>
                    <small className="text-muted">{new Date(ord.createdAt).toLocaleDateString('en-IN')}</small>
                  </div>
                  <div className="col-md-2">
                    <div className="small text-muted">Items</div>
                    <div>{ord.items.length} item{ord.items.length > 1 ? 's' : ''}</div>
                  </div>
                  <div className="col-md-2">
                    <div className="small text-muted">Total</div>
                    <div className="fw-bold text-warning">₹{ord.totalAmount.toLocaleString()}</div>
                  </div>
                  <div className="col-md-2">
                    <span className={`badge bg-${STATUS_COLORS[ord.orderStatus] || 'secondary'} text-capitalize`}>
                      {ord.orderStatus}
                    </span>
                  </div>
                  <div className="col-md-3 d-flex gap-2 justify-content-md-end">
                    <Link to={`/orders/${ord._id}`} className="btn btn-outline-dark btn-sm">View</Link>
                    {['placed', 'confirmed'].includes(ord.orderStatus) && (
                      <button className="btn btn-outline-danger btn-sm" onClick={() => handleCancel(ord._id)}>Cancel</button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrdersPage;
