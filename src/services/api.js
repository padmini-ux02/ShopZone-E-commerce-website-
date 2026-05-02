import axios from 'axios';

// Base Axios instance pointing at API Gateway
const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
});

// ── Request Interceptor: Attach token to every request ──────
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response Interceptor: Handle 401 — refresh token ────────
API.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (!refreshToken) throw new Error('No refresh token');

        const { data } = await axios.post(
          `${process.env.REACT_APP_API_URL || 'http://localhost:5000/api'}/auth/refresh-token`,
          { refreshToken }
        );

        localStorage.setItem('accessToken', data.accessToken);
        originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
        return API(originalRequest);
      } catch (refreshError) {
        // Refresh failed — force logout
        localStorage.clear();
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// ── Auth Services ───────────────────────────────────────────
export const authService = {
  register: (data)       => API.post('/auth/register', data),
  login: (data)          => API.post('/auth/login', data),
  logout: ()             => API.post('/auth/logout'),
  getProfile: ()         => API.get('/auth/profile'),
  updateProfile: (data)  => API.put('/auth/profile', data),
  getAllUsers: ()         => API.get('/auth/users'),
  refreshToken: (token)  => API.post('/auth/refresh-token', { refreshToken: token }),
};

// ── Product Services ────────────────────────────────────────
export const productService = {
  getAll: (params)         => API.get('/products', { params }),
  getById: (id)            => API.get(`/products/${id}`),
  create: (data)           => API.post('/products', data),
  update: (id, data)       => API.put(`/products/${id}`, data),
  delete: (id)             => API.delete(`/products/${id}`),
  addReview: (id, data)    => API.post(`/products/${id}/reviews`, data),
  getCategories: ()        => API.get('/products/categories'),
  getAnalytics: ()         => API.get('/products/analytics'),
};

// ── Order Services ──────────────────────────────────────────
export const orderService = {
  placeOrder: (data)           => API.post('/orders', data),
  getMyOrders: ()              => API.get('/orders/my'),
  getById: (id)                => API.get(`/orders/${id}`),
  cancelOrder: (id, reason)    => API.put(`/orders/${id}/cancel`, { reason }),
  getAllOrders: (params)        => API.get('/orders', { params }),
  updateStatus: (id, status)   => API.put(`/orders/${id}/status`, { status }),
  getAnalytics: ()             => API.get('/orders/analytics'),
  updatePayment: (id, data)    => API.put(`/orders/${id}/payment`, data),
};

// ── Payment Services ────────────────────────────────────────
export const paymentService = {
  createOrder: (data)       => API.post('/payments/create-order', data),
  verify: (data)            => API.post('/payments/verify', data),
  getByOrder: (orderId)     => API.get(`/payments/order/${orderId}`),
  getAll: (params)          => API.get('/payments', { params }),
};

export default API;
