import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';
import {
  FaPlus,
  FaSearch,
  FaFilter,
  FaEdit,
  FaTrash,
  FaEye,
  FaDownload,
  FaMapMarkerAlt,
  FaRoad,
  FaClock,
  FaRupeeSign,
  FaUsers,
  FaLandmark,
  FaCheckCircle,
  FaExclamationCircle,
  FaTimes,
  FaSave,
  FaSpinner,
  FaRoute,
  FaMapPin,
  FaCalendarAlt
} from 'react-icons/fa';
import api from '../../services/api';
import '../admincss/Routes.css';

const AdminRoutes = () => {
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    category: 'town',
    area: '',
    villages: [],
    villageInput: '',
    length: '',
    duration: '',
    stops: 0,
    impressions: '',
    price: 0,
    peakHours: [],
    peakHourInput: '',
    landmarks: [],
    landmarkInput: '',
    coverage: [],
    coverageInput: '',
    isActive: true
  });

  const categories = [
    { value: 'town', label: 'Town', icon: '🏙️' },
    { value: 'rural', label: 'Rural', icon: '🌾' },
    { value: 'highway', label: 'Highway', icon: '🛣️' },
    { value: 'commercial', label: 'Commercial', icon: '🏢' },
    { value: 'residential', label: 'Residential', icon: '🏘️' },
    { value: 'educational', label: 'Educational', icon: '📚' },
    { value: 'market', label: 'Market', icon: '🛒' },
    { value: 'religious', label: 'Religious', icon: '⛪' }
  ];

  // Fetch routes on component mount
  useEffect(() => {
    fetchRoutes();
  }, []);

  const fetchRoutes = async () => {
    setLoading(true);
    try {
      const response = await api.get('/routes');
      setRoutes(response.data.routes || []);
    } catch (error) {
      console.error('Error fetching routes:', error);
      toast.error('Failed to fetch routes');
      setRoutes([]);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleAddVillage = () => {
    if (formData.villageInput.trim()) {
      setFormData(prev => ({
        ...prev,
        villages: [...prev.villages, prev.villageInput.trim()],
        villageInput: ''
      }));
    }
  };

  const handleRemoveVillage = (index) => {
    setFormData(prev => ({
      ...prev,
      villages: prev.villages.filter((_, i) => i !== index)
    }));
  };

  const handleAddPeakHour = () => {
    if (formData.peakHourInput.trim()) {
      setFormData(prev => ({
        ...prev,
        peakHours: [...prev.peakHours, prev.peakHourInput.trim()],
        peakHourInput: ''
      }));
    }
  };

  const handleRemovePeakHour = (index) => {
    setFormData(prev => ({
      ...prev,
      peakHours: prev.peakHours.filter((_, i) => i !== index)
    }));
  };

  const handleAddLandmark = () => {
    if (formData.landmarkInput.trim()) {
      setFormData(prev => ({
        ...prev,
        landmarks: [...prev.landmarks, formData.landmarkInput.trim()],
        landmarkInput: ''
      }));
    }
  };

  const handleRemoveLandmark = (index) => {
    setFormData(prev => ({
      ...prev,
      landmarks: prev.landmarks.filter((_, i) => i !== index)
    }));
  };

  const handleAddCoverage = () => {
    if (formData.coverageInput.trim()) {
      setFormData(prev => ({
        ...prev,
        coverage: [...prev.coverage, formData.coverageInput.trim()],
        coverageInput: ''
      }));
    }
  };

  const handleRemoveCoverage = (index) => {
    setFormData(prev => ({
      ...prev,
      coverage: prev.coverage.filter((_, i) => i !== index)
    }));
  };

  const resetForm = () => {
    setFormData({
      name: '',
      category: 'town',
      area: '',
      villages: [],
      villageInput: '',
      length: '',
      duration: '',
      stops: 0,
      impressions: '',
      price: 0,
      peakHours: [],
      peakHourInput: '',
      landmarks: [],
      landmarkInput: '',
      coverage: [],
      coverageInput: '',
      isActive: true
    });
  };

  const handleAddRoute = async (e) => {
    e.preventDefault();
    
    try {
      const response = await api.post('/routes', formData);
      toast.success('Route added successfully');
      setShowAddModal(false);
      resetForm();
      fetchRoutes();
    } catch (error) {
      console.error('Error adding route:', error);
      toast.error(error.response?.data?.message || 'Failed to add route');
    }
  };

  const handleEditRoute = async (e) => {
    e.preventDefault();
    
    try {
      const response = await api.put(`/routes/${selectedRoute._id}`, formData);
      toast.success('Route updated successfully');
      setShowEditModal(false);
      setSelectedRoute(null);
      resetForm();
      fetchRoutes();
    } catch (error) {
      console.error('Error updating route:', error);
      toast.error(error.response?.data?.message || 'Failed to update route');
    }
  };

  const handleDeleteRoute = async () => {
    try {
      await api.delete(`/routes/${selectedRoute._id}`);
      toast.success('Route deleted successfully');
      setShowDeleteModal(false);
      setSelectedRoute(null);
      fetchRoutes();
    } catch (error) {
      console.error('Error deleting route:', error);
      toast.error(error.response?.data?.message || 'Failed to delete route');
    }
  };

  const openEditModal = (route) => {
    setSelectedRoute(route);
    setFormData({
      name: route.name || '',
      category: route.category || 'town',
      area: route.area || '',
      villages: route.villages || [],
      villageInput: '',
      length: route.length || '',
      duration: route.duration || '',
      stops: route.stops || 0,
      impressions: route.impressions || '',
      price: route.price || 0,
      peakHours: route.peakHours || [],
      peakHourInput: '',
      landmarks: route.landmarks || [],
      landmarkInput: '',
      coverage: route.coverage || [],
      coverageInput: '',
      isActive: route.isActive !== undefined ? route.isActive : true
    });
    setShowEditModal(true);
  };

  const openDetailsModal = (route) => {
    setSelectedRoute(route);
    setShowDetailsModal(true);
  };

  const openDeleteModal = (route) => {
    setSelectedRoute(route);
    setShowDeleteModal(true);
  };

  const getCategoryIcon = (category) => {
    const iconMap = {
      town: '🏙️',
      rural: '🌾',
      highway: '🛣️',
      commercial: '🏢',
      residential: '🏘️',
      educational: '📚',
      market: '🛒',
      religious: '⛪'
    };
    return iconMap[category] || '🗺️';
  };

  const getCategoryBadge = (category) => {
    const categoryConfig = {
      town: { class: 'town', label: 'Town' },
      rural: { class: 'rural', label: 'Rural' },
      highway: { class: 'highway', label: 'Highway' },
      commercial: { class: 'commercial', label: 'Commercial' },
      residential: { class: 'residential', label: 'Residential' },
      educational: { class: 'educational', label: 'Educational' },
      market: { class: 'market', label: 'Market' },
      religious: { class: 'religious', label: 'Religious' }
    };
    const config = categoryConfig[category] || categoryConfig.town;
    return (
      <span className={`category-badge ${config.class}`}>
        {getCategoryIcon(category)} {config.label}
      </span>
    );
  };

  const filteredRoutes = routes.filter(route => {
    const matchesSearch = 
      (route.name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
      (route.area?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
      (route.villages?.some(v => v.toLowerCase().includes(searchTerm.toLowerCase())));
    
    const matchesCategory = categoryFilter === 'all' || route.category === categoryFilter;
    
    return matchesSearch && matchesCategory;
  });

  const exportToCSV = () => {
    const headers = ['Name', 'Category', 'Area', 'Length', 'Duration', 'Stops', 'Price', 'Villages', 'Landmarks'];
    const csvData = filteredRoutes.map(r => [
      r.name,
      r.category,
      r.area,
      r.length,
      r.duration,
      r.stops,
      r.price,
      (r.villages || []).join('; '),
      (r.landmarks || []).join('; ')
    ]);

    const csv = [headers, ...csvData].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `routes_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  return (
    <motion.div 
      className="admin-page routes-page"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div className="page-header">
        <div>
          <h1>Routes Management</h1>
          <p>Manage advertising routes and coverage areas</p>
        </div>
        <div className="header-actions">
          <button className="export-btn" onClick={exportToCSV}>
            <FaDownload /> Export CSV
          </button>
          <button className="add-btn" onClick={() => {
            resetForm();
            setShowAddModal(true);
          }}>
            <FaPlus /> Add Route
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e6f0ff', color: '#2563eb' }}>
            <FaRoute />
          </div>
          <div className="stat-content">
            <h3>Total Routes</h3>
            <div className="stat-value">{routes.length}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e6f7e6', color: '#10b981' }}>
            <FaCheckCircle />
          </div>
          <div className="stat-content">
            <h3>Active</h3>
            <div className="stat-value">{routes.filter(r => r.isActive).length}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fee2e2', color: '#ef4444' }}>
            <FaExclamationCircle />
          </div>
          <div className="stat-content">
            <h3>Inactive</h3>
            <div className="stat-value">{routes.filter(r => !r.isActive).length}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#f3e8ff', color: '#8b5cf6' }}>
            <FaLandmark />
          </div>
          <div className="stat-content">
            <h3>Villages</h3>
            <div className="stat-value">
              {routes.reduce((acc, r) => acc + (r.villages?.length || 0), 0)}
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-section">
        <div className="search-box">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search by route name, area or village..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="filter-group">
          <FaFilter className="filter-icon" />
          <select 
            value={categoryFilter} 
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="all">All Categories</option>
            {categories.map(cat => (
              <option key={cat.value} value={cat.value}>{cat.icon} {cat.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="loading-container">
          <FaSpinner className="spinner" />
          <p>Loading routes...</p>
        </div>
      )}

      {/* Routes Grid */}
      {!loading && (
        <div className="routes-grid">
          {filteredRoutes.length > 0 ? (
            filteredRoutes.map((route) => (
              <motion.div 
                key={route._id}
                className="route-card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className="route-header">
                  <div className="route-icon">
                    {getCategoryIcon(route.category)}
                  </div>
                  <div className="route-status">
                    <span className={`status-badge ${route.isActive ? 'success' : 'secondary'}`}>
                      {route.isActive ? <FaCheckCircle /> : <FaExclamationCircle />}
                      {route.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>

                <div className="route-title">
                  <h3>{route.name}</h3>
                  <p>{route.area}</p>
                </div>

                {getCategoryBadge(route.category)}

                <div className="route-details">
                  <div className="detail-item">
                    <FaRoad className="detail-icon" />
                    <div>
                      <span className="detail-label">Length</span>
                      <span className="detail-value">{route.length || 'N/A'}</span>
                    </div>
                  </div>
                  <div className="detail-item">
                    <FaClock className="detail-icon" />
                    <div>
                      <span className="detail-label">Duration</span>
                      <span className="detail-value">{route.duration || 'N/A'}</span>
                    </div>
                  </div>
                  <div className="detail-item">
                    <FaMapPin className="detail-icon" />
                    <div>
                      <span className="detail-label">Stops</span>
                      <span className="detail-value">{route.stops || 0}</span>
                    </div>
                  </div>
                  <div className="detail-item">
                    <FaRupeeSign className="detail-icon" />
                    <div>
                      <span className="detail-label">Price</span>
                      <span className="detail-value">₹{route.price?.toLocaleString() || 0}</span>
                    </div>
                  </div>
                </div>

                {route.villages && route.villages.length > 0 && (
                  <div className="route-villages">
                    <span className="villages-label">Villages:</span>
                    <div className="villages-list">
                      {route.villages.slice(0, 3).map((village, idx) => (
                        <span key={idx} className="village-tag">{village}</span>
                      ))}
                      {route.villages.length > 3 && (
                        <span className="village-tag more">+{route.villages.length - 3}</span>
                      )}
                    </div>
                  </div>
                )}

                {route.peakHours && route.peakHours.length > 0 && (
                  <div className="route-peak-hours">
                    <FaClock className="peak-icon" />
                    <span>{route.peakHours[0]}</span>
                    {route.peakHours.length > 1 && <span className="more">+{route.peakHours.length - 1}</span>}
                  </div>
                )}

                                <div className="route-footer">
                  <button 
                    className="action-btn view"
                    onClick={() => openDetailsModal(route)}
                  >
                    <FaEye /> Details
                  </button>
                  <button 
                    className="action-btn edit"
                    onClick={() => openEditModal(route)}
                  >
                    <FaEdit /> Edit
                  </button>
                  <button 
                    className="action-btn delete"
                    onClick={() => openDeleteModal(route)}
                  >
                    <FaTrash /> Delete
                  </button>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="no-results">
              <FaRoute className="no-results-icon" />
              <h3>No routes found</h3>
              <p>Try adjusting your search or add a new route</p>
            </div>
          )}
        </div>
      )}

      {/* Add Route Modal */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-content large" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add New Route</h2>
              <button className="close-btn" onClick={() => setShowAddModal(false)}>
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleAddRoute} className="modal-form">
              <div className="form-section">
                <h3>Basic Information</h3>
                <div className="form-group">
                  <label>Route Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="e.g., Agrippalli Town Circle"
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Category *</label>
                    <select name="category" value={formData.category} onChange={handleInputChange} required>
                      {categories.map(cat => (
                        <option key={cat.value} value={cat.value}>
                          {cat.icon} {cat.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Area *</label>
                    <input
                      type="text"
                      name="area"
                      value={formData.area}
                      onChange={handleInputChange}
                      placeholder="e.g., Agrippalli Town Center"
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Status</label>
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      name="isActive"
                      checked={formData.isActive}
                      onChange={handleInputChange}
                    />
                    <span>Active Route</span>
                  </label>
                </div>
              </div>

              <div className="form-section">
                <h3>Route Details</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label>Length</label>
                    <input
                      type="text"
                      name="length"
                      value={formData.length}
                      onChange={handleInputChange}
                      placeholder="e.g., 15 km"
                    />
                  </div>
                  <div className="form-group">
                    <label>Duration</label>
                    <input
                      type="text"
                      name="duration"
                      value={formData.duration}
                      onChange={handleInputChange}
                      placeholder="e.g., 1.5 hours"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Number of Stops</label>
                    <input
                      type="number"
                      name="stops"
                      value={formData.stops}
                      onChange={handleInputChange}
                      placeholder="e.g., 12"
                      min="0"
                    />
                  </div>
                  <div className="form-group">
                    <label>Impressions</label>
                    <input
                      type="text"
                      name="impressions"
                      value={formData.impressions}
                      onChange={handleInputChange}
                      placeholder="e.g., 5K-8K"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Price per Day (₹)</label>
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleInputChange}
                    placeholder="e.g., 899"
                    min="0"
                  />
                </div>
              </div>

              <div className="form-section">
                <h3>Villages Covered</h3>
                <div className="tags-input-group">
                  <div className="tags-input">
                    <input
                      type="text"
                      value={formData.villageInput}
                      onChange={(e) => setFormData(prev => ({ ...prev, villageInput: e.target.value }))}
                      placeholder="Enter village name"
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddVillage())}
                    />
                    <button type="button" className="add-tag-btn" onClick={handleAddVillage}>
                      <FaPlus /> Add
                    </button>
                  </div>
                  <div className="tags-list">
                    {formData.villages.map((village, index) => (
                      <span key={index} className="tag">
                        {village}
                        <button type="button" onClick={() => handleRemoveVillage(index)}>
                          <FaTimes />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3>Peak Hours</h3>
                <div className="tags-input-group">
                  <div className="tags-input">
                    <input
                      type="text"
                      value={formData.peakHourInput}
                      onChange={(e) => setFormData(prev => ({ ...prev, peakHourInput: e.target.value }))}
                      placeholder="e.g., 8 AM - 11 AM"
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddPeakHour())}
                    />
                    <button type="button" className="add-tag-btn" onClick={handleAddPeakHour}>
                      <FaPlus /> Add
                    </button>
                  </div>
                  <div className="tags-list">
                    {formData.peakHours.map((hour, index) => (
                      <span key={index} className="tag">
                        {hour}
                        <button type="button" onClick={() => handleRemovePeakHour(index)}>
                          <FaTimes />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3>Landmarks</h3>
                <div className="tags-input-group">
                  <div className="tags-input">
                    <input
                      type="text"
                      value={formData.landmarkInput}
                      onChange={(e) => setFormData(prev => ({ ...prev, landmarkInput: e.target.value }))}
                      placeholder="Enter landmark"
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddLandmark())}
                    />
                    <button type="button" className="add-tag-btn" onClick={handleAddLandmark}>
                      <FaPlus /> Add
                    </button>
                  </div>
                  <div className="tags-list">
                    {formData.landmarks.map((landmark, index) => (
                      <span key={index} className="tag">
                        {landmark}
                        <button type="button" onClick={() => handleRemoveLandmark(index)}>
                          <FaTimes />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3>Coverage Information</h3>
                <div className="tags-input-group">
                  <div className="tags-input">
                    <input
                      type="text"
                      value={formData.coverageInput}
                      onChange={(e) => setFormData(prev => ({ ...prev, coverageInput: e.target.value }))}
                      placeholder="e.g., Monday, Wednesday, Friday"
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddCoverage())}
                    />
                    <button type="button" className="add-tag-btn" onClick={handleAddCoverage}>
                      <FaPlus /> Add
                    </button>
                  </div>
                  <div className="tags-list">
                    {formData.coverage.map((item, index) => (
                      <span key={index} className="tag">
                        {item}
                        <button type="button" onClick={() => handleRemoveCoverage(index)}>
                          <FaTimes />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="modal-actions">
                <button type="button" className="cancel-btn" onClick={() => setShowAddModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="submit-btn">
                  <FaSave /> Add Route
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Route Modal */}
      {showEditModal && (
        <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
          <div className="modal-content large" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Edit Route</h2>
              <button className="close-btn" onClick={() => setShowEditModal(false)}>
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleEditRoute} className="modal-form">
              {/* Same form fields as Add Route */}
              <div className="form-section">
                <h3>Basic Information</h3>
                <div className="form-group">
                  <label>Route Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="e.g., Agrippalli Town Circle"
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Category *</label>
                    <select name="category" value={formData.category} onChange={handleInputChange} required>
                      {categories.map(cat => (
                        <option key={cat.value} value={cat.value}>
                          {cat.icon} {cat.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Area *</label>
                    <input
                      type="text"
                      name="area"
                      value={formData.area}
                      onChange={handleInputChange}
                      placeholder="e.g., Agrippalli Town Center"
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Status</label>
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      name="isActive"
                      checked={formData.isActive}
                      onChange={handleInputChange}
                    />
                    <span>Active Route</span>
                  </label>
                </div>
              </div>

              <div className="form-section">
                <h3>Route Details</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label>Length</label>
                    <input
                      type="text"
                      name="length"
                      value={formData.length}
                      onChange={handleInputChange}
                      placeholder="e.g., 15 km"
                    />
                  </div>
                  <div className="form-group">
                    <label>Duration</label>
                    <input
                      type="text"
                      name="duration"
                      value={formData.duration}
                      onChange={handleInputChange}
                      placeholder="e.g., 1.5 hours"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Number of Stops</label>
                    <input
                      type="number"
                      name="stops"
                      value={formData.stops}
                      onChange={handleInputChange}
                      placeholder="e.g., 12"
                      min="0"
                    />
                  </div>
                  <div className="form-group">
                    <label>Impressions</label>
                    <input
                      type="text"
                      name="impressions"
                      value={formData.impressions}
                      onChange={handleInputChange}
                      placeholder="e.g., 5K-8K"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Price per Day (₹)</label>
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleInputChange}
                    placeholder="e.g., 899"
                    min="0"
                  />
                </div>
              </div>

              <div className="form-section">
                <h3>Villages Covered</h3>
                <div className="tags-input-group">
                  <div className="tags-input">
                    <input
                      type="text"
                      value={formData.villageInput}
                      onChange={(e) => setFormData(prev => ({ ...prev, villageInput: e.target.value }))}
                      placeholder="Enter village name"
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddVillage())}
                    />
                    <button type="button" className="add-tag-btn" onClick={handleAddVillage}>
                      <FaPlus /> Add
                    </button>
                  </div>
                  <div className="tags-list">
                    {formData.villages.map((village, index) => (
                      <span key={index} className="tag">
                        {village}
                        <button type="button" onClick={() => handleRemoveVillage(index)}>
                          <FaTimes />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3>Peak Hours</h3>
                <div className="tags-input-group">
                  <div className="tags-input">
                    <input
                      type="text"
                      value={formData.peakHourInput}
                      onChange={(e) => setFormData(prev => ({ ...prev, peakHourInput: e.target.value }))}
                      placeholder="e.g., 8 AM - 11 AM"
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddPeakHour())}
                    />
                    <button type="button" className="add-tag-btn" onClick={handleAddPeakHour}>
                      <FaPlus /> Add
                    </button>
                  </div>
                  <div className="tags-list">
                    {formData.peakHours.map((hour, index) => (
                      <span key={index} className="tag">
                        {hour}
                        <button type="button" onClick={() => handleRemovePeakHour(index)}>
                          <FaTimes />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3>Landmarks</h3>
                <div className="tags-input-group">
                  <div className="tags-input">
                    <input
                      type="text"
                      value={formData.landmarkInput}
                      onChange={(e) => setFormData(prev => ({ ...prev, landmarkInput: e.target.value }))}
                      placeholder="Enter landmark"
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddLandmark())}
                    />
                    <button type="button" className="add-tag-btn" onClick={handleAddLandmark}>
                      <FaPlus /> Add
                    </button>
                  </div>
                  <div className="tags-list">
                    {formData.landmarks.map((landmark, index) => (
                      <span key={index} className="tag">
                        {landmark}
                        <button type="button" onClick={() => handleRemoveLandmark(index)}>
                          <FaTimes />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3>Coverage Information</h3>
                <div className="tags-input-group">
                  <div className="tags-input">
                    <input
                      type="text"
                      value={formData.coverageInput}
                      onChange={(e) => setFormData(prev => ({ ...prev, coverageInput: e.target.value }))}
                      placeholder="e.g., Monday, Wednesday, Friday"
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddCoverage())}
                    />
                    <button type="button" className="add-tag-btn" onClick={handleAddCoverage}>
                      <FaPlus /> Add
                    </button>
                  </div>
                  <div className="tags-list">
                    {formData.coverage.map((item, index) => (
                      <span key={index} className="tag">
                        {item}
                        <button type="button" onClick={() => handleRemoveCoverage(index)}>
                          <FaTimes />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="modal-actions">
                <button type="button" className="cancel-btn" onClick={() => setShowEditModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="submit-btn">
                  <FaSave /> Update Route
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Route Details Modal */}
      {showDetailsModal && selectedRoute && (
        <div className="modal-overlay" onClick={() => setShowDetailsModal(false)}>
          <div className="modal-content large" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Route Details</h2>
              <button className="close-btn" onClick={() => setShowDetailsModal(false)}>
                <FaTimes />
              </button>
            </div>

            <div className="route-detail-content">
              <div className="detail-header">
                <div className="detail-title">
                  <span className="detail-category-badge">{getCategoryBadge(selectedRoute.category)}</span>
                  <h3>{selectedRoute.name}</h3>
                  <p className="detail-area">{selectedRoute.area}</p>
                </div>
                <span className={`status-badge ${selectedRoute.isActive ? 'success' : 'secondary'}`}>
                  {selectedRoute.isActive ? <FaCheckCircle /> : <FaExclamationCircle />}
                  {selectedRoute.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>

              <div className="detail-section">
                <h3>Route Information</h3>
                <div className="info-grid">
                  <div className="info-item">
                    <span className="label">Length:</span>
                    <span className="value">{selectedRoute.length || 'N/A'}</span>
                  </div>
                  <div className="info-item">
                    <span className="label">Duration:</span>
                    <span className="value">{selectedRoute.duration || 'N/A'}</span>
                  </div>
                  <div className="info-item">
                    <span className="label">Stops:</span>
                    <span className="value">{selectedRoute.stops || 0}</span>
                  </div>
                  <div className="info-item">
                    <span className="label">Impressions:</span>
                    <span className="value">{selectedRoute.impressions || 'N/A'}</span>
                  </div>
                  <div className="info-item">
                    <span className="label">Price:</span>
                    <span className="value">₹{selectedRoute.price?.toLocaleString() || 0}/day</span>
                  </div>
                </div>
              </div>

              {selectedRoute.villages && selectedRoute.villages.length > 0 && (
                <div className="detail-section">
                  <h3>Villages Covered</h3>
                  <div className="villages-grid">
                    {selectedRoute.villages.map((village, index) => (
                      <span key={index} className="village-badge">{village}</span>
                    ))}
                  </div>
                </div>
              )}

              {selectedRoute.peakHours && selectedRoute.peakHours.length > 0 && (
                <div className="detail-section">
                  <h3>Peak Hours</h3>
                  <div className="peak-hours-list">
                    {selectedRoute.peakHours.map((hour, index) => (
                      <div key={index} className="peak-hour-item">
                        <FaClock /> {hour}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedRoute.landmarks && selectedRoute.landmarks.length > 0 && (
                <div className="detail-section">
                  <h3>Landmarks</h3>
                  <div className="landmarks-list">
                    {selectedRoute.landmarks.map((landmark, index) => (
                      <span key={index} className="landmark-badge">{landmark}</span>
                    ))}
                  </div>
                </div>
              )}

              {selectedRoute.coverage && selectedRoute.coverage.length > 0 && (
                <div className="detail-section">
                  <h3>Coverage</h3>
                  <div className="coverage-list">
                    {selectedRoute.coverage.map((item, index) => (
                      <span key={index} className="coverage-badge">{item}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="modal-actions">
              <button className="edit-btn" onClick={() => {
                setShowDetailsModal(false);
                openEditModal(selectedRoute);
              }}>
                <FaEdit /> Edit Route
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
            <h2>Delete Route</h2>
            <p>Are you sure you want to delete route <strong>{selectedRoute?.name}</strong>?</p>
            <p className="warning-text">This action cannot be undone. All associated campaign data may be affected.</p>
            
            <div className="modal-actions">
              <button className="cancel-btn" onClick={() => setShowDeleteModal(false)}>
                Cancel
              </button>
              <button className="delete-btn" onClick={handleDeleteRoute}>
                Delete Route
              </button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default AdminRoutes;