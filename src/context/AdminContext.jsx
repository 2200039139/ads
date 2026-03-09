// context/AdminContext.jsx
import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const AdminContext = createContext();

export const useAdmin = () => {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdmin must be used within AdminProvider');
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

export const AdminProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('adminToken'));
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [users, setUsers] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);

  // Use refs to track if data has been fetched to prevent multiple requests
  const hasFetched = useRef({
    stats: false,
    bookings: false,
    users: false,
    vehicles: false,
    routes: false,
    campaigns: false
  });

  // Set auth token for all requests
  useEffect(() => {
    if (token) {
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      delete api.defaults.headers.common['Authorization'];
    }
  }, [token]);

  // Load user from localStorage on mount
  useEffect(() => {
    const storedUser = localStorage.getItem('adminUser');
    const storedToken = localStorage.getItem('adminToken');
    
    if (storedUser && storedToken) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        setToken(storedToken);
      } catch (error) {
        console.error('Error parsing stored admin user:', error);
        localStorage.removeItem('adminUser');
        localStorage.removeItem('adminToken');
      }
    }
    setLoading(false);
  }, []);

  // Admin Login function - Uses /auth/login endpoint
  const login = async (email, password) => {
    try {
      console.log('👑 Admin login attempt:', { email });
      
      const response = await api.post('/auth/login', {
        email,
        password
      });
      
      console.log('✅ Login response:', response.data);
      
      const { token, user } = response.data;
      
      setToken(token);
      setUser(user);
      localStorage.setItem('adminToken', token);
      localStorage.setItem('adminUser', JSON.stringify(user));
      
      toast.success('Login successful!');
      return true;
    } catch (error) {
      console.error('❌ Login error details:', {
        message: error.message,
        code: error.code,
        status: error.response?.status,
        data: error.response?.data,
        config: {
          url: error.config?.url,
          method: error.config?.method,
          baseURL: error.config?.baseURL
        }
      });
      
      if (error.code === 'ERR_NETWORK') {
        toast.error('Cannot connect to server. Please check if backend is running on port 3000.');
      } else if (error.response) {
        toast.error(error.response.data?.message || `Server error: ${error.response.status}`);
      } else if (error.request) {
        toast.error('No response from server. Please check your connection.');
      } else {
        toast.error('Login failed. Please try again.');
      }
      return false;
    }
  };

  // Logout function
  const logout = () => {
    setToken(null);
    setUser(null);
    setStats(null);
    setBookings([]);
    setUsers([]);
    setVehicles([]);
    setRoutes([]);
    setCampaigns([]);
    setRecentActivity([]);
    
    // Reset fetch flags
    Object.keys(hasFetched.current).forEach(key => {
      hasFetched.current[key] = false;
    });
    
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    delete api.defaults.headers.common['Authorization'];
    toast.success('Logged out successfully');
  };

  // Check if user is authenticated
  const isAuthenticated = () => {
    return !!token && !!user;
  };

  // Fetch dashboard stats
  const fetchStats = useCallback(async (forceRefresh = false) => {
    if (!token) return null;
    
    // Skip if already fetched and not forcing refresh
    if (hasFetched.current.stats && !forceRefresh) {
      return stats;
    }
    
    try {
      const response = await api.get('/dashboard/stats');
      setStats(response.data.stats);
      setRecentActivity(response.data.recentBookings || []);
      hasFetched.current.stats = true;
      return response.data;
    } catch (error) {
      console.error('Error fetching stats:', error);
      if (error.response?.status === 401) {
        logout();
      }
      return null;
    }
  }, [token, stats]);

  // Fetch all bookings
  const fetchBookings = useCallback(async (params = {}, forceRefresh = false) => {
    if (!token) return null;
    
    // Skip if already fetched and not forcing refresh
    if (hasFetched.current.bookings && !forceRefresh && bookings.length > 0) {
      return { bookings };
    }
    
    try {
      const response = await api.get('/bookings', { params });
      setBookings(response.data.bookings || []);
      hasFetched.current.bookings = true;
      return response.data;
    } catch (error) {
      console.error('Error fetching bookings:', error);
      return null;
    }
  }, [token, bookings]);

  // Fetch single booking
  const fetchBooking = useCallback(async (id) => {
    if (!token) return null;
    
    try {
      const response = await api.get(`/bookings/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching booking:', error);
      throw error;
    }
  }, [token]);

  // Create booking
  const createBooking = useCallback(async (bookingData) => {
    try {
      const response = await api.post('/bookings', bookingData);
      toast.success('Booking created successfully');
      // Reset fetch flag so data will be refreshed
      hasFetched.current.bookings = false;
      return response.data;
    } catch (error) {
      console.error('Error creating booking:', error);
      toast.error(error.response?.data?.message || 'Failed to create booking');
      throw error;
    }
  }, []);

  // Update booking status
  const updateBookingStatus = useCallback(async (id, status) => {
    if (!token) return null;
    
    try {
      const response = await api.patch(`/bookings/${id}/status`, { status });
      toast.success(`Booking status updated to ${status}`);
      return response.data;
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error(error.response?.data?.message || 'Failed to update status');
      throw error;
    }
  }, [token]);

  // Delete booking
  const deleteBooking = useCallback(async (id) => {
    if (!token) return false;
    
    try {
      await api.delete(`/bookings/${id}`);
      toast.success('Booking deleted successfully');
      // Update local state
      setBookings(prev => prev.filter(booking => booking._id !== id));
      return true;
    } catch (error) {
      console.error('Error deleting booking:', error);
      toast.error(error.response?.data?.message || 'Failed to delete booking');
      return false;
    }
  }, [token]);

  // Add note to booking
  const addBookingNote = useCallback(async (id, text) => {
    if (!token) return null;
    
    try {
      const response = await api.post(`/bookings/${id}/notes`, { text });
      toast.success('Note added successfully');
      return response.data;
    } catch (error) {
      console.error('Error adding note:', error);
      toast.error('Failed to add note');
      throw error;
    }
  }, [token]);

  // Assign booking to user
  const assignBooking = useCallback(async (id, userId) => {
    if (!token) return null;
    
    try {
      const response = await api.post(`/bookings/${id}/assign`, { userId });
      toast.success('Booking assigned successfully');
      return response.data;
    } catch (error) {
      console.error('Error assigning booking:', error);
      toast.error('Failed to assign booking');
      throw error;
    }
  }, [token]);

  // Fetch all campaigns
  const fetchCampaigns = useCallback(async (forceRefresh = false) => {
    if (!token) return null;
    
    if (hasFetched.current.campaigns && !forceRefresh && campaigns.length > 0) {
      return { campaigns };
    }
    
    try {
      const response = await api.get('/campaigns');
      setCampaigns(response.data.campaigns || []);
      hasFetched.current.campaigns = true;
      return response.data;
    } catch (error) {
      console.error('Error fetching campaigns:', error);
      return null;
    }
  }, [token, campaigns]);

  // Fetch single campaign
  const fetchCampaign = useCallback(async (id) => {
    if (!token) return null;
    
    try {
      const response = await api.get(`/campaigns/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching campaign:', error);
      throw error;
    }
  }, [token]);

  // Create campaign
  const createCampaign = useCallback(async (campaignData) => {
    if (!token) return null;
    
    try {
      const response = await api.post('/campaigns', campaignData);
      toast.success('Campaign created successfully');
      // Reset fetch flag
      hasFetched.current.campaigns = false;
      return response.data;
    } catch (error) {
      console.error('Error creating campaign:', error);
      toast.error(error.response?.data?.message || 'Failed to create campaign');
      throw error;
    }
  }, [token]);

  // Update campaign status
  const updateCampaignStatus = useCallback(async (id, status) => {
    if (!token) return null;
    
    try {
      const response = await api.patch(`/campaigns/${id}/status`, { status });
      toast.success(`Campaign status updated to ${status}`);
      return response.data;
    } catch (error) {
      console.error('Error updating campaign status:', error);
      toast.error('Failed to update status');
      throw error;
    }
  }, [token]);

  // Fetch all users
  const fetchUsers = useCallback(async (forceRefresh = false) => {
    if (!token) return null;
    
    if (hasFetched.current.users && !forceRefresh && users.length > 0) {
      return { users };
    }
    
    try {
      const response = await api.get('/users');
      setUsers(response.data.users || []);
      hasFetched.current.users = true;
      return response.data;
    } catch (error) {
      console.error('Error fetching users:', error);
      return null;
    }
  }, [token, users]);

  // Create user
  const createUser = useCallback(async (userData) => {
    if (!token) return null;
    
    try {
      const response = await api.post('/users', userData);
      toast.success('User created successfully');
      // Reset fetch flag
      hasFetched.current.users = false;
      return response.data;
    } catch (error) {
      console.error('Error creating user:', error);
      toast.error(error.response?.data?.message || 'Failed to create user');
      throw error;
    }
  }, [token]);

  // Update user
  const updateUser = useCallback(async (id, userData) => {
    if (!token) return null;
    
    try {
      const response = await api.put(`/users/${id}`, userData);
      toast.success('User updated successfully');
      // Reset fetch flag
      hasFetched.current.users = false;
      return response.data;
    } catch (error) {
      console.error('Error updating user:', error);
      toast.error(error.response?.data?.message || 'Failed to update user');
      throw error;
    }
  }, [token]);

  // Delete user
  const deleteUser = useCallback(async (id) => {
    if (!token) return false;
    
    try {
      await api.delete(`/users/${id}`);
      toast.success('User deleted successfully');
      // Update local state
      setUsers(prev => prev.filter(user => user._id !== id));
      return true;
    } catch (error) {
      console.error('Error deleting user:', error);
      toast.error(error.response?.data?.message || 'Failed to delete user');
      return false;
    }
  }, [token]);

  // Fetch all vehicles
  const fetchVehicles = useCallback(async (forceRefresh = false) => {
    if (!token) return null;
    
    if (hasFetched.current.vehicles && !forceRefresh && vehicles.length > 0) {
      return { vehicles };
    }
    
    try {
      const response = await api.get('/vehicles');
      setVehicles(response.data.vehicles || []);
      hasFetched.current.vehicles = true;
      return response.data;
    } catch (error) {
      console.error('Error fetching vehicles:', error);
      return null;
    }
  }, [token, vehicles]);

  // Create vehicle
  const createVehicle = useCallback(async (vehicleData) => {
    if (!token) return null;
    
    try {
      const response = await api.post('/vehicles', vehicleData);
      toast.success('Vehicle added successfully');
      // Reset fetch flag
      hasFetched.current.vehicles = false;
      return response.data;
    } catch (error) {
      console.error('Error creating vehicle:', error);
      toast.error(error.response?.data?.message || 'Failed to add vehicle');
      throw error;
    }
  }, [token]);

  // Update vehicle
  const updateVehicle = useCallback(async (id, vehicleData) => {
    if (!token) return null;
    
    try {
      const response = await api.put(`/vehicles/${id}`, vehicleData);
      toast.success('Vehicle updated successfully');
      // Reset fetch flag
      hasFetched.current.vehicles = false;
      return response.data;
    } catch (error) {
      console.error('Error updating vehicle:', error);
      toast.error(error.response?.data?.message || 'Failed to update vehicle');
      throw error;
    }
  }, [token]);

  // Delete vehicle
  const deleteVehicle = useCallback(async (id) => {
    if (!token) return false;
    
    try {
      await api.delete(`/vehicles/${id}`);
      toast.success('Vehicle deleted successfully');
      // Update local state
      setVehicles(prev => prev.filter(vehicle => vehicle._id !== id));
      return true;
    } catch (error) {
      console.error('Error deleting vehicle:', error);
      toast.error(error.response?.data?.message || 'Failed to delete vehicle');
      return false;
    }
  }, [token]);

  // Fetch all routes
  const fetchRoutes = useCallback(async (forceRefresh = false) => {
    if (!token) return null;
    
    if (hasFetched.current.routes && !forceRefresh && routes.length > 0) {
      return { routes };
    }
    
    try {
      const response = await api.get('/routes');
      setRoutes(response.data.routes || []);
      hasFetched.current.routes = true;
      return response.data;
    } catch (error) {
      console.error('Error fetching routes:', error);
      return null;
    }
  }, [token, routes]);

  // Create route
  const createRoute = useCallback(async (routeData) => {
    if (!token) return null;
    
    try {
      const response = await api.post('/routes', routeData);
      toast.success('Route added successfully');
      // Reset fetch flag
      hasFetched.current.routes = false;
      return response.data;
    } catch (error) {
      console.error('Error creating route:', error);
      toast.error(error.response?.data?.message || 'Failed to add route');
      throw error;
    }
  }, [token]);

  // Update route
  const updateRoute = useCallback(async (id, routeData) => {
    if (!token) return null;
    
    try {
      const response = await api.put(`/routes/${id}`, routeData);
      toast.success('Route updated successfully');
      // Reset fetch flag
      hasFetched.current.routes = false;
      return response.data;
    } catch (error) {
      console.error('Error updating route:', error);
      toast.error(error.response?.data?.message || 'Failed to update route');
      throw error;
    }
  }, [token]);

  // Delete route
  const deleteRoute = useCallback(async (id) => {
    if (!token) return false;
    
    try {
      await api.delete(`/routes/${id}`);
      toast.success('Route deleted successfully');
      // Update local state
      setRoutes(prev => prev.filter(route => route._id !== id));
      return true;
    } catch (error) {
      console.error('Error deleting route:', error);
      toast.error(error.response?.data?.message || 'Failed to delete route');
      return false;
    }
  }, [token]);

  // Fetch settings
  const fetchSettings = useCallback(async (forceRefresh = false) => {
    if (!token) return null;
    
    try {
      const response = await api.get('/settings');
      return response.data;
    } catch (error) {
      console.error('Error fetching settings:', error);
      return null;
    }
  }, [token]);

  // Update settings
  const updateSettings = useCallback(async (settingsData) => {
    if (!token) return null;
    
    try {
      const response = await api.put('/settings', settingsData);
      toast.success('Settings updated successfully');
      return response.data;
    } catch (error) {
      console.error('Error updating settings:', error);
      toast.error(error.response?.data?.message || 'Failed to update settings');
      throw error;
    }
  }, [token]);

  const value = {
    user,
    token,
    loading,
    stats,
    bookings,
    users,
    vehicles,
    routes,
    campaigns,
    recentActivity,
    login,
    logout,
    isAuthenticated,
    fetchStats,
    fetchBookings,
    fetchBooking,
    createBooking,
    updateBookingStatus,
    deleteBooking, // Now properly defined
    addBookingNote,
    assignBooking,
    fetchCampaigns,
    fetchCampaign,
    createCampaign,
    updateCampaignStatus,
    fetchUsers,
    createUser,
    updateUser,
    deleteUser,
    fetchVehicles,
    createVehicle,
    updateVehicle,
    deleteVehicle,
    fetchRoutes,
    createRoute,
    updateRoute,
    deleteRoute,
    fetchSettings,
    updateSettings
  };

  return (
    <AdminContext.Provider value={value}>
      {children}
    </AdminContext.Provider>
  );
};