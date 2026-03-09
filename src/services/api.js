import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 second timeout
  withCredentials: true
});

// ==================== AUTH API ====================
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data) => api.put('/auth/profile', data),
};

// ==================== BOOKINGS API ====================
export const bookingsAPI = {
  // Get all bookings with pagination and filters
  getAll: (params = {}) => api.get('/bookings', { params }),
  
  // Get single booking by ID
  getById: (id) => api.get(`/bookings/${id}`),
  
  // Create new booking (public)
  create: (data) => api.post('/bookings', data),
  
  // Update booking
  update: (id, data) => api.put(`/bookings/${id}`, data),
  
  // Delete booking
  delete: (id) => api.delete(`/bookings/${id}`),
  
  // Update booking status
  updateStatus: (id, status) => api.patch(`/bookings/${id}/status`, { status }),
  
  // Add note to booking
  addNote: (id, text) => api.post(`/bookings/${id}/notes`, { text }),
  
  // Assign booking to user
  assign: (id, userId) => api.post(`/bookings/${id}/assign`, { userId }),
  
  // Get bookings by date range
  getByDateRange: (startDate, endDate) => 
    api.get('/bookings/date-range', { params: { startDate, endDate } }),
  
  // Get bookings ready for campaign conversion
  getReadyForCampaign: () => api.get('/bookings/ready-for-campaign'),
  
  // Convert booking to campaign
  convertToCampaign: (id, campaignData) => 
    api.post(`/bookings/${id}/convert-to-campaign`, campaignData),
};

// ==================== VEHICLES API ====================
export const vehiclesAPI = {
  // Get all vehicles with filters
  getAll: (params = {}) => api.get('/vehicles', { params }),
  
  // Get single vehicle by ID
  getById: (id) => api.get(`/vehicles/${id}`),
  
  // Create new vehicle
  create: (data) => api.post('/vehicles', data),
  
  // Update vehicle
  update: (id, data) => api.put(`/vehicles/${id}`, data),
  
  // Delete vehicle
  delete: (id) => api.delete(`/vehicles/${id}`),
  
  // Get vehicle statistics
  getStats: () => api.get('/vehicles/stats'),
  
  // Check vehicle availability for dates
  checkAvailability: (vehicleId, startDate, endDate) => 
    api.get(`/vehicles/${vehicleId}/availability`, { params: { startDate, endDate } }),
  
  // Get available vehicles for dates
  getAvailableForDates: (startDate, endDate) => 
    api.get('/vehicles/available', { params: { startDate, endDate } }),
};

// ==================== ROUTES API ====================
export const routesAPI = {
  // Get all routes with filters
  getAll: (params = {}) => api.get('/routes', { params }),
  
  // Get single route by ID
  getById: (id) => api.get(`/routes/${id}`),
  
  // Create new route
  create: (data) => api.post('/routes', data),
  
  // Update route
  update: (id, data) => api.put(`/routes/${id}`, data),
  
  // Delete route
  delete: (id) => api.delete(`/routes/${id}`),
  
  // Get route statistics
  getStats: () => api.get('/routes/stats'),
  
  // Get routes by category
  getByCategory: (category) => api.get('/routes', { params: { category } }),
};

// ==================== CAMPAIGNS API ====================
export const campaignsAPI = {
  // Get all campaigns with pagination and filters
  getAll: (params = {}) => api.get('/campaigns', { params }),
  
  // Get single campaign by ID
  getById: (id) => api.get(`/campaigns/${id}`),
  
  // Create new campaign
  create: (data) => api.post('/campaigns', data),
  
  // Create campaign from booking
  createFromBooking: (bookingId, data) => 
    api.post(`/campaigns/from-booking/${bookingId}`, data),
  
  // Update campaign
  update: (id, data) => api.put(`/campaigns/${id}`, data),
  
  // Delete campaign
  delete: (id) => api.delete(`/campaigns/${id}`),
  
  // Update campaign status
  updateStatus: (id, status) => api.patch(`/campaigns/${id}/status`, { status }),
  
  // Add daily report to campaign
  addDailyReport: (id, reportData) => api.post(`/campaigns/${id}/reports`, reportData),
  
  // Get campaign statistics
  getStats: () => api.get('/campaigns/stats'),
  
  // Get available vehicles for campaign dates
  getAvailableVehicles: (startDate, endDate) => 
    api.get('/campaigns/available-vehicles', { params: { startDate, endDate } }),
};

