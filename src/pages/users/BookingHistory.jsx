// pages/BookingHistory.jsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { 
  FaCalendarCheck, 
  FaSearch, 
  FaFilter,
  FaDownload,
  FaEye,
  FaSpinner,
  FaRupeeSign,
  FaClock,
  FaCheckCircle,
  FaTimesCircle,
  FaHourglassHalf,
  FaExclamationCircle,
  FaBan,
  FaPlay,
  FaCheck,
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaMotorcycle,
  FaFilePdf,
  FaSort,
  FaSortUp,
  FaSortDown,
  FaChevronLeft,
  FaChevronRight,
  FaTimes,
  FaSyncAlt
} from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import './BookingHistory.css';

const BookingHistory = () => {
  const { user, isAuthenticated, userBookings, fetchUserBookings } = useAuth();
  const navigate = useNavigate();
  
  // State for filtering and sorting
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [sortConfig, setSortConfig] = useState({ key: 'createdAt', direction: 'desc' });
  
  // State for pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  
  // State for downloading
  const [downloading, setDownloading] = useState(false);
  const [downloadingId, setDownloadingId] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  // Check authentication
  useEffect(() => {
    if (!isAuthenticated()) {
      navigate('/login', { state: { from: '/booking-history' } });
    }
  }, [isAuthenticated, navigate]);

  // Use userBookings from AuthContext
  const bookings = userBookings || [];

  // Update total pages when bookings change
  useEffect(() => {
    setTotalPages(Math.ceil(filteredBookings.length / itemsPerPage));
    setCurrentPage(1);
  }, [bookings, searchTerm, statusFilter, dateFilter]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchUserBookings();
    setRefreshing(false);
  };

  // Status badge generator
  const getStatusBadge = (status) => {
    const statusConfig = {
      new: { class: 'warning', icon: <FaExclamationCircle />, text: 'New' },
      pending: { class: 'warning', icon: <FaHourglassHalf />, text: 'Pending' },
      contacted: { class: 'info', icon: <FaClock />, text: 'Contacted' },
      quoted: { class: 'info', icon: <FaCheck />, text: 'Quoted' },
      confirmed: { class: 'success', icon: <FaCheckCircle />, text: 'Confirmed' },
      processing: { class: 'info', icon: <FaClock />, text: 'Processing' },
      'in-progress': { class: 'info', icon: <FaPlay />, text: 'In Progress' },
      completed: { class: 'success', icon: <FaCheckCircle />, text: 'Completed' },
      cancelled: { class: 'danger', icon: <FaBan />, text: 'Cancelled' },
      rejected: { class: 'danger', icon: <FaTimesCircle />, text: 'Rejected' }
    };
    const config = statusConfig[status] || statusConfig.pending;
    return (
      <span className={`status-badge ${config.class}`}>
        {config.icon} {config.text}
      </span>
    );
  };

  // Handle download invoice
  const handleDownloadInvoice = async (booking) => {
    setDownloading(true);
    setDownloadingId(booking._id);
    try {
      console.log('📥 Downloading invoice for booking:', booking.bookingId);
      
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
      
      console.log('✅ Invoice downloaded successfully');
    } catch (error) {
      console.error('❌ Error downloading invoice:', error);
    } finally {
      setDownloading(false);
      setDownloadingId(null);
    }
  };

  // Filter bookings based on search, status, and date
  const filteredBookings = bookings.filter(booking => {
    // Search filter
    let matchesSearch = true;
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      matchesSearch = 
        booking.bookingId?.toLowerCase().includes(searchLower) ||
        booking.customerInfo?.name?.toLowerCase().includes(searchLower) ||
        booking.campaignDetails?.serviceType?.toLowerCase().includes(searchLower) ||
        booking.campaignDetails?.industry?.toLowerCase().includes(searchLower) ||
        booking.campaignDetails?.targetLocation?.toLowerCase().includes(searchLower);
    }

    // Status filter
    let matchesStatus = true;
    if (statusFilter !== 'all') {
      matchesStatus = booking.status === statusFilter;
    }

    // Date filter
    let matchesDate = true;
    if (dateFilter !== 'all') {
      const bookingDate = new Date(booking.createdAt);
      const now = new Date();
      const today = new Date(now.setHours(0, 0, 0, 0));
      
      switch(dateFilter) {
        case 'today':
          matchesDate = bookingDate >= today;
          break;
        case 'week': {
          const weekAgo = new Date(now.setDate(now.getDate() - 7));
          matchesDate = bookingDate >= weekAgo;
          break;
        }
        case 'month': {
          const monthAgo = new Date(now.setMonth(now.getMonth() - 1));
          matchesDate = bookingDate >= monthAgo;
          break;
        }
        case 'year': {
          const yearAgo = new Date(now.setFullYear(now.getFullYear() - 1));
          matchesDate = bookingDate >= yearAgo;
          break;
        }
        default:
          matchesDate = true;
      }
    }

    return matchesSearch && matchesStatus && matchesDate;
  });

  // Sort bookings
  const sortedBookings = React.useMemo(() => {
    let sortableBookings = [...filteredBookings];
    if (sortConfig.key) {
      sortableBookings.sort((a, b) => {
        let aVal, bVal;
        
        switch(sortConfig.key) {
          case 'bookingId':
            aVal = a.bookingId || '';
            bVal = b.bookingId || '';
            break;
          case 'service':
            aVal = a.campaignDetails?.serviceType || '';
            bVal = b.campaignDetails?.serviceType || '';
            break;
          case 'date':
            aVal = new Date(a.createdAt).getTime();
            bVal = new Date(b.createdAt).getTime();
            break;
          case 'budget':
            aVal = a.campaignDetails?.budget || 0;
            bVal = b.campaignDetails?.budget || 0;
            break;
          case 'status':
            aVal = a.status || '';
            bVal = b.status || '';
            break;
          default:
            aVal = a[sortConfig.key];
            bVal = b[sortConfig.key];
        }
        
        if (aVal < bVal) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (aVal > bVal) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableBookings;
  }, [filteredBookings, sortConfig]);

  // Pagination
  const paginatedBookings = sortedBookings.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Handle sort
  const requestSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  // Get sort icon
  const getSortIcon = (key) => {
    if (sortConfig.key !== key) return <FaSort className="sort-icon" />;
    return sortConfig.direction === 'asc' ? 
      <FaSortUp className="sort-icon active" /> : 
      <FaSortDown className="sort-icon active" />;
  };

  // Clear all filters
  const clearFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setDateFilter('all');
  };

  // Export to CSV
  const exportToCSV = () => {
    const headers = [
      'Booking ID',
      'Service Type',
      'Industry',
      'Booking Date',
      'Start Date',
      'Duration (days)',
      'Number of Autos',
      'Budget (₹)',
      'Location',
      'Status'
    ];
    
    const csvData = filteredBookings.map(booking => [
      booking.bookingId,
      booking.campaignDetails?.serviceType || 'N/A',
      booking.campaignDetails?.industry || 'N/A',
      new Date(booking.createdAt).toLocaleDateString(),
      booking.campaignDetails?.startDate ? new Date(booking.campaignDetails.startDate).toLocaleDateString() : 'TBD',
      booking.campaignDetails?.duration || 0,
      booking.campaignDetails?.numberOfAutos || 1,
      booking.campaignDetails?.budget || 0,
      booking.campaignDetails?.targetLocation || 'N/A',
      booking.status
    ]);

    const csv = [headers, ...csvData].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bookings_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  if (!isAuthenticated()) {
    return null;
  }

  return (
    <div className="booking-history-page">
      <div className="container">
        {/* Header */}
        <div className="page-header">
          <div>
            <h1>
              <FaCalendarCheck /> Booking History
            </h1>
            <p>View and manage all your advertising bookings</p>
          </div>
          <div className="header-actions">
            <button 
              className="refresh-btn"
              onClick={handleRefresh}
              disabled={refreshing}
              title="Refresh"
            >
              <FaSyncAlt className={refreshing ? 'spinning' : ''} />
            </button>
            <button 
              className="export-btn"
              onClick={exportToCSV}
              disabled={filteredBookings.length === 0}
            >
              <FaDownload /> Export CSV
            </button>
            <Link to="/booking" className="new-booking-btn">
              <FaCalendarCheck /> New Booking
            </Link>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#e6f0ff', color: '#2563eb' }}>
              <FaCalendarCheck />
            </div>
            <div className="stat-content">
              <h3>Total Bookings</h3>
              <div className="stat-value">{bookings.length}</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#e6f7e6', color: '#10b981' }}>
              <FaCheckCircle />
            </div>
            <div className="stat-content">
              <h3>Completed</h3>
              <div className="stat-value">
                {bookings.filter(b => b.status === 'completed').length}
              </div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#fff3cd', color: '#f59e0b' }}>
              <FaClock />
            </div>
            <div className="stat-content">
              <h3>In Progress</h3>
              <div className="stat-value">
                {bookings.filter(b => 
                  b.status === 'confirmed' || 
                  b.status === 'processing' || 
                  b.status === 'in-progress'
                ).length}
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
                ₹{bookings.reduce((sum, b) => sum + (b.campaignDetails?.budget || 0), 0).toLocaleString()}
              </div>
            </div>
          </div>
        </div>

        {/* Filters Section */}
        <div className="filters-section">
          <div className="search-box">
            <FaSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search by ID, service, location..."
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
              <option value="new">New</option>
              <option value="pending">Pending</option>
              <option value="contacted">Contacted</option>
              <option value="quoted">Quoted</option>
              <option value="confirmed">Confirmed</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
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
              <option value="year">Last Year</option>
            </select>
          </div>

          {(searchTerm || statusFilter !== 'all' || dateFilter !== 'all') && (
            <button className="clear-filters" onClick={clearFilters}>
              <FaTimes /> Clear Filters
            </button>
          )}
        </div>

        {/* Results Summary */}
        <div className="results-summary">
          <p>
            Showing <strong>{paginatedBookings.length}</strong> of{' '}
            <strong>{filteredBookings.length}</strong> bookings
          </p>
        </div>

        {/* Bookings Table */}
        <div className="table-container">
          {filteredBookings.length > 0 ? (
            <>
              <table className="bookings-table">
                <thead>
                  <tr>
                    <th onClick={() => requestSort('bookingId')}>
                      Booking ID {getSortIcon('bookingId')}
                    </th>
                    <th onClick={() => requestSort('service')}>
                      Service {getSortIcon('service')}
                    </th>
                    <th>Details</th>
                    <th onClick={() => requestSort('date')}>
                      Date {getSortIcon('date')}
                    </th>
                    <th onClick={() => requestSort('budget')}>
                      Budget {getSortIcon('budget')}
                    </th>
                    <th onClick={() => requestSort('status')}>
                      Status {getSortIcon('status')}
                    </th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedBookings.map((booking) => (
                    <motion.tr 
                      key={booking._id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.3 }}
                    >
                      <td>
                        <span className="booking-id">{booking.bookingId}</span>
                      </td>
                      <td>
                        <div className="service-info">
                          <span className="service-type">
                            {booking.campaignDetails?.serviceType}
                          </span>
                          <span className="service-industry">
                            {booking.campaignDetails?.industry}
                          </span>
                        </div>
                      </td>
                      <td>
                        <div className="booking-details-mini">
                          {booking.campaignDetails?.numberOfAutos > 0 && (
                            <span>
                              <FaMotorcycle /> {booking.campaignDetails.numberOfAutos} auto(s)
                            </span>
                          )}
                          {booking.campaignDetails?.duration > 0 && (
                            <span>
                              <FaClock /> {booking.campaignDetails.duration} days
                            </span>
                          )}
                          {booking.campaignDetails?.targetLocation && (
                            <span>
                              <FaMapMarkerAlt /> {booking.campaignDetails.targetLocation}
                            </span>
                          )}
                        </div>
                      </td>
                      <td>
                        <div className="date-info">
                          <span className="date-created">
                            {new Date(booking.createdAt).toLocaleDateString()}
                          </span>
                          {booking.campaignDetails?.startDate && (
                            <span className="date-start">
                              Starts: {new Date(booking.campaignDetails.startDate).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      </td>
                      <td>
                        <span className="budget-amount">
                          <FaRupeeSign /> {booking.campaignDetails?.budget?.toLocaleString() || 0}
                        </span>
                      </td>
                      <td>
                        {getStatusBadge(booking.status)}
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button 
                            className="action-btn download"
                            onClick={() => handleDownloadInvoice(booking)}
                            disabled={downloading}
                            title="Download Invoice"
                          >
                            {downloading && downloadingId === booking._id ? (
                              <FaSpinner className="spinner" />
                            ) : (
                              <FaDownload />
                            )}
                          </button>
                          <Link 
                            to={`/user/bookings/${booking._id}`} 
                            className="action-btn view"
                            title="View Details"
                          >
                            <FaEye />
                          </Link>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="pagination">
                  <button 
                    className="pagination-btn"
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                    disabled={currentPage === 1}
                  >
                    <FaChevronLeft /> Previous
                  </button>
                  <span className="page-info">
                    Page {currentPage} of {totalPages}
                  </span>
                  <button 
                    className="pagination-btn"
                    onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                    disabled={currentPage === totalPages}
                  >
                    Next <FaChevronRight />
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="empty-state">
              <FaCalendarCheck className="empty-icon" />
              <h3>No Bookings Found</h3>
              <p>
                {searchTerm || statusFilter !== 'all' || dateFilter !== 'all'
                  ? 'Try adjusting your filters to see more results'
                  : "You haven't made any bookings yet. Start your first advertising campaign today!"}
              </p>
              {!searchTerm && statusFilter === 'all' && dateFilter === 'all' && (
                <Link to="/booking" className="primary-btn">
                  Create Your First Booking
                </Link>
              )}
              {(searchTerm || statusFilter !== 'all' || dateFilter !== 'all') && (
                <button onClick={clearFilters} className="secondary-btn">
                  Clear Filters
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BookingHistory;