import React, { useState, useEffect } from 'react';
import {
  productService,
  orderService,
  authService,
} from '../services/api';
import { toast } from 'react-toastify';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from 'recharts';

const STATUS_COLORS = {
  placed: 'secondary', confirmed: 'primary', processing: 'info',
  shipped: 'warning', delivered: 'success', cancelled: 'danger',
};

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [analytics, setAnalytics] = useState(null);
  const [products, setProducts]   = useState([]);
  const [orders, setOrders]       = useState([]);
  const [users, setUsers]         = useState([]);
  const [loading, setLoading]     = useState(true);

  // Product form
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct]   = useState(null);
  const [productForm, setProductForm] = useState({
    name: '', description: '', price: '', discountPrice: '', category: 'Electronics',
    brand: '', stock: '', images: [{ url: '', alt: '' }], tags: '',
  });

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [ordersRes, productsRes, usersRes] = await Promise.all([
        orderService.getAnalytics(),
        productService.getAll({ limit: 100 }),
        authService.getAllUsers ? authService.getAllUsers() : { data: { users: [] } },
      ]);
      setAnalytics(ordersRes.data);
      setProducts(productsRes.data.products || []);
      setUsers(usersRes.data?.users || []);

      const allOrders = await orderService.getAllOrders();
      setOrders(allOrders.data.orders || []);
    } catch (err) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleProductFormChange = (e) =>
    setProductForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const openCreateForm = () => {
    setEditingProduct(null);
    setProductForm({ name:'',description:'',price:'',discountPrice:'',category:'Electronics',brand:'',stock:'',images:[{url:'',alt:''}],tags:'' });
    setShowProductForm(true);
  };

  const openEditForm = (p) => {
    setEditingProduct(p);
    setProductForm({
      name: p.name, description: p.description, price: p.price,
      discountPrice: p.discountPrice || '', category: p.category,
      brand: p.brand || '', stock: p.stock,
      images: p.images?.length ? p.images : [{ url: '', alt: '' }],
      tags: p.tags?.join(', ') || '',
    });
    setShowProductForm(true);
  };

  const handleProductSave = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...productForm,
        price: parseFloat(productForm.price),
        discountPrice: parseFloat(productForm.discountPrice) || 0,
        stock: parseInt(productForm.stock),
        tags: productForm.tags.split(',').map((t) => t.trim()).filter(Boolean),
      };
      if (editingProduct) {
        await productService.update(editingProduct._id, payload);
        toast.success('Product updated!');
      } else {
        await productService.create(payload);
        toast.success('Product created!');
      }
      setShowProductForm(false);
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save product');
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await productService.delete(id);
      toast.success('Product deleted');
      fetchAll();
    } catch {
      toast.error('Failed to delete product');
    }
  };

  const handleUpdateOrderStatus = async (orderId, status) => {
    try {
      await orderService.updateStatus(orderId, status);
      toast.success('Status updated');
      fetchAll();
    } catch {
      toast.error('Failed to update status');
    }
  };

  const StatCard = ({ icon, label, value, color }) => (
    <div className="card border-0 shadow-sm h-100">
      <div className="card-body d-flex align-items-center gap-3">
        <div className={`rounded-circle p-3 bg-${color} bg-opacity-10`}>
          <i className={`bi ${icon} fs-4 text-${color}`}></i>
        </div>
        <div>
          <div className="text-muted small">{label}</div>
          <div className="fw-bold fs-4">{value}</div>
        </div>
      </div>
    </div>
  );

  if (loading) return <div className="container py-5 text-center"><div className="spinner-border text-warning"></div></div>;

  return (
    <div className="container-fluid py-4">
      <div className="row g-4">
        {/* Sidebar */}
        <div className="col-lg-2">
          <div className="card border-0 shadow-sm sticky-top" style={{ top: '80px' }}>
            <div className="card-body p-2">
              <div className="text-center mb-3 pt-2">
                <i className="bi bi-speedometer2 fs-3 text-warning"></i>
                <div className="fw-bold small mt-1">Admin Panel</div>
              </div>
              {[
                { key: 'dashboard', icon: 'bi-bar-chart', label: 'Dashboard' },
                { key: 'products', icon: 'bi-box-seam', label: 'Products' },
                { key: 'orders', icon: 'bi-receipt', label: 'Orders' },
                { key: 'users', icon: 'bi-people', label: 'Users' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  className={`btn btn-sm w-100 text-start mb-1 ${activeTab === tab.key ? 'btn-warning fw-bold' : 'btn-light'}`}
                  onClick={() => setActiveTab(tab.key)}
                  id={`admin-tab-${tab.key}`}
                >
                  <i className={`bi ${tab.icon} me-2`}></i>{tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Main content */}
        <div className="col-lg-10">
          {/* Dashboard Tab */}
          {activeTab === 'dashboard' && analytics && (
            <div>
              <h4 className="fw-bold mb-4">📊 Dashboard Overview</h4>
              <div className="row g-3 mb-4">
                <div className="col-6 col-md-3">
                  <StatCard icon="bi-receipt" label="Total Orders" value={analytics.totalOrders} color="primary" />
                </div>
                <div className="col-6 col-md-3">
                  <StatCard icon="bi-currency-rupee" label="Total Revenue" value={`₹${(analytics.totalRevenue || 0).toLocaleString()}`} color="success" />
                </div>
                <div className="col-6 col-md-3">
                  <StatCard icon="bi-box-seam" label="Products" value={products.length} color="warning" />
                </div>
                <div className="col-6 col-md-3">
                  <StatCard icon="bi-people" label="Users" value={users.length} color="info" />
                </div>
              </div>

              {/* Monthly Sales Chart */}
              {analytics.monthlySales?.length > 0 && (
                <div className="card border-0 shadow-sm mb-4">
                  <div className="card-header bg-light fw-semibold">Monthly Sales Revenue (₹)</div>
                  <div className="card-body">
                    <ResponsiveContainer width="100%" height={260}>
                      <BarChart data={analytics.monthlySales}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="_id.month" tickFormatter={(m) => ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][m-1]} />
                        <YAxis />
                        <Tooltip formatter={(v) => [`₹${v.toLocaleString()}`, 'Revenue']} />
                        <Bar dataKey="revenue" fill="#f5a623" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              {/* Order Status breakdown */}
              <div className="row g-3">
                <div className="col-md-6">
                  <div className="card border-0 shadow-sm h-100">
                    <div className="card-header bg-light fw-semibold">Order Status Breakdown</div>
                    <div className="card-body">
                      {analytics.byStatus?.map((s) => (
                        <div key={s._id} className="d-flex justify-content-between align-items-center mb-2">
                          <span className={`badge bg-${STATUS_COLORS[s._id] || 'secondary'} text-capitalize`}>{s._id}</span>
                          <span className="fw-bold">{s.count}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="card border-0 shadow-sm h-100">
                    <div className="card-header bg-light fw-semibold">Recent Orders</div>
                    <div className="card-body p-0">
                      <div className="list-group list-group-flush">
                        {analytics.recentOrders?.slice(0, 4).map((o) => (
                          <div key={o._id} className="list-group-item d-flex justify-content-between align-items-center">
                            <small>#{o._id.slice(-6).toUpperCase()}</small>
                            <small className="text-warning fw-bold">₹{o.totalAmount}</small>
                            <span className={`badge bg-${STATUS_COLORS[o.orderStatus] || 'secondary'} text-capitalize small`}>{o.orderStatus}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Products Tab */}
          {activeTab === 'products' && (
            <div>
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h4 className="fw-bold mb-0">📦 Products ({products.length})</h4>
                <button className="btn btn-warning fw-bold" onClick={openCreateForm} id="btn-add-product">
                  <i className="bi bi-plus-lg me-2"></i>Add Product
                </button>
              </div>

              {/* Product Form Modal */}
              {showProductForm && (
                <div className="card border-0 shadow mb-4">
                  <div className="card-header bg-dark text-white fw-semibold">
                    {editingProduct ? 'Edit Product' : 'Create New Product'}
                  </div>
                  <div className="card-body">
                    <form onSubmit={handleProductSave}>
                      <div className="row g-3">
                        <div className="col-md-6">
                          <label className="form-label small fw-semibold">Product Name *</label>
                          <input type="text" name="name" className="form-control" value={productForm.name} onChange={handleProductFormChange} required />
                        </div>
                        <div className="col-md-3">
                          <label className="form-label small fw-semibold">Category *</label>
                          <select name="category" className="form-select" value={productForm.category} onChange={handleProductFormChange}>
                            {['Electronics','Clothing','Books','Home & Kitchen','Sports','Beauty','Toys','Automotive','Other'].map(c => <option key={c}>{c}</option>)}
                          </select>
                        </div>
                        <div className="col-md-3">
                          <label className="form-label small fw-semibold">Brand</label>
                          <input type="text" name="brand" className="form-control" value={productForm.brand} onChange={handleProductFormChange} />
                        </div>
                        <div className="col-md-12">
                          <label className="form-label small fw-semibold">Description *</label>
                          <textarea name="description" className="form-control" rows={3} value={productForm.description} onChange={handleProductFormChange} required></textarea>
                        </div>
                        <div className="col-md-3">
                          <label className="form-label small fw-semibold">Price (₹) *</label>
                          <input type="number" name="price" className="form-control" value={productForm.price} onChange={handleProductFormChange} required min="0" />
                        </div>
                        <div className="col-md-3">
                          <label className="form-label small fw-semibold">Discount Price (₹)</label>
                          <input type="number" name="discountPrice" className="form-control" value={productForm.discountPrice} onChange={handleProductFormChange} min="0" />
                        </div>
                        <div className="col-md-3">
                          <label className="form-label small fw-semibold">Stock *</label>
                          <input type="number" name="stock" className="form-control" value={productForm.stock} onChange={handleProductFormChange} required min="0" />
                        </div>
                        <div className="col-md-3">
                          <label className="form-label small fw-semibold">Tags (comma-separated)</label>
                          <input type="text" name="tags" className="form-control" value={productForm.tags} onChange={handleProductFormChange} placeholder="tag1, tag2" />
                        </div>
                        <div className="col-md-12">
                          <label className="form-label small fw-semibold">Image URL</label>
                          <input type="text" className="form-control" value={productForm.images[0]?.url || ''}
                            onChange={(e) => setProductForm((p) => ({ ...p, images: [{ url: e.target.value, alt: p.name }] }))}
                            placeholder="https://example.com/image.jpg" />
                        </div>
                      </div>
                      <div className="d-flex gap-2 mt-4">
                        <button type="submit" className="btn btn-warning fw-bold" id="btn-save-product">
                          <i className="bi bi-check2 me-1"></i>{editingProduct ? 'Update Product' : 'Create Product'}
                        </button>
                        <button type="button" className="btn btn-outline-secondary" onClick={() => setShowProductForm(false)}>Cancel</button>
                      </div>
                    </form>
                  </div>
                </div>
              )}

              <div className="card border-0 shadow-sm">
                <div className="table-responsive">
                  <table className="table table-hover mb-0">
                    <thead className="table-dark">
                      <tr>
                        <th>Product</th>
                        <th>Category</th>
                        <th>Price</th>
                        <th>Stock</th>
                        <th>Rating</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.map((p) => (
                        <tr key={p._id}>
                          <td>
                            <div className="d-flex align-items-center gap-2">
                              <img src={p.images?.[0]?.url || 'https://via.placeholder.com/40'} alt={p.name}
                                className="rounded" style={{ width: 40, height: 40, objectFit: 'cover' }} />
                              <span className="fw-semibold small" style={{ maxWidth: '200px' }} title={p.name}>{p.name}</span>
                            </div>
                          </td>
                          <td><span className="badge bg-light text-dark">{p.category}</span></td>
                          <td className="fw-bold text-warning">₹{p.price.toLocaleString()}</td>
                          <td>
                            <span className={`badge bg-${p.stock > 10 ? 'success' : p.stock > 0 ? 'warning' : 'danger'}`}>{p.stock}</span>
                          </td>
                          <td>⭐ {p.ratings?.average || 0}</td>
                          <td>
                            <div className="d-flex gap-1">
                              <button className="btn btn-outline-warning btn-sm" onClick={() => openEditForm(p)} title="Edit">
                                <i className="bi bi-pencil"></i>
                              </button>
                              <button className="btn btn-outline-danger btn-sm" onClick={() => handleDeleteProduct(p._id)} title="Delete">
                                <i className="bi bi-trash"></i>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Orders Tab */}
          {activeTab === 'orders' && (
            <div>
              <h4 className="fw-bold mb-4">🧾 All Orders ({orders.length})</h4>
              <div className="card border-0 shadow-sm">
                <div className="table-responsive">
                  <table className="table table-hover mb-0">
                    <thead className="table-dark">
                      <tr>
                        <th>Order ID</th>
                        <th>Date</th>
                        <th>Items</th>
                        <th>Total</th>
                        <th>Payment</th>
                        <th>Status</th>
                        <th>Update Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map((o) => (
                        <tr key={o._id}>
                          <td className="small fw-semibold">#{o._id.slice(-8).toUpperCase()}</td>
                          <td className="small">{new Date(o.createdAt).toLocaleDateString('en-IN')}</td>
                          <td className="small">{o.items.length} item{o.items.length > 1 ? 's' : ''}</td>
                          <td className="fw-bold text-warning">₹{o.totalAmount.toLocaleString()}</td>
                          <td>
                            <span className={`badge bg-${o.paymentInfo.status === 'paid' ? 'success' : 'warning'}`}>
                              {o.paymentInfo.status}
                            </span>
                          </td>
                          <td>
                            <span className={`badge bg-${STATUS_COLORS[o.orderStatus] || 'secondary'} text-capitalize`}>
                              {o.orderStatus}
                            </span>
                          </td>
                          <td>
                            <select
                              className="form-select form-select-sm"
                              style={{ width: '130px' }}
                              value={o.orderStatus}
                              onChange={(e) => handleUpdateOrderStatus(o._id, e.target.value)}
                            >
                              {['placed','confirmed','processing','shipped','delivered','cancelled'].map(s => (
                                <option key={s} value={s}>{s}</option>
                              ))}
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Users Tab */}
          {activeTab === 'users' && (
            <div>
              <h4 className="fw-bold mb-4">👥 Users ({users.length})</h4>
              <div className="card border-0 shadow-sm">
                <div className="table-responsive">
                  <table className="table table-hover mb-0">
                    <thead className="table-dark">
                      <tr><th>Name</th><th>Email</th><th>Role</th><th>Phone</th><th>Joined</th></tr>
                    </thead>
                    <tbody>
                      {users.map((u) => (
                        <tr key={u._id}>
                          <td className="fw-semibold">{u.name}</td>
                          <td className="small">{u.email}</td>
                          <td><span className={`badge bg-${u.role === 'admin' ? 'danger' : 'primary'}`}>{u.role}</span></td>
                          <td className="small">{u.phone || '—'}</td>
                          <td className="small">{new Date(u.createdAt).toLocaleDateString('en-IN')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
