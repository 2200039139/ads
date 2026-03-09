// pages/Booking.jsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { FaCheckCircle, FaWhatsapp, FaSpinner, FaDownload } from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';
import { useBooking } from '../../context/BookingContext';
import BookingForm from '../../components/Booking/BookingForm';
import BookingSteps from '../../components/Booking/BookingSteps';
import BookingSummary from '../../components/Booking/BookingSummary';
import PriceEstimation from '../../components/Booking/PriceEstimation';
import api from '../../services/api';
import './Booking.css';

const Booking = () => {
  const { user, isAuthenticated } = useAuth();
  const { 
    bookingData, 
    updateBookingData, 
    calculatePrice, 
    calculatedPrice,
    loading: priceLoading 
  } = useBooking();
  
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [bookingComplete, setBookingComplete] = useState(false);
  const [bookingId, setBookingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [showPrice, setShowPrice] = useState(false);
  const [isFormValid, setIsFormValid] = useState(false);

  // Auto-fill user data when logged in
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

  // Check if form is valid for price calculation (all required fields filled)
  useEffect(() => {
    const checkFormValidity = () => {
      // Check all required fields across all steps
      const isValid = 
        bookingData.name?.trim() &&
        bookingData.email?.trim() &&
        bookingData.phone?.trim() &&
        bookingData.serviceType &&
        bookingData.industry &&
        bookingData.startDate &&
        bookingData.duration &&
        bookingData.budget;
      
      setIsFormValid(!!isValid);
    };
    
    checkFormValidity();
  }, [bookingData]);

  const handleCalculatePrice = async () => {
    if (!isFormValid) {
      alert('Please fill all required fields in Contact, Campaign, and Design steps before calculating price.');
      return;
    }
    
    const price = await calculatePrice();
    if (price) {
      setShowPrice(true);
    }
  };

  const handleStepComplete = (step) => {
    console.log('Step completed:', step);
    
    if (step < 4) {
      setCurrentStep(step + 1);
    } else {
      // This is the final step (submission)
      handleBookingComplete();
    }
  };

// pages/Booking.jsx - Update handleBookingComplete with better error handling
const handleBookingComplete = async () => {
  setSubmitting(true);
  try {
    console.log('Submitting booking with data:', {
      ...bookingData,
      userId: user?._id,
      estimatedPrice: calculatedPrice?.breakdown?.total,
      status: 'pending'
    });
    
    // Validate required fields
    if (!bookingData.name || !bookingData.email || !bookingData.phone) {
      alert('Missing customer information. Please go back to step 1.');
      setCurrentStep(1);
      return;
    }
    
    if (!bookingData.serviceType || !bookingData.industry) {
      alert('Missing campaign details. Please go back to step 2.');
      setCurrentStep(2);
      return;
    }
    
    if (!bookingData.startDate || !bookingData.duration || !bookingData.budget) {
      alert('Missing timeline information. Please go back to step 3.');
      setCurrentStep(3);
      return;
    }
    
    // Create booking in database
    const response = await api.post('/bookings', {
      customerInfo: {
        name: bookingData.name,
        company: bookingData.company || 'Individual',
        email: bookingData.email,
        phone: bookingData.phone,
        whatsapp: bookingData.whatsapp || bookingData.phone
      },
      campaignDetails: {
        serviceType: bookingData.serviceType,
        industry: bookingData.industry,
        campaignObjective: bookingData.campaignObjective || 'General advertising',
        preferredFormat: [bookingData.serviceType],
        startDate: bookingData.startDate,
        duration: parseInt(bookingData.duration) || 30,
        numberOfAutos: parseInt(bookingData.numberOfAutos) || 1,
        budget: parseInt(bookingData.budget) || 0,
        targetLocation: bookingData.targetLocation || 'Agrippalli',
        peakHours: bookingData.peakHours || 'Flexible'
      },
      designRequirements: {
        designRequired: bookingData.designRequired || false,
        requirements: bookingData.requirements || ''
      },
      additionalServices: bookingData.additionalServices || [],
      userId: user?._id,
      estimatedPrice: calculatedPrice?.breakdown?.total,
      status: 'new',
      metadata: {
        source: 'website',
        submittedAt: new Date()
      }
    });
    
    console.log('Booking created successfully:', response.data);
    
    setBookingId(response.data.booking.bookingId);
    setBookingComplete(true);
  } catch (error) {
    console.error('Error creating booking:', error);
    
    if (error.response) {
      console.error('Error response data:', error.response.data);
      console.error('Error response status:', error.response.status);
      alert(`Server error: ${error.response.data?.message || 'Failed to create booking'}`);
    } else if (error.code === 'ERR_NETWORK') {
      alert('Network error. Please check if backend server is running.');
    } else {
      alert('Failed to create booking. Please try again.');
    }
  } finally {
    setSubmitting(false);
  }
};

// pages/Booking.jsx - Update handleDownloadQuote
const handleDownloadQuote = async () => {
  try {
    console.log('Downloading quote with data:', {
      bookingData,
      estimatedPrice: calculatedPrice,
      user
    });
    
    if (!calculatedPrice) {
      alert('Please calculate the price first before downloading quote.');
      return;
    }
    
    // Show loading state
    setSubmitting(true);
    
    // Generate quote PDF
    const response = await api.post('/quotes/generate-pdf', {
      bookingData,
      estimatedPrice: calculatedPrice,
      user: user
    }, {
      responseType: 'blob',
      timeout: 30000 // 30 second timeout
    });
    
    console.log('PDF response received:', response);
    
    // Check if response is a PDF or error JSON
    const contentType = response.headers['content-type'];
    
    if (contentType && contentType.includes('application/json')) {
      // This is an error response
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const errorData = JSON.parse(reader.result);
          console.error('Server error:', errorData);
          alert(errorData.message || 'Failed to generate PDF');
        } catch (e) {
          console.error('Error parsing error response:', e);
          alert('Failed to generate PDF. Please try again.');
        }
      };
      reader.readAsText(response.data);
      return;
    }
    
    // Download PDF
    const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `quote-${Date.now()}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
    
    console.log('PDF downloaded successfully');
    
  } catch (error) {
    console.error('Error downloading quote:', error);
    
    // Try to get error message from response
    if (error.response) {
      console.error('Error response status:', error.response.status);
      console.error('Error response headers:', error.response.headers);
      
      if (error.response.data instanceof Blob) {
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const errorData = JSON.parse(reader.result);
            console.error('Server error details:', errorData);
            alert(errorData.message || `Server error: ${error.response.status}`);
          } catch (e) {
            console.error('Could not parse error response:', reader.result);
            alert(`Server error (${error.response.status}). Please check console for details.`);
          }
        };
        reader.readAsText(error.response.data);
      } else {
        console.error('Error data:', error.response.data);
        alert(error.response.data?.message || `Server error: ${error.response.status}`);
      }
    } else if (error.code === 'ERR_NETWORK') {
      alert('Network error. Please check if backend server is running.');
    } else {
      alert('Failed to generate PDF. Please try again.');
    }
  } finally {
    setSubmitting(false);
  }
};

  return (
    <div className="booking-page">
      {/* Hero Section */}
      <section className="booking-hero">
        <div className="container">
          <motion.div 
            className="hero-content"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1>Book Your Campaign</h1>
            <p>Fill in the details below and we'll get back to you within 24 hours</p>
            
            <div className="hero-features">
              <div className="feature">
                <FaCheckCircle /> Instant Quote
              </div>
              <div className="feature">
                <FaCheckCircle /> No Obligation
              </div>
              <div className="feature">
                <FaCheckCircle /> 24hr Response
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {!bookingComplete ? (
        <>
          {/* Booking Steps */}
          <section className="booking-steps-section">
            <div className="container">
              <BookingSteps currentStep={currentStep} />
            </div>
          </section>

          {/* Main Content */}
          <section className="booking-main">
            <div className="container">
              <div className="booking-layout">
                <div className="booking-form-container">
                  <h2>Campaign Details</h2>
                  <BookingForm 
                    onStepComplete={handleStepComplete} 
                    onCalculatePrice={handleCalculatePrice}
                    currentStep={currentStep}
                    setCurrentStep={setCurrentStep}
                  />
                </div>
                
                {/* Price Estimation Sidebar */}
                <div className="booking-price-sidebar">
                  {showPrice && calculatedPrice ? (
                    <PriceEstimation 
                      price={calculatedPrice}
                      onDownload={handleDownloadQuote}
                      loading={priceLoading}
                    />
                  ) : (
                    <div className="price-prompt">
                      <h3>Get Price Estimate</h3>
                      <p>Fill in all required fields in Contact, Campaign, and Design steps to see your estimated cost</p>
                      
                      {/* Show form completion status */}
                      <div className="form-completion-status">
                        <div className="status-item">
                          <span className={`status-dot ${bookingData.name && bookingData.email && bookingData.phone ? 'completed' : 'pending'}`}></span>
                          <span>Contact Information</span>
                          {bookingData.name && bookingData.email && bookingData.phone ? 
                            <span className="status-check">✓</span> : 
                            <span className="status-pending">Pending</span>}
                        </div>
                        <div className="status-item">
                          <span className={`status-dot ${bookingData.serviceType && bookingData.industry ? 'completed' : 'pending'}`}></span>
                          <span>Campaign Details</span>
                          {bookingData.serviceType && bookingData.industry ? 
                            <span className="status-check">✓</span> : 
                            <span className="status-pending">Pending</span>}
                        </div>
                        <div className="status-item">
                          <span className={`status-dot ${bookingData.startDate && bookingData.duration && bookingData.budget ? 'completed' : 'pending'}`}></span>
                          <span>Design & Timeline</span>
                          {bookingData.startDate && bookingData.duration && bookingData.budget ? 
                            <span className="status-check">✓</span> : 
                            <span className="status-pending">Pending</span>}
                        </div>
                      </div>
                      
                      <button 
                        className={`calculate-sidebar-btn ${!isFormValid ? 'disabled' : ''}`}
                        onClick={handleCalculatePrice}
                        disabled={priceLoading || !isFormValid}
                      >
                        {priceLoading ? <FaSpinner className="spinner" /> : 'Calculate Price'}
                      </button>
                      
                      {!isFormValid && (
                        <p className="form-incomplete-note">
                          Complete all steps to enable price calculation
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* Login Prompt for Guest Users */}
          {!isAuthenticated() && (
            <section className="login-prompt">
              <div className="container">
                <div className="prompt-content">
                  <h3>Have an account?</h3>
                  <p>Login to track your booking status and manage campaigns</p>
                  <div className="prompt-buttons">
                    <button onClick={() => navigate('/login')} className="login-btn">
                      Login
                    </button>
                    <button onClick={() => navigate('/register')} className="register-btn">
                      Register
                    </button>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Submit Button - Only show on step 4 and if price is calculated */}
          {currentStep === 4 && (
            <div className="booking-submit">
              {!showPrice || !calculatedPrice ? (
                <div className="price-warning">
                  <p>Please calculate the price before submitting your booking</p>
                  <button 
                    className="calculate-before-submit-btn"
                    onClick={handleCalculatePrice}
                    disabled={!isFormValid}
                  >
                    Calculate Price First
                  </button>
                </div>
              ) : (
                <button 
                  className="submit-booking-btn"
                  onClick={handleBookingComplete}
                  disabled={submitting}
                >
                  {submitting ? <FaSpinner className="spinner" /> : 'Submit Booking'}
                </button>
              )}
            </div>
          )}
        </>
      ) : (
        <section className="booking-complete">
          <div className="container">
            <motion.div 
              className="complete-content"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <div className="success-icon">
                <FaCheckCircle />
              </div>
              <h2>Booking Submitted!</h2>
              <p className="booking-id">Booking ID: <strong>{bookingId}</strong></p>
              <p className="success-message">
                Thank you for choosing our services. We'll review your requirements and contact you within 24 hours.
              </p>
              
              <div className="whatsapp-section">
                <h3>Get Faster Updates on WhatsApp</h3>
                <a 
                  href={`https://wa.me/918121477008?text=Hello, I just submitted booking ${bookingId}. Please provide an update.`}
                  className="whatsapp-btn"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <FaWhatsapp /> Chat on WhatsApp
                </a>
              </div>

              <div className="action-buttons">
                <button onClick={handleDownloadQuote} className="download-quote-btn">
                  <FaDownload /> Download Quote
                </button>
                <button onClick={() => navigate('/user/dashboard')} className="dashboard-btn">
                  View Dashboard
                </button>
              </div>
            </motion.div>
          </div>
        </section>
      )}
    </div>
  );
};

export default Booking;