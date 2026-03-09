// pages/admin/EditBooking.jsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import {
  FaArrowLeft,
  FaSave,
  FaSpinner,
  FaUser,
  FaBuilding,
  FaEnvelope,
  FaPhone,
  FaWhatsapp,
  FaCalendarAlt,
  FaRupeeSign,
  FaMapMarkerAlt,
  FaClock,
  FaUsers,
  FaCamera,
  FaVideo,
  FaChartLine
} from 'react-icons/fa';
import api from '../../services/api';
import '../admincss/EditBooking.css';

const EditBooking = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [routes, setRoutes] = useState([]);
  const [formData, setFormData] = useState({
    // Customer Information
    customerName: '',
    customerCompany: '',
    customerEmail: '',
    customerPhone: '',
    customerWhatsapp: '',
    
    // Campaign Details
    serviceType: 'Full Body Wrap',
    industry: '',
    campaignObjective: '',
    preferredFormats: [],
    startDate: '',
    duration: 30,
    numberOfAutos: 1,
    budget: '',
    targetLocation: '',
    peakHours: '',
    ageGroup: '',
    
    // Design Requirements
    designRequired: false,
    designNotes: '',
    
    // Additional Services
    additionalServices: [],
    
    // Metadata
    source: 'website',
    notes: '',
    status: 'new'
  });

  const advertisingFormats = [
    'Full Body Wrap',
    'Side Panel',
    'Back Panel',
    'Roof-Top',
    'Interior'
  ];

  const industries = [
    'Food & Beverage',
    'Retail',
    'Real Estate',
    'Education',
    'Healthcare',
    'Automotive',
    'Fashion',
    'Technology',
    'Entertainment',
    'Other'
  ];

  const peakHoursOptions = [
    'Morning (6AM - 10AM)',
    'Mid-Day (11AM - 2PM)',
    'Evening (4PM - 8PM)',
    'Night (8PM - 11PM)',
    'All Day',
    'Weekend Only',
    'Custom Timing'
  ];

  useEffect(() => {
    loadBooking();
    loadRoutes();
  }, [id]);

  const loadBooking = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/bookings/${id}`);
      const booking = response.data;
      
      setFormData({
        customerName: booking.customerInfo?.name || '',
        customerCompany: booking.customerInfo?.company || '',
        customerEmail: booking.customerInfo?.email || '',
        customerPhone: booking.customerInfo?.phone || '',
        customerWhatsapp: booking.customerInfo?.whatsapp || '',
        
        serviceType: booking.campaignDetails?.serviceType || 'Full Body Wrap',
        industry: booking.campaignDetails?.industry || '',
        campaignObjective: booking.campaignDetails?.campaignObjective || '',
        preferredFormats: booking.campaignDetails?.preferredFormat || [],
        startDate: booking.campaignDetails?.startDate ? booking.campaignDetails.startDate.split('T')[0] : '',
        duration: booking.campaignDetails?.duration || 30,
        numberOfAutos: booking.campaignDetails?.numberOfAutos || 1,
        budget: booking.campaignDetails?.budget || '',
        targetLocation: booking.campaignDetails?.targetLocation || '',
        peakHours: booking.campaignDetails?.peakHours || '',
        ageGroup: booking.campaignDetails?.ageGroup || '',
        
        designRequired: booking.designRequirements?.designRequired || false,
        designNotes: booking.designRequirements?.requirements || '',
        
        additionalServices: booking.additionalServices || [],
        
        source: booking.metadata?.source || 'website',
        notes: booking.metadata?.initialNotes || '',
        status: booking.status || 'new'
      });
    } catch (error) {
      console.error('Error loading booking:', error);
      toast.error('Failed to load booking details');
      navigate('/admin/bookings');
    } finally {
      setLoading(false);
    }
  };

  const loadRoutes = async () => {
    try {
      const response = await api.get('/routes');
      const activeRoutes = (response.data.routes || []).filter(route => route.isActive !== false);
      setRoutes(activeRoutes);
    } catch (error) {
      console.error('Error loading routes:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleFormatChange = (format) => {
    setFormData(prev => {
      const newFormats = prev.preferredFormats.includes(format)
        ? prev.preferredFormats.filter(f => f !== format)
        : [...prev.preferredFormats, format];
      return { ...prev, preferredFormats: newFormats };
    });
  };

  const handleAdditionalServiceChange = (service) => {
    setFormData(prev => {
      const newServices = prev.additionalServices.includes(service)
        ? prev.additionalServices.filter(s => s !== service)
        : [...prev.additionalServices, service];
      return { ...prev, additionalServices: newServices };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    
    try {
      const bookingData = {
        customerInfo: {
          name: formData.customerName,
          company: formData.customerCompany || 'Individual',
          email: formData.customerEmail,
          phone: formData.customerPhone,
          whatsapp: formData.customerWhatsapp || formData.customerPhone
        },
        campaignDetails: {
          serviceType: formData.serviceType,
          industry: formData.industry || 'Other',
          campaignObjective: formData.campaignObjective || 'General advertising',
          preferredFormat: formData.preferredFormats.length ? formData.preferredFormats : ['Full Body Wrap'],
          startDate: formData.startDate ? new Date(formData.startDate) : new Date(),
          duration: parseInt(formData.duration) || 30,
          numberOfAutos: parseInt(formData.numberOfAutos) || 1,
          budget: parseInt(formData.budget) || 0,
          targetLocation: formData.targetLocation || 'Agrippalli',
          peakHours: formData.peakHours || 'Flexible',
          ageGroup: formData.ageGroup || ''
        },
        designRequirements: {
          designRequired: formData.designRequired,
          requirements: formData.designNotes || ''
        },
        additionalServices: formData.additionalServices,
        metadata: {
          source: formData.source,
          initialNotes: formData.notes || ''
        },
        status: formData.status
      };

      await api.put(`/bookings/${id}`, bookingData);
      toast.success('Booking updated successfully');
      navigate(`/admin/bookings/${id}`);
    } catch (error) {
      console.error('Error updating booking:', error);
      toast.error(error.response?.data?.message || 'Failed to update booking');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <FaSpinner className="spinner" />
        <p>Loading booking details...</p>
      </div>
    );
  }

  return (
    <motion.div 
      className="edit-booking-page"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div className="page-header">
        <button className="back-btn" onClick={() => navigate(`/admin/bookings/${id}`)}>
          <FaArrowLeft /> Back to Booking
        </button>
        <h1>Edit Booking</h1>
      </div>

      <form onSubmit={handleSubmit} className="edit-form">
        <div className="form-section">
          <h2>Customer Information</h2>
          <div className="form-row">
            <div className="form-group">
              <label><FaUser /> Full Name *</label>
              <input
                type="text"
                name="customerName"
                value={formData.customerName}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="form-group">
              <label><FaBuilding /> Company Name</label>
              <input
                type="text"
                name="customerCompany"
                value={formData.customerCompany}
                onChange={handleInputChange}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label><FaEnvelope /> Email *</label>
              <input
                type="email"
                name="customerEmail"
                value={formData.customerEmail}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="form-group">
              <label><FaPhone /> Phone *</label>
              <input
                type="tel"
                name="customerPhone"
                value={formData.customerPhone}
                onChange={handleInputChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label><FaWhatsapp /> WhatsApp</label>
            <input
              type="tel"
              name="customerWhatsapp"
              value={formData.customerWhatsapp}
              onChange={handleInputChange}
              placeholder="Same as phone if not specified"
            />
          </div>
        </div>

        <div className="form-section">
          <h2>Campaign Details</h2>
          <div className="form-row">
            <div className="form-group">
              <label>Industry</label>
              <select name="industry" value={formData.industry} onChange={handleInputChange}>
                <option value="">Select Industry</option>
                {industries.map(ind => (
                  <option key={ind} value={ind}>{ind}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Service Type</label>
              <select name="serviceType" value={formData.serviceType} onChange={handleInputChange}>
                {advertisingFormats.map(format => (
                  <option key={format} value={format}>{format}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Campaign Objective</label>
            <textarea
              name="campaignObjective"
              value={formData.campaignObjective}
              onChange={handleInputChange}
              rows="2"
            />
          </div>

          <div className="form-group">
            <label>Preferred Formats</label>
            <div className="checkbox-group">
              {advertisingFormats.map(format => (
                <label key={format} className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={formData.preferredFormats.includes(format)}
                    onChange={() => handleFormatChange(format)}
                  />
                  <span>{format}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label><FaCalendarAlt /> Start Date</label>
              <input
                type="date"
                name="startDate"
                value={formData.startDate}
                onChange={handleInputChange}
              />
            </div>
            <div className="form-group">
              <label>Duration (days)</label>
              <input
                type="number"
                name="duration"
                value={formData.duration}
                onChange={handleInputChange}
                min="1"
                max="365"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Number of Autos</label>
              <input
                type="number"
                name="numberOfAutos"
                value={formData.numberOfAutos}
                onChange={handleInputChange}
                min="1"
                max="10"
              />
            </div>
            <div className="form-group">
              <label><FaRupeeSign /> Budget (₹)</label>
              <input
                type="number"
                name="budget"
                value={formData.budget}
                onChange={handleInputChange}
                min="0"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label><FaMapMarkerAlt /> Target Location</label>
              <select name="targetLocation" value={formData.targetLocation} onChange={handleInputChange}>
                <option value="">Select Location</option>
                {routes.map(route => (
                  <option key={route._id} value={route.name}>
                    {route.name} - {route.area} (₹{route.price}/day)
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label><FaClock /> Peak Hours</label>
              <select name="peakHours" value={formData.peakHours} onChange={handleInputChange}>
                <option value="">Select Timing</option>
                {peakHoursOptions.map(time => (
                  <option key={time} value={time}>{time}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="form-section">
          <h2>Design Requirements</h2>
          <div className="form-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                name="designRequired"
                checked={formData.designRequired}
                onChange={handleInputChange}
              />
              <span>Customer needs design service</span>
            </label>
          </div>

          {formData.designRequired && (
            <div className="form-group">
              <label>Design Notes</label>
              <textarea
                name="designNotes"
                value={formData.designNotes}
                onChange={handleInputChange}
                rows="3"
              />
            </div>
          )}
        </div>

        <div className="form-section">
          <h2>Additional Services</h2>
          <div className="checkbox-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={formData.additionalServices.includes('photography')}
                onChange={() => handleAdditionalServiceChange('photography')}
              />
              <span><FaCamera /> Photography (+₹5,000)</span>
            </label>
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={formData.additionalServices.includes('videography')}
                onChange={() => handleAdditionalServiceChange('videography')}
              />
              <span><FaVideo /> Videography (+₹10,000)</span>
            </label>
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={formData.additionalServices.includes('socialMedia')}
                onChange={() => handleAdditionalServiceChange('socialMedia')}
              />
              <span><FaUsers /> Social Media (+₹3,000)</span>
            </label>
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={formData.additionalServices.includes('performanceTracking')}
                onChange={() => handleAdditionalServiceChange('performanceTracking')}
              />
              <span><FaChartLine /> Performance Tracking (+₹2,000)</span>
            </label>
          </div>
        </div>

        <div className="form-section">
          <h2>Additional Information</h2>
          <div className="form-row">
            <div className="form-group">
              <label>Status</label>
              <select name="status" value={formData.status} onChange={handleInputChange}>
                <option value="new">New</option>
                <option value="contacted">Contacted</option>
                <option value="quoted">Quoted</option>
                <option value="confirmed">Confirmed</option>
                <option value="in-progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
            <div className="form-group">
              <label>Source</label>
              <select name="source" value={formData.source} onChange={handleInputChange}>
                <option value="website">Website</option>
                <option value="manual">Manual</option>
                <option value="walkin">Walk-in</option>
                <option value="phone">Phone</option>
                <option value="whatsapp">WhatsApp</option>
                <option value="email">Email</option>
                <option value="referral">Referral</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Additional Notes</label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleInputChange}
              rows="3"
            />
          </div>
        </div>

        <div className="form-actions">
          <button type="button" className="cancel-btn" onClick={() => navigate(`/admin/bookings/${id}`)}>
            Cancel
          </button>
          <button type="submit" className="save-btn" disabled={saving}>
            {saving ? <FaSpinner className="spinner" /> : <FaSave />}
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </motion.div>
  );
};

export default EditBooking;