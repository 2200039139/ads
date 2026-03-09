// components/admin/Header.jsx
import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  FaBell,
  FaUserCircle,
  FaCog,
  FaSignOutAlt,
  FaSearch,
  FaBars,
  FaSpinner,
  FaCamera,
  FaEnvelope,
  FaPhone,
  FaWhatsapp,
  FaChevronDown
} from 'react-icons/fa';
import { useAdmin } from '../../context/AdminContext';
import './Header.css';

const Header = ({ onMenuClick }) => {
  const { user, logout } = useAdmin();
  const [showDropdown, setShowDropdown] = useState(false);
  const [profileImage, setProfileImage] = useState(null);
  const [imageError, setImageError] = useState(false);
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef(null);
  const buttonRef = useRef(null);

  useEffect(() => {
    if (user?.avatar) {
      loadProfileImage();
    }
  }, [user?.avatar]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target) && 
          buttonRef.current && !buttonRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const loadProfileImage = async () => {
    setLoading(true);
    try {
      if (user.avatar.startsWith('http') || user.avatar.startsWith('data:')) {
        setProfileImage(user.avatar);
      } else {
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

  const toggleDropdown = (e) => {
    e.stopPropagation();
    setShowDropdown(!showDropdown);
  };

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

  const getAvatarColor = () => {
    if (!user?.name) return '#2563eb';
    
    const colors = [
      '#2563eb',
      '#10b981',
      '#f59e0b',
      '#ef4444',
      '#8b5cf6',
      '#ec4899',
      '#06b6d4',
      '#14b8a6'
    ];
    
    const hash = user.name.split('').reduce((acc, char) => {
      return acc + char.charCodeAt(0);
    }, 0);
    
    return colors[hash % colors.length];
  };

  return (
    <header className="admin-header">
      <div className="header-left">
        <button className="header-menu-toggle" onClick={onMenuClick}>
          <FaBars />
        </button>
        <div className="header-search">
          <FaSearch className="header-search-icon" />
          <input
            type="text"
            placeholder="Search bookings, campaigns, users..."
            className="header-search-input"
          />
        </div>
      </div>

      <div className="header-right">
        <button className="header-notification">
          <FaBell />
          <span className="header-notification-badge">3</span>
        </button>

        <div className="header-user">
          <button 
            ref={buttonRef}
            className="header-user-button"
            onClick={toggleDropdown}
          >
            <div className="header-avatar">
              {loading ? (
                <FaSpinner className="header-spinner" />
              ) : profileImage && !imageError ? (
                <img 
                  src={profileImage} 
                  alt={user?.name || 'User'} 
                  className="header-avatar-image"
                  onError={handleImageError}
                />
              ) : (
                <div 
                  className="header-avatar-initials"
                  style={{ backgroundColor: getAvatarColor() }}
                >
                  {getUserInitials()}
                </div>
              )}
            </div>
            <span className="header-user-name">{user?.name || 'Admin'}</span>
            <FaChevronDown className={`header-dropdown-arrow ${showDropdown ? 'open' : ''}`} />
          </button>

          {showDropdown && (
            <>
              <div className="header-dropdown-backdrop" onClick={() => setShowDropdown(false)}></div>
              
              <div ref={dropdownRef} className="header-dropdown-menu show">
                <div className="header-dropdown-user">
                  <div className="header-dropdown-avatar">
                    {profileImage && !imageError ? (
                      <img 
                        src={profileImage} 
                        alt={user?.name} 
                        className="header-dropdown-avatar-image"
                      />
                    ) : (
                      <div 
                        className="header-dropdown-avatar-initials"
                        style={{ backgroundColor: getAvatarColor() }}
                      >
                        {getUserInitials()}
                      </div>
                    )}
                  </div>
                  <div className="header-dropdown-info">
                    <span className="header-dropdown-name">{user?.name || 'Admin User'}</span>
                    <span className="header-dropdown-email">{user?.email || 'admin@example.com'}</span>
                    <span className="header-dropdown-role">{user?.role || user?.userType || 'Administrator'}</span>
                  </div>
                </div>

                <div className="header-dropdown-contact">
                  <div className="header-contact-item">
                    <FaEnvelope className="header-contact-icon" />
                    <span className="header-contact-text">{user?.email || 'admin@example.com'}</span>
                  </div>
                  {user?.phone && (
                    <div className="header-contact-item">
                      <FaPhone className="header-contact-icon" />
                      <span className="header-contact-text">{user.phone}</span>
                    </div>
                  )}
                  {(user?.whatsapp || user?.phone) && (
                    <div className="header-contact-item">
                      <FaWhatsapp className="header-contact-icon whatsapp" />
                      <span className="header-contact-text">{user?.whatsapp || user?.phone}</span>
                    </div>
                  )}
                </div>

                <div className="header-divider"></div>

                <Link to="/admin/settings" className="header-dropdown-link" onClick={() => setShowDropdown(false)}>
                  <FaUserCircle /> My Profile
                </Link>
                <Link to="/admin/settings" className="header-dropdown-link" onClick={() => setShowDropdown(false)}>
                  <FaCog /> Settings
                </Link>
                
                <div className="header-divider"></div>
                
                <button onClick={() => { logout(); setShowDropdown(false); }} className="header-dropdown-link logout">
                  <FaSignOutAlt /> Logout
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;