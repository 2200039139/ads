import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:3000/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('userToken'));
  const [loading, setLoading] = useState(true);
  const [userBookings, setUserBookings] = useState([]);
  const [userQuotes, setUserQuotes] = useState([]);
  const [userProfile, setUserProfile] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [error, setError] = useState(null);

  // Set auth token for all requests
  useEffect(() => {
    if (token) {
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      delete api.defaults.headers.common['Authorization'];
    }
    setLoading(false);
  }, [token]);

  // Load user from localStorage on mount
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const storedToken = localStorage.getItem('userToken');
    
    if (storedUser && storedToken) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        setToken(storedToken);
        
        // Fetch user data in background
        fetchUserProfile().catch(() => {});
        fetchUserBookings().catch(() => {});
        fetchUserQuotes().catch(() => {});
        fetchNotifications().catch(() => {});
      } catch (error) {
        console.error('Error parsing stored user:', error);
        localStorage.removeItem('user');
        localStorage.removeItem('userToken');
      }
    }
    setLoading(false);
  }, []);

  // Helper to handle API errors
  const handleApiError = (error, defaultMessage) => {
    console.error('API Error:', error);
    
    if (error.code === 'ERR_NETWORK') {
      toast.error('Network error. Please check your connection.');
      return null;
    }
    
    if (error.response) {
      // Server responded with error
      const message = error.response.data?.message || defaultMessage;
      toast.error(message);
      return error.response.data;
    }
    
    toast.error(defaultMessage);
    return null;
  };

  // Register user
  const register = async (userData) => {
    try {
      setError(null);
      console.log('Registering user with data:', userData);
      
      const response = await api.post('/users/register', userData);
      console.log('Registration response:', response.data);
      
      const { token, user } = response.data;
      
      // Set auth state
      setToken(token);
      setUser(user);
      localStorage.setItem('userToken', token);
      localStorage.setItem('user', JSON.stringify(user));
      
      // Set auth header for subsequent requests
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      
      toast.success('Registration successful! Welcome to AutoRickshaw Ads!');
      return { success: true, user };
    } catch (error) {
      const errorData = handleApiError(error, 'Registration failed. Please try again.');
      return { success: false, error: errorData };
    }
  };

  // Login user
  const login = async (email, password) => {
    try {
      setError(null);
      
      const response = await api.post('/users/login', {
        email,
        password
      });
      
      const { token, user } = response.data;
      
      // Set auth state
      setToken(token);
      setUser(user);
      localStorage.setItem('userToken', token);
      localStorage.setItem('user', JSON.stringify(user));
      
      // Set auth header for subsequent requests
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      
      // Fetch user data after login (background)
      fetchUserProfile().catch(() => {});
      fetchUserBookings().catch(() => {});
      fetchUserQuotes().catch(() => {});
      fetchNotifications().catch(() => {});
      
      toast.success(`Welcome back, ${user.name}!`);
      return { success: true, user };
    } catch (error) {
      const errorData = handleApiError(error, 'Invalid email or password');
      return { success: false, error: errorData };
    }
  };

  // Logout user
  const logout = () => {
    setToken(null);
    setUser(null);
    setUserProfile(null);
    setUserBookings([]);
    setUserQuotes([]);
    setNotifications([]);
    setError(null);
    
    localStorage.removeItem('userToken');
    localStorage.removeItem('user');
    delete api.defaults.headers.common['Authorization'];
    
    toast.success('Logged out successfully');
  };

  // Check if user is authenticated
  const isAuthenticated = () => {
    return !!token && !!user;
  };

  // Check if user is admin/staff
  const isAdmin = () => {
    return user?.userType === 'admin' || user?.role === 'admin';
  };

  const isStaff = () => {
    return ['admin', 'manager', 'staff'].includes(user?.userType) || 
           ['admin', 'manager', 'staff'].includes(user?.role);
  };

  // Fetch user profile
  const fetchUserProfile = useCallback(async () => {
    if (!token) return null;
    
    try {
      const response = await api.get('/users/profile');
      setUserProfile(response.data.user);
      
      // Update user in state if profile data differs
      if (response.data.user && JSON.stringify(response.data.user) !== JSON.stringify(user)) {
        setUser(response.data.user);
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }
      
      return response.data.user;
    } catch (error) {
      console.error('Error fetching profile:', error);
      if (error.response?.status === 401) {
        logout();
      }
      return null;
    }
  }, [token, user]);

  // Update user profile
  const updateProfile = async (profileData) => {
    if (!token) {
      toast.error('Please login to update profile');
      return { success: false };
    }
    
    try {
      const response = await api.put('/users/profile', profileData);
      
      setUserProfile(response.data.user);
      setUser(response.data.user);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      
      toast.success('Profile updated successfully');
      return { success: true, user: response.data.user };
    } catch (error) {
      handleApiError(error, 'Failed to update profile');
      return { success: false };
    }
  };

  // Change password
  const changePassword = async (passwordData) => {
    if (!token) {
      toast.error('Please login to change password');
      return { success: false };
    }
    
    try {
      const response = await api.post('/users/change-password', passwordData);
      toast.success('Password changed successfully');
      return { success: true, data: response.data };
    } catch (error) {
      handleApiError(error, 'Failed to change password');
      return { success: false };
    }
  };

  // Fetch user bookings
  const fetchUserBookings = useCallback(async () => {
    if (!token) return null;
    
    try {
      const response = await api.get('/users/bookings');
      setUserBookings(response.data.bookings || []);
      return response.data.bookings;
    } catch (error) {
      console.error('Error fetching user bookings:', error);
      return null;
    }
  }, [token]);

  // Fetch user quotes
  const fetchUserQuotes = useCallback(async () => {
    if (!token) return null;
    
    try {
      const response = await api.get('/users/quotes');
      setUserQuotes(response.data.quotes || []);
      return response.data.quotes;
    } catch (error) {
      console.error('Error fetching user quotes:', error);
      return null;
    }
  }, [token]);

  // Request a quote
  const requestQuote = async (quoteData) => {
    if (!token) {
      toast.error('Please login to request a quote');
      return { success: false };
    }
    
    try {
      const response = await api.post('/quotes', {
        ...quoteData,
        userId: user._id,
        userEmail: user.email,
        userName: user.name,
        userPhone: user.phone
      });
      
      toast.success('Quote request submitted successfully!');
      await fetchUserQuotes();
      return { success: true, quote: response.data.quote };
    } catch (error) {
      handleApiError(error, 'Failed to submit quote request');
      return { success: false };
    }
  };

  // Create booking
  const createBooking = async (bookingData) => {
    if (!token) {
      toast.error('Please login to create a booking');
      return { success: false };
    }
    
    try {
      const response = await api.post('/bookings', {
        ...bookingData,
        userId: user._id,
        customerInfo: {
          name: user.name,
          email: user.email,
          phone: user.phone,
          whatsapp: user.whatsapp || user.phone,
          company: bookingData.company || ''
        },
        status: 'pending'
      });
      
      toast.success('Booking created successfully!');
      await fetchUserBookings();
      return { success: true, booking: response.data.booking };
    } catch (error) {
      handleApiError(error, 'Failed to create booking');
      return { success: false };
    }
  };

  // Cancel booking
  const cancelBooking = async (bookingId) => {
    if (!token) return { success: false };
    
    try {
      const response = await api.post(`/bookings/${bookingId}/cancel`);
      toast.success('Booking cancelled successfully');
      await fetchUserBookings();
      return { success: true, data: response.data };
    } catch (error) {
      handleApiError(error, 'Failed to cancel booking');
      return { success: false };
    }
  };

  // Fetch notifications
  const fetchNotifications = useCallback(async () => {
    if (!token) return null;
    
    try {
      const response = await api.get('/users/notifications');
      setNotifications(response.data.notifications || []);
      return response.data.notifications;
    } catch (error) {
      console.error('Error fetching notifications:', error);
      return null;
    }
  }, [token]);

  // Mark notification as read
  const markNotificationRead = async (notificationId) => {
    if (!token) return { success: false };
    
    try {
      const response = await api.patch(`/users/notifications/${notificationId}/read`);
      await fetchNotifications();
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Error marking notification as read:', error);
      return { success: false };
    }
  };

  // Mark all notifications as read
  const markAllNotificationsRead = async () => {
    if (!token) return { success: false };
    
    try {
      const response = await api.post('/users/notifications/read-all');
      await fetchNotifications();
      toast.success('All notifications marked as read');
      return { success: true, data: response.data };
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      return { success: false };
    }
  };

  // Get quote status with display text
  const getQuoteStatus = (quote) => {
    if (!quote) return { status: 'unknown', text: 'Unknown', color: '#6b7280' };
    
    if (quote.convertedToBooking) {
      return { status: 'converted', text: 'Converted to Booking', color: '#8b5cf6' };
    }
    
    switch (quote.status) {
      case 'accepted':
        return { status: 'accepted', text: 'Accepted', color: '#10b981' };
      case 'rejected':
        return { status: 'rejected', text: 'Rejected', color: '#ef4444' };
      case 'pending':
        return { status: 'pending', text: 'Pending', color: '#f59e0b' };
      default:
        return { status: 'draft', text: 'Draft', color: '#6b7280' };
    }
  };

  // Get booking status with display text
  const getBookingStatus = (booking) => {
    if (!booking) return { status: 'unknown', text: 'Unknown', color: '#6b7280' };
    
    switch (booking.status) {
      case 'confirmed':
        return { status: 'confirmed', text: 'Confirmed', color: '#10b981' };
      case 'processing':
        return { status: 'processing', text: 'Processing', color: '#2563eb' };
      case 'completed':
        return { status: 'completed', text: 'Completed', color: '#10b981' };
      case 'cancelled':
        return { status: 'cancelled', text: 'Cancelled', color: '#ef4444' };
      case 'pending':
        return { status: 'pending', text: 'Pending', color: '#f59e0b' };
      default:
        return { status: 'draft', text: 'Draft', color: '#6b7280' };
    }
  };

  // Clear error
  const clearError = () => setError(null);

  const value = {
    // State
    user,
    token,
    loading,
    userProfile,
    userBookings,
    userQuotes,
    notifications,
    error,
    
    // Auth methods
    register,
    login,
    logout,
    isAuthenticated,
    isAdmin,
    isStaff,
    
    // Profile methods
    fetchUserProfile,
    updateProfile,
    changePassword,
    
    // Bookings methods
    fetchUserBookings,
    createBooking,
    cancelBooking,
    getBookingStatus,
    
    // Quotes methods
    fetchUserQuotes,
    requestQuote,
    getQuoteStatus,
    
    // Notifications methods
    fetchNotifications,
    markNotificationRead,
    markAllNotificationsRead,
    
    // Utility
    clearError
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};