// pages/QuoteHistory.jsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { 
  FaFileInvoice, 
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
  FaCheck,
  FaCalendarAlt,
  FaMotorcycle,
  FaFilePdf,
  FaSort,
  FaSortUp,
  FaSortDown,
  FaChevronLeft,
  FaChevronRight,
  FaTimes,
  FaQuoteRight,
  FaUser,
  FaEnvelope,
  FaPhone
} from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import './QuoteHistory.css';

const QuoteHistory = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  
  // State for quotes data
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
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

  // Check authentication
  useEffect(() => {
    if (!isAuthenticated()) {
      navigate('/login', { state: { from: '/quote-history' } });
    }
  }, [isAuthenticated, navigate]);

  // Fetch quotes from database
  useEffect(() => {
    fetchQuotes();
  }, []);

  const fetchQuotes = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/users/quotes');
      setQuotes(response.data.quotes || []);
      setTotalPages(Math.ceil((response.data.quotes?.length || 0) / itemsPerPage));
    } catch (error) {
      console.error('Error fetching quotes:', error);
      setError('Failed to load quotes. Please try again.');
      setQuotes([]);
    } finally {
      setLoading(false);
    }
  };

  // Status badge generator for quotes
  const getStatusBadge = (quote) => {
    // Check if converted to booking
    if (quote.convertedToBooking) {
      return (
        <span className="status-badge success">
          <FaCheckCircle /> Converted to Booking
        </span>
      );
    }

    const statusConfig = {
      pending: { class: 'warning', icon: <FaHourglassHalf />, text: 'Pending' },
      accepted: { class: 'success', icon: <FaCheckCircle />, text: 'Accepted' },
      rejected: { class: 'danger', icon: <FaTimesCircle />, text: 'Rejected' },
      expired: { class: 'secondary', icon: <FaClock />, text: 'Expired' },
      processing: { class: 'info', icon: <FaClock />, text: 'Processing' },
      quoted: { class: 'info', icon: <FaCheck />, text: 'Quoted' }
    };
    
    const config = statusConfig[quote.status] || statusConfig.pending;
    return (
      <span className={`status-badge ${config.class}`}>
        {config.icon} {config.text}
      </span>
    );
  };

  // Handle download quote
  const handleDownloadQuote = async (quote) => {
    setDownloading(true);
    setDownloadingId(quote._id);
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
      setDownloadingId(null);
    }
  };

  // Filter quotes based on search, status, and date
  const filteredQuotes = quotes.filter(quote => {
    // Search filter
    let matchesSearch = true;
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      matchesSearch = 
        quote.quoteId?.toLowerCase().includes(searchLower) ||
        quote.serviceType?.toLowerCase().includes(searchLower) ||
        quote.description?.toLowerCase().includes(searchLower) ||
        quote.additionalInfo?.toLowerCase().includes(searchLower);
    }

    // Status filter
    let matchesStatus = true;
    if (statusFilter !== 'all') {
      if (statusFilter === 'converted') {
        matchesStatus = !!quote.convertedToBooking;
      } else {
        matchesStatus = quote.status === statusFilter;
      }
    }

    // Date filter
    let matchesDate = true;
    if (dateFilter !== 'all') {
      const quoteDate = new Date(quote.createdAt);
      const now = new Date();
      const today = new Date(now.setHours(0, 0, 0, 0));
      
      switch(dateFilter) {
        case 'today':
          matchesDate = quoteDate >= today;
          break;
        case 'week': {
          const weekAgo = new Date(now.setDate(now.getDate() - 7));
          matchesDate = quoteDate >= weekAgo;
          break;
        }
        case 'month': {
          const monthAgo = new Date(now.setMonth(now.getMonth() - 1));
          matchesDate = quoteDate >= monthAgo;
          break;
        }
        case 'year': {
          const yearAgo = new Date(now.setFullYear(now.getFullYear() - 1));
          matchesDate = quoteDate >= yearAgo;
          break;
        }
        default:
          matchesDate = true;
      }
    }

    return matchesSearch && matchesStatus && matchesDate;
  });

  // Sort quotes
  const sortedQuotes = React.useMemo(() => {
    let sortableQuotes = [...filteredQuotes];
    if (sortConfig.key) {
      sortableQuotes.sort((a, b) => {
        let aVal, bVal;
        
        switch(sortConfig.key) {
          case 'quoteId':
            aVal = a.quoteId || '';
            bVal = b.quoteId || '';
            break;
          case 'service':
            aVal = a.serviceType || '';
            bVal = b.serviceType || '';
            break;
          case 'date':
            aVal = new Date(a.createdAt).getTime();
            bVal = new Date(b.createdAt).getTime();
            break;
          case 'amount':
            aVal = a.amount || a.budget || 0;
            bVal = b.amount || b.budget || 0;
            break;
          case 'duration':
            aVal = a.duration || 0;
            bVal = b.duration || 0;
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
    return sortableQuotes;
  }, [filteredQuotes, sortConfig]);

  // Pagination
  const paginatedQuotes = sortedQuotes.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Update total pages when filtered quotes change
  useEffect(() => {
    setTotalPages(Math.ceil(filteredQuotes.length / itemsPerPage));
    setCurrentPage(1); // Reset to first page when filters change
  }, [filteredQuotes, itemsPerPage]);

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
      'Quote ID',
      'Service Type',
      'Description',
      'Request Date',
      'Duration (days)',
      'Number of Autos',
      'Budget (₹)',
      'Status',
      'Converted to Booking'
    ];
    
    const csvData = filteredQuotes.map(quote => [
      quote.quoteId,
      quote.serviceType || 'N/A',
      quote.description || 'N/A',
      new Date(quote.createdAt).toLocaleDateString(),
      quote.duration || 0,
      quote.numberOfAutos || 1,
      quote.amount || quote.budget || 0,
      quote.convertedToBooking ? 'Converted' : quote.status,
      quote.convertedToBooking ? 'Yes' : 'No'
    ]);

    const csv = [headers, ...csvData].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `quotes_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  if (!isAuthenticated()) {
    return null; // Will redirect via useEffect
  }

  return (
    <div className="quote-history-page">
      <div className="container">
        {/* Header */}
        <div className="page-header">
          <div>
            <h1>
              <FaQuoteRight /> Quote History
            </h1>
            <p>View and manage all your advertising quote requests</p>
          </div>
          <div className="header-actions">
            <button 
              className="export-btn"
              onClick={exportToCSV}
              disabled={filteredQuotes.length === 0}
            >
              <FaDownload /> Export CSV
            </button>
            <Link to="/get-quote" className="new-quote-btn">
              <FaFileInvoice /> Request New Quote
            </Link>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#e6f0ff', color: '#2563eb' }}>
              <FaFileInvoice />
            </div>
            <div className="stat-content">
              <h3>Total Quotes</h3>
              <div className="stat-value">{quotes.length}</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#e6f7e6', color: '#10b981' }}>
              <FaCheckCircle />
            </div>
            <div className="stat-content">
              <h3>Accepted</h3>
              <div className="stat-value">
                {quotes.filter(q => q.status === 'accepted' || q.convertedToBooking).length}
              </div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#fff3cd', color: '#f59e0b' }}>
              <FaHourglassHalf />
            </div>
            <div className="stat-content">
              <h3>Pending</h3>
              <div className="stat-value">
                {quotes.filter(q => q.status === 'pending').length}
              </div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#fee2e2', color: '#ef4444' }}>
              <FaRupeeSign />
            </div>
            <div className="stat-content">
              <h3>Total Value</h3>
              <div className="stat-value">
                ₹{quotes.reduce((sum, q) => sum + (q.amount || q.budget || 0), 0).toLocaleString()}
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
              placeholder="Search by ID, service, description..."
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
              <option value="pending">Pending</option>
              <option value="processing">Processing</option>
              <option value="quoted">Quoted</option>
              <option value="accepted">Accepted</option>
              <option value="rejected">Rejected</option>
              <option value="expired">Expired</option>
              <option value="converted">Converted to Booking</option>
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
            Showing <strong>{paginatedQuotes.length}</strong> of{' '}
            <strong>{filteredQuotes.length}</strong> quotes
          </p>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="loading-container">
            <FaSpinner className="spinner" />
            <p>Loading your quotes...</p>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="error-container">
            <FaExclamationCircle className="error-icon" />
            <h3>Oops! Something went wrong</h3>
            <p>{error}</p>
            <button onClick={fetchQuotes} className="retry-btn">
              Try Again
            </button>
          </div>
        )}

        {/* Quotes Table */}
        {!loading && !error && (
          <div className="table-container">
            {filteredQuotes.length > 0 ? (
              <>
                <table className="quotes-table">
                  <thead>
                    <tr>
                      <th onClick={() => requestSort('quoteId')}>
                        Quote ID {getSortIcon('quoteId')}
                      </th>
                      <th onClick={() => requestSort('service')}>
                        Service {getSortIcon('service')}
                      </th>
                      <th>Details</th>
                      <th onClick={() => requestSort('date')}>
                        Request Date {getSortIcon('date')}
                      </th>
                      <th onClick={() => requestSort('amount')}>
                        Amount {getSortIcon('amount')}
                      </th>
                      <th onClick={() => requestSort('status')}>
                        Status {getSortIcon('status')}
                      </th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedQuotes.map((quote) => (
                      <motion.tr 
                        key={quote._id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.3 }}
                      >
                        <td>
                          <span className="quote-id">{quote.quoteId}</span>
                        </td>
                        <td>
                          <div className="service-info">
                            <span className="service-type">
                              {quote.serviceType}
                            </span>
                          </div>
                        </td>
                        <td>
                          <div className="quote-details-mini">
                            {quote.duration > 0 && (
                              <span>
                                <FaClock /> {quote.duration} days
                              </span>
                            )}
                            {quote.numberOfAutos > 0 && (
                              <span>
                                <FaMotorcycle /> {quote.numberOfAutos} auto(s)
                              </span>
                            )}
                            {quote.description && (
                              <span className="description-preview">
                                {quote.description.substring(0, 50)}
                                {quote.description.length > 50 && '...'}
                              </span>
                            )}
                          </div>
                        </td>
                        <td>
                          <div className="date-info">
                            <span className="date-created">
                              {new Date(quote.createdAt).toLocaleDateString()}
                            </span>
                            {quote.preferredDate && (
                              <span className="date-pref">
                                Pref: {new Date(quote.preferredDate).toLocaleDateString()}
                              </span>
                            )}
                          </div>
                        </td>
                        <td>
                          <span className="amount-value">
                            <FaRupeeSign /> {(quote.amount || quote.budget || 0).toLocaleString()}
                          </span>
                        </td>
                        <td>
                          {getStatusBadge(quote)}
                        </td>
                        <td>
                          <div className="action-buttons">
                            <button 
                              className="action-btn download"
                              onClick={() => handleDownloadQuote(quote)}
                              disabled={downloading}
                              title="Download Quote"
                            >
                              {downloading && downloadingId === quote._id ? (
                                <FaSpinner className="spinner" />
                              ) : (
                                <FaDownload />
                              )}
                            </button>
                            <Link 
                              to={`/user/quotes/${quote._id}`} 
                              className="action-btn view"
                              title="View Details"
                            >
                              <FaEye />
                            </Link>
                            {quote.convertedToBooking && (
                              <Link 
                                to={`/user/bookings/${quote.convertedToBooking}`}
                                className="action-btn booking"
                                title="View Booking"
                              >
                                <FaFileInvoice />
                              </Link>
                            )}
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
                <FaFileInvoice className="empty-icon" />
                <h3>No Quotes Found</h3>
                <p>
                  {searchTerm || statusFilter !== 'all' || dateFilter !== 'all'
                    ? 'Try adjusting your filters to see more results'
                    : "You haven't requested any quotes yet. Get a free quote for your advertising campaign!"}
                </p>
                {!searchTerm && statusFilter === 'all' && dateFilter === 'all' && (
                  <Link to="/get-quote" className="primary-btn">
                    Request Your First Quote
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
        )}
      </div>
    </div>
  );
};

export default QuoteHistory;