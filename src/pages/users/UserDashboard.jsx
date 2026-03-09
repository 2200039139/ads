// pages/UserDashboard.jsx
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import {
  FaUser,
  FaCalendarCheck,
  FaFileInvoice,
  FaBell,
  FaCog,
  FaSignOutAlt,
  FaSpinner,
  FaEye,
  FaRupeeSign,
  FaWhatsapp,
  FaPhone,
  FaEnvelope,
  FaPlus,
  FaCheck,
  FaClock,
  FaCheckCircle,
  FaTimesCircle,
  FaHourglassHalf,
  FaDownload,
  FaFilter,
  FaSearch,
  FaHistory,
  FaQuoteRight,
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaMotorcycle
} from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import './UserDashboard.css';

const UserDashboard = () => {
  const { 
    user, 
    userProfile, 
    userBookings, 
    userQuotes,
    notifications,
    logout, 
    loading,
    fetchUserProfile,
    fetchUserBookings,
    fetchUserQuotes,
    fetchNotifications,
    getQuoteStatus
  } = useAuth();
  
  const [activeTab, setActiveTab] = useState('dashboard');
  const [localLoading, setLocalLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [downloading, setDownloading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    setLocalLoading(true);
    await Promise.all([
      fetchUserProfile(),
      fetchUserBookings(),
      fetchUserQuotes(),
      fetchNotifications()
    ]);
    setLocalLoading(false);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleDownloadQuote = async (quote) => {
    setDownloading(true);
    try {
      const response = await api.get(`/quotes/${quote._id}/download`, {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `quote-${quote.quoteId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading quote:', error);
    } finally {
      setDownloading(false);
    }
  };

  const handleDownloadInvoice = async (booking) => {
    setDownloading(true);
    try {
      const response = await api.get(`/bookings/${booking._id}/invoice`, {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `invoice-${booking.bookingId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading invoice:', error);
    } finally {
      setDownloading(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { class: 'warning', icon: <FaHourglassHalf />, text: 'Pending' },
      processing: { class: 'info', icon: <FaClock />, text: 'Processing' },
      confirmed: { class: 'success', icon: <FaCheckCircle />, text: 'Confirmed' },
      completed: { class: 'success', icon: <FaCheckCircle />, text: 'Completed' },
      cancelled: { class: 'danger', icon: <FaTimesCircle />, text: 'Cancelled' },
      rejected: { class: 'danger', icon: <FaTimesCircle />, text: 'Rejected' },
      accepted: { class: 'success', icon: <FaCheckCircle />, text: 'Accepted' },
      'in-progress': { class: 'info', icon: <FaClock />, text: 'In Progress' },
      new: { class: 'warning', icon: <FaHourglassHalf />, text: 'New' },
      contacted: { class: 'info', icon: <FaClock />, text: 'Contacted' },
      quoted: { class: 'info', icon: <FaCheck />, text: 'Quoted' },
      converted: { class: 'success', icon: <FaCheckCircle />, text: 'Converted to Campaign' }
    };
    const config = statusConfig[status] || statusConfig.pending;
    return (
      <span className={`status-badge ${config.class}`}>
        {config.icon} {config.text}
      </span>
    );
  };

  const getQuoteStatusBadge = (quote) => {
    const status = getQuoteStatus(quote);
    return getStatusBadge(status.status || status);
  };

  const filterItems = (items, type) => {
    return items.filter(item => {
      // Search filter
      let matchesSearch = true;
      if (searchTerm) {
        if (type === 'booking') {
          matchesSearch = 
            item.bookingId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.campaignDetails?.serviceType?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.campaignDetails?.industry?.toLowerCase().includes(searchTerm.toLowerCase());
        } else {
          matchesSearch = 
            item.quoteId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.serviceType?.toLowerCase().includes(searchTerm.toLowerCase());
        }
      }

      // Status filter
      let matchesStatus = true;
      if (statusFilter !== 'all') {
        if (type === 'booking') {
          matchesStatus = item.status === statusFilter;
        } else {
          const quoteStatus = getQuoteStatus(item);
          matchesStatus = (quoteStatus.status || quoteStatus) === statusFilter;
        }
      }

      // Date filter
      let matchesDate = true;
      if (dateFilter !== 'all') {
        const itemDate = new Date(item.createdAt);
        const now = new Date();
        const today = new Date(now.setHours(0, 0, 0, 0));
        const weekAgo = new Date(now.setDate(now.getDate() - 7));
        const monthAgo = new Date(now.setMonth(now.getMonth() - 1));
        
        switch(dateFilter) {
          case 'today':
            matchesDate = itemDate >= today;
            break;
          case 'week':
            matchesDate = itemDate >= weekAgo;
            break;
          case 'month':
            matchesDate = itemDate >= monthAgo;
            break;
          default:
            matchesDate = true;
        }
      }

      return matchesSearch && matchesStatus && matchesDate;
    });
  };

  const filteredBookings = filterItems(userBookings || [], 'booking');
  const filteredQuotes = filterItems(userQuotes || [], 'quote');

  if (localLoading || loading) {
    return (
      <div className="dashboard-loading">
        <FaSpinner className="spinner" />
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  return (
    <div className="user-dashboard-page">
      <div className="container">
        {/* Header */}
        <div className="dashboard-header">
          <div className="header-left">
            <h1>My Dashboard</h1>
            <p>Welcome back, {user?.name || 'User'}!</p>
          </div>
          <div className="header-right">
            <Link to="/user/notifications" className="notification-btn">
              <FaBell />
              {notifications?.length > 0 && (
                <span className="badge">{notifications.length}</span>
              )}
            </Link>
            <button className="logout-btn" onClick={handleLogout}>
              <FaSignOutAlt /> Logout
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="dashboard-stats">
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#e6f0ff', color: '#2563eb' }}>
              <FaFileInvoice />
            </div>
            <div className="stat-content">
              <h3>Total Quotes</h3>
              <div className="stat-value">{userQuotes?.length || 0}</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#e6f7e6', color: '#10b981' }}>
              <FaCalendarCheck />
            </div>
            <div className="stat-content">
              <h3>Total Bookings</h3>
              <div className="stat-value">{userBookings?.length || 0}</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#fff3cd', color: '#f59e0b' }}>
              <FaClock />
            </div>
            <div className="stat-content">
              <h3>Active</h3>
              <div className="stat-value">
                {userBookings?.filter(b => 
                  b.status === 'confirmed' || 
                  b.status === 'processing' || 
                  b.status === 'in-progress'
                ).length || 0}
              </div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#fee2e2', color: '#ef4444' }}>
              <FaRupeeSign />
            </div>
            <div className="stat-content">
              <h3>Total Spent</h3>
              <div className="stat-value">
                ₹{userBookings?.reduce((sum, b) => sum + (b.campaignDetails?.budget || 0), 0).toLocaleString()}
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="quick-actions">
          <h2>Quick Actions</h2>
          <div className="actions-grid">
            <Link to="/booking" className="action-card">
              <span className="action-icon">📅</span>
              <h3>New Booking</h3>
              <p>Create a new advertising campaign</p>
            </Link>
            <Link to="/get-quote" className="action-card">
              <span className="action-icon">💰</span>
              <h3>Get Quote</h3>
              <p>Request a price quote</p>
            </Link>
            <Link to="/services" className="action-card">
              <span className="action-icon">🚛</span>
              <h3>Our Services</h3>
              <p>Explore advertising options</p>
            </Link>
          </div>
        </div>

        {/* Tabs */}
        <div className="dashboard-tabs">
          <button 
            className={`tab-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <FaHistory /> Dashboard
          </button>
          <button 
            className={`tab-btn ${activeTab === 'quotes' ? 'active' : ''}`}
            onClick={() => setActiveTab('quotes')}
          >
            <FaQuoteRight /> My Quotes ({filteredQuotes.length})
          </button>
          <button 
            className={`tab-btn ${activeTab === 'bookings' ? 'active' : ''}`}
            onClick={() => setActiveTab('bookings')}
          >
            <FaCalendarCheck /> My Bookings ({filteredBookings.length})
          </button>
          <button 
            className={`tab-btn ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            <FaUser /> Profile
          </button>
        </div>

        {/* Filter Bar - Shows for quotes and bookings tabs */}
        {(activeTab === 'quotes' || activeTab === 'bookings') && (
          <div className="filter-bar">
            <div className="search-box">
              <FaSearch className="search-icon" />
              <input
                type="text"
                placeholder={`Search ${activeTab === 'quotes' ? 'quotes' : 'bookings'}...`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <div className="filter-group">
              <FaFilter className="filter-icon" />
              <select 
                value={statusFilter} 
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">All Status</option>
                {activeTab === 'bookings' ? (
                  <>
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="quoted">Quoted</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="in-progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </>
                ) : (
                  <>
                    <option value="pending">Pending</option>
                    <option value="accepted">Accepted</option>
                    <option value="rejected">Rejected</option>
                    <option value="converted">Converted</option>
                  </>
                )}
              </select>
            </div>

            <div className="filter-group">
              <FaCalendarAlt className="filter-icon" />
              <select 
                value={dateFilter} 
                onChange={(e) => setDateFilter(e.target.value)}
              >
                <option value="all">All Time</option>
                <option value="today">Today</option>
                <option value="week">Last 7 Days</option>
                <option value="month">Last 30 Days</option>
              </select>
            </div>
          </div>
        )}

        {/* Tab Content */}
        <div className="tab-content">
          {/* Dashboard Tab - Combined View */}
          {activeTab === 'dashboard' && (
            <motion.div 
              className="dashboard-tab"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              {/* Recent Quotes Section */}
              <div className="recent-section">
                <div className="section-header">
                  <h3>
                    <FaQuoteRight /> Recent Quotes
                  </h3>
                  <Link to="#" onClick={() => setActiveTab('quotes')} className="view-all-link">
                    View All ({userQuotes?.length || 0})
                  </Link>
                </div>
                <div className="items-list">
                  {userQuotes?.slice(0, 5).map(quote => (
                    <div key={quote._id} className="item-card">
                      <div className="item-icon">
                        <FaFileInvoice />
                      </div>
                      <div className="item-info">
                        <div className="item-header">
                          <span className="item-id">#{quote.quoteId}</span>
                          <span className="item-date">
                            {new Date(quote.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="item-details">
                          <span className="item-service">{quote.serviceType}</span>
                          <span className="item-amount">₹{quote.amount?.toLocaleString() || 0}</span>
                        </div>
                      </div>
                      <div className="item-status">
                        {getQuoteStatusBadge(quote)}
                      </div>
                      <div className="item-actions">
                        <button 
                          className="action-btn download"
                          onClick={() => handleDownloadQuote(quote)}
                          disabled={downloading}
                        >
                          <FaDownload />
                        </button>
                        <Link to={`/user/quotes/${quote._id}`} className="action-btn view">
                          <FaEye />
                        </Link>
                      </div>
                    </div>
                  ))}
                  {(!userQuotes || userQuotes.length === 0) && (
                    <div className="empty-state">
                      <p>No quotes yet.</p>
                      <Link to="/get-quote" className="action-link">Request a quote</Link>
                    </div>
                  )}
                </div>
              </div>

              {/* Recent Bookings Section */}
              <div className="recent-section">
                <div className="section-header">
                  <h3>
                    <FaCalendarCheck /> Recent Bookings
                  </h3>
                  <Link to="#" onClick={() => setActiveTab('bookings')} className="view-all-link">
                    View All ({userBookings?.length || 0})
                  </Link>
                </div>
                <div className="items-list">
                  {userBookings?.slice(0, 5).map(booking => (
                    <div key={booking._id} className="item-card">
                      <div className="item-icon">
                        <FaMotorcycle />
                      </div>
                      <div className="item-info">
                        <div className="item-header">
                          <span className="item-id">{booking.bookingId}</span>
                          <span className="item-date">
                            {new Date(booking.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="item-details">
                          <span className="item-service">{booking.campaignDetails?.serviceType}</span>
                          <span className="item-amount">₹{booking.campaignDetails?.budget?.toLocaleString()}</span>
                        </div>
                        {booking.campaignDetails?.startDate && (
                          <div className="item-meta">
                            <FaCalendarAlt /> Starts: {new Date(booking.campaignDetails.startDate).toLocaleDateString()}
                          </div>
                        )}
                      </div>
                      <div className="item-status">
                        {getStatusBadge(booking.status)}
                      </div>
                      <div className="item-actions">
                        <button 
                          className="action-btn download"
                          onClick={() => handleDownloadInvoice(booking)}
                          disabled={downloading}
                        >
                          <FaDownload />
                        </button>
                        <Link to={`/user/bookings/${booking._id}`} className="action-btn view">
                          <FaEye />
                        </Link>
                      </div>
                    </div>
                  ))}
                  {(!userBookings || userBookings.length === 0) && (
                    <div className="empty-state">
                      <p>No bookings yet.</p>
                      <Link to="/booking" className="action-link">Create a booking</Link>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* Quotes Tab - Full History */}
          {activeTab === 'quotes' && (
            <motion.div 
              className="quotes-tab"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <div className="tab-header">
                <h3>My Quotes History</h3>
                <Link to="/get-quote" className="new-btn">
                  <FaPlus /> Request New Quote
                </Link>
              </div>
              
              {filteredQuotes.length > 0 ? (
                <div className="items-table">
                  <table>
                    <thead>
                      <tr>
                        <th>Quote ID</th>
                        <th>Service</th>
                        <th>Date</th>
                        <th>Duration</th>
                        <th>Amount</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredQuotes.map(quote => (
                        <tr key={quote._id}>
                          <td><span className="item-id">{quote.quoteId}</span></td>
                          <td>{quote.serviceType}</td>
                          <td>{new Date(quote.createdAt).toLocaleDateString()}</td>
                          <td>{quote.duration} days</td>
                          <td>₹{quote.amount?.toLocaleString() || 0}</td>
                          <td>{getQuoteStatusBadge(quote)}</td>
                          <td>
                            <div className="table-actions">
                              <button 
                                className="action-icon-btn"
                                onClick={() => handleDownloadQuote(quote)}
                                title="Download Quote"
                              >
                                <FaDownload />
                              </button>
                              <Link 
                                to={`/user/quotes/${quote._id}`} 
                                className="action-icon-btn"
                                title="View Details"
                              >
                                <FaEye />
                              </Link>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="empty-state full">
                  <FaFileInvoice className="empty-icon" />
                  <h3>No quotes found</h3>
                  <p>{searchTerm || statusFilter !== 'all' || dateFilter !== 'all' 
                    ? 'Try adjusting your filters' 
                    : 'You haven\'t requested any quotes yet'}</p>
                  {!searchTerm && statusFilter === 'all' && dateFilter === 'all' && (
                    <Link to="/get-quote" className="primary-btn">
                      Request Your First Quote
                    </Link>
                  )}
                </div>
              )}
            </motion.div>
          )}

          {/* Bookings Tab - Full History */}
          {activeTab === 'bookings' && (
            <motion.div 
              className="bookings-tab"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <div className="tab-header">
                <h3>My Bookings History</h3>
                <Link to="/booking" className="new-btn">
                  <FaPlus /> New Booking
                </Link>
              </div>
              
              {filteredBookings.length > 0 ? (
                <div className="items-table">
                  <table>
                    <thead>
                      <tr>
                        <th>Booking ID</th>
                        <th>Service</th>
                        <th>Booking Date</th>
                        <th>Campaign Start</th>
                        <th>Duration</th>
                        <th>Budget</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredBookings.map(booking => (
                        <tr key={booking._id}>
                          <td><span className="item-id">{booking.bookingId}</span></td>
                          <td>{booking.campaignDetails?.serviceType}</td>
                          <td>{new Date(booking.createdAt).toLocaleDateString()}</td>
                          <td>
                            {booking.campaignDetails?.startDate 
                              ? new Date(booking.campaignDetails.startDate).toLocaleDateString() 
                              : 'TBD'}
                          </td>
                          <td>{booking.campaignDetails?.duration} days</td>
                          <td>₹{booking.campaignDetails?.budget?.toLocaleString()}</td>
                          <td>{getStatusBadge(booking.status)}</td>
                          <td>
                            <div className="table-actions">
                              <button 
                                className="action-icon-btn"
                                onClick={() => handleDownloadInvoice(booking)}
                                title="Download Invoice"
                              >
                                <FaDownload />
                              </button>
                              <Link 
                                to={`/user/bookings/${booking._id}`} 
                                className="action-icon-btn"
                                title="View Details"
                              >
                                <FaEye />
                              </Link>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="empty-state full">
                  <FaCalendarCheck className="empty-icon" />
                  <h3>No bookings found</h3>
                  <p>{searchTerm || statusFilter !== 'all' || dateFilter !== 'all' 
                    ? 'Try adjusting your filters' 
                    : 'You haven\'t made any bookings yet'}</p>
                  {!searchTerm && statusFilter === 'all' && dateFilter === 'all' && (
                    <Link to="/booking" className="primary-btn">
                      Create Your First Booking
                    </Link>
                  )}
                </div>
              )}
            </motion.div>
          )}

          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <motion.div 
              className="profile-tab"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <div className="profile-header">
                <div className="profile-avatar">
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
                <div className="profile-info">
                  <h3>{user?.name}</h3>
                  <p>{user?.email}</p>
                  <p className="profile-member-since">
                    Member since {userProfile?.createdAt 
                      ? new Date(userProfile.createdAt).toLocaleDateString('en-IN', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })
                      : 'N/A'}
                  </p>
                </div>
                <Link to="/user/profile/edit" className="edit-btn">
                  <FaCog /> Edit Profile
                </Link>
              </div>

              <div className="profile-details">
                <div className="detail-section">
                  <h4>Contact Information</h4>
                  <div className="detail-grid">
                    <div className="detail-item">
                      <span className="label">Phone</span>
                      <span className="value">{userProfile?.phone || 'Not provided'}</span>
                    </div>
                    <div className="detail-item">
                      <span className="label">WhatsApp</span>
                      <span className="value">{userProfile?.whatsapp || 'Not provided'}</span>
                    </div>
                    <div className="detail-item">
                      <span className="label">Email</span>
                      <span className="value">{user?.email}</span>
                    </div>
                  </div>
                </div>

                <div className="detail-section">
                  <h4>Account Statistics</h4>
                  <div className="stats-grid-mini">
                    <div className="stat-mini">
                      <span className="stat-mini-value">{userQuotes?.length || 0}</span>
                      <span className="stat-mini-label">Total Quotes</span>
                    </div>
                    <div className="stat-mini">
                      <span className="stat-mini-value">{userBookings?.length || 0}</span>
                      <span className="stat-mini-label">Total Bookings</span>
                    </div>
                    <div className="stat-mini">
                      <span className="stat-mini-value">
                        {userBookings?.filter(b => b.status === 'completed').length || 0}
                      </span>
                      <span className="stat-mini-label">Completed</span>
                    </div>
                    <div className="stat-mini">
                      <span className="stat-mini-value">
                        {userBookings?.filter(b => b.status === 'in-progress' || b.status === 'confirmed').length || 0}
                      </span>
                      <span className="stat-mini-label">Active</span>
                    </div>
                  </div>
                </div>

                <div className="detail-section">
                  <h4>Quick Contact</h4>
                  <div className="contact-actions">
                    <a href={`tel:${userProfile?.phone}`} className="contact-btn phone">
                      <FaPhone /> Call
                    </a>
                    <a 
                      href={`https://wa.me/${userProfile?.whatsapp || userProfile?.phone}`} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="contact-btn whatsapp"
                    >
                      <FaWhatsapp /> WhatsApp
                    </a>
                    <a href={`mailto:${user?.email}`} className="contact-btn email">
                      <FaEnvelope /> Email
                    </a>
                  </div>
                </div>

                <div className="detail-section">
                  <h4>Notification Preferences</h4>
                  <div className="preferences-list">
                    <label className="preference-item">
                      <input 
                        type="checkbox" 
                        checked={userProfile?.emailNotifications} 
                        readOnly 
                      />
                      <span>Email Notifications</span>
                    </label>
                    <label className="preference-item">
                      <input 
                        type="checkbox" 
                        checked={userProfile?.whatsappNotifications} 
                        readOnly 
                      />
                      <span>WhatsApp Notifications</span>
                    </label>
                    <label className="preference-item">
                      <input 
                        type="checkbox" 
                        checked={userProfile?.smsNotifications} 
                        readOnly 
                      />
                      <span>SMS Notifications</span>
                    </label>
                  </div>
                  <Link to="/user/profile/edit" className="edit-preferences-link">
                    Edit Preferences
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;