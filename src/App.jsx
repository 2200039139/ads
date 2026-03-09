// App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { HelmetProvider } from 'react-helmet-async';
import { AuthProvider } from './context/AuthContext';
import { BookingProvider } from './context/BookingContext';
import { AdminProvider } from './context/AdminContext';
import Layout from './components/Layout/Layout';
import ProtectedRoute from './components/Common/ProtectedRoute';
import ErrorBoundary from './components/Common/ErrorBoundary';
import LoginRequired from './pages/users/LoginRequired';
import EditBooking from './pages/admin/EditBooking';
// Public Pages (No login required)
import Home from './pages/users/Home';
import About from './pages/users/About';
import Blog from './pages/users/Blog';
import AdminReports from './pages/admin/Reports';
// Auth Pages
import UserLogin from './pages/users/UserLogin';
import UserRegister from './pages/users/UserRegister';

// Protected User Pages (Login required)
import Services from './pages/users/Services';
import Pricing from './pages/users/Pricing';
import FleetRoutes from './pages/users/FleetRoutes';
import Booking from './pages/users/Booking';
import DesignServices from './pages/users/DesignServices';
import Portfolio from './pages/users/Portfolio';
import Contact from './pages/users/Contact';
import UserDashboard from './pages/users/UserDashboard';
import GetQuote from './pages/users/GetQuote';
import BookingHistory from './pages/users/BookingHistory'; // Add this import
import QuoteHistory from './pages/users/QuoteHistory'; // You can create this similarly

// Admin Pages
import AdminLogin from './pages/admin/Login';
import AdminDashboard from './pages/admin/Dashboard';
import AdminBookings from './pages/admin/Bookings';
import AdminBookingDetail from './pages/admin/BookingDetail';
import AdminCampaigns from './pages/admin/Campaigns';
import AdminCampaignDetail from './pages/admin/CampaignDetail';
import AdminUsers from './pages/admin/Users';
import AdminVehicles from './pages/admin/Vehicles';
import AdminRoutes from './pages/admin/Routes';
import AdminServices from './pages/admin/Services';
import AdminSettings from './pages/admin/Settings';
import AdminLayout from './components/admin/AdminLayout';

import './App.css';

function App() {
  return (
    <HelmetProvider>
      <ErrorBoundary>
        <AdminProvider>
          <AuthProvider>
            <BookingProvider>
              <Router>
                <div className="App">
                  <Toaster 
                    position="top-right"
                    toastOptions={{
                      duration: 4000,
                      style: {
                        background: '#ffffff',
                        color: '#1e293b',
                        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
                        border: '1px solid var(--border)',
                        borderRadius: '12px',
                      },
                      success: {
                        icon: '✅',
                        style: {
                          borderLeft: '4px solid var(--success)',
                        },
                      },
                      error: {
                        icon: '❌',
                        style: {
                          borderLeft: '4px solid var(--danger)',
                        },
                      },
                    }}
                  />
                  
                  <Routes>
                    {/* Public Routes (No login required) */}
                    <Route element={<Layout />}>
                      <Route path="/" element={<Home />} />
                      <Route path="/about" element={<About />} />
                      <Route path="/blog" element={<Blog />} />
                      <Route path="/login-required" element={<LoginRequired />} />
                      
                      {/* Auth Routes */}
                      <Route path="/login" element={<UserLogin />} />
                      <Route path="/register" element={<UserRegister />} />
                    </Route>

                    {/* Protected User Routes (Login required) */}
                    <Route element={<Layout />}>
                      {/* Services and Information */}
                      <Route path="/services" element={
                        <ProtectedRoute userOnly>
                          <Services />
                        </ProtectedRoute>
                      } />
                      <Route path="/pricing" element={
                        <ProtectedRoute userOnly>
                          <Pricing />
                        </ProtectedRoute>
                      } />
                      <Route path="/fleet-routes" element={
                        <ProtectedRoute userOnly>
                          <FleetRoutes />
                        </ProtectedRoute>
                      } />
                      <Route path="/design-services" element={
                        <ProtectedRoute userOnly>
                          <DesignServices />
                        </ProtectedRoute>
                      } />
                      <Route path="/portfolio" element={
                        <ProtectedRoute userOnly>
                          <Portfolio />
                        </ProtectedRoute>
                      } />
                      <Route path="/contact" element={
                        <ProtectedRoute userOnly>
                          <Contact />
                        </ProtectedRoute>
                      } />
                      
                      {/* Booking and Quotes */}
                      <Route path="/booking" element={
                        <ProtectedRoute userOnly>
                          <Booking />
                        </ProtectedRoute>
                      } />
                      <Route path="/get-quote" element={
                        <ProtectedRoute userOnly>
                          <GetQuote />
                        </ProtectedRoute>
                      } />
                      
                      {/* User History Pages */}
                      <Route path="/booking-history" element={
                        <ProtectedRoute userOnly>
                          <BookingHistory />
                        </ProtectedRoute>
                      } />
                      <Route path="/quote-history" element={
                        <ProtectedRoute userOnly>
                          <QuoteHistory />
                        </ProtectedRoute>
                      } />
                      
                      {/* User Dashboard */}
                      <Route path="/user/dashboard" element={
                        <ProtectedRoute userOnly>
                          <UserDashboard />
                        </ProtectedRoute>
                      } />
                      
                      {/* User Details Routes */}
                      <Route path="/user/bookings/:id" element={
                        <ProtectedRoute userOnly>
                          <div>Booking Details Page (To be created)</div>
                        </ProtectedRoute>
                      } />
                      <Route path="/user/quotes/:id" element={
                        <ProtectedRoute userOnly>
                          <div>Quote Details Page (To be created)</div>
                        </ProtectedRoute>
                      } />
                      <Route path="/user/profile/edit" element={
                        <ProtectedRoute userOnly>
                          <div>Edit Profile Page (To be created)</div>
                        </ProtectedRoute>
                      } />
                    </Route>

                    {/* Admin Login - No Layout */}
                    <Route path="/admin/login" element={<AdminLogin />} />
                    
                    {/* Admin Routes with Admin Layout */}
                    <Route
                      path="/admin"
                      element={
                        <ProtectedRoute adminOnly>
                          <AdminLayout />
                        </ProtectedRoute>
                      }
                    >
                      <Route index element={<Navigate to="/admin/dashboard" replace />} />
                      <Route path="dashboard" element={<AdminDashboard />} />
                      <Route path="bookings" element={<AdminBookings />} />
                      <Route path="bookings/:id" element={<AdminBookingDetail />} />
                      <Route path="campaigns" element={<AdminCampaigns />} />
                      <Route path="bookings/edit/:id" element={<EditBooking />} />
                      <Route path="reports" element={<AdminReports />} />
                      <Route path="campaigns/:id" element={<AdminCampaignDetail />} />
                      <Route path="users" element={<AdminUsers />} />
                      <Route path="vehicles" element={<AdminVehicles />} />
                      <Route path="routes" element={<AdminRoutes />} />
                      <Route path="services" element={<AdminServices />} />
                      <Route path="settings" element={<AdminSettings />} />
                    </Route>

                    {/* 404 Route */}
                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Routes>
                </div>
              </Router>
            </BookingProvider>
          </AuthProvider>
        </AdminProvider>
      </ErrorBoundary>
    </HelmetProvider>
  );
}

export default App;