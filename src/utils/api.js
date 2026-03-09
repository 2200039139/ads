import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000, // Increased timeout for better reliability
});

// ==================== PUBLIC API ENDPOINTS (No Auth Required) ====================

export const publicAPI = {
  // Home page
  getHero: () => api.get('/public/hero'),
  getStats: () => api.get('/public/stats'),
  getFeatures: () => api.get('/public/features'),
  
  // How it works
  getHowItWorksSteps: () => api.get('/public/how-it-works/steps'),
  getHowItWorksCTA: () => api.get('/public/how-it-works/cta'),
  
  // Why choose us
  getWhyChooseUsFeatures: () => api.get('/public/why-choose-us/features'),
  getWhyChooseUsUSP: () => api.get('/public/why-choose-us/usp'),
  
  // Statistics
  getStatistics: () => api.get('/public/statistics'),
  getCoverage: () => api.get('/public/coverage'),
  
  // Testimonials
  getTestimonials: () => api.get('/public/testimonials'),
  getClients: () => api.get('/public/clients'),
  getCaseStudy: () => api.get('/public/case-study'),
  
  // Booking
  submitBooking: (data) => api.post('/public/bookings', data),
  getQuote: (data) => api.post('/public/quotes', data),
  
  // Contact
  submitContact: (data) => api.post('/public/contact', data),
  subscribeNewsletter: (email) => api.post('/public/newsletter', { email }),
};

// ==================== ROUTES API ====================

export const routesAPI = {
  // Public routes (no auth needed)
  getPublicRoutes: (params) => api.get('/routes/public', { params }),
  getPublicRouteById: (id) => api.get(`/routes/public/${id}`),
  getRouteCoverage: (area) => api.get(`/routes/coverage/${area}`),
  getPublicRouteStats: () => api.get('/routes/public-stats'),
  getRouteCategories: () => api.get('/routes/categories'),
  
  // Admin routes (auth required)
  getAllRoutes: (params) => api.get('/routes', { params }),
  getRouteById: (id) => api.get(`/routes/${id}`),
  createRoute: (data) => api.post('/routes', data),
  updateRoute: (id, data) => api.put(`/routes/${id}`, data),
  updateRouteStatus: (id, isActive) => api.patch(`/routes/${id}/status`, { isActive }),
  deleteRoute: (id) => api.delete(`/routes/${id}`),
  bulkImportRoutes: (routes) => api.post('/routes/bulk-import', { routes }),
  getRouteStats: () => api.get('/routes/stats'),
};

// ==================== BOOKING API ====================

