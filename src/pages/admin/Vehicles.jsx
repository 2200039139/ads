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
  FaMotorcycle,
  FaMapMarkerAlt,
  FaWrench,
  FaCheckCircle,
  FaExclamationCircle,
  FaClock,
  FaTachometerAlt,
  FaGasPump,
  FaCalendarAlt,
  FaUser,
  FaPhone,
  FaIdCard,
  FaTimes,
  FaSave
} from 'react-icons/fa';
import api from '../../services/api';
// import './Admin.css';
import '../admincss/Vehicles.css';  // Add this line
// frontend\src\pages\admincss\Vehicles.css
const AdminVehicles = () => {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [formData, setFormData] = useState({
    registration: '',
    model: '',
    year: '',
    type: 'CNG',
    status: 'available',
    driver: {
      name: '',
      phone: '',
      experience: '',
      license: ''
    },
    location: '',
    lastService: '',
    nextService: '',
    totalDistance: '',
    fuelEfficiency: '',
    features: [],
    documents: {
      insurance: '',
      registration: '',
      permit: ''
    }
  });

  // Fetch vehicles on component mount
  useEffect(() => {
    fetchVehicles();
  }, []);

  const fetchVehicles = async () => {
    setLoading(true);
    try {
      const response = await api.get('/vehicles');
      setVehicles(response.data.vehicles || []);
    } catch (error) {
      console.error('Error fetching vehicles:', error);
      toast.error('Failed to fetch vehicles');
      setVehicles([]);
    } finally {
      setLoading(false);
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

  const handleFeaturesChange = (e) => {
    const features = e.target.value.split(',').map(f => f.trim()).filter(f => f);
    setFormData(prev => ({ ...prev, features }));
  };

  const resetForm = () => {
    setFormData({
      registration: '',
      model: '',
      year: '',
      type: 'CNG',
      status: 'available',
      driver: {
        name: '',
        phone: '',
        experience: '',
        license: ''
      },
      location: '',
      lastService: '',
      nextService: '',
      totalDistance: '',
      fuelEfficiency: '',
      features: [],
      documents: {
        insurance: '',
        registration: '',
        permit: ''
      }
    });
  };

  const handleAddVehicle = async (e) => {
    e.preventDefault();
    try {
      const response = await api.post('/vehicles', formData);
      toast.success('Vehicle added successfully');
      setShowAddModal(false);
      resetForm();
      fetchVehicles();
    } catch (error) {
      console.error('Error adding vehicle:', error);
      toast.error(error.response?.data?.message || 'Failed to add vehicle');
    }
  };

  const handleEditVehicle = async (e) => {
    e.preventDefault();
    try {
      const response = await api.put(`/vehicles/${selectedVehicle._id}`, formData);
      toast.success('Vehicle updated successfully');
      setShowEditModal(false);
      setSelectedVehicle(null);
      resetForm();
      fetchVehicles();
    } catch (error) {
      console.error('Error updating vehicle:', error);
      toast.error(error.response?.data?.message || 'Failed to update vehicle');
    }
  };

  const handleDeleteVehicle = async () => {
    try {
      await api.delete(`/vehicles/${selectedVehicle._id}`);
      toast.success('Vehicle deleted successfully');
      setShowDeleteModal(false);
      setSelectedVehicle(null);
      fetchVehicles();
    } catch (error) {
      console.error('Error deleting vehicle:', error);
      toast.error(error.response?.data?.message || 'Failed to delete vehicle');
    }
  };

  const openEditModal = (vehicle) => {
    setSelectedVehicle(vehicle);
    setFormData({
      registration: vehicle.registration || '',
      model: vehicle.model || '',
      year: vehicle.year || '',
      type: vehicle.type || 'CNG',
      status: vehicle.status || 'available',
      driver: {
        name: vehicle.driver?.name || '',
        phone: vehicle.driver?.phone || '',
        experience: vehicle.driver?.experience || '',
        license: vehicle.driver?.license || ''
      },
      location: vehicle.location || '',
      lastService: vehicle.lastService ? vehicle.lastService.split('T')[0] : '',
      nextService: vehicle.nextService ? vehicle.nextService.split('T')[0] : '',
      totalDistance: vehicle.totalDistance || '',
      fuelEfficiency: vehicle.fuelEfficiency || '',
      features: vehicle.features || [],
      documents: {
        insurance: vehicle.documents?.insurance || '',
        registration: vehicle.documents?.registration || '',
        permit: vehicle.documents?.permit || ''
      }
    });
    setShowEditModal(true);
  };

  const openDeleteModal = (vehicle) => {
    setSelectedVehicle(vehicle);
    setShowDeleteModal(true);
  };

  const exportToCSV = () => {
    const headers = ['Registration', 'Model', 'Year', 'Type', 'Status', 'Driver', 'Phone', 'Location', 'Last Service', 'Next Service', 'Distance'];
    const csvData = filteredVehicles.map(v => [
      v.registration,
      v.model,
      v.year,
      v.type,
      v.status,
      v.driver?.name || '',
      v.driver?.phone || '',
      v.location || '',
      v.lastService ? new Date(v.lastService).toLocaleDateString() : '',
      v.nextService ? new Date(v.nextService).toLocaleDateString() : '',
      v.totalDistance || ''
    ]);

    const csv = [headers, ...csvData].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vehicles_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      available: { class: 'success', icon: <FaCheckCircle />, text: 'Available' },
      booked: { class: 'warning', icon: <FaClock />, text: 'Booked' },
      maintenance: { class: 'danger', icon: <FaWrench />, text: 'Maintenance' },
      inactive: { class: 'secondary', icon: <FaExclamationCircle />, text: 'Inactive' }
    };
    const config = statusConfig[status] || statusConfig.available;
    return (
      <span className={`status-badge ${config.class}`}>
        {config.icon} {config.text}
      </span>
    );
  };

  const getTypeIcon = (type) => {
    switch(type) {
      case 'CNG': return <FaGasPump />;
      case 'Electric': return <FaTachometerAlt />;
      case 'Diesel': return <FaGasPump />;
      default: return <FaMotorcycle />;
    }
  };

  const filteredVehicles = vehicles.filter(vehicle => {
    const matchesSearch = 
      (vehicle.registration?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
      (vehicle.model?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
      (vehicle.driver?.name?.toLowerCase() || '').includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || vehicle.status === statusFilter;
    const matchesType = typeFilter === 'all' || vehicle.type === typeFilter;
    
    return matchesSearch && matchesStatus && matchesType;
  });

  return (
    <motion.div 
      className="admin-page vehicles-page"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div className="page-header">
        <div>
          <h1>Vehicles Management</h1>
          <p>Manage your auto rickshaw fleet</p>
        </div>
        <div className="header-actions">
          <button className="export-btn" onClick={exportToCSV}>
            <FaDownload /> Export CSV
          </button>
          <button className="add-btn" onClick={() => {
            resetForm();
            setShowAddModal(true);
          }}>
            <FaPlus /> Add Vehicle
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e6f0ff', color: '#2563eb' }}>
            <FaMotorcycle />
          </div>
          <div className="stat-content">
            <h3>Total Vehicles</h3>
            <div className="stat-value">{vehicles.length}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e6f7e6', color: '#10b981' }}>
            <FaCheckCircle />
          </div>
          <div className="stat-content">
            <h3>Available</h3>
            <div className="stat-value">{vehicles.filter(v => v.status === 'available').length}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fff3cd', color: '#f59e0b' }}>
            <FaClock />
          </div>
          <div className="stat-content">
            <h3>Booked</h3>
            <div className="stat-value">{vehicles.filter(v => v.status === 'booked').length}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fee2e2', color: '#ef4444' }}>
            <FaWrench />
          </div>
          <div className="stat-content">
            <h3>Maintenance</h3>
            <div className="stat-value">{vehicles.filter(v => v.status === 'maintenance').length}</div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-section">
        <div className="search-box">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search by registration, model or driver..."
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
            <option value="available">Available</option>
            <option value="booked">Booked</option>
            <option value="maintenance">Maintenance</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        <div className="filter-group">
          <FaFilter className="filter-icon" />
          <select 
            value={typeFilter} 
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="all">All Types</option>
            <option value="CNG">CNG</option>
            <option value="Electric">Electric</option>
            <option value="Diesel">Diesel</option>
          </select>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading vehicles...</p>
        </div>
      )}

      {/* Vehicles Grid */}
      {!loading && (
        <div className="vehicles-grid">
          {filteredVehicles.length > 0 ? (
            filteredVehicles.map((vehicle) => (
              <motion.div 
                key={vehicle._id}
                className="vehicle-card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className="vehicle-header">
                  <div className="vehicle-type-icon">
                    {getTypeIcon(vehicle.type)}
                  </div>
                  <div className="vehicle-status">
                    {getStatusBadge(vehicle.status)}
                  </div>
                </div>

                <div className="vehicle-title">
                  <h3>{vehicle.registration || 'N/A'}</h3>
                  <p>{vehicle.model || 'N/A'} ({vehicle.year || 'N/A'})</p>
                </div>

                <div className="vehicle-details">
                  <div className="detail-item">
                    <FaUser className="detail-icon" />
                    <div>
                      <span className="detail-label">Driver</span>
                      <span className="detail-value">{vehicle.driver?.name || 'Not assigned'}</span>
                    </div>
                  </div>
                  <div className="detail-item">
                    <FaPhone className="detail-icon" />
                    <div>
                      <span className="detail-label">Contact</span>
                      <span className="detail-value">{vehicle.driver?.phone || 'N/A'}</span>
                    </div>
                  </div>
                  <div className="detail-item">
                    <FaMapMarkerAlt className="detail-icon" />
                    <div>
                      <span className="detail-label">Location</span>
                      <span className="detail-value">{vehicle.location || 'N/A'}</span>
                    </div>
                  </div>
                  <div className="detail-item">
                    <FaCalendarAlt className="detail-icon" />
                    <div>
                      <span className="detail-label">Next Service</span>
                      <span className="detail-value">
                        {vehicle.nextService ? new Date(vehicle.nextService).toLocaleDateString() : 'N/A'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="vehicle-features">
                  {vehicle.features?.map((feature, index) => (
                    <span key={index} className="feature-tag">{feature}</span>
                  ))}
                </div>

                <div className="vehicle-footer">
                  <button 
                    className="action-btn view"
                    onClick={() => setSelectedVehicle(vehicle)}
                  >
                    <FaEye /> View
                  </button>
                  <button 
                    className="action-btn edit"
                    onClick={() => openEditModal(vehicle)}
                  >
                    <FaEdit /> Edit
                  </button>
                  <button 
                    className="action-btn delete"
                    onClick={() => openDeleteModal(vehicle)}
                  >
                    <FaTrash /> Delete
                  </button>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="no-results">
              <FaMotorcycle className="no-results-icon" />
              <h3>No vehicles found</h3>
              <p>Try adjusting your search or add a new vehicle</p>
            </div>
          )}
        </div>
      )}

      {/* Add Vehicle Modal */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-content large" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add New Vehicle</h2>
              <button className="close-btn" onClick={() => setShowAddModal(false)}>
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleAddVehicle} className="modal-form">
              <div className="form-section">
                <h3>Vehicle Information</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label>Registration Number *</label>
                    <input
                      type="text"
                      name="registration"
                      value={formData.registration}
                      onChange={handleInputChange}
                      placeholder="e.g., AP16 TS 3616"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Model *</label>
                    <input
                      type="text"
                      name="model"
                      value={formData.model}
                      onChange={handleInputChange}
                      placeholder="e.g., Bajaj RE Compact"
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Year *</label>
                    <input
                      type="number"
                      name="year"
                      value={formData.year}
                      onChange={handleInputChange}
                      placeholder="e.g., 2022"
                      min="2000"
                      max="2025"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Type *</label>
                    <select name="type" value={formData.type} onChange={handleInputChange} required>
                      <option value="CNG">CNG</option>
                      <option value="Electric">Electric</option>
                      <option value="Diesel">Diesel</option>
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Status</label>
                    <select name="status" value={formData.status} onChange={handleInputChange}>
                      <option value="available">Available</option>
                      <option value="booked">Booked</option>
                      <option value="maintenance">Maintenance</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Location</label>
                    <input
                      type="text"
                      name="location"
                      value={formData.location}
                      onChange={handleInputChange}
                      placeholder="e.g., Agrippalli"
                    />
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3>Driver Information</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label>Driver Name</label>
                    <input
                      type="text"
                      name="driver.name"
                      value={formData.driver.name}
                      onChange={handleInputChange}
                      placeholder="e.g., Venkateswara Rao"
                    />
                  </div>
                  <div className="form-group">
                    <label>Driver Phone</label>
                    <input
                      type="tel"
                      name="driver.phone"
                      value={formData.driver.phone}
                      onChange={handleInputChange}
                      placeholder="e.g., 9876543210"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Experience</label>
                    <input
                      type="text"
                      name="driver.experience"
                      value={formData.driver.experience}
                      onChange={handleInputChange}
                      placeholder="e.g., 12 years"
                    />
                  </div>
                  <div className="form-group">
                    <label>License Number</label>
                    <input
                      type="text"
                      name="driver.license"
                      value={formData.driver.license}
                      onChange={handleInputChange}
                      placeholder="e.g., AP16 20220001234"
                    />
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3>Maintenance</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label>Last Service Date</label>
                    <input
                      type="date"
                      name="lastService"
                      value={formData.lastService}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="form-group">
                    <label>Next Service Date</label>
                    <input
                      type="date"
                      name="nextService"
                      value={formData.nextService}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Total Distance</label>
                    <input
                      type="text"
                      name="totalDistance"
                      value={formData.totalDistance}
                      onChange={handleInputChange}
                      placeholder="e.g., 45,678 km"
                    />
                  </div>
                  <div className="form-group">
                    <label>Fuel Efficiency</label>
                    <input
                      type="text"
                      name="fuelEfficiency"
                      value={formData.fuelEfficiency}
                      onChange={handleInputChange}
                      placeholder="e.g., 32 km/kg"
                    />
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3>Features & Documents</h3>
                <div className="form-group">
                  <label>Features (comma separated)</label>
                  <input
                    type="text"
                    name="features"
                    value={formData.features.join(', ')}
                    onChange={handleFeaturesChange}
                    placeholder="e.g., GPS Tracked, Premium Wrap, Roof Mount"
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Insurance</label>
                    <input
                      type="text"
                      name="documents.insurance"
                      value={formData.documents.insurance}
                      onChange={handleInputChange}
                      placeholder="Insurance details"
                    />
                  </div>
                  <div className="form-group">
                    <label>Registration</label>
                    <input
                      type="text"
                      name="documents.registration"
                      value={formData.documents.registration}
                      onChange={handleInputChange}
                      placeholder="Registration details"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Permit</label>
                  <input
                    type="text"
                    name="documents.permit"
                    value={formData.documents.permit}
                    onChange={handleInputChange}
                    placeholder="Permit details"
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button type="button" className="cancel-btn" onClick={() => setShowAddModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="submit-btn">
                  <FaSave /> Add Vehicle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Vehicle Modal */}
      {showEditModal && (
        <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
          <div className="modal-content large" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Edit Vehicle</h2>
              <button className="close-btn" onClick={() => setShowEditModal(false)}>
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleEditVehicle} className="modal-form">
              {/* Same form fields as Add Modal */}
              <div className="form-section">
                <h3>Vehicle Information</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label>Registration Number *</label>
                    <input
                      type="text"
                      name="registration"
                      value={formData.registration}
                      onChange={handleInputChange}
                      placeholder="e.g., AP16 TS 3616"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Model *</label>
                    <input
                      type="text"
                      name="model"
                      value={formData.model}
                      onChange={handleInputChange}
                      placeholder="e.g., Bajaj RE Compact"
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Year *</label>
                    <input
                      type="number"
                      name="year"
                      value={formData.year}
                      onChange={handleInputChange}
                      placeholder="e.g., 2022"
                      min="2000"
                      max="2025"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Type *</label>
                    <select name="type" value={formData.type} onChange={handleInputChange} required>
                      <option value="CNG">CNG</option>
                      <option value="Electric">Electric</option>
                      <option value="Diesel">Diesel</option>
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Status</label>
                    <select name="status" value={formData.status} onChange={handleInputChange}>
                      <option value="available">Available</option>
                      <option value="booked">Booked</option>
                      <option value="maintenance">Maintenance</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Location</label>
                    <input
                      type="text"
                      name="location"
                      value={formData.location}
                      onChange={handleInputChange}
                      placeholder="e.g., Agrippalli"
                    />
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3>Driver Information</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label>Driver Name</label>
                    <input
                      type="text"
                      name="driver.name"
                      value={formData.driver.name}
                      onChange={handleInputChange}
                      placeholder="e.g., Venkateswara Rao"
                    />
                  </div>
                  <div className="form-group">
                    <label>Driver Phone</label>
                    <input
                      type="tel"
                      name="driver.phone"
                      value={formData.driver.phone}
                      onChange={handleInputChange}
                      placeholder="e.g., 9876543210"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Experience</label>
                    <input
                      type="text"
                      name="driver.experience"
                      value={formData.driver.experience}
                      onChange={handleInputChange}
                      placeholder="e.g., 12 years"
                    />
                  </div>
                  <div className="form-group">
                    <label>License Number</label>
                    <input
                      type="text"
                      name="driver.license"
                      value={formData.driver.license}
                      onChange={handleInputChange}
                      placeholder="e.g., AP16 20220001234"
                    />
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3>Maintenance</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label>Last Service Date</label>
                    <input
                      type="date"
                      name="lastService"
                      value={formData.lastService}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="form-group">
                    <label>Next Service Date</label>
                    <input
                      type="date"
                      name="nextService"
                      value={formData.nextService}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Total Distance</label>
                    <input
                      type="text"
                      name="totalDistance"
                      value={formData.totalDistance}
                      onChange={handleInputChange}
                      placeholder="e.g., 45,678 km"
                    />
                  </div>
                  <div className="form-group">
                    <label>Fuel Efficiency</label>
                    <input
                      type="text"
                      name="fuelEfficiency"
                      value={formData.fuelEfficiency}
                      onChange={handleInputChange}
                      placeholder="e.g., 32 km/kg"
                    />
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3>Features & Documents</h3>
                <div className="form-group">
                  <label>Features (comma separated)</label>
                  <input
                    type="text"
                    name="features"
                    value={formData.features.join(', ')}
                    onChange={handleFeaturesChange}
                    placeholder="e.g., GPS Tracked, Premium Wrap, Roof Mount"
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Insurance</label>
                    <input
                      type="text"
                      name="documents.insurance"
                      value={formData.documents.insurance}
                      onChange={handleInputChange}
                      placeholder="Insurance details"
                    />
                  </div>
                  <div className="form-group">
                    <label>Registration</label>
                    <input
                      type="text"
                      name="documents.registration"
                      value={formData.documents.registration}
                      onChange={handleInputChange}
                      placeholder="Registration details"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Permit</label>
                  <input
                    type="text"
                    name="documents.permit"
                    value={formData.documents.permit}
                    onChange={handleInputChange}
                    placeholder="Permit details"
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button type="button" className="cancel-btn" onClick={() => setShowEditModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="submit-btn">
                  <FaSave /> Update Vehicle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Vehicle Details Modal */}
      {selectedVehicle && !showEditModal && !showDeleteModal && (
        <div className="modal-overlay" onClick={() => setSelectedVehicle(null)}>
          <div className="modal-content large" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Vehicle Details</h2>
              <button className="close-btn" onClick={() => setSelectedVehicle(null)}>
                <FaTimes />
              </button>
            </div>
            
            <div className="vehicle-detail-content">
              <div className="detail-section">
                <h3>Vehicle Information</h3>
                <div className="info-grid">
                  <div className="info-item">
                    <span className="label">Registration:</span>
                    <span className="value">{selectedVehicle.registration || 'N/A'}</span>
                  </div>
                  <div className="info-item">
                    <span className="label">Model:</span>
                    <span className="value">{selectedVehicle.model || 'N/A'}</span>
                  </div>
                  <div className="info-item">
                    <span className="label">Year:</span>
                    <span className="value">{selectedVehicle.year || 'N/A'}</span>
                  </div>
                  <div className="info-item">
                    <span className="label">Type:</span>
                    <span className="value">{selectedVehicle.type || 'N/A'}</span>
                  </div>
                  <div className="info-item">
                    <span className="label">Status:</span>
                    <span className="value">{getStatusBadge(selectedVehicle.status)}</span>
                  </div>
                  <div className="info-item">
                    <span className="label">Location:</span>
                    <span className="value">{selectedVehicle.location || 'N/A'}</span>
                  </div>
                </div>
              </div>

              <div className="detail-section">
                <h3>Driver Information</h3>
                <div className="info-grid">
                  <div className="info-item">
                    <span className="label">Name:</span>
                    <span className="value">{selectedVehicle.driver?.name || 'Not assigned'}</span>
                  </div>
                  <div className="info-item">
                    <span className="label">Phone:</span>
                    <span className="value">{selectedVehicle.driver?.phone || 'N/A'}</span>
                  </div>
                  <div className="info-item">
                    <span className="label">Experience:</span>
                    <span className="value">{selectedVehicle.driver?.experience || 'N/A'}</span>
                  </div>
                  <div className="info-item">
                    <span className="label">License:</span>
                    <span className="value">{selectedVehicle.driver?.license || 'N/A'}</span>
                  </div>
                </div>
              </div>

              <div className="detail-section">
                <h3>Maintenance</h3>
                <div className="info-grid">
                  <div className="info-item">
                    <span className="label">Last Service:</span>
                    <span className="value">
                      {selectedVehicle.lastService ? new Date(selectedVehicle.lastService).toLocaleDateString() : 'N/A'}
                    </span>
                  </div>
                  <div className="info-item">
                    <span className="label">Next Service:</span>
                    <span className="value">
                      {selectedVehicle.nextService ? new Date(selectedVehicle.nextService).toLocaleDateString() : 'N/A'}
                    </span>
                  </div>
                  <div className="info-item">
                    <span className="label">Total Distance:</span>
                    <span className="value">{selectedVehicle.totalDistance || 'N/A'}</span>
                  </div>
                  <div className="info-item">
                    <span className="label">Fuel Efficiency:</span>
                    <span className="value">{selectedVehicle.fuelEfficiency || 'N/A'}</span>
                  </div>
                </div>
              </div>

              <div className="detail-section">
                <h3>Features</h3>
                <div className="features-list">
                  {selectedVehicle.features?.length > 0 ? (
                    selectedVehicle.features.map((feature, index) => (
                      <span key={index} className="feature-badge">{feature}</span>
                    ))
                  ) : (
                    <p className="no-data">No features listed</p>
                  )}
                </div>
              </div>

              <div className="detail-section">
                <h3>Documents</h3>
                <div className="documents-list">
                  <div className="document-item">
                    <FaIdCard />
                    <div>
                      <span>Insurance</span>
                      <small>{selectedVehicle.documents?.insurance || 'Not provided'}</small>
                    </div>
                  </div>
                  <div className="document-item">
                    <FaIdCard />
                    <div>
                      <span>Registration</span>
                      <small>{selectedVehicle.documents?.registration || 'Not provided'}</small>
                    </div>
                  </div>
                  <div className="document-item">
                    <FaIdCard />
                    <div>
                      <span>Permit</span>
                      <small>{selectedVehicle.documents?.permit || 'Not provided'}</small>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="modal-actions">
              <button className="edit-btn" onClick={() => openEditModal(selectedVehicle)}>
                <FaEdit /> Edit Vehicle
              </button>
              <button className="close-btn" onClick={() => setSelectedVehicle(null)}>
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
            <h2>Delete Vehicle</h2>
            <p>Are you sure you want to delete vehicle <strong>{selectedVehicle?.registration}</strong>?</p>
            <p className="warning-text">This action cannot be undone.</p>
            
            <div className="modal-actions">
              <button className="cancel-btn" onClick={() => setShowDeleteModal(false)}>
                Cancel
              </button>
              <button className="delete-btn" onClick={handleDeleteVehicle}>
                Delete Vehicle
              </button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default AdminVehicles;