// context/BookingContext.jsx
import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import api from '../services/api';

const BookingContext = createContext();

export const useBooking = () => {
  const context = useContext(BookingContext);
  if (!context) {
    throw new Error('useBooking must be used within BookingProvider');
  }
  return context;
};

export const BookingProvider = ({ children }) => {
  const [bookingData, setBookingData] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    whatsapp: '',
    serviceType: '',
    campaignObjective: '',
    industry: '',
    preferredFormat: [],
    startDate: '',
    duration: 30,
    numberOfAutos: 1,
    budget: '',
    designRequired: false,
    requirements: '',
    additionalServices: [],
    routeId: '',
    vehicleId: ''
  });
  
  const [services, setServices] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [calculatedPrice, setCalculatedPrice] = useState(null);
  
  // Use ref to track if data has been fetched
  const hasFetched = useRef({
    services: false,
    routes: false,
    vehicles: false
  });

  // Fetch services only once
  useEffect(() => {
    if (!hasFetched.current.services) {
      hasFetched.current.services = true;
      fetchServices();
    }
  }, []);

  // Fetch routes only once
  useEffect(() => {
    if (!hasFetched.current.routes) {
      hasFetched.current.routes = true;
      fetchRoutes();
    }
  }, []);

  // Fetch vehicles only once
  useEffect(() => {
    if (!hasFetched.current.vehicles) {
      hasFetched.current.vehicles = true;
      fetchVehicles();
    }
  }, []);

  const fetchServices = async () => {
    try {
      setLoading(true);
      const response = await api.get('/services');
      setServices(response.data.services || []);
    } catch (error) {
      console.error('Error fetching services:', error);
      // Set empty array on error to prevent infinite retry
      setServices([]);
    } finally {
      setLoading(false);
    }
  };

 // In BookingContext.jsx, update the fetchRoutes function
const fetchRoutes = async () => {
  try {
    const response = await api.get('/routes');
    // Filter only active routes for users
    const activeRoutes = (response.data.routes || []).filter(route => route.isActive !== false);
    setRoutes(activeRoutes);
  } catch (error) {
    console.error('Error fetching routes:', error);
    // Don't show error toast here as it might be noisy for users
    setRoutes([]);
  }
};

  const fetchVehicles = async () => {
    try {
      const response = await api.get('/vehicles?status=available');
      setVehicles(response.data.vehicles || []);
    } catch (error) {
      console.error('Error fetching vehicles:', error);
      setVehicles([]);
    }
  };

  const updateBookingData = useCallback((updates) => {
    setBookingData(prev => ({ ...prev, ...updates }));
    // Reset calculated price when data changes
    setCalculatedPrice(null);
  }, []);

  const resetBookingData = useCallback(() => {
    setBookingData({
      name: '',
      company: '',
      email: '',
      phone: '',
      whatsapp: '',
      serviceType: '',
      campaignObjective: '',
      industry: '',
      preferredFormat: [],
      startDate: '',
      duration: 30,
      numberOfAutos: 1,
      budget: '',
      designRequired: false,
      requirements: '',
      additionalServices: [],
      routeId: '',
      vehicleId: ''
    });
    setCalculatedPrice(null);
  }, []);

  // Calculate price from database
 // In BookingContext.jsx, ensure calculatePrice returns the right format
const calculatePrice = async () => {
  setLoading(true);
  try {
    const response = await api.post('/quotes/calculate', {
      serviceType: bookingData.serviceType,
      duration: bookingData.duration,
      numberOfAutos: bookingData.numberOfAutos,
      routeId: bookingData.routeId,
      additionalServices: bookingData.additionalServices,
      designRequired: bookingData.designRequired
    });
    
    // Make sure this structure matches what generatePDF expects
    setCalculatedPrice(response.data.estimate);
    return response.data.estimate;
  } catch (error) {
    console.error('Error calculating price:', error);
    return null;
  } finally {
    setLoading(false);
  }
};

  // Get service details
  const getServiceDetails = useCallback((serviceType) => {
    return services.find(s => s.name === serviceType || s.category === serviceType);
  }, [services]);

  // Get route details
  const getRouteDetails = useCallback((routeId) => {
    return routes.find(r => r._id === routeId);
  }, [routes]);

  // Get available vehicles
  const getAvailableVehicles = useCallback(() => {
    return vehicles.filter(v => v.status === 'available');
  }, [vehicles]);

  const value = {
    bookingData,
    updateBookingData,
    resetBookingData,
    calculatePrice,
    calculatedPrice,
    loading,
    services,
    routes,
    vehicles,
    getServiceDetails,
    getRouteDetails,
    getAvailableVehicles,
    fetchServices,
    fetchRoutes,
    fetchVehicles
  };

  return (
    <BookingContext.Provider value={value}>
      {children}
    </BookingContext.Provider>
  );
};

export default BookingProvider;