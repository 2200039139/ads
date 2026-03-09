// src/components/Pricing/DiscountCalculator.jsx
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FaRupeeSign, FaCalendarAlt, FaCar, FaPercentage, FaArrowRight, FaTag, FaGift } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import './DiscountCalculator.css';

const DiscountCalculator = () => {
  const [duration, setDuration] = useState(30);
  const [vehicles, setVehicles] = useState(1);
  const [basePrice, setBasePrice] = useState(69999); // Changed default to Full Body Wrap
  const [calculatedDiscount, setCalculatedDiscount] = useState(null);

  const calculateDiscount = () => {
    // Calculate base price first (price per vehicle * number of vehicles * number of months)
    const months = duration / 30;
    const baseTotal = basePrice * vehicles * months;
    
    let discountPercentage = 0;
    let finalPrice = baseTotal;

    // Duration discount (applied sequentially)
    if (duration >= 180) { // 6+ months
      discountPercentage += 25;
      finalPrice = baseTotal * 0.75; // 25% off
    } else if (duration >= 90) { // 3-5 months
      discountPercentage += 20;
      finalPrice = baseTotal * 0.80; // 20% off
    } else if (duration >= 30) { // 1-2 months
      discountPercentage += 15;
      finalPrice = baseTotal * 0.85; // 15% off
    } else if (duration >= 7) { // 1 week
      discountPercentage += 10;
      finalPrice = baseTotal * 0.90; // 10% off
    }

    // Volume discount (additional on top of duration discount)
    let volumeDiscount = 0;
    let priceAfterDuration = finalPrice;

    if (vehicles >= 10) {
      volumeDiscount = 15;
      finalPrice = priceAfterDuration * 0.85; // Additional 15% off
    } else if (vehicles >= 5) {
      volumeDiscount = 10;
      finalPrice = priceAfterDuration * 0.90; // Additional 10% off
    } else if (vehicles >= 3) {
      volumeDiscount = 5;
      finalPrice = priceAfterDuration * 0.95; // Additional 5% off
    }

    const totalDiscountPercentage = discountPercentage + volumeDiscount;
    const discountAmount = baseTotal - finalPrice;

    setCalculatedDiscount({
      percentage: totalDiscountPercentage,
      amount: Math.round(discountAmount),
      finalPrice: Math.round(finalPrice),
      baseTotal: Math.round(baseTotal),
      durationDiscount: discountPercentage,
      volumeDiscount: volumeDiscount,
      months: Math.round(months * 10) / 10 // Round to 1 decimal
    });
  };

  // Format currency without decimals
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      maximumFractionDigits: 0,
      minimumFractionDigits: 0
    }).format(amount);
  };

  return (
    <motion.div 
      className="discount-calculator"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
    >
      <div className="calculator-header">
        <div className="header-icon">
          <FaPercentage />
        </div>
        <h3>Discount Calculator</h3>
        <p>See how much you can save with our discounts</p>
      </div>

      <div className="calculator-body">
        <div className="input-group">
          <label>
            <FaCalendarAlt className="input-icon" /> 
            Campaign Duration <span className="days-badge">{duration} days ({(duration/30).toFixed(1)} months)</span>
          </label>
          <div className="range-input">
            <input 
              type="range" 
              min="7" 
              max="365" 
              value={duration} 
              onChange={(e) => setDuration(parseInt(e.target.value))}
              className="duration-slider"
            />
            <div className="range-markers">
              <span className="marker" style={{ left: '0%' }}></span>
              <span className="marker" style={{ left: '25%' }}></span>
              <span className="marker" style={{ left: '50%' }}></span>
              <span className="marker" style={{ left: '75%' }}></span>
              <span className="marker" style={{ left: '100%' }}></span>
            </div>
          </div>
          <div className="range-labels">
            <span>7d</span>
            <span>30d</span>
            <span>90d</span>
            <span>180d</span>
            <span>365d</span>
          </div>
        </div>

        <div className="input-group">
          <label>
            <FaCar className="input-icon" /> Number of Vehicles
          </label>
          <div className="vehicle-selector">
            <button 
              onClick={() => setVehicles(Math.max(1, vehicles - 1))}
              className="vehicle-btn"
              disabled={vehicles <= 1}
            >
              −
            </button>
            <span className="vehicle-count">{vehicles}</span>
            <button 
              onClick={() => setVehicles(vehicles + 1)}
              className="vehicle-btn"
            >
              +
            </button>
          </div>
          <div className="vehicle-note">
            {vehicles >= 3 && (
              <motion.span 
                className="discount-hint"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
              >
                <FaTag /> 5% volume discount
              </motion.span>
            )}
            {vehicles >= 5 && (
              <motion.span 
                className="discount-hint"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
              >
                <FaTag /> 10% volume discount
              </motion.span>
            )}
            {vehicles >= 10 && (
              <motion.span 
                className="discount-hint"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
              >
                <FaTag /> 15% volume discount
              </motion.span>
            )}
          </div>
        </div>

        <div className="input-group">
          <label>
            <FaGift className="input-icon" /> Base Package
          </label>
          <select 
            value={basePrice} 
            onChange={(e) => setBasePrice(parseInt(e.target.value))}
            className="price-select"
          >
            <option value={24999}>Side Panel - ₹24,999/month</option>
            <option value={44999}>Roof-Top - ₹44,999/month</option>
            <option value={69999}>Full Body Wrap - ₹69,999/month</option>
            <option value={39999}>Essential Combo - ₹39,999/month</option>
            <option value={59999}>Max Visibility Combo - ₹59,999/month</option>
            <option value={79999}>Full Coverage Combo - ₹79,999/month</option>
          </select>
        </div>

        <motion.button 
          className="calculate-discount-btn"
          onClick={calculateDiscount}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          Calculate Your Savings
        </motion.button>

        {calculatedDiscount && (
          <motion.div 
            className="discount-result"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <div className="result-header">
              <h4>Your Estimated Savings</h4>
              <motion.span 
                className="discount-percentage-badge"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
              >
                {calculatedDiscount.percentage}% OFF
              </motion.span>
            </div>

            <div className="price-breakdown">
              <div className="breakdown-row">
                <span>Base Price ({calculatedDiscount.months} months):</span>
                <span className="base-price">
                  <FaRupeeSign /> {formatCurrency(calculatedDiscount.baseTotal)}
                </span>
              </div>
              
              {calculatedDiscount.durationDiscount > 0 && (
                <div className="breakdown-row discount">
                  <span>Duration Discount ({calculatedDiscount.durationDiscount}%):</span>
                  <span className="discount-amount">
                    − <FaRupeeSign /> {formatCurrency(calculatedDiscount.baseTotal * calculatedDiscount.durationDiscount / 100)}
                  </span>
                </div>
              )}
              
              {calculatedDiscount.volumeDiscount > 0 && (
                <div className="breakdown-row discount">
                  <span>Volume Discount ({calculatedDiscount.volumeDiscount}%):</span>
                  <span className="discount-amount">
                    − <FaRupeeSign /> {formatCurrency((calculatedDiscount.baseTotal * (100 - calculatedDiscount.durationDiscount) / 100) * calculatedDiscount.volumeDiscount / 100)}
                  </span>
                </div>
              )}
              
              <div className="breakdown-row total">
                <span>You Save Total:</span>
                <span className="saved-amount">
                  − <FaRupeeSign /> {formatCurrency(calculatedDiscount.amount)}
                </span>
              </div>
              
              <div className="breakdown-row final">
                <span>Final Price:</span>
                <span className="final-price">
                  <FaRupeeSign /> {formatCurrency(calculatedDiscount.finalPrice)}
                </span>
              </div>
            </div>

            <div className="discount-actions">
              <Link to="/booking" className="get-quote-btn">
                Get This Quote <FaArrowRight />
              </Link>
              <p className="price-note">
                *Final price may vary based on specific requirements
              </p>
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

export default DiscountCalculator;