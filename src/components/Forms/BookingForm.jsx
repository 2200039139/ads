// components/Booking/BookingForm.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useBooking } from '../../context/BookingContext';
import { FaSpinner, FaCalculator, FaInfoCircle } from 'react-icons/fa';
import './BookingForm.css';

const BookingForm = ({ onStepComplete, onCalculatePrice }) => {
  const { user } = useAuth();
  const { 
    bookingData, 
    updateBookingData, 
    services, 
    routes, 
    vehicles,
    loading,
    calculatedPrice
  } = useBooking();
  
  const [currentStep, setCurrentStep] = useState(1);
  const [formErrors, setFormErrors] = useState({});

  // Auto-fill user data when available
  useEffect(() => {
    if (user) {
      updateBookingData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        whatsapp: user.whatsapp || user.phone || ''
      });
    }
  }, [user, updateBookingData]);

  const advertisingFormats = services && services.length > 0 
    ? services.map(s => s.name) 
    : ['Full Body Wrap', 'Side Panel', 'Back Panel', 'Roof-Top', 'Interior']; // Default options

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

  const validateStep = (step) => {
    const errors = {};
    
    if (step === 1) {
      if (!bookingData.name?.trim()) errors.name = 'Name is required';
      if (!bookingData.email?.trim()) errors.email = 'Email is required';
      if (!bookingData.phone?.trim()) errors.phone = 'Phone is required';
      if (!bookingData.serviceType) errors.serviceType = 'Service type is required';
      if (!bookingData.industry) errors.industry = 'Industry is required';
    }
    
    if (step === 2) {
      if (!bookingData.startDate) errors.startDate = 'Start date is required';
      if (!bookingData.duration) errors.duration = 'Duration is required';
      if (!bookingData.budget) errors.budget = 'Budget is required';
    }
    
    if (step === 3) {
      // Optional validation for step 3
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNext = () => {
    console.log('Next button clicked, current step:', currentStep);
    if (validateStep(currentStep)) {
      // Call onStepComplete with the current step
      onStepComplete(currentStep);
      
      // Update local state
      if (currentStep < 4) {
        setCurrentStep(prevStep => prevStep + 1);
      }
    } else {
      console.log('Validation failed:', formErrors);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(prevStep => prevStep - 1);
    }
  };

  const handleSubmit = () => {
    console.log('Submit button clicked');
    // Validate all steps before submitting
    if (validateStep(1) && validateStep(2) && validateStep(3)) {
      onStepComplete(4); // Pass the final step
    }
  };

  // If services are loading, show loading state
  if (loading && services.length === 0) {
    return (
      <div className="loading-container">
        <FaSpinner className="spinner" />
        <p>Loading booking form...</p>
      </div>
    );
  }

  return (
    <div className="booking-form-container">
      {/* Step Indicators */}
      <div className="form-step-indicator">
        <div className={`step ${currentStep >= 1 ? 'active' : ''}`}>
          <span className="step-number">1</span>
          <span className="step-label">Contact</span>
        </div>
        <div className={`step ${currentStep >= 2 ? 'active' : ''}`}>
          <span className="step-number">2</span>
          <span className="step-label">Campaign</span>
        </div>
        <div className={`step ${currentStep >= 3 ? 'active' : ''}`}>
          <span className="step-number">3</span>
          <span className="step-label">Design</span>
        </div>
        <div className={`step ${currentStep >= 4 ? 'active' : ''}`}>
          <span className="step-number">4</span>
          <span className="step-label">Review</span>
        </div>
      </div>

      <form className="booking-form" onSubmit={(e) => e.preventDefault()}>
        {/* Step 1: Contact Information */}
        {currentStep === 1 && (
          <div className="form-step">
            <h3>Contact Information</h3>
            
            <div className="form-group">
              <label>Full Name *</label>
              <input
                type="text"
                value={bookingData.name || ''}
                onChange={(e) => updateBookingData({ name: e.target.value })}
                placeholder="Enter your full name"
                className={formErrors.name ? 'error' : ''}
              />
              {formErrors.name && <span className="error-message">{formErrors.name}</span>}
            </div>

            <div className="form-group">
              <label>Email Address *</label>
              <input
                type="email"
                value={bookingData.email || ''}
                onChange={(e) => updateBookingData({ email: e.target.value })}
                placeholder="Enter your email"
                className={formErrors.email ? 'error' : ''}
              />
              {formErrors.email && <span className="error-message">{formErrors.email}</span>}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Phone Number *</label>
                <input
                  type="tel"
                  value={bookingData.phone || ''}
                  onChange={(e) => updateBookingData({ phone: e.target.value })}
                  placeholder="10 digit number"
                  className={formErrors.phone ? 'error' : ''}
                />
                {formErrors.phone && <span className="error-message">{formErrors.phone}</span>}
              </div>

              <div className="form-group">
                <label>WhatsApp Number</label>
                <input
                  type="tel"
                  value={bookingData.whatsapp || ''}
                  onChange={(e) => updateBookingData({ whatsapp: e.target.value })}
                  placeholder="Same as phone if not specified"
                />
              </div>
            </div>

            <div className="form-group">
              <label>Company Name</label>
              <input
                type="text"
                value={bookingData.company || ''}
                onChange={(e) => updateBookingData({ company: e.target.value })}
                placeholder="Your company name"
              />
            </div>
          </div>
        )}

        {/* Step 2: Campaign Details */}
        {currentStep === 2 && (
          <div className="form-step">
            <h3>Campaign Details</h3>
            
            <div className="form-row">
              <div className="form-group">
                <label>Industry *</label>
                <select
                  value={bookingData.industry || ''}
                  onChange={(e) => updateBookingData({ industry: e.target.value })}
                  className={formErrors.industry ? 'error' : ''}
                >
                  <option value="">Select Industry</option>
                  {industries.map(ind => (
                    <option key={ind} value={ind}>{ind}</option>
                  ))}
                </select>
                {formErrors.industry && <span className="error-message">{formErrors.industry}</span>}
              </div>

              <div className="form-group">
                <label>Service Type *</label>
                <select
                  value={bookingData.serviceType || ''}
                  onChange={(e) => updateBookingData({ serviceType: e.target.value })}
                  className={formErrors.serviceType ? 'error' : ''}
                >
                  <option value="">Select Service</option>
                  {advertisingFormats.map(format => (
                    <option key={format} value={format}>{format}</option>
                  ))}
                </select>
                {formErrors.serviceType && <span className="error-message">{formErrors.serviceType}</span>}
              </div>
            </div>

            <div className="form-group">
              <label>Select Route (Optional)</label>
              <select
                value={bookingData.routeId || ''}
                onChange={(e) => updateBookingData({ routeId: e.target.value })}
              >
                <option value="">Choose a route</option>
                {routes && routes.map(route => (
                  <option key={route._id} value={route._id}>
                    {route.name} - {route.area} (₹{route.price}/day)
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Select Vehicle (Optional)</label>
              <select
                value={bookingData.vehicleId || ''}
                onChange={(e) => updateBookingData({ vehicleId: e.target.value })}
              >
                <option value="">Choose a vehicle</option>
                {vehicles && vehicles.map(vehicle => (
                  <option key={vehicle._id} value={vehicle._id}>
                    {vehicle.registration} - {vehicle.model}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Campaign Objective *</label>
              <textarea
                value={bookingData.campaignObjective || ''}
                onChange={(e) => updateBookingData({ campaignObjective: e.target.value })}
                rows="3"
                placeholder="What do you want to achieve with this campaign?"
              />
            </div>
          </div>
        )}

        {/* Step 3: Design & Timeline */}
        {currentStep === 3 && (
          <div className="form-step">
            <h3>Design & Timeline</h3>
            
            <div className="form-row">
              <div className="form-group">
                <label>Start Date *</label>
                <input
                  type="date"
                  value={bookingData.startDate || ''}
                  onChange={(e) => updateBookingData({ startDate: e.target.value })}
                  min={new Date().toISOString().split('T')[0]}
                  className={formErrors.startDate ? 'error' : ''}
                />
                {formErrors.startDate && <span className="error-message">{formErrors.startDate}</span>}
              </div>

              <div className="form-group">
                <label>Duration (Days) *</label>
                <input
                  type="number"
                  value={bookingData.duration || 30}
                  onChange={(e) => updateBookingData({ duration: parseInt(e.target.value) || 30 })}
                  min="1"
                  max="365"
                  className={formErrors.duration ? 'error' : ''}
                />
                {formErrors.duration && <span className="error-message">{formErrors.duration}</span>}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Number of Autos</label>
                <input
                  type="number"
                  value={bookingData.numberOfAutos || 1}
                  onChange={(e) => updateBookingData({ numberOfAutos: parseInt(e.target.value) || 1 })}
                  min="1"
                  max="10"
                />
              </div>

              <div className="form-group">
                <label>Budget (₹) *</label>
                <input
                  type="number"
                  value={bookingData.budget || ''}
                  onChange={(e) => updateBookingData({ budget: parseInt(e.target.value) || 0 })}
                  placeholder="50000"
                  min="5000"
                  className={formErrors.budget ? 'error' : ''}
                />
                {formErrors.budget && <span className="error-message">{formErrors.budget}</span>}
              </div>
            </div>

            <div className="form-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={bookingData.designRequired || false}
                  onChange={(e) => updateBookingData({ designRequired: e.target.checked })}
                />
                <span>I need professional design service (+₹5,000)</span>
              </label>
            </div>

            {bookingData.designRequired && (
              <div className="form-group">
                <label>Design Requirements</label>
                <textarea
                  value={bookingData.requirements || ''}
                  onChange={(e) => updateBookingData({ requirements: e.target.value })}
                  rows="4"
                  placeholder="Any specific design requirements, brand guidelines, or additional information..."
                />
              </div>
            )}
          </div>
        )}

        {/* Step 4: Review & Submit */}
        {currentStep === 4 && (
          <div className="form-step">
            <h3>Review Your Booking</h3>
            
            <div className="review-section">
              <h4>Contact Information</h4>
              <div className="review-item">
                <span>Name:</span>
                <strong>{bookingData.name}</strong>
              </div>
              <div className="review-item">
                <span>Email:</span>
                <strong>{bookingData.email}</strong>
              </div>
              <div className="review-item">
                <span>Phone:</span>
                <strong>{bookingData.phone}</strong>
              </div>
            </div>

            <div className="review-section">
              <h4>Campaign Details</h4>
              <div className="review-item">
                <span>Service:</span>
                <strong>{bookingData.serviceType}</strong>
              </div>
              <div className="review-item">
                <span>Industry:</span>
                <strong>{bookingData.industry}</strong>
              </div>
              <div className="review-item">
                <span>Duration:</span>
                <strong>{bookingData.duration} days</strong>
              </div>
              <div className="review-item">
                <span>Start Date:</span>
                <strong>{bookingData.startDate ? new Date(bookingData.startDate).toLocaleDateString() : 'Not set'}</strong>
              </div>
            </div>

            {/* Calculate Price Button */}
            <button 
              type="button"
              className="calculate-price-btn"
              onClick={onCalculatePrice}
              disabled={loading}
            >
              {loading ? <FaSpinner className="spinner" /> : <FaCalculator />}
              {loading ? 'Calculating...' : 'Calculate Price'}
            </button>

            {/* Show Price if calculated */}
            {calculatedPrice && (
              <div className="price-preview">
                <h4>Estimated Price</h4>
                <div className="price-amount">
                  ₹{calculatedPrice.breakdown?.total?.toLocaleString()}
                </div>
                <p className="price-note">
                  <FaInfoCircle /> Click "Calculate Price" to update estimate
                </p>
              </div>
            )}
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="form-navigation">
          {currentStep > 1 && (
            <button type="button" className="prev-btn" onClick={handlePrevious}>
              Previous
            </button>
          )}
          
          {currentStep < 4 ? (
            <button type="button" className="next-btn" onClick={handleNext}>
              Next
            </button>
          ) : (
            <button type="button" className="submit-btn" onClick={handleSubmit}>
              Submit Booking
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default BookingForm;