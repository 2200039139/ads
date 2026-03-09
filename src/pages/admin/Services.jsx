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
  FaSpinner,
  FaTimes,
  FaSave,
  FaImage,
  FaRuler,
  FaClock,
  FaRupeeSign,
  FaTag,
  FaToggleOn,
  FaToggleOff,
  FaStar
} from 'react-icons/fa';
import api from '../../services/api';
import '../admincss/Services.css';

const AdminServices = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedService, setSelectedService] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    category: 'full-wrap',
    shortDescription: '',
    description: '',
    features: [],
    featureInput: '',
    dimensions: '',
    material: '',
    visibility: 'High',
    minDuration: '',
    pricing: {
      daily: 0,
      weekly: 0,
      monthly: 0,
      quarterly: 0
    },
    images: [],
    icon: '📢',
    isActive: true,
    popular: false,
    order: 0
  });

  const categories = [
    { id: 'full-wrap', name: 'Full Body Wrap', icon: '🔄' },
    { id: 'side-panel', name: 'Side Panel', icon: '📋' },
    { id: 'back-panel', name: 'Back Panel', icon: '⬅️' },
    { id: 'rooftop', name: 'Roof-Top', icon: '⬆️' },
    { id: 'interior', name: 'Interior', icon: '🪑' },
    { id: 'combo', name: 'Combo Packages', icon: '📦' }
  ];

  const visibilityOptions = ['Low', 'Medium', 'High', 'Very High'];

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    setLoading(true);
    try {
      const response = await api.get('/services');
      setServices(response.data.services || []);
    } catch (error) {
      console.error('Error fetching services:', error);
      toast.error('Failed to fetch services');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: type === 'number' ? parseFloat(value) || 0 : value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : 
                type === 'number' ? parseFloat(value) || 0 : value
      }));
    }
  };

  const handleAddFeature = () => {
    if (formData.featureInput.trim()) {
      setFormData(prev => ({
        ...prev,
        features: [...prev.features, prev.featureInput.trim()],
        featureInput: ''
      }));
    }
  };

  const handleRemoveFeature = (index) => {
    setFormData(prev => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== index)
    }));
  };

  const handleImageAdd = () => {
    // In a real app, you'd have image upload functionality
    const imageName = prompt('Enter image filename (e.g., service-1.jpg):');
    if (imageName) {
      setFormData(prev => ({
        ...prev,
        images: [...prev.images, imageName]
      }));
    }
  };

  const handleImageRemove = (index) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const resetForm = () => {
    setFormData({
      name: '',
      category: 'full-wrap',
      shortDescription: '',
      description: '',
      features: [],
      featureInput: '',
      dimensions: '',
      material: '',
      visibility: 'High',
      minDuration: '',
      pricing: {
        daily: 0,
        weekly: 0,
        monthly: 0,
        quarterly: 0
      },
      images: [],
      icon: '📢',
      isActive: true,
      popular: false,
      order: 0
    });
  };

  const handleAddService = async (e) => {
    e.preventDefault();
    
    try {
      const response = await api.post('/services', formData);
      toast.success('Service added successfully');
      setShowAddModal(false);
      resetForm();
      fetchServices();
    } catch (error) {
      console.error('Error adding service:', error);
      toast.error(error.response?.data?.message || 'Failed to add service');
    }
  };

  const handleEditService = async (e) => {
    e.preventDefault();
    
    try {
      const response = await api.put(`/services/${selectedService._id}`, formData);
      toast.success('Service updated successfully');
      setShowEditModal(false);
      setSelectedService(null);
      resetForm();
      fetchServices();
    } catch (error) {
      console.error('Error updating service:', error);
      toast.error(error.response?.data?.message || 'Failed to update service');
    }
  };

  const handleDeleteService = async () => {
    try {
      await api.delete(`/services/${selectedService._id}`);
      toast.success('Service deleted successfully');
      setShowDeleteModal(false);
      setSelectedService(null);
      fetchServices();
    } catch (error) {
      console.error('Error deleting service:', error);
      toast.error(error.response?.data?.message || 'Failed to delete service');
    }
  };

  const handleToggleStatus = async (service) => {
    try {
      await api.patch(`/services/${service._id}/toggle-status`);
      toast.success(`Service ${service.isActive ? 'deactivated' : 'activated'} successfully`);
      fetchServices();
    } catch (error) {
      console.error('Error toggling status:', error);
      toast.error('Failed to update service status');
    }
  };

  const openEditModal = (service) => {
    setSelectedService(service);
    setFormData({
      name: service.name || '',
      category: service.category || 'full-wrap',
      shortDescription: service.shortDescription || '',
      description: service.description || '',
      features: service.features || [],
      featureInput: '',
      dimensions: service.dimensions || '',
      material: service.material || '',
      visibility: service.visibility || 'High',
      minDuration: service.minDuration || '',
      pricing: {
        daily: service.pricing?.daily || 0,
        weekly: service.pricing?.weekly || 0,
        monthly: service.pricing?.monthly || 0,
        quarterly: service.pricing?.quarterly || 0
      },
      images: service.images || [],
      icon: service.icon || '📢',
      isActive: service.isActive !== undefined ? service.isActive : true,
      popular: service.popular || false,
      order: service.order || 0
    });
    setShowEditModal(true);
  };

  const openViewModal = (service) => {
    setSelectedService(service);
    setShowViewModal(true);
  };

  const openDeleteModal = (service) => {
    setSelectedService(service);
    setShowDeleteModal(true);
  };

  const filteredServices = services.filter(service => {
    const matchesSearch = 
      service.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      service.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      service.category?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = categoryFilter === 'all' || service.category === categoryFilter;
    
    return matchesSearch && matchesCategory;
  });

  const getCategoryIcon = (category) => {
    const cat = categories.find(c => c.id === category);
    return cat?.icon || '📌';
  };

  const exportToCSV = () => {
    const headers = ['Name', 'Category', 'Description', 'Daily Price', 'Weekly Price', 'Monthly Price', 'Status', 'Popular'];
    const csvData = filteredServices.map(s => [
      s.name,
      s.category,
      s.shortDescription,
      s.pricing?.daily || 0,
      s.pricing?.weekly || 0,
      s.pricing?.monthly || 0,
      s.isActive ? 'Active' : 'Inactive',
      s.popular ? 'Yes' : 'No'
    ]);

    const csv = [headers, ...csvData].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `services_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  return (
    <motion.div 
      className="admin-page services-page"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div className="page-header">
        <div>
          <h1>Services Management</h1>
          <p>Manage advertising services and packages</p>
        </div>
        <div className="header-actions">
          <button className="export-btn" onClick={exportToCSV}>
            <FaDownload /> Export CSV
          </button>
          <button className="add-btn" onClick={() => {
            resetForm();
            setShowAddModal(true);
          }}>
            <FaPlus /> Add Service
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e6f0ff', color: '#2563eb' }}>
            <FaTag />
          </div>
          <div className="stat-content">
            <h3>Total Services</h3>
            <div className="stat-value">{services.length}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e6f7e6', color: '#10b981' }}>
            <FaToggleOn />
          </div>
          <div className="stat-content">
            <h3>Active</h3>
            <div className="stat-value">{services.filter(s => s.isActive).length}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fef3c7', color: '#f59e0b' }}>
            <FaStar />
          </div>
          <div className="stat-content">
            <h3>Popular</h3>
            <div className="stat-value">{services.filter(s => s.popular).length}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fee2e2', color: '#ef4444' }}>
            <FaToggleOff />
          </div>
          <div className="stat-content">
            <h3>Inactive</h3>
            <div className="stat-value">{services.filter(s => !s.isActive).length}</div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-section">
        <div className="search-box">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search by name or description..."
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
              <option key={cat.id} value={cat.id}>{cat.icon} {cat.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="loading-container">
          <FaSpinner className="spinner" />
          <p>Loading services...</p>
        </div>
      )}

      {/* Services Grid */}
      {!loading && (
        <div className="services-grid">
          {filteredServices.length > 0 ? (
            filteredServices.map((service) => (
              <motion.div 
                key={service._id}
                className="service-card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className="service-header">
                  <div className="service-icon-large">
                    {service.icon || getCategoryIcon(service.category)}
                  </div>
                  <div className="service-status">
                    {service.popular && <span className="popular-badge">Popular</span>}
                    <span className={`status-badge ${service.isActive ? 'success' : 'secondary'}`}>
                      {service.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>

                <div className="service-title">
                  <h3>{service.name}</h3>
                  <p className="service-category">
                    {categories.find(c => c.id === service.category)?.name || service.category}
                  </p>
                </div>

                <p className="service-description-short">{service.shortDescription}</p>

                <div className="service-specs">
                  <div className="spec-item">
                    <FaRuler />
                    <span>{service.dimensions}</span>
                  </div>
                  <div className="spec-item">
                    <FaClock />
                    <span>Min. {service.minDuration}</span>
                  </div>
                </div>

                <div className="service-pricing">
                  <div className="price-item">
                    <span className="price-label">Daily</span>
                    <span className="price-value">₹{service.pricing?.daily?.toLocaleString()}</span>
                  </div>
                  <div className="price-item">
                    <span className="price-label">Monthly</span>
                    <span className="price-value highlight">₹{service.pricing?.monthly?.toLocaleString()}</span>
                  </div>
                </div>

                <div className="service-features-preview">
                  {service.features?.slice(0, 2).map((feature, idx) => (
                    <span key={idx} className="feature-tag">{feature.substring(0, 20)}...</span>
                  ))}
                  {service.features?.length > 2 && (
                    <span className="feature-tag">+{service.features.length - 2}</span>
                  )}
                </div>

                <div className="service-footer">
                  <button 
                    className="action-btn view"
                    onClick={() => openViewModal(service)}
                  >
                    <FaEye /> View
                  </button>
                  <button 
                    className="action-btn edit"
                    onClick={() => openEditModal(service)}
                  >
                    <FaEdit /> Edit
                  </button>
                  <button 
                    className="action-btn toggle"
                    onClick={() => handleToggleStatus(service)}
                  >
                    {service.isActive ? <FaToggleOn /> : <FaToggleOff />}
                  </button>
                  <button 
                    className="action-btn delete"
                    onClick={() => openDeleteModal(service)}
                  >
                    <FaTrash /> Delete
                  </button>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="no-results">
              <FaSearch className="no-results-icon" />
              <h3>No services found</h3>
              <p>Try adjusting your search or add a new service</p>
            </div>
          )}
        </div>
      )}

      {/* Add Service Modal */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-content large" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add New Service</h2>
              <button className="close-btn" onClick={() => setShowAddModal(false)}>
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleAddService} className="modal-form">
              <div className="form-section">
                <h3>Basic Information</h3>
                
                <div className="form-row">
                  <div className="form-group">
                    <label>Service Name *</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="e.g., Full Body Wrap"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Category *</label>
                    <select name="category" value={formData.category} onChange={handleInputChange} required>
                      {categories.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.icon} {cat.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label>Icon (Emoji)</label>
                  <input
                    type="text"
                    name="icon"
                    value={formData.icon}
                    onChange={handleInputChange}
                    placeholder="e.g., 🚛"
                  />
                </div>

                <div className="form-group">
                  <label>Short Description *</label>
                  <input
                    type="text"
                    name="shortDescription"
                    value={formData.shortDescription}
                    onChange={handleInputChange}
                    placeholder="Brief description (max 200 chars)"
                    maxLength="200"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Full Description *</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows="4"
                    placeholder="Detailed description of the service"
                    required
                  />
                </div>
              </div>

              <div className="form-section">
                <h3>Features</h3>
                <div className="tags-input-group">
                  <div className="tags-input">
                    <input
                      type="text"
                      value={formData.featureInput}
                      onChange={(e) => setFormData(prev => ({ ...prev, featureInput: e.target.value }))}
                      placeholder="Enter feature"
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddFeature())}
                    />
                    <button type="button" className="add-tag-btn" onClick={handleAddFeature}>
                      <FaPlus /> Add
                    </button>
                  </div>
                  <div className="tags-list">
                    {formData.features.map((feature, index) => (
                      <span key={index} className="tag">
                        {feature}
                        <button type="button" onClick={() => handleRemoveFeature(index)}>
                          <FaTimes />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3>Specifications</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label>Dimensions *</label>
                    <input
                      type="text"
                      name="dimensions"
                      value={formData.dimensions}
                      onChange={handleInputChange}
                      placeholder="e.g., 48&quot; x 36&quot;"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Material *</label>
                    <input
                      type="text"
                      name="material"
                      value={formData.material}
                      onChange={handleInputChange}
                      placeholder="e.g., Premium vinyl"
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Visibility</label>
                    <select name="visibility" value={formData.visibility} onChange={handleInputChange}>
                      {visibilityOptions.map(opt => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Minimum Duration</label>
                    <input
                      type="text"
                      name="minDuration"
                      value={formData.minDuration}
                      onChange={handleInputChange}
                      placeholder="e.g., 7 days"
                    />
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3>Pricing (₹)</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label>Daily</label>
                    <input
                      type="number"
                      name="pricing.daily"
                      value={formData.pricing.daily}
                      onChange={handleInputChange}
                      min="0"
                    />
                  </div>
                  <div className="form-group">
                    <label>Weekly</label>
                    <input
                      type="number"
                      name="pricing.weekly"
                      value={formData.pricing.weekly}
                      onChange={handleInputChange}
                      min="0"
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Monthly</label>
                    <input
                      type="number"
                      name="pricing.monthly"
                      value={formData.pricing.monthly}
                      onChange={handleInputChange}
                      min="0"
                    />
                  </div>
                  <div className="form-group">
                    <label>Quarterly</label>
                    <input
                      type="number"
                      name="pricing.quarterly"
                      value={formData.pricing.quarterly}
                      onChange={handleInputChange}
                      min="0"
                    />
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3>Images</h3>
                <div className="images-list">
                  {formData.images.map((image, index) => (
                    <div key={index} className="image-tag">
                      <FaImage /> {image}
                      <button type="button" onClick={() => handleImageRemove(index)}>
                        <FaTimes />
                      </button>
                    </div>
                  ))}
                  <button type="button" className="add-image-btn" onClick={handleImageAdd}>
                    <FaPlus /> Add Image
                  </button>
                </div>
              </div>

              <div className="form-section">
                <h3>Settings</h3>
                <div className="checkbox-group">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      name="isActive"
                      checked={formData.isActive}
                      onChange={handleInputChange}
                    />
                    <span>Active (visible to users)</span>
                  </label>
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      name="popular"
                      checked={formData.popular}
                      onChange={handleInputChange}
                    />
                    <span>Mark as Popular</span>
                  </label>
                </div>
                <div className="form-group">
                  <label>Display Order</label>
                  <input
                    type="number"
                    name="order"
                    value={formData.order}
                    onChange={handleInputChange}
                    min="0"
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button type="button" className="cancel-btn" onClick={() => setShowAddModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="submit-btn">
                  <FaSave /> Add Service
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Service Modal */}
      {showEditModal && (
        <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
          <div className="modal-content large" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Edit Service</h2>
              <button className="close-btn" onClick={() => setShowEditModal(false)}>
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleEditService} className="modal-form">
              {/* Same form fields as Add Modal */}
              <div className="form-section">
                <h3>Basic Information</h3>
                
                <div className="form-row">
                  <div className="form-group">
                    <label>Service Name *</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="e.g., Full Body Wrap"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Category *</label>
                    <select name="category" value={formData.category} onChange={handleInputChange} required>
                      {categories.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.icon} {cat.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label>Icon (Emoji)</label>
                  <input
                    type="text"
                    name="icon"
                    value={formData.icon}
                    onChange={handleInputChange}
                    placeholder="e.g., 🚛"
                  />
                </div>

                <div className="form-group">
                  <label>Short Description *</label>
                  <input
                    type="text"
                    name="shortDescription"
                    value={formData.shortDescription}
                    onChange={handleInputChange}
                    placeholder="Brief description (max 200 chars)"
                    maxLength="200"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Full Description *</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows="4"
                    placeholder="Detailed description of the service"
                    required
                  />
                </div>
              </div>

              <div className="form-section">
                <h3>Features</h3>
                <div className="tags-input-group">
                  <div className="tags-input">
                    <input
                      type="text"
                      value={formData.featureInput}
                      onChange={(e) => setFormData(prev => ({ ...prev, featureInput: e.target.value }))}
                      placeholder="Enter feature"
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddFeature())}
                    />
                    <button type="button" className="add-tag-btn" onClick={handleAddFeature}>
                      <FaPlus /> Add
                    </button>
                  </div>
                  <div className="tags-list">
                    {formData.features.map((feature, index) => (
                      <span key={index} className="tag">
                        {feature}
                        <button type="button" onClick={() => handleRemoveFeature(index)}>
                          <FaTimes />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3>Specifications</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label>Dimensions *</label>
                    <input
                      type="text"
                      name="dimensions"
                      value={formData.dimensions}
                      onChange={handleInputChange}
                      placeholder="e.g., 48&quot; x 36&quot;"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Material *</label>
                    <input
                      type="text"
                      name="material"
                      value={formData.material}
                      onChange={handleInputChange}
                      placeholder="e.g., Premium vinyl"
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Visibility</label>
                    <select name="visibility" value={formData.visibility} onChange={handleInputChange}>
                      {visibilityOptions.map(opt => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Minimum Duration</label>
                    <input
                      type="text"
                      name="minDuration"
                      value={formData.minDuration}
                      onChange={handleInputChange}
                      placeholder="e.g., 7 days"
                    />
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3>Pricing (₹)</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label>Daily</label>
                    <input
                      type="number"
                      name="pricing.daily"
                      value={formData.pricing.daily}
                      onChange={handleInputChange}
                      min="0"
                    />
                  </div>
                  <div className="form-group">
                    <label>Weekly</label>
                    <input
                      type="number"
                      name="pricing.weekly"
                      value={formData.pricing.weekly}
                      onChange={handleInputChange}
                      min="0"
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Monthly</label>
                    <input
                      type="number"
                      name="pricing.monthly"
                      value={formData.pricing.monthly}
                      onChange={handleInputChange}
                      min="0"
                    />
                  </div>
                  <div className="form-group">
                    <label>Quarterly</label>
                    <input
                      type="number"
                      name="pricing.quarterly"
                      value={formData.pricing.quarterly}
                      onChange={handleInputChange}
                      min="0"
                    />
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3>Images</h3>
                <div className="images-list">
                  {formData.images.map((image, index) => (
                    <div key={index} className="image-tag">
                      <FaImage /> {image}
                      <button type="button" onClick={() => handleImageRemove(index)}>
                        <FaTimes />
                      </button>
                    </div>
                  ))}
                  <button type="button" className="add-image-btn" onClick={handleImageAdd}>
                    <FaPlus /> Add Image
                  </button>
                </div>
              </div>

              <div className="form-section">
                <h3>Settings</h3>
                <div className="checkbox-group">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      name="isActive"
                      checked={formData.isActive}
                      onChange={handleInputChange}
                    />
                    <span>Active (visible to users)</span>
                  </label>
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      name="popular"
                      checked={formData.popular}
                      onChange={handleInputChange}
                    />
                    <span>Mark as Popular</span>
                  </label>
                </div>
                <div className="form-group">
                  <label>Display Order</label>
                  <input
                    type="number"
                    name="order"
                    value={formData.order}
                    onChange={handleInputChange}
                    min="0"
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button type="button" className="cancel-btn" onClick={() => setShowEditModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="submit-btn">
                  <FaSave /> Update Service
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Service Modal */}
      {showViewModal && selectedService && (
        <div className="modal-overlay" onClick={() => setShowViewModal(false)}>
          <div className="modal-content large" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Service Details</h2>
              <button className="close-btn" onClick={() => setShowViewModal(false)}>
                <FaTimes />
              </button>
            </div>

            <div className="service-detail-content">
              <div className="detail-header">
                <div className="service-icon-large">
                  {selectedService.icon || getCategoryIcon(selectedService.category)}
                </div>
                <div>
                  <h3>{selectedService.name}</h3>
                  <p className="service-category">
                    {categories.find(c => c.id === selectedService.category)?.name || selectedService.category}
                  </p>
                </div>
                <div className="status-badges">
                  {selectedService.popular && <span className="popular-badge-large">Popular</span>}
                  <span className={`status-badge-large ${selectedService.isActive ? 'success' : 'secondary'}`}>
                    {selectedService.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>

              <div className="detail-section">
                <h3>Description</h3>
                <p className="full-description">{selectedService.description}</p>
              </div>

              <div className="detail-section">
                <h3>Short Description</h3>
                <p className="short-description">{selectedService.shortDescription}</p>
              </div>

              <div className="detail-section">
                <h3>Features</h3>
                <div className="features-list">
                  {selectedService.features?.map((feature, index) => (
                    <div key={index} className="feature-item">
                      ✓ {feature}
                    </div>
                  ))}
                </div>
              </div>

              <div className="detail-section">
                <h3>Specifications</h3>
                <div className="specs-grid">
                  <div className="spec-item">
                    <span className="spec-label">Dimensions</span>
                    <span className="spec-value">{selectedService.dimensions}</span>
                  </div>
                  <div className="spec-item">
                    <span className="spec-label">Material</span>
                    <span className="spec-value">{selectedService.material}</span>
                  </div>
                  <div className="spec-item">
                    <span className="spec-label">Visibility</span>
                    <span className="spec-value">{selectedService.visibility}</span>
                  </div>
                  <div className="spec-item">
                    <span className="spec-label">Min Duration</span>
                    <span className="spec-value">{selectedService.minDuration}</span>
                  </div>
                </div>
              </div>

              <div className="detail-section">
                <h3>Pricing</h3>
                <div className="pricing-grid">
                  <div className="price-card">
                    <span className="price-label">Daily</span>
                    <span className="price-amount">₹{selectedService.pricing?.daily?.toLocaleString()}</span>
                  </div>
                  <div className="price-card">
                    <span className="price-label">Weekly</span>
                    <span className="price-amount">₹{selectedService.pricing?.weekly?.toLocaleString()}</span>
                  </div>
                  <div className="price-card">
                    <span className="price-label">Monthly</span>
                    <span className="price-amount">₹{selectedService.pricing?.monthly?.toLocaleString()}</span>
                  </div>
                  <div className="price-card">
                    <span className="price-label">Quarterly</span>
                    <span className="price-amount">₹{selectedService.pricing?.quarterly?.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {selectedService.images?.length > 0 && (
                <div className="detail-section">
                  <h3>Images</h3>
                  <div className="images-grid">
                    {selectedService.images.map((image, index) => (
                      <div key={index} className="image-item">
                        <FaImage /> {image}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="detail-section">
                <h3>Metadata</h3>
                <div className="metadata-grid">
                  <div className="metadata-item">
                    <span className="label">Service ID</span>
                    <span className="value">{selectedService._id}</span>
                  </div>
                  <div className="metadata-item">
                    <span className="label">Display Order</span>
                    <span className="value">{selectedService.order || 0}</span>
                  </div>
                  <div className="metadata-item">
                    <span className="label">Created</span>
                    <span className="value">{new Date(selectedService.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className="metadata-item">
                    <span className="label">Last Updated</span>
                    <span className="value">{new Date(selectedService.updatedAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="modal-actions">
              <button className="edit-btn" onClick={() => {
                setShowViewModal(false);
                openEditModal(selectedService);
              }}>
                <FaEdit /> Edit Service
              </button>
              <button className="close-btn" onClick={() => setShowViewModal(false)}>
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
            <h2>Delete Service</h2>
            <p>Are you sure you want to delete <strong>{selectedService?.name}</strong>?</p>
            <p className="warning-text">This action cannot be undone. The service will be permanently removed.</p>
            
            <div className="modal-actions">
              <button className="cancel-btn" onClick={() => setShowDeleteModal(false)}>
                Cancel
              </button>
              <button className="delete-btn" onClick={handleDeleteService}>
                Delete Service
              </button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default AdminServices;