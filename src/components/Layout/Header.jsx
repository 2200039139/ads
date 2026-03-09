// components/Layout/Header.jsx
import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  FaPhone, 
  FaWhatsapp, 
  FaBars, 
  FaTimes, 
  FaSignOutAlt,
  FaUser, 
  FaSignInAlt, 
  FaUserPlus, 
  FaLock,
  FaHistory,
  FaCalendarCheck,
  FaFileInvoice,
  FaUserCircle
} from 'react-icons/fa';
import { useContact } from '../../hooks/useContact';
import { useAuth } from '../../context/AuthContext';
import './Header.css';

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { contactInfo, getPhoneLink, getWhatsAppLink, getDisplayPhone } = useContact();
  const { user, isAuthenticated, logout } = useAuth();

  // Navigation items that require login
  const protectedNavItems = [
    { path: '/services', label: 'Services', icon: '🛠️' },
    { path: '/pricing', label: 'Pricing', icon: '💰' },
    { path: '/fleet-routes', label: 'Fleet & Routes', icon: '🗺️' },
    { path: '/design-services', label: 'Design Services', icon: '🎨' },
    { path: '/portfolio', label: 'Portfolio', icon: '📸' },
    { path: '/contact', label: 'Contact', icon: '📞' }
  ];

  // Public navigation items
  const publicNavItems = [
    { path: '/', label: 'Home', icon: '🏠' },
    { path: '/about', label: 'About Us', icon: '📖' },
    { path: '/blog', label: 'Blog', icon: '📝' }
  ];

  // User menu items (shown when logged in)
  const userMenuItems = [
    { path: '/user/dashboard', label: 'Dashboard', icon: <FaUserCircle /> },
    { path: '/booking-history', label: 'Booking History', icon: <FaCalendarCheck /> },
    { path: '/quote-history', label: 'Quote History', icon: <FaFileInvoice /> },
    { path: '/user/profile/edit', label: 'Edit Profile', icon: <FaUser /> }
  ];

  const handleProtectedClick = (e, path) => {
    if (!isAuthenticated()) {
      e.preventDefault();
      navigate('/login', { state: { from: path } });
    }
  };

  const handleLogout = () => {
    logout();
    setIsUserMenuOpen(false);
    setIsMenuOpen(false);
    navigate('/');
  };

  return (
    <header className="header">
      <div className="container">
        <div className="header-content">
          {/* Logo */}
          <Link to="/" className="logo" onClick={() => setIsMenuOpen(false)}>
            <span className="logo-icon">🚛</span>
            <div>
              <h1>{contactInfo?.general?.companyName || 'Mohan Advertisements'}</h1>
              <p>Mobile Advertising on Wheels</p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="desktop-nav">
            <ul>
              {/* Public nav items */}
              {publicNavItems.map((item) => (
                <li key={item.path}>
                  <Link 
                    to={item.path}
                    className={location.pathname === item.path ? 'active' : ''}
                  >
                    <span className="nav-icon">{item.icon}</span>
                    {item.label}
                  </Link>
                </li>
              ))}
              
              {/* Protected nav items */}
              {protectedNavItems.map((item) => (
                <li key={item.path}>
                  {isAuthenticated() ? (
                    <Link 
                      to={item.path}
                      className={location.pathname === item.path ? 'active' : ''}
                    >
                      <span className="nav-icon">{item.icon}</span>
                      {item.label}
                    </Link>
                  ) : (
                    <button 
                      className="nav-link protected"
                      onClick={() => navigate('/login', { state: { from: item.path } })}
                    >
                      <FaLock className="lock-icon-small" /> {item.label}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact Actions */}
          <div className="header-actions">
            {isAuthenticated() ? (
              <>
                <a href={getPhoneLink('primary')} className="phone-link" title="Call us">
                  <FaPhone />
                </a>
                <a 
                  href={getWhatsAppLink()}
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="whatsapp-link"
                  title="WhatsApp"
                >
                  <FaWhatsapp />
                </a>
                <Link to="/booking" className="cta-button" title="Get Quote">
                  Get Quote
                </Link>
                
                {/* User Menu Dropdown */}
                <div className="user-menu-container">
                  <button 
                    className="user-menu-button"
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  >
                    <div className="user-avatar-small">
                      {user?.name?.charAt(0).toUpperCase()}
                    </div>
                    <span className="user-name">{user?.name?.split(' ')[0]}</span>
                  </button>

                  {isUserMenuOpen && (
                    <div className="user-dropdown">
                      <div className="user-dropdown-header">
                        <div className="user-avatar-medium">
                          {user?.name?.charAt(0).toUpperCase()}
                        </div>
                        <div className="user-info">
                          <span className="user-fullname">{user?.name}</span>
                          <span className="user-email">{user?.email}</span>
                        </div>
                      </div>
                      <div className="user-dropdown-menu">
                        {userMenuItems.map((item) => (
                          <Link
                            key={item.path}
                            to={item.path}
                            className="user-dropdown-item"
                            onClick={() => setIsUserMenuOpen(false)}
                          >
                            <span className="item-icon">{item.icon}</span>
                            {item.label}
                          </Link>
                        ))}
                        <div className="dropdown-divider"></div>
                        <button 
                          className="user-dropdown-item logout"
                          onClick={handleLogout}
                        >
                          <FaSignOutAlt /> Logout
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className="login-link">
                  <FaSignInAlt /> Login
                </Link>
                <Link to="/register" className="register-link">
                  <FaUserPlus /> Sign Up
                </Link>
                <button 
                  className="cta-button disabled"
                  onClick={() => navigate('/login', { state: { from: '/booking' } })}
                >
                  Get Quote
                </button>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button 
            className="mobile-menu-btn"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Toggle menu"
          >
            {isMenuOpen ? <FaTimes /> : <FaBars />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <nav className="mobile-nav">
            <ul>
              {/* User Info for Mobile */}
              {isAuthenticated() && (
                <li className="mobile-user-info">
                  <div className="mobile-user-avatar">
                    {user?.name?.charAt(0).toUpperCase()}
                  </div>
                  <div className="mobile-user-details">
                    <span className="mobile-user-name">{user?.name}</span>
                    <span className="mobile-user-email">{user?.email}</span>
                  </div>
                </li>
              )}

              {/* Public nav items */}
              {publicNavItems.map((item) => (
                <li key={item.path}>
                  <Link 
                    to={item.path}
                    className={location.pathname === item.path ? 'active' : ''}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <span className="nav-icon">{item.icon}</span>
                    {item.label}
                  </Link>
                </li>
              ))}
              
              {/* Protected nav items */}
              {protectedNavItems.map((item) => (
                <li key={item.path}>
                  {isAuthenticated() ? (
                    <Link 
                      to={item.path}
                      className={location.pathname === item.path ? 'active' : ''}
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <span className="nav-icon">{item.icon}</span>
                      {item.label}
                    </Link>
                  ) : (
                    <button 
                      className="nav-link protected mobile"
                      onClick={() => {
                        setIsMenuOpen(false);
                        navigate('/login', { state: { from: item.path } });
                      }}
                    >
                      <FaLock /> {item.label}
                    </button>
                  )}
                </li>
              ))}

              {/* User Menu Items for Mobile */}
              {isAuthenticated() && (
                <>
                  <li className="mobile-section-title">My Account</li>
                  {userMenuItems.map((item) => (
                    <li key={item.path}>
                      <Link
                        to={item.path}
                        className="mobile-user-link"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        <span className="item-icon">{item.icon}</span>
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </>
              )}
              
              {/* Mobile Actions */}
              <li className="mobile-actions">
                {isAuthenticated() ? (
                  <>
                    <a href={getPhoneLink('primary')} className="phone-link">
                      <FaPhone /> Call
                    </a>
                    <a 
                      href={getWhatsAppLink()}
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="whatsapp-link"
                    >
                      <FaWhatsapp /> WhatsApp
                    </a>
                    <button onClick={handleLogout} className="logout-btn-mobile">
                      <FaSignOutAlt /> Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link to="/login" className="login-link" onClick={() => setIsMenuOpen(false)}>
                      <FaSignInAlt /> Login
                    </Link>
                    <Link to="/register" className="register-link" onClick={() => setIsMenuOpen(false)}>
                      <FaUserPlus /> Sign Up
                    </Link>
                    <button 
                      className="cta-button mobile"
                      onClick={() => {
                        setIsMenuOpen(false);
                        navigate('/login', { state: { from: '/booking' } });
                      }}
                    >
                      Get Quote
                    </button>
                  </>
                )}
              </li>
            </ul>
          </nav>
        )}
      </div>
    </header>
  );
};

export default Header;