// ==================== USERS API ====================
export const usersAPI = {
  // Get all users with filters
  getAll: (params = {}) => api.get('/users', { params }),
  
  // Get single user by ID
  getById: (id) => api.get(`/users/${id}`),
  
  // Create new user (admin only)
  create: (data) => api.post('/users', data),
  
  // Update user
  update: (id, data) => api.put(`/users/${id}`, data),
  
  // Delete user (admin only)
  delete: (id) => api.delete(`/users/${id}`),
  
  // Update user role
  updateRole: (id, role) => api.patch(`/users/${id}/role`, { role }),
  
  // Update user permissions
  updatePermissions: (id, permissions) => 
    api.patch(`/users/${id}/permissions`, { permissions }),
  
  // Toggle user active status
  toggleStatus: (id) => api.patch(`/users/${id}/toggle-status`),
  
  // Get user statistics
  getStats: () => api.get('/users/stats'),
};

// ==================== DASHBOARD API ====================
export const dashboardAPI = {
  // Get dashboard statistics
  getStats: () => api.get('/dashboard/stats'),
  
  // Get recent activity
  getRecentActivity: () => api.get('/dashboard/recent-activity'),
  
  // Get chart data
  getChartData: (type, period) => 
    api.get(`/dashboard/charts/${type}`, { params: { period } }),
};

// ==================== REPORTS API ====================
export const reportsAPI = {
  // Get bookings report
  getBookingsReport: (params = {}) => api.get('/reports/bookings', { params }),
  
  // Get revenue report
  getRevenueReport: (params = {}) => api.get('/reports/revenue', { params }),
  
  // Get vehicles report
  getVehiclesReport: (params = {}) => api.get('/reports/vehicles', { params }),
  
  // Get campaigns report
  getCampaignsReport: (params = {}) => api.get('/reports/campaigns', { params }),
  
  // Export report to CSV
  exportToCSV: (type, params) => api.get(`/reports/export/${type}`, { 
    params, 
    responseType: 'blob' 
  }),
  
  // Export report to PDF
  exportToPDF: (type, params) => api.get(`/reports/export/${type}/pdf`, { 
    params, 
    responseType: 'blob' 
  }),
};

// ==================== SETTINGS API ====================
export const settingsAPI = {
  // Get settings
  get: () => api.get('/settings'),
  
  // Update settings (admin only)
  update: (data) => api.put('/settings', data),
  
  // Create backup
  createBackup: () => api.post('/settings/backup'),
  
  // Restore backup
  restoreBackup: () => api.post('/settings/restore'),
  
  // Clear cache
  clearCache: () => api.post('/settings/clear-cache'),
  
  // Reset settings to default
  reset: () => api.post('/settings/reset'),
};

// ==================== REQUEST INTERCEPTOR ====================
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('adminToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Log requests in development
    if (process.env.NODE_ENV === 'development') {
      console.log('🚀 API Request:', {
        method: config.method?.toUpperCase(),
        url: config.url,
        baseURL: config.baseURL,
        fullURL: `${config.baseURL}${config.url}`,
        data: config.data,
        params: config.params,
        headers: {
          ...config.headers,
          Authorization: token ? 'Bearer [HIDDEN]' : 'none'
        }
      });
    }
    
    return config;
  },
  (error) => {
    console.error('❌ Request Error:', error);
    return Promise.reject(error);
  }
);