export const bookingAPI = {
  // Public booking endpoints
  submitBooking: async (bookingData) => {
    const response = await api.post('/bookings', bookingData);
    return response.data;
  },

  getQuote: async (quoteData) => {
    const response = await api.post('/quotes', quoteData);
    return response.data;
  },

  uploadDesign: async (file) => {
    const formData = new FormData();
    formData.append('design', file);
    
    const response = await api.post('/uploads/design', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Admin booking endpoints
  getBookings: async (params) => {
    const response = await api.get('/admin/bookings', { params });
    return response.data;
  },

  getBooking: async (id) => {
    const response = await api.get(`/admin/bookings/${id}`);
    return response.data;
  },

  updateBookingStatus: async (bookingId, status) => {
    const response = await api.patch(`/admin/bookings/${bookingId}/status`, { status });
    return response.data;
  },

  deleteBooking: async (id) => {
    const response = await api.delete(`/admin/bookings/${id}`);
    return response.data;
  },

  addBookingNote: async (id, note) => {
    const response = await api.post(`/admin/bookings/${id}/notes`, { note });
    return response.data;
  },

  assignBooking: async (id, userId) => {
    const response = await api.post(`/admin/bookings/${id}/assign`, { userId });
    return response.data;
  }
};

// ==================== SERVICES API ====================

export const servicesAPI = {
  getServices: async () => {
    const response = await api.get('/services');
    return response.data;
  },

  getServiceById: async (id) => {
    const response = await api.get(`/services/${id}`);
    return response.data;
  },

  getPackages: async () => {
    const response = await api.get('/packages');
    return response.data;
  }
};

// ==================== PORTFOLIO API ====================

export const portfolioAPI = {
  getCampaigns: async (filters = {}) => {
    const params = new URLSearchParams(filters);
    const response = await api.get(`/portfolio/campaigns?${params}`);
    return response.data;
  },

  getCampaignById: async (id) => {
    const response = await api.get(`/portfolio/campaigns/${id}`);
    return response.data;
  },

  getTestimonials: async () => {
    const response = await api.get('/testimonials');
    return response.data;
  },

  uploadCampaign: async (campaignData) => {
    const response = await api.post('/portfolio/campaigns', campaignData);
    return response.data;
  }
};

// ==================== FLEET API ====================

export const fleetAPI = {
  getFleet: async () => {
    const response = await api.get('/fleet');
    return response.data;
  },

  checkAvailability: async (date, routeId) => {
    const response = await api.get('/availability', {
      params: { date, routeId }
    });
    return response.data;
  }
};

// ==================== CONTACT API ====================

export const contactAPI = {
  submitContactForm: async (formData) => {
    const response = await api.post('/contact', formData);
    return response.data;
  },

  subscribeNewsletter: async (email) => {
    const response = await api.post('/newsletter/subscribe', { email });
    return response.data;
  }
};

// ==================== PAYMENT API ====================

export const paymentAPI = {
  createOrder: async (orderData) => {
    const response = await api.post('/payments/create-order', orderData);
    return response.data;
  },

  verifyPayment: async (paymentData) => {
    const response = await api.post('/payments/verify', paymentData);
    return response.data;
  },

  getInvoices: async () => {
    const response = await api.get('/invoices');
    return response.data;
  },

  downloadInvoice: async (invoiceId) => {
    const response = await api.get(`/invoices/${invoiceId}/download`, {
      responseType: 'blob'
    });
    return response.data;
  }
};

// ==================== ANALYTICS API ====================

export const analyticsAPI = {
  getDashboardStats: async () => {
    const response = await api.get('/analytics/dashboard');
    return response.data;
  },

  getCampaignAnalytics: async (campaignId) => {
    const response = await api.get(`/analytics/campaigns/${campaignId}`);
    return response.data;
  },

  getRouteAnalytics: async (routeId) => {
    const response = await api.get(`/analytics/routes/${routeId}`);
    return response.data;
  }
};

// ==================== AUTH API ====================

export const authAPI = {
  login: async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  },

  logout: async () => {
    const response = await api.post('/auth/logout');
    return response.data;
  },

  verifyToken: async () => {
    const response = await api.get('/auth/verify');
    return response.data;
  },

  forgotPassword: async (email) => {
    const response = await api.post('/auth/forgot-password', { email });
    return response.data;
  },

  resetPassword: async (token, password) => {
    const response = await api.post(`/auth/reset-password/${token}`, { password });
    return response.data;
  }
};

// ==================== ADMIN DASHBOARD API ====================

export const adminAPI = {
  getDashboardStats: () => api.get('/admin/dashboard/stats'),
  getRecentActivity: () => api.get('/admin/dashboard/recent'),
  
  // Bookings management
  bookings: bookingAPI,
  
  // Routes management
  routes: routesAPI,
  
  // Campaigns management
  campaigns: {
    getAll: (params) => api.get('/admin/campaigns', { params }),
    get: (id) => api.get(`/admin/campaigns/${id}`),
    create: (data) => api.post('/admin/campaigns', data),
    update: (id, data) => api.put(`/admin/campaigns/${id}`, data),
    updateStatus: (id, status) => api.patch(`/admin/campaigns/${id}/status`, { status }),
    delete: (id) => api.delete(`/admin/campaigns/${id}`),
    getAnalytics: (id) => api.get(`/admin/campaigns/${id}/analytics`),
  },
  
  // Vehicles management
  vehicles: {
    getAll: (params) => api.get('/admin/vehicles', { params }),
    get: (id) => api.get(`/admin/vehicles/${id}`),
    create: (data) => api.post('/admin/vehicles', data),
    update: (id, data) => api.put(`/admin/vehicles/${id}`, data),
    updateStatus: (id, status) => api.patch(`/admin/vehicles/${id}/status`, { status }),
    delete: (id) => api.delete(`/admin/vehicles/${id}`),
    checkAvailability: (vehicleId, startDate, endDate) => 
      api.get(`/admin/vehicles/${vehicleId}/availability`, { params: { startDate, endDate } }),
    getAvailable: (startDate, endDate) => 
      api.get('/admin/vehicles/available', { params: { startDate, endDate } }),
  },
  
  // Users management
  users: {
    getAll: (params) => api.get('/admin/users', { params }),
    get: (id) => api.get(`/admin/users/${id}`),
    create: (data) => api.post('/admin/users', data),
    update: (id, data) => api.put(`/admin/users/${id}`, data),
    updateStatus: (id, isActive) => api.patch(`/admin/users/${id}/status`, { isActive }),
    delete: (id) => api.delete(`/admin/users/${id}`),
    assignRole: (id, role) => api.post(`/admin/users/${id}/role`, { role }),
  },
  
  // Services management
  services: {
    getAll: (params) => api.get('/admin/services', { params }),
    get: (id) => api.get(`/admin/services/${id}`),
    create: (data) => api.post('/admin/services', data),
    update: (id, data) => api.put(`/admin/services/${id}`, data),
    updateStatus: (id, isActive) => api.patch(`/admin/services/${id}/status`, { isActive }),
    delete: (id) => api.delete(`/admin/services/${id}`),
  },
  
  // Reports
  reports: {
    getRevenue: (params) => api.get('/admin/reports/revenue', { params }),
    getBookings: (params) => api.get('/admin/reports/bookings', { params }),
    getCampaigns: (params) => api.get('/admin/reports/campaigns', { params }),
    getPerformance: (params) => api.get('/admin/reports/performance', { params }),
    export: (type, format, params) => 
      api.get(`/admin/reports/export/${type}`, { params, responseType: 'blob' }),
  },
  
  // Settings
  settings: {
    getAll: () => api.get('/admin/settings'),
    update: (data) => api.put('/admin/settings', data),
    getLogs: (params) => api.get('/admin/logs', { params }),
  },
};

// ==================== ERROR HANDLING INTERCEPTOR ====================

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Log error for debugging
    console.error('API Error:', {
      url: error.config?.url,
      method: error.config?.method,
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data,
      message: error.message
    });
    
    // Handle 401 Unauthorized
    if (error.response?.status === 401) {
      // Check if it's an admin route
      const isAdminRoute = error.config?.url?.includes('/admin/');
      if (isAdminRoute) {
        localStorage.removeItem('adminToken');
        localStorage.removeItem('adminUser');
        window.location.href = '/admin/login';
      } else {
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
    }
    
    // Handle 403 Forbidden
    if (error.response?.status === 403) {
      console.error('Access forbidden:', error.response?.data?.message);
    }
    
    // Handle 404 Not Found
    if (error.response?.status === 404) {
      console.error('Resource not found');
    }
    
    // Handle 429 Too Many Requests
    if (error.response?.status === 429) {
      console.error('Rate limit exceeded. Please try again later.');
    }
    
    // Handle 500 Internal Server Error
    if (error.response?.status >= 500) {
      console.error('Server error. Please try again later.');
    }
    
    // Handle network errors
    if (error.code === 'ERR_NETWORK') {
      console.error('Network error. Please check your connection.');
    }
    
    return Promise.reject(error);
  }
);

// ==================== REQUEST INTERCEPTOR ====================

api.interceptors.request.use(
  (config) => {
    // Add auth token for admin routes
    if (config.url?.includes('/admin/')) {
      const token = localStorage.getItem('adminToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } 
    // Add auth token for regular user routes
    else {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    
    // Add timestamp to prevent caching for GET requests
    if (config.method === 'get') {
      config.params = {
        ...config.params,
        _t: Date.now()
      };
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// ==================== UTILITY FUNCTIONS ====================

export const setAuthToken = (token, isAdmin = false) => {
  if (token) {
    if (isAdmin) {
      localStorage.setItem('adminToken', token);
    } else {
      localStorage.setItem('token', token);
    }
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    if (isAdmin) {
      localStorage.removeItem('adminToken');
    } else {
      localStorage.removeItem('token');
    }
    delete api.defaults.headers.common['Authorization'];
  }
};

export const clearAuth = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('adminToken');
  localStorage.removeItem('adminUser');
  localStorage.removeItem('user');
  delete api.defaults.headers.common['Authorization'];
};

export const isAuthenticated = () => {
  return !!localStorage.getItem('token');
};

export const isAdminAuthenticated = () => {
  return !!localStorage.getItem('adminToken');
};

export default api;