import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useAdmin } from '../../context/AdminContext';
import LoadingSpinner from './LoadingSpinner';

const ProtectedRoute = ({ children, adminOnly = false, userOnly = false }) => {
  const admin = useAdmin();
  const user = useAuth();
  const location = useLocation();
  
  // Determine which auth to use
  const auth = adminOnly ? admin : user;
  const { isAuthenticated, loading } = auth;

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!isAuthenticated()) {
    // Store the attempted location for redirect after login
    return <Navigate to={adminOnly ? "/admin/login" : "/login"} state={{ from: location }} replace />;
  }

  return children;
};

export default ProtectedRoute;