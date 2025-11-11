import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/auth';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  signup: (data: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    role?: string;
  }) => api.post('/auth/signup', data),
  login: (data: { email: string; password: string }) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
};

// Shops API
export const shopsAPI = {
  getAll: () => api.get('/shops'),
  getById: (id: string) => api.get(`/shops/${id}`),
  getMyShop: () => api.get('/shops/owner/me'),
  create: (data: {
    name: string;
    location: string;
    description?: string;
    image?: string;
    category?: string;
  }) => api.post('/shops', data),
  update: (id: string, data: any) => api.put(`/shops/${id}`, data),
};

// Products API
export const productsAPI = {
  getByShop: (shopId: string) => api.get(`/products/${shopId}`),
  create: (data: {
    shopId: string;
    name: string;
    price: number;
    image?: string;
    stock?: number;
    description?: string;
  }) => api.post('/products', data),
  update: (id: string, data: any) => api.put(`/products/${id}`, data),
};

// Orders API
export const ordersAPI = {
  create: (data: {
    shopId: string;
    items: Array<{ productId: string; quantity: number }>;
    location: string;
    phone: string;
    notes?: string;
  }) => api.post('/orders', data),
  getAll: () => api.get('/orders'),
  getMyOrders: () => api.get('/orders/my-orders'),
  getByUser: (userId: string) => api.get(`/orders/user/${userId}`),
  getById: (id: string) => api.get(`/orders/${id}`),
  updateStatus: (id: string, status: string) => api.put(`/orders/${id}/status`, { status }),
  getByShop: (shopId: string) => api.get(`/orders/shop/${shopId}`),
  getAssigned: () => api.get('/orders/assigned'),
  assignOrder: (id: string, driverId: string) => api.put(`/orders/${id}/assign`, { driverId }),
  updateDriverStatus: (id: string, status: 'accepted' | 'on-the-way' | 'delivered') =>
    api.put(`/orders/${id}/driver-status`, { status }),
};

export default api;