// ==================== RESPONSE INTERCEPTOR ====================
api.interceptors.response.use(
  (response) => {
    // Log responses in development
    if (process.env.NODE_ENV === 'development') {
      console.log('✅ API Response:', {
        status: response.status,
        statusText: response.statusText,
        url: response.config.url,
        data: response.data
      });
    }
    return response;
  },
  (error) => {
    const errorDetails = {
      message: error.message,
      code: error.code,
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data,
      url: error.config?.url,
      method: error.config?.method?.toUpperCase()
    };

    console.error('❌ API Error:', errorDetails);
    
    // Handle network errors
    if (error.code === 'ERR_NETWORK') {
      console.error('🌐 Network error - backend server may be down');
      // You could dispatch a global event or show a toast here
    }
    
    // Handle unauthorized errors (401)
    if (error.response?.status === 401) {
      console.log('🔐 Unauthorized - redirecting to login');
      localStorage.removeItem('adminToken');
      localStorage.removeItem('adminUser');
      // Only redirect if not already on login page
      if (!window.location.pathname.includes('/admin/login')) {
        window.location.href = '/admin/login';
      }
    }
    
    // Handle forbidden errors (403)
    if (error.response?.status === 403) {
      console.error('🚫 Forbidden - insufficient permissions');
    }
    
    // Handle not found errors (404)
    if (error.response?.status === 404) {
      console.error('🔍 Resource not found:', error.config?.url);
    }
    
    // Handle validation errors (422)
    if (error.response?.status === 422) {
      console.error('⚠️ Validation error:', error.response.data);
    }
    
    // Handle server errors (500)
    if (error.response?.status >= 500) {
      console.error('🔥 Server error:', error.response.data);
    }
    
    return Promise.reject(error);
  }
);

// ==================== HELPER FUNCTIONS ====================

/**
 * Upload a file to the server
 * @param {File} file - File to upload
 * @param {string} type - Type of file (design, photo, avatar, etc.)
 * @returns {Promise} - Promise with upload response
 */
export const uploadFile = async (file, type = 'design') => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('type', type);
  
  return api.post('/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    onUploadProgress: (progressEvent) => {
      const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
      console.log(`📤 Upload progress: ${percentCompleted}%`);
    },
  });
};

/**
 * Download a file from the server
 * @param {string} url - File URL
 * @param {string} filename - Name to save the file as
 */
export const downloadFile = async (url, filename) => {
  try {
    const response = await api.get(url, {
      responseType: 'blob',
    });
    
    const blob = new Blob([response.data]);
    const downloadUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(downloadUrl);
    
    console.log(`📥 File downloaded: ${filename}`);
  } catch (error) {
    console.error('❌ Error downloading file:', error);
    throw error;
  }
};

/**
 * Get error message from API response
 * @param {Object} error - Axios error object
 * @returns {string} - Error message
 */
export const getErrorMessage = (error) => {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  if (error.response?.data?.error) {
    return error.response.data.error;
  }
  if (error.message) {
    return error.message;
  }
  return 'An unexpected error occurred';
};

/**
 * Check if the API is reachable
 * @returns {Promise<boolean>} - True if API is reachable
 */
export const checkApiHealth = async () => {
  try {
    const response = await api.get('/health');
    return response.data.status === 'OK';
  } catch (error) {
    console.error('API health check failed:', error);
    return false;
  }
};

// ==================== EXPORT ALL APIS ====================
export const apiService = {
  auth: authAPI,
  bookings: bookingsAPI,
  vehicles: vehiclesAPI,
  routes: routesAPI,
  campaigns: campaignsAPI,
  users: usersAPI,
  dashboard: dashboardAPI,
  reports: reportsAPI,
  settings: settingsAPI,
  upload: uploadFile,
  download: downloadFile,
  getErrorMessage,
  checkHealth: checkApiHealth
};

export default api;