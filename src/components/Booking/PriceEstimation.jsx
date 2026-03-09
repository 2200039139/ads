// components/Booking/PriceEstimation.jsx
import React from 'react';
import { motion } from 'framer-motion';
import { FaRupeeSign, FaDownload, FaSpinner, FaCheckCircle, FaClock, FaInfoCircle } from 'react-icons/fa';
import './PriceEstimation.css';

const PriceEstimation = ({ price, onDownload, loading }) => {
  if (loading) {
    return (
      <div className="price-estimation loading">
        <FaSpinner className="spinner" />
        <p>Calculating your price...</p>
      </div>
    );
  }

  if (!price) {
    return (
      <div className="price-estimation error">
        <p>Unable to calculate price. Please try again.</p>
      </div>
    );
  }

  // Handle different price structures
  const breakdown = price.breakdown || price;
  const estimate = price.estimate || price;
  
  // Get service name safely
  const serviceName = estimate?.service?.name || 
                     estimate?.serviceType || 
                     'Advertising Service';

  return (
    <motion.div 
      className="price-estimation"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
    >
      <div className="estimation-header">
        <h3>Price Estimate</h3>
        <span className="estimation-badge">
          <FaClock /> Estimated
        </span>
      </div>

      <div className="price-breakdown">
        {/* Base Price */}
        <div className="breakdown-item">
          <span className="item-label">
            Base Price ({serviceName})
          </span>
          <span className="item-value">
            ₹{breakdown.basePrice?.toLocaleString() || '0'}
          </span>
        </div>

        {/* Duration Discount */}
        {breakdown.discount > 0 && (
          <div className="breakdown-item discount">
            <span className="item-label">
              Duration Discount ({breakdown.discountPercentage || 0}%)
            </span>
            <span className="item-value">-₹{breakdown.discount?.toLocaleString()}</span>
          </div>
        )}

        {/* Route Multiplier */}
        {breakdown.routeMultiplier > 1 && (
          <div className="breakdown-item">
            <span className="item-label">
              Route Premium (x{breakdown.routeMultiplier})
            </span>
            <span className="item-value">
              +₹{(breakdown.basePrice * (breakdown.routeMultiplier - 1))?.toLocaleString()}
            </span>
          </div>
        )}

        {/* Subtotal */}
        <div className="breakdown-item subtotal">
          <span className="item-label">Subtotal</span>
          <span className="item-value">₹{breakdown.subtotal?.toLocaleString()}</span>
        </div>

        {/* Additional Services */}
        {breakdown.additionalCosts > 0 && (
          <>
            <div className="breakdown-divider"></div>
            {estimate.designRequired && (
              <div className="breakdown-item">
                <span className="item-label">Design Service</span>
                <span className="item-value">+₹5,000</span>
              </div>
            )}
            {estimate.additionalServices?.includes('photography') && (
              <div className="breakdown-item">
                <span className="item-label">Photography</span>
                <span className="item-value">+₹5,000</span>
              </div>
            )}
            {estimate.additionalServices?.includes('videography') && (
              <div className="breakdown-item">
                <span className="item-label">Videography</span>
                <span className="item-value">+₹10,000</span>
              </div>
            )}
            {estimate.additionalServices?.includes('socialMedia') && (
              <div className="breakdown-item">
                <span className="item-label">Social Media</span>
                <span className="item-value">+₹3,000</span>
              </div>
            )}
            {estimate.additionalServices?.includes('performanceTracking') && (
              <div className="breakdown-item">
                <span className="item-label">Performance Tracking</span>
                <span className="item-value">+₹2,000</span>
              </div>
            )}
          </>
        )}

        {/* GST */}
        <div className="breakdown-item gst">
          <span className="item-label">GST (18%)</span>
          <span className="item-value">₹{breakdown.gst?.toLocaleString()}</span>
        </div>

        {/* Total */}
        <div className="breakdown-item total">
          <span className="item-label">Total Amount</span>
          <span className="item-value total-price">
            <FaRupeeSign /> {breakdown.total?.toLocaleString()}
          </span>
        </div>
      </div>

      {/* Campaign Details Summary */}
      <div className="campaign-summary">
        <h4>Campaign Details</h4>
        <div className="summary-row">
          <span>Duration:</span>
          <span>{estimate.duration || 30} days</span>
        </div>
        <div className="summary-row">
          <span>Vehicles:</span>
          <span>{estimate.numberOfAutos || 1}</span>
        </div>
        {estimate.routeType && (
          <div className="summary-row">
            <span>Route Type:</span>
            <span className="route-type">{estimate.routeType}</span>
          </div>
        )}
      </div>

      {/* Download Button */}
      <button 
        className="download-estimate-btn"
        onClick={onDownload}
      >
        <FaDownload /> Download Quote PDF
      </button>

      <p className="estimate-note">
        <FaInfoCircle /> This is an estimated price. Final price may vary based on specific requirements.
      </p>
    </motion.div>
  );
};

export default PriceEstimation;