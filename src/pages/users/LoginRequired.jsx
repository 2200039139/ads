import React from 'react';
import { motion } from 'framer-motion';
import { Link, useLocation } from 'react-router-dom';
import { FaLock, FaSignInAlt, FaUserPlus } from 'react-icons/fa';
import './LoginRequired.css';

const LoginRequired = () => {
  const location = useLocation();
  const message = location.state?.message || 'You need to be logged in to access this page';
  const from = location.state?.from || location.pathname;

  return (
    <div className="login-required-page">
      <div className="container">
        <motion.div 
          className="login-required-card"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <div className="lock-icon-container">
            <FaLock className="lock-icon-large" />
          </div>
          
          <h1>Login Required</h1>
          <p className="message">{message}</p>
          
          <div className="features-list">
            <h3>Why login?</h3>
            <ul>
              <li>✓ View detailed service information</li>
              <li>✓ Get personalized quotes</li>
              <li>✓ Book advertising campaigns</li>
              <li>✓ Track your campaign performance</li>
              <li>✓ Contact our support team</li>
              <li>✓ Save your preferences</li>
            </ul>
          </div>

          <div className="action-buttons">
            <Link to="/login" state={{ from }} className="login-btn-large">
              <FaSignInAlt /> Login
            </Link>
            <Link to="/register" className="register-btn-large">
              <FaUserPlus /> Create Account
            </Link>
          </div>

          <p className="guest-note">
            Already have an account? <Link to="/login" state={{ from }}>Login here</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default LoginRequired;