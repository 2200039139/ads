import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import {
  FaPlus,
  FaCar,
  FaRoute,
  FaSearch,
  FaFilter,
  FaEdit,
  FaTrash,
  FaEye,
  FaDownload,
  FaPlay,
  FaPause,
  FaStop,
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaUser,
  FaRupeeSign,
  FaChartLine,
  FaCheckCircle,
  FaExclamationCircle,
  FaClock,
  FaTimes,
  FaSave,
  FaImage,
  FaVideo,
  FaCamera,
  FaSpinner
} from 'react-icons/fa';
import api from '../../services/api';
import '../admincss/Campaigns.css';

const AdminCampaigns = () => {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [vehicles, setVehicles] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [loadingVehicles, setLoadingVehicles] = useState(false);
  const [loadingRoutes, setLoadingRoutes] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    client: {
      name: '',
      company: '',
      email: '',
      phone: ''
    },
    vehicleId: '',
    routeId: '',
    design: {
      file: null,
      notes: ''
    },
    startDate: '',
    endDate: '',
    duration: 30,
    status: 'scheduled',
    price: {
      total: 0,
      paid: 0,
      remaining: 0
    }
  });

  // Fetch campaigns on component mount
  useEffect(() => {
    fetchCampaigns();
    fetchVehicles();
    fetchRoutes();
  }, []);

  const fetchCampaigns = async () => {
    setLoading(true);
    try {
      const response = await api.get('/campaigns');
      setCampaigns(response.data.campaigns || []);
    } catch (error) {
      console.error('Error fetching campaigns:', error);
      toast.error('Failed to fetch campaigns');
      setCampaigns([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchVehicles = async () => {
    setLoadingVehicles(true);
    try {
      const response = await api.get('/vehicles');
      setVehicles(response.data.vehicles || []);
    } catch (error) {
      console.error('Error fetching vehicles:', error);
      toast.error('Failed to fetch vehicles');
    } finally {
      setLoadingVehicles(false);
    }
  };

  const fetchRoutes = async () => {
    setLoadingRoutes(true);
    try {
      const response = await api.get('/routes');
      setRoutes(response.data.routes || []);
    } catch (error) {
      console.error('Error fetching routes:', error);
      toast.error('Failed to fetch routes');
    } finally {
      setLoadingRoutes(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleClientChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      client: {
        ...prev.client,
        [name]: value
      }
    }));
  };

  const handlePriceChange = (e) => {
    const { name, value } = e.target;
    const numValue = parseFloat(value) || 0;
    setFormData(prev => ({
      ...prev,
      price: {
        ...prev.price,
        [name]: numValue,
        remaining: name === 'total' ? numValue - prev.price.paid : 
                   name === 'paid' ? prev.price.total - numValue : 
                   prev.price.remaining
      }
    }));
  };

  const handleDateChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => {
      const newData = { ...prev, [name]: value };
      
      // Calculate duration if both dates are set
      if (newData.startDate && newData.endDate) {
        const start = new Date(newData.startDate);
        const end = new Date(newData.endDate);
        const diffTime = Math.abs(end - start);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        newData.duration = diffDays;
      }
      
      return newData;
    });
  };

  const resetForm = () => {
    setFormData({
      name: '',
      client: {
        name: '',
        company: '',
        email: '',
        phone: ''
      },
      vehicleId: '',
      routeId: '',
      design: {
        file: null,
        notes: ''
      },
      startDate: '',
      endDate: '',
      duration: 30,
      status: 'scheduled',
      price: {
        total: 0,
        paid: 0,
        remaining: 0
      }
    });
  };

  // Update the handleAddCampaign function in Campaigns.jsx

const handleAddCampaign = async (e) => {
  e.preventDefault();
  
  try {
    // Validate required fields
    if (!formData.name) {
      toast.error('Campaign name is required');
      return;
    }
    
    if (!formData.startDate || !formData.endDate) {
      toast.error('Start date and end date are required');
      return;
    }
    
    // Validate dates
    const startDate = new Date(formData.startDate);
    const endDate = new Date(formData.endDate);
    
    if (startDate >= endDate) {
      toast.error('End date must be after start date');
      return;
    }
    
    if (!formData.vehicleId) {
      toast.error('Please select a vehicle');
      return;
    }

    // Prepare campaign data
    const campaignData = {
      name: formData.name,
      client: {
        name: formData.client?.name || 'Client Name',
        company: formData.client?.company || 'Client Company',
        email: formData.client?.email || 'client@example.com',
        phone: formData.client?.phone || '9999999999'
      },
      vehicleId: formData.vehicleId,
      routeId: formData.routeId || null,
      startDate: formData.startDate,
      endDate: formData.endDate,
      price: {
        total: parseFloat(formData.price?.total) || 0,
        paid: parseFloat(formData.price?.paid) || 0
      },
      status: formData.status || 'scheduled',
      design: {
        notes: formData.design?.notes || ''
      }
    };

    console.log('Sending campaign data:', campaignData);
    
    const response = await api.post('/campaigns', campaignData);
    toast.success('Campaign added successfully');
    setShowAddModal(false);
    resetForm();
    fetchCampaigns();
  } catch (error) {
    console.error('Error adding campaign:', error);
    toast.error(error.response?.data?.message || 'Failed to add campaign');
  }
};

  const handleEditCampaign = async (e) => {
    e.preventDefault();
    
    // Validate dates
    if (new Date(formData.startDate) >= new Date(formData.endDate)) {
      toast.error('End date must be after start date');
      return;
    }

    try {
      const response = await api.put(`/campaigns/${selectedCampaign._id}`, formData);
      toast.success('Campaign updated successfully');
      setShowEditModal(false);
      setSelectedCampaign(null);
      resetForm();
      fetchCampaigns();
    } catch (error) {
      console.error('Error updating campaign:', error);
      toast.error(error.response?.data?.message || 'Failed to update campaign');
    }
  };

  const handleDeleteCampaign = async () => {
    try {
      await api.delete(`/campaigns/${selectedCampaign._id}`);
      toast.success('Campaign deleted successfully');
      setShowDeleteModal(false);
      setSelectedCampaign(null);
      fetchCampaigns();
    } catch (error) {
      console.error('Error deleting campaign:', error);
      toast.error(error.response?.data?.message || 'Failed to delete campaign');
    }
  };

  const handleStatusChange = async (campaign, newStatus) => {
    try {
      await api.patch(`/campaigns/${campaign._id}/status`, { status: newStatus });
      toast.success(`Campaign status updated to ${newStatus}`);
      fetchCampaigns();
    } catch (error) {
      console.error('Error updating campaign status:', error);
      toast.error('Failed to update campaign status');
    }
  };

  const openEditModal = (campaign) => {
    setSelectedCampaign(campaign);
    setFormData({
      name: campaign.name || '',
      client: {
        name: campaign.client?.name || '',
        company: campaign.client?.company || '',
        email: campaign.client?.email || '',
        phone: campaign.client?.phone || ''
      },
      vehicleId: campaign.vehicleId || '',
      routeId: campaign.routeId || '',
      design: {
        file: campaign.design?.file || null,
        notes: campaign.design?.notes || ''
      },
      startDate: campaign.startDate ? campaign.startDate.split('T')[0] : '',
      endDate: campaign.endDate ? campaign.endDate.split('T')[0] : '',
      duration: campaign.duration || 30,
      status: campaign.status || 'scheduled',
      price: {
        total: campaign.price?.total || 0,
        paid: campaign.price?.paid || 0,
        remaining: campaign.price?.remaining || 0
      }
    });
    setShowEditModal(true);
  };

  const openDetailsModal = (campaign) => {
    setSelectedCampaign(campaign);
    setShowDetailsModal(true);
  };

  const openDeleteModal = (campaign) => {
    setSelectedCampaign(campaign);
    setShowDeleteModal(true);
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      scheduled: { class: 'info', icon: <FaClock />, text: 'Scheduled' },
      active: { class: 'success', icon: <FaPlay />, text: 'Active' },
      paused: { class: 'warning', icon: <FaPause />, text: 'Paused' },
      completed: { class: 'secondary', icon: <FaCheckCircle />, text: 'Completed' },
      cancelled: { class: 'danger', icon: <FaStop />, text: 'Cancelled' }
    };
    const config = statusConfig[status] || statusConfig.scheduled;
    return (
      <span className={`status-badge ${config.class}`}>
        {config.icon} {config.text}
      </span>
    );
  };

  const getProgress = (campaign) => {
    if (!campaign.startDate || !campaign.endDate) return 0;
    const start = new Date(campaign.startDate).getTime();
    const end = new Date(campaign.endDate).getTime();
    const now = new Date().getTime();
    
    if (now < start) return 0;
    if (now > end) return 100;
    
    return Math.round(((now - start) / (end - start)) * 100);
  };

  const getVehicleDetails = (vehicleId) => {
    return vehicles.find(v => v._id === vehicleId) || { registration: 'N/A', model: '' };
  };

  const getRouteDetails = (routeId) => {
    return routes.find(r => r._id === routeId) || { name: 'N/A', area: '' };
  };

  const filteredCampaigns = campaigns.filter(campaign => {
    const matchesSearch = 
      (campaign.name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
      (campaign.campaignId?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
      (campaign.client?.name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
      (campaign.client?.company?.toLowerCase() || '').includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || campaign.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const exportToCSV = () => {
    const headers = ['Campaign ID', 'Name', 'Client', 'Company', 'Start Date', 'End Date', 'Status', 'Total Budget', 'Paid', 'Remaining'];
    const csvData = filteredCampaigns.map(c => [
      c.campaignId,
      c.name,
      c.client?.name || '',
      c.client?.company || '',
      c.startDate ? new Date(c.startDate).toLocaleDateString() : '',
      c.endDate ? new Date(c.endDate).toLocaleDateString() : '',
      c.status,
      c.price?.total || 0,
      c.price?.paid || 0,
      c.price?.remaining || 0
    ]);

    const csv = [headers, ...csvData].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `campaigns_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  return (
    <motion.div 
      className="admin-page campaigns-page"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div className="page-header">
        <div>
          <h1>Campaigns Management</h1>
          <p>Track and manage active advertising campaigns</p>
        </div>
        <div className="header-actions">
          <button className="export-btn" onClick={exportToCSV}>
            <FaDownload /> Export CSV
          </button>
          <button className="add-btn" onClick={() => {
            resetForm();
            setShowAddModal(true);
          }}>
            <FaPlus /> Add Campaign
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e6f0ff', color: '#2563eb' }}>
            <FaChartLine />
          </div>
          <div className="stat-content">
            <h3>Total Campaigns</h3>
            <div className="stat-value">{campaigns.length}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e6f7e6', color: '#10b981' }}>
            <FaPlay />
          </div>
          <div className="stat-content">
            <h3>Active</h3>
            <div className="stat-value">{campaigns.filter(c => c.status === 'active').length}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fff3cd', color: '#f59e0b' }}>
            <FaClock />
          </div>
          <div className="stat-content">
            <h3>Scheduled</h3>
            <div className="stat-value">{campaigns.filter(c => c.status === 'scheduled').length}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e6e6ff', color: '#8b5cf6' }}>
            <FaCheckCircle />
          </div>
          <div className="stat-content">
            <h3>Completed</h3>
            <div className="stat-value">{campaigns.filter(c => c.status === 'completed').length}</div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-section">
        <div className="search-box">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search by campaign name, ID, client..."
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
            <option value="scheduled">Scheduled</option>
            <option value="active">Active</option>
            <option value="paused">Paused</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="loading-container">
          <FaSpinner className="spinner" />
          <p>Loading campaigns...</p>
        </div>
      )}

      {/* Campaigns Grid */}
      {!loading && (
        <div className="campaigns-grid">
          {filteredCampaigns.length > 0 ? (
            filteredCampaigns.map((campaign) => {
              const progress = getProgress(campaign);
              const vehicle = getVehicleDetails(campaign.vehicleId);
              const route = getRouteDetails(campaign.routeId);
              
              return (
                <motion.div 
                  key={campaign._id}
                  className="campaign-card"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="campaign-header">
                    <div>
                      <span className="campaign-id">{campaign.campaignId}</span>
                      <h3>{campaign.name}</h3>
                    </div>
                    <div className="campaign-status">
                      {getStatusBadge(campaign.status)}
                    </div>
                  </div>

                  <div className="campaign-client">
                    <FaUser className="client-icon" />
                    <div>
                      <span className="client-name">{campaign.client?.name || 'No client'}</span>
                      <span className="client-company">{campaign.client?.company || ''}</span>
                    </div>
                  </div>

                  <div className="campaign-dates">
                    <div className="date-item">
                      <FaCalendarAlt />
                      <span>Start: {campaign.startDate ? new Date(campaign.startDate).toLocaleDateString() : 'N/A'}</span>
                    </div>
                    <div className="date-item">
                      <FaCalendarAlt />
                      <span>End: {campaign.endDate ? new Date(campaign.endDate).toLocaleDateString() : 'N/A'}</span>
                    </div>
                  </div>

                  {/* In the campaign card mapping, update the campaign-resources section */}
<div className="campaign-resources">
  <div className="resource-item">
    <FaCar />
    <span>Vehicle: {campaign.vehicleId ? `${campaign.vehicleId.registration} - ${campaign.vehicleId.model}` : 'Not assigned'}</span>
  </div>
  <div className="resource-item">
    <FaRoute />
    <span>Route: {campaign.routeId ? campaign.routeId.name : 'Not assigned'}</span>
  </div>
</div>

                  <div className="campaign-progress">
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${progress}%` }}></div>
                    </div>
                    <span className="progress-text">{progress}% Complete</span>
                  </div>

                  <div className="campaign-metrics">
                    <div className="metric">
                      <FaRupeeSign />
                      <div>
                        <span className="metric-label">Budget</span>
                        <span className="metric-value">₹{campaign.price?.total?.toLocaleString() || 0}</span>
                      </div>
                    </div>
                    <div className="metric">
                      <FaEye />
                      <div>
                        <span className="metric-label">Paid</span>
                        <span className="metric-value">₹{campaign.price?.paid?.toLocaleString() || 0}</span>
                      </div>
                    </div>
                  </div>

                  <div className="campaign-footer">
                    <button 
                      className="action-btn view"
                      onClick={() => openDetailsModal(campaign)}
                    >
                      <FaEye /> Details
                    </button>
                    <button 
                      className="action-btn edit"
                      onClick={() => openEditModal(campaign)}
                    >
                      <FaEdit /> Edit
                    </button>
                    <button 
                      className="action-btn delete"
                      onClick={() => openDeleteModal(campaign)}
                    >
                      <FaTrash /> Delete
                    </button>
                  </div>

                  {campaign.status === 'active' && (
                    <div className="live-badge">
                      <span className="pulse"></span>
                      LIVE
                    </div>
                  )}
                </motion.div>
              );
            })
          ) : (
            <div className="no-results">
              <FaChartLine className="no-results-icon" />
              <h3>No campaigns found</h3>
              <p>Try adjusting your search or add a new campaign</p>
            </div>
          )}
        </div>
      )}

      {/* Add Campaign Modal */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-content large" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add New Campaign</h2>
              <button className="close-btn" onClick={() => setShowAddModal(false)}>
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleAddCampaign} className="modal-form">
              <div className="form-section">
                <h3>Campaign Information</h3>
                <div className="form-group">
                  <label>Campaign Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="e.g., Summer Sale 2024"
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Start Date *</label>
                    <input
                      type="date"
                      name="startDate"
                      value={formData.startDate}
                      onChange={handleDateChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>End Date *</label>
                    <input
                      type="date"
                      name="endDate"
                      value={formData.endDate}
                      onChange={handleDateChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Vehicle</label>
                    <select 
                      name="vehicleId" 
                      value={formData.vehicleId} 
                      onChange={handleInputChange}
                      disabled={loadingVehicles}
                    >
                      <option value="">Select Vehicle</option>
                      {vehicles.map(v => (
                        <option key={v._id} value={v._id}>
                          {v.registration} - {v.model}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Route</label>
                    <select 
                      name="routeId" 
                      value={formData.routeId} 
                      onChange={handleInputChange}
                      disabled={loadingRoutes}
                    >
                      <option value="">Select Route</option>
                      {routes.map(r => (
                        <option key={r._id} value={r._id}>
                          {r.name} - {r.area}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label>Status</label>
                  <select name="status" value={formData.status} onChange={handleInputChange}>
                    <option value="scheduled">Scheduled</option>
                    <option value="active">Active</option>
                    <option value="paused">Paused</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              <div className="form-section">
                <h3>Client Information</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label>Client Name</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.client.name}
                      onChange={handleClientChange}
                      placeholder="e.g., John Doe"
                    />
                  </div>
                  <div className="form-group">
                    <label>Company</label>
                    <input
                      type="text"
                      name="company"
                      value={formData.client.company}
                      onChange={handleClientChange}
                      placeholder="e.g., ABC Corp"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Email</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.client.email}
                      onChange={handleClientChange}
                      placeholder="client@example.com"
                    />
                  </div>
                  <div className="form-group">
                    <label>Phone</label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.client.phone}
                      onChange={handleClientChange}
                      placeholder="9876543210"
                    />
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3>Pricing</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label>Total Budget (₹)</label>
                    <input
                      type="number"
                      name="total"
                      value={formData.price.total}
                      onChange={handlePriceChange}
                      placeholder="50000"
                      min="0"
                    />
                  </div>
                  <div className="form-group">
                    <label>Amount Paid (₹)</label>
                    <input
                      type="number"
                      name="paid"
                      value={formData.price.paid}
                      onChange={handlePriceChange}
                      placeholder="25000"
                      min="0"
                    />
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3>Design Notes</h3>
                <div className="form-group">
                  <label>Design Requirements</label>
                  <textarea
                    name="notes"
                    value={formData.design.notes}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      design: { ...prev.design, notes: e.target.value }
                    }))}
                    rows="3"
                    placeholder="Enter any design requirements or notes..."
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button type="button" className="cancel-btn" onClick={() => setShowAddModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="submit-btn">
                  <FaSave /> Add Campaign
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Campaign Modal */}
      {showEditModal && (
        <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
          <div className="modal-content large" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Edit Campaign</h2>
              <button className="close-btn" onClick={() => setShowEditModal(false)}>
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleEditCampaign} className="modal-form">
              {/* Same form fields as Add Campaign */}
              <div className="form-section">
                <h3>Campaign Information</h3>
                <div className="form-group">
                  <label>Campaign Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="e.g., Summer Sale 2024"
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Start Date *</label>
                    <input
                      type="date"
                      name="startDate"
                      value={formData.startDate}
                      onChange={handleDateChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>End Date *</label>
                    <input
                      type="date"
                      name="endDate"
                      value={formData.endDate}
                      onChange={handleDateChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Vehicle</label>
                    <select 
                      name="vehicleId" 
                      value={formData.vehicleId} 
                      onChange={handleInputChange}
                    >
                      <option value="">Select Vehicle</option>
                      {vehicles.map(v => (
                        <option key={v._id} value={v._id}>
                          {v.registration} - {v.model}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Route</label>
                    <select 
                      name="routeId" 
                      value={formData.routeId} 
                      onChange={handleInputChange}
                    >
                      <option value="">Select Route</option>
                      {routes.map(r => (
                        <option key={r._id} value={r._id}>
                          {r.name} - {r.area}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label>Status</label>
                  <select name="status" value={formData.status} onChange={handleInputChange}>
                    <option value="scheduled">Scheduled</option>
                    <option value="active">Active</option>
                    <option value="paused">Paused</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              <div className="form-section">
                <h3>Client Information</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label>Client Name</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.client.name}
                      onChange={handleClientChange}
                      placeholder="e.g., John Doe"
                    />
                  </div>
                  <div className="form-group">
                    <label>Company</label>
                    <input
                      type="text"
                      name="company"
                      value={formData.client.company}
                      onChange={handleClientChange}
                      placeholder="e.g., ABC Corp"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Email</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.client.email}
                      onChange={handleClientChange}
                      placeholder="client@example.com"
                    />
                  </div>
                  <div className="form-group">
                    <label>Phone</label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.client.phone}
                      onChange={handleClientChange}
                      placeholder="9876543210"
                    />
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3>Pricing</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label>Total Budget (₹)</label>
                    <input
                      type="number"
                      name="total"
                      value={formData.price.total}
                      onChange={handlePriceChange}
                      placeholder="50000"
                      min="0"
                    />
                  </div>
                  <div className="form-group">
                    <label>Amount Paid (₹)</label>
                    <input
                      type="number"
                      name="paid"
                      value={formData.price.paid}
                      onChange={handlePriceChange}
                      placeholder="25000"
                      min="0"
                    />
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3>Design Notes</h3>
                <div className="form-group">
                  <label>Design Requirements</label>
                  <textarea
                    name="notes"
                    value={formData.design.notes}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      design: { ...prev.design, notes: e.target.value }
                    }))}
                    rows="3"
                    placeholder="Enter any design requirements or notes..."
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button type="button" className="cancel-btn" onClick={() => setShowEditModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="submit-btn">
                  <FaSave /> Update Campaign
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Campaign Details Modal */}
      {showDetailsModal && selectedCampaign && (
        <div className="modal-overlay" onClick={() => setShowDetailsModal(false)}>
          <div className="modal-content large" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Campaign Details</h2>
              <button className="close-btn" onClick={() => setShowDetailsModal(false)}>
                <FaTimes />
              </button>
            </div>

            <div className="campaign-detail-content">
              <div className="detail-header">
                <div>
                  <span className="detail-campaign-id">{selectedCampaign.campaignId}</span>
                  <h3>{selectedCampaign.name}</h3>
                </div>
                {getStatusBadge(selectedCampaign.status)}
              </div>

              <div className="detail-section">
                <h3>Campaign Information</h3>
                {/* In the campaign detail modal, update the info-grid */}
<div className="info-grid">
  <div className="info-item">
    <span className="label">Start Date:</span>
    <span className="value">
      {selectedCampaign.startDate ? new Date(selectedCampaign.startDate).toLocaleDateString() : 'N/A'}
    </span>
  </div>
  <div className="info-item">
    <span className="label">End Date:</span>
    <span className="value">
      {selectedCampaign.endDate ? new Date(selectedCampaign.endDate).toLocaleDateString() : 'N/A'}
    </span>
  </div>
  <div className="info-item">
    <span className="label">Duration:</span>
    <span className="value">{selectedCampaign.duration} days</span>
  </div>
  <div className="info-item">
    <span className="label">Vehicle:</span>
    <span className="value">
      {selectedCampaign.vehicleId ? (
        <Link to={`/admin/vehicles/${selectedCampaign.vehicleId._id}`}>
          {selectedCampaign.vehicleId.registration} - {selectedCampaign.vehicleId.model}
        </Link>
      ) : 'Not assigned'}
    </span>
  </div>
  <div className="info-item">
    <span className="label">Route:</span>
    <span className="value">
      {selectedCampaign.routeId ? (
        <Link to={`/admin/routes/${selectedCampaign.routeId._id}`}>
          {selectedCampaign.routeId.name} - {selectedCampaign.routeId.area}
        </Link>
      ) : 'Not assigned'}
    </span>
  </div>
</div>
              </div>

              <div className="detail-section">
                <h3>Client Information</h3>
                <div className="info-grid">
                  <div className="info-item">
                    <span className="label">Name:</span>
                    <span className="value">{selectedCampaign.client?.name || 'N/A'}</span>
                  </div>
                  <div className="info-item">
                    <span className="label">Company:</span>
                    <span className="value">{selectedCampaign.client?.company || 'N/A'}</span>
                  </div>
                  <div className="info-item">
                    <span className="label">Email:</span>
                    <span className="value">{selectedCampaign.client?.email || 'N/A'}</span>
                  </div>
                  <div className="info-item">
                    <span className="label">Phone:</span>
                    <span className="value">{selectedCampaign.client?.phone || 'N/A'}</span>
                  </div>
                </div>
              </div>

              <div className="detail-section">
                <h3>Pricing</h3>
                <div className="pricing-summary">
                  <div className="pricing-row">
                    <span>Total Budget:</span>
                    <span className="amount">₹{selectedCampaign.price?.total?.toLocaleString()}</span>
                  </div>
                  <div className="pricing-row">
                    <span>Amount Paid:</span>
                    <span className="amount paid">₹{selectedCampaign.price?.paid?.toLocaleString()}</span>
                  </div>
                  <div className="pricing-row total">
                    <span>Remaining:</span>
                    <span className="amount remaining">₹{selectedCampaign.price?.remaining?.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {selectedCampaign.design?.notes && (
                <div className="detail-section">
                  <h3>Design Notes</h3>
                  <p className="design-notes">{selectedCampaign.design.notes}</p>
                </div>
              )}
            </div>

            <div className="modal-actions">
              <button className="edit-btn" onClick={() => {
                setShowDetailsModal(false);
                openEditModal(selectedCampaign);
              }}>
                <FaEdit /> Edit Campaign
              </button>
              <button className="close-btn" onClick={() => setShowDetailsModal(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="modal-overlay" onClick={() => setShowDeleteModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h2>Delete Campaign</h2>
            <p>Are you sure you want to delete campaign <strong>{selectedCampaign?.name}</strong>?</p>
            <p className="warning-text">This action cannot be undone. All campaign data will be permanently removed.</p>
            
            <div className="modal-actions">
              <button className="cancel-btn" onClick={() => setShowDeleteModal(false)}>
                Cancel
              </button>
              <button className="delete-btn" onClick={handleDeleteCampaign}>
                Delete Campaign
              </button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default AdminCampaigns;