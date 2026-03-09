// components/admin/Sidebar.jsx
import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  FaTachometerAlt,
  FaCalendarCheck,
  FaUsers,
  FaMotorcycle,
  FaRoute,
  FaTag,
  FaImages,
  FaCog,
  FaSignOutAlt,
  FaChartLine,
  FaUserCircle,
  FaCamera,
  FaSpinner,
  FaPhone,
  FaEnvelope,
  FaWhatsapp
} from 'react-icons/fa';
import { useAdmin } from '../../context/AdminContext';
import './Admin.css';

const Sidebar = ({ isOpen, onClose }) => {
  const { user, logout } = useAdmin();
  const navigate = useNavigate();
  const [profileImage, setProfileImage] = useState(null);
  const [imageError, setImageError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  useEffect(() => {
    if (user?.avatar) {
      loadProfileImage();
    }
  }, [user?.avatar]);

  const loadProfileImage = async () => {
    setLoading(true);
    try {
      // If avatar is already a full URL or data URL, use it directly
      if (user.avatar.startsWith('http') || user.avatar.startsWith('data:')) {
        setProfileImage(user.avatar);
      } else {
        // Otherwise, construct the URL
        const cleanPath = user.avatar.startsWith('/') ? user.avatar.substring(1) : user.avatar;
        setProfileImage(`http://localhost:3000/${cleanPath}`);
      }
      setImageError(false);
    } catch (error) {
      console.error('Error loading profile image:', error);
      setImageError(true);
    } finally {
      setLoading(false);
    }
  };

  const handleImageError = () => {
    setImageError(true);
    setProfileImage(null);
  };

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const menuItems = [
    { path: '/admin/dashboard', icon: <FaTachometerAlt />, label: 'Dashboard' },
    { path: '/admin/bookings', icon: <FaCalendarCheck />, label: 'Bookings' },
    { path: '/admin/users', icon: <FaUsers />, label: 'Users' },
    { path: '/admin/vehicles', icon: <FaMotorcycle />, label: 'Vehicles' },
    { path: '/admin/routes', icon: <FaRoute />, label: 'Routes' },
    { path: '/admin/campaigns', icon: <FaImages />, label: 'Campaigns' },
    { path: '/admin/reports', icon: <FaChartLine />, label: 'Reports' },
    { path: '/admin/services', icon: <FaTag />, label: 'Services' },
    { path: '/admin/settings', icon: <FaCog />, label: 'Settings' }
  ];

  // Get user initials for avatar fallback
  const getUserInitials = () => {
    if (user?.name) {
      const nameParts = user.name.split(' ');
      if (nameParts.length > 1) {
        return `${nameParts[0][0]}${nameParts[1][0]}`.toUpperCase();
      }
      return user.name.substring(0, 2).toUpperCase();
    }
    return 'AD';
  };

  // Get random background color based on user name
  const getAvatarColor = () => {
    if (!user?.name) return '#2563eb';
    
    const colors = [
      '#2563eb', // blue
      '#10b981', // green
      '#f59e0b', // orange
      '#ef4444', // red
      '#8b5cf6', // purple
      '#ec4899', // pink
      '#06b6d4', // cyan
      '#14b8a6'  // teal
    ];
    
    // Simple hash function to get consistent color for same name
    const hash = user.name.split('').reduce((acc, char) => {
      return acc + char.charCodeAt(0);
    }, 0);
    
    return colors[hash % colors.length];
  };

  return (
    <div className={`admin-sidebar ${isOpen ? 'open' : ''}`}>
      <div className="sidebar-header">
        <div className="logo">
          <span className="logo-icon">🚛</span>
          <h2>AutoRickshaw Ads</h2>
        </div>
      </div>

      <div className="sidebar-user" onClick={() => setShowProfile(!showProfile)}>
        <div className="user-avatar-container">
          {loading ? (
            <div className="user-avatar-loading">
              <FaSpinner className="spinner" />
            </div>
          ) : profileImage && !imageError ? (
            <img 
              src={profileImage} 
              alt={user?.name || 'User'} 
              className="user-avatar-image"
              onError={handleImageError}
            />
          ) : (
            <div 
              className="user-avatar" 
              style={{ backgroundColor: getAvatarColor() }}
            >
              {getUserInitials()}
            </div>
          )}
          {user?.avatar && (
            <div className="avatar-indicator" title="Profile picture uploaded">
              <FaCamera />
            </div>
          )}
        </div>
        <div className="user-info">
          <span className="user-name">{user?.name || 'Admin User'}</span>
          <span className="user-role">{user?.role || user?.userType || 'Administrator'}</span>
        </div>
      </div>

      {/* Expanded Profile Section */}
      {showProfile && (
        <div className="sidebar-profile-expanded">
          <div className="profile-details">
            <div className="profile-detail-item">
              <FaEnvelope className="detail-icon" />
              <div className="detail-content">
                <span className="detail-label">Email</span>
                <span className="detail-value">{user?.email || 'admin@example.com'}</span>
              </div>
            </div>
            <div className="profile-detail-item">
              <FaPhone className="detail-icon" />
              <div className="detail-content">
                <span className="detail-label">Phone</span>
                <span className="detail-value">{user?.phone || 'Not provided'}</span>
              </div>
            </div>
            <div className="profile-detail-item">
              <FaWhatsapp className="detail-icon" />
              <div className="detail-content">
                <span className="detail-label">WhatsApp</span>
                <span className="detail-value">{user?.whatsapp || user?.phone || 'Not provided'}</span>
              </div>
            </div>
            <NavLink to="/admin/settings" className="profile-edit-link" onClick={onClose}>
              Edit Profile
            </NavLink>
          </div>
        </div>
      )}

      <nav className="sidebar-nav">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => 
              `nav-item ${isActive ? 'active' : ''}`
            }
            onClick={onClose}
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <button onClick={handleLogout} className="logout-btn">
          <FaSignOutAlt /> Logout
        </button>
      </div>
    </div>
  );
};

export default Sidebar;