import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAdmin } from '../../context/AdminContext';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from './LoadingSpinner';

const PrivateRoute = ({ children, adminOnly = false }) => {
  const admin = useAdmin();
  const user = useAuth();
  
  // Determine which auth to use
  const auth = adminOnly ? admin : user;
  const { isAuthenticated, loading } = auth;

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!isAuthenticated()) {
    return <Navigate to={adminOnly ? "/admin/login" : "/login"} replace />;
  }

  return children;
};

export default PrivateRoute;