import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  FaMotorcycle, 
  FaCalendarAlt, 
  FaRoute, 
  FaPalette,
  FaRupeeSign,
  FaEdit,
  FaArrowRight,
  FaCheckCircle,
  FaMapMarkerAlt,
  FaClock,
  FaShieldAlt,
  FaDownload
} from 'react-icons/fa';
import './BookingSummary.css';

const BookingSummary = ({ bookingData, onProceed, onDownloadQuote }) => {
  const navigate = useNavigate();

  const calculatePriceBreakdown = () => {
    // Base price calculation
    const dailyRate = bookingData.selectedFormat?.pricing?.daily || 500; // Default rate
    const basePrice = dailyRate * (bookingData.duration || 30);
    
    // Calculate discounts
    let discountPercentage = 0;
    let discountAmount = 0;
    
    if (bookingData.duration >= 90) {
      discountPercentage = 25;
    } else if (bookingData.duration >= 30) {
      discountPercentage = 20;
    } else if (bookingData.duration >= 7) {
      discountPercentage = 10;
    }
    
    discountAmount = basePrice * (discountPercentage / 100);
    
    // Additional services costs
    let additionalCosts = 0;
    if (bookingData.designRequired) additionalCosts += 5000;
    if (bookingData.additionalServices?.includes('photography')) additionalCosts += 5000;
    if (bookingData.additionalServices?.includes('videography')) additionalCosts += 10000;
    if (bookingData.additionalServices?.includes('socialMedia')) additionalCosts += 3000;
    if (bookingData.additionalServices?.includes('performanceTracking')) additionalCosts += 2000;
    
    // GST calculation (18%)
    const subtotal = basePrice - discountAmount + additionalCosts;
    const gst = subtotal * 0.18;
    const total = subtotal + gst;
    
    return {
      basePrice,
      discountPercentage,
      discountAmount,
      additionalCosts,
      subtotal,
      gst,
      total
    };
  };

  const price = calculatePriceBreakdown();

  const handleProceed = () => {
    if (onProceed) {
      onProceed();
    } else {
      navigate('/booking/confirmation');
    }
  };

  const handleEdit = (step) => {
    navigate(`/booking?step=${step}`);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Not selected';
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const getBookingTypeLabel = () => {
    return bookingData.bookingType === 'local' ? 'Local (Agrippalli & nearby)' : 'Regional (AP & Telangana)';
  };

  return (
    <div className="booking-summary">
      <div className="summary-header">
        <div className="header-content">
          <h3>Booking Summary</h3>
          <p className="summary-subtitle">Review your campaign details before proceeding</p>
        </div>
        <span className="summary-status">
          <FaCheckCircle /> Ready for review
        </span>
      </div>

      <div className="summary-content">
        {/* Campaign Details Section */}
        <div className="summary-section">
          <div className="section-header">
            <h4>
              <FaMotorcycle className="section-icon" />
              Campaign Details
            </h4>
            <button 
              className="edit-section-btn"
              onClick={() => handleEdit(1)}
            >
              <FaEdit /> Edit
            </button>
          </div>
          
          <div className="details-grid">
            {bookingData.selectedFormat ? (
              <div className="detail-card">
                <span className="detail-label">Advertising Format</span>
                <span className="detail-value">{bookingData.selectedFormat.name}</span>
                <span className="detail-price">₹{bookingData.selectedFormat.pricing?.daily}/day</span>
              </div>
            ) : (
              <div className="detail-card empty">
                <span className="detail-label">Advertising Format</span>
                <span className="detail-value not-selected">Not selected</span>
              </div>
            )}

            {bookingData.duration && (
              <div className="detail-card">
                <span className="detail-label">Duration</span>
                <span className="detail-value">{bookingData.duration} days</span>
                {price.discountPercentage > 0 && (
                  <span className="discount-badge">{price.discountPercentage}% off</span>
                )}
              </div>
            )}

            <div className="detail-card">
              <span className="detail-label">Vehicle</span>
              <span className="detail-value">{bookingData.vehicleNumber || 'AP16 TS 3616'}</span>
              <span className="detail-sub">1 Auto Rickshaw</span>
            </div>

            <div className="detail-card">
              <span className="detail-label">Booking Area</span>
              <span className="detail-value">{getBookingTypeLabel()}</span>
              {bookingData.bookingType === 'local' && (
                <span className="detail-sub">Within 50km radius</span>
              )}
            </div>
          </div>
        </div>

        {/* Design & Services Section */}
        <div className="summary-section">
          <div className="section-header">
            <h4>
              <FaPalette className="section-icon" />
              Design & Services
            </h4>
            <button 
              className="edit-section-btn"
              onClick={() => handleEdit(2)}
            >
              <FaEdit /> Edit
            </button>
          </div>

          <div className="services-list">
            <div className="service-item">
              <div className="service-info">
                <span className="service-name">Design Service</span>
                <span className={`service-status ${bookingData.designRequired ? 'included' : 'not-included'}`}>
                  {bookingData.designRequired ? 'Included' : 'Not selected'}
                </span>
              </div>
              {bookingData.designRequired && (
                <span className="service-price">+₹5,000</span>
              )}
            </div>

            {bookingData.additionalServices?.map(service => (
              <div className="service-item" key={service}>
                <div className="service-info">
                  <span className="service-name">
                    {service === 'photography' && 'Photography'}
                    {service === 'videography' && 'Videography'}
                    {service === 'socialMedia' && 'Social Media Management'}
                    {service === 'performanceTracking' && 'Performance Tracking'}
                  </span>
                  <span className="service-status included">Included</span>
                </div>
                <span className="service-price">
                  +₹{
                    service === 'photography' ? '5,000' :
                    service === 'videography' ? '10,000' :
                    service === 'socialMedia' ? '3,000' : '2,000'
                  }
                </span>
              </div>
            ))}

            {!bookingData.additionalServices?.length && !bookingData.designRequired && (
              <p className="no-services">No additional services selected</p>
            )}
          </div>
        </div>

        {/* Timeline Section */}
        {bookingData.startDate && (
          <div className="summary-section">
            <div className="section-header">
              <h4>
                <FaClock className="section-icon" />
                Campaign Timeline
              </h4>
              <button 
                className="edit-section-btn"
                onClick={() => handleEdit(3)}
              >
                <FaEdit /> Edit
              </button>
            </div>

            <div className="timeline-grid">
              <div className="timeline-card">
                <span className="timeline-label">Start Date</span>
                <span className="timeline-value">{formatDate(bookingData.startDate)}</span>
              </div>
              {bookingData.duration && (
                <div className="timeline-card">
                  <span className="timeline-label">End Date</span>
                  <span className="timeline-value">
                    {formatDate(new Date(new Date(bookingData.startDate).getTime() + bookingData.duration * 24 * 60 * 60 * 1000))}
                  </span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Price Breakdown */}
        <div className="price-section">
          <h4>Price Details</h4>
          
          <div className="price-breakdown">
            <div className="price-row">
              <span>Base Price ({bookingData.duration || 30} days @ ₹{bookingData.selectedFormat?.pricing?.daily || 500}/day)</span>
              <span>₹{price.basePrice.toLocaleString()}</span>
            </div>
            
            {price.discountPercentage > 0 && (
              <div className="price-row discount">
                <span>Duration Discount ({price.discountPercentage}%)</span>
                <span>-₹{price.discountAmount.toLocaleString()}</span>
              </div>
            )}
            
            <div className="price-row">
              <span>Subtotal after discount</span>
              <span>₹{(price.basePrice - price.discountAmount).toLocaleString()}</span>
            </div>
            
            {price.additionalCosts > 0 && (
              <div className="price-row">
                <span>Additional Services</span>
                <span>+₹{price.additionalCosts.toLocaleString()}</span>
              </div>
            )}
            
            <div className="price-row">
              <span>Subtotal</span>
              <span>₹{price.subtotal.toLocaleString()}</span>
            </div>
            
            <div className="price-row gst">
              <span>GST (18%)</span>
              <span>₹{price.gst.toLocaleString()}</span>
            </div>
            
            <div className="price-row total">
              <span>Total Amount</span>
              <span className="total-amount">₹{Math.round(price.total).toLocaleString()}</span>
            </div>
          </div>
          
          <div className="price-notes">
            <p className="note-item">
              <FaShieldAlt /> Best Price Guarantee - We'll match any genuine quote
            </p>
            <p className="note-item">
              *Prices are estimates and subject to final confirmation
            </p>
          </div>
        </div>
      </div>

      <div className="summary-footer">
        <div className="action-buttons">
          <button 
            className="download-quote-btn"
            onClick={onDownloadQuote}
          >
            <FaDownload /> Download Quote
          </button>
          <button 
            className="proceed-btn"
            onClick={handleProceed}
          >
            Proceed to Confirmation <FaArrowRight />
          </button>
        </div>
        
        <div className="guarantee-badges">
          <div className="badge">
            <FaCheckCircle /> Secure Payment
          </div>
          <div className="badge">
            <FaCheckCircle /> 24/7 Support
          </div>
          <div className="badge">
            <FaCheckCircle /> Money-back Guarantee
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingSummary;