import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import {
  FaArrowLeft,
  FaEdit,
  FaTrash,
  FaDownload,
  FaCheckCircle,
  FaClock,
  FaExclamationCircle,
  FaUser,
  FaCalendarAlt,
  FaRupeeSign,
  FaSpinner,
  FaPlay,
  FaPause,
  FaStop,
  FaBan,
  FaCheck,
  FaCar,
  FaRoute,
  FaMapMarkerAlt,
  FaUsers,
  FaBuilding,
  FaImage,
  FaChartLine,
  FaEye,
  FaPlus
} from 'react-icons/fa';
import { useAdmin } from '../../context/AdminContext';
import api from '../../services/api';
import '../admincss/CampaignDetail.css';

const CampaignDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [campaign, setCampaign] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportData, setReportData] = useState({
    distance: '',
    impressions: '',
    notes: ''
  });

  useEffect(() => {
    loadCampaign();
  }, [id]);

  const loadCampaign = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/campaigns/${id}`);
      setCampaign(response.data.campaign);
    } catch (error) {
      console.error('Error loading campaign:', error);
      toast.error('Failed to load campaign details');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (newStatus) => {
    try {
      const response = await api.patch(`/campaigns/${id}/status`, { status: newStatus });
      setCampaign(response.data.campaign);
      setShowStatusModal(false);
      toast.success(`Campaign status updated to ${newStatus}`);
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error(error.response?.data?.message || 'Failed to update status');
    }
  };

  const handleAddReport = async (e) => {
    e.preventDefault();
    try {
      const response = await api.post(`/campaigns/${id}/reports`, reportData);
      setCampaign(response.data.campaign);
      setShowReportModal(false);
      setReportData({ distance: '', impressions: '', notes: '' });
      toast.success('Daily report added successfully');
    } catch (error) {
      console.error('Error adding report:', error);
      toast.error('Failed to add report');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      scheduled: '#8b5cf6',
      active: '#10b981',
      paused: '#f59e0b',
      completed: '#64748b',
      cancelled: '#ef4444'
    };
    return colors[status] || '#6b7280';
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'scheduled': return <FaClock />;
      case 'active': return <FaPlay />;
      case 'paused': return <FaPause />;
      case 'completed': return <FaCheckCircle />;
      case 'cancelled': return <FaStop />;
      default: return null;
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <FaSpinner className="spinner" />
        <p>Loading campaign details...</p>
      </div>
    );
  }

  if (!campaign) {
    return (
      <div className="error-container">
        <h2>Campaign not found</h2>
        <button onClick={() => navigate('/admin/campaigns')} className="back-btn">
          <FaArrowLeft /> Back to Campaigns
        </button>
      </div>
    );
  }

  return (
    <motion.div 
      className="campaign-detail-page"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div className="detail-header">
        <button className="back-btn" onClick={() => navigate('/admin/campaigns')}>
          <FaArrowLeft /> Back to Campaigns
        </button>
        <div className="header-actions">
          <button className="edit-btn" onClick={() => navigate(`/admin/campaigns/edit/${campaign._id}`)}>
            <FaEdit /> Edit
          </button>
          <button className="report-btn" onClick={() => setShowReportModal(true)}>
            <FaPlus /> Add Report
          </button>
          <button className="status-btn" onClick={() => setShowStatusModal(true)}>
            Change Status
          </button>
        </div>
      </div>

      <div className="campaign-id-banner">
        <div>
          <h2>Campaign #{campaign.campaignId}</h2>
          <p>{campaign.name}</p>
          {campaign.bookingId && (
            <p className="booking-link">
              From Booking: <Link to={`/admin/bookings/${campaign.bookingId._id}`}>
                {campaign.bookingId.bookingId}
              </Link>
            </p>
          )}
        </div>
        <div className="status-container">
          <span 
            className="status-badge-large"
            style={{ backgroundColor: `${getStatusColor(campaign.status)}20`, color: getStatusColor(campaign.status) }}
          >
            {getStatusIcon(campaign.status)}
            {campaign.status}
          </span>
        </div>
      </div>

      <div className="detail-grid">
        {/* Campaign Information */}
        <div className="detail-section">
          <h3>Campaign Information</h3>
          <div className="info-card">
            <div className="info-row">
              <span className="label">Start Date:</span>
              <span className="value">{new Date(campaign.startDate).toLocaleDateString()}</span>
            </div>
            <div className="info-row">
              <span className="label">End Date:</span>
              <span className="value">{new Date(campaign.endDate).toLocaleDateString()}</span>
            </div>
            <div className="info-row">
              <span className="label">Duration:</span>
              <span className="value">{campaign.duration} days</span>
            </div>
            <div className="info-row">
              <span className="label">Vehicle:</span>
              <span className="value">
                {campaign.vehicleId ? (
                  <Link to={`/admin/vehicles/${campaign.vehicleId._id}`}>
                    {campaign.vehicleId.registration} - {campaign.vehicleId.model}
                  </Link>
                ) : 'Not assigned'}
              </span>
            </div>
            <div className="info-row">
              <span className="label">Route:</span>
              <span className="value">
                {campaign.routeId ? (
                  <Link to={`/admin/routes/${campaign.routeId._id}`}>
                    {campaign.routeId.name} - {campaign.routeId.area}
                  </Link>
                ) : 'Not assigned'}
              </span>
            </div>
          </div>
        </div>

        {/* Client Information */}
        <div className="detail-section">
          <h3>Client Information</h3>
          <div className="info-card">
            <div className="info-row">
              <span className="label">Name:</span>
              <span className="value">{campaign.client?.name}</span>
            </div>
            <div className="info-row">
              <span className="label">Company:</span>
              <span className="value">{campaign.client?.company}</span>
            </div>
            <div className="info-row">
              <span className="label">Email:</span>
              <span className="value">
                <a href={`mailto:${campaign.client?.email}`}>{campaign.client?.email}</a>
              </span>
            </div>
            <div className="info-row">
              <span className="label">Phone:</span>
              <span className="value">
                <a href={`tel:${campaign.client?.phone}`}>{campaign.client?.phone}</a>
              </span>
            </div>
          </div>
        </div>

        {/* Pricing Information */}
        <div className="detail-section">
          <h3>Pricing</h3>
          <div className="info-card">
            <div className="info-row">
              <span className="label">Total Budget:</span>
              <span className="value budget">
                <FaRupeeSign /> {campaign.price?.total?.toLocaleString()}
              </span>
            </div>
            <div className="info-row">
              <span className="label">Amount Paid:</span>
              <span className="value paid">
                <FaRupeeSign /> {campaign.price?.paid?.toLocaleString()}
              </span>
            </div>
            <div className="info-row">
              <span className="label">Remaining:</span>
              <span className="value remaining">
                <FaRupeeSign /> {campaign.price?.remaining?.toLocaleString()}
              </span>
            </div>
            <div className="info-row">
              <span className="label">Payment Status:</span>
              <span className="value">{campaign.paymentStatus}</span>
            </div>
          </div>
        </div>

        {/* Performance Metrics */}
        <div className="detail-section">
          <h3>Performance</h3>
          <div className="info-card">
            <div className="info-row">
              <span className="label">Total Impressions:</span>
              <span className="value">{campaign.performance?.totalImpressions?.toLocaleString() || 0}</span>
            </div>
            <div className="info-row">
              <span className="label">Daily Average:</span>
              <span className="value">{campaign.performance?.averageDailyImpressions?.toLocaleString() || 0}</span>
            </div>
            <div className="info-row">
              <span className="label">Total Distance:</span>
              <span className="value">{campaign.performance?.totalDistance || '0 km'}</span>
            </div>
          </div>
        </div>

        {/* Design Notes */}
        {campaign.design?.notes && (
          <div className="detail-section full-width">
            <h3>Design Notes</h3>
            <div className="design-notes">
              {campaign.design.notes}
            </div>
          </div>
        )}

        {/* Daily Reports */}
        {campaign.dailyReports && campaign.dailyReports.length > 0 && (
          <div className="detail-section full-width">
            <h3>Daily Reports</h3>
            <div className="reports-list">
              {campaign.dailyReports.map((report, index) => (
                <div key={index} className="report-item">
                  <div className="report-date">
                    {new Date(report.date).toLocaleDateString()}
                  </div>
                  <div className="report-stats">
                    {report.distance && <span>📏 {report.distance} km</span>}
                    {report.impressions && <span>👁️ {report.impressions}</span>}
                  </div>
                  {report.notes && <div className="report-notes">{report.notes}</div>}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Status Change Modal */}
      {showStatusModal && (
        <div className="modal-overlay" onClick={() => setShowStatusModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h3>Change Campaign Status</h3>
            <div className="status-options">
              {['scheduled', 'active', 'paused', 'completed', 'cancelled'].map(status => (
                <button
                  key={status}
                  className={`status-option ${campaign.status === status ? 'active' : ''}`}
                  onClick={() => handleStatusChange(status)}
                  style={{ color: getStatusColor(status) }}
                >
                  {getStatusIcon(status)}
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </button>
              ))}
            </div>
            <button className="close-modal" onClick={() => setShowStatusModal(false)}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Add Report Modal */}
      {showReportModal && (
        <div className="modal-overlay" onClick={() => setShowReportModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h3>Add Daily Report</h3>
            <form onSubmit={handleAddReport} className="report-form">
              <div className="form-group">
                <label>Distance (km)</label>
                <input
                  type="number"
                  value={reportData.distance}
                  onChange={(e) => setReportData({...reportData, distance: e.target.value})}
                  placeholder="e.g., 45"
                  min="0"
                />
              </div>
              <div className="form-group">
                <label>Impressions</label>
                <input
                  type="number"
                  value={reportData.impressions}
                  onChange={(e) => setReportData({...reportData, impressions: e.target.value})}
                  placeholder="e.g., 5000"
                  min="0"
                />
              </div>
              <div className="form-group">
                <label>Notes</label>
                <textarea
                  value={reportData.notes}
                  onChange={(e) => setReportData({...reportData, notes: e.target.value})}
                  rows="3"
                  placeholder="Any notes about today's performance..."
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="cancel-btn" onClick={() => setShowReportModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="submit-btn">
                  Add Report
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default CampaignDetail;