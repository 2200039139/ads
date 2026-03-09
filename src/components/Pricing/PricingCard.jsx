// src/components/Pricing/PricingCard.jsx
import React from 'react';
import { motion } from 'framer-motion';
import { FaCheck, FaStar } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import './PricingCard.css'
const PricingCard = ({ package: pkg, index, onSelect }) => {
  const { 
    id, 
    name, 
    description, 
    currentPrice, 
    billingCycle,
    features, 
    savings, 
    popular, 
    bestFor 
  } = pkg;

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      maximumFractionDigits: 0,
      minimumFractionDigits: 0
    }).format(price);
  };

  const getCycleLabel = (cycle) => {
    const labels = {
      daily: 'Day',
      weekly: 'Week',
      monthly: 'Month',
      quarterly: 'Quarter'
    };
    return labels[cycle] || cycle;
  };

  return (
    <motion.div 
      className={`pricing-card ${popular ? 'popular' : ''}`}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      whileHover={{ y: -10 }}
    >
      {popular && (
        <div className="popular-badge">
          <FaStar /> Most Popular
        </div>
      )}
      
      <div className="card-header">
        <h3>{name}</h3>
        <p>{description}</p>
      </div>

      <div className="card-price">
        <span className="currency">₹</span>
        <span className="amount">{formatPrice(currentPrice)}</span>
        <span className="period">/{getCycleLabel(billingCycle)}</span>
      </div>

      {savings && <div className="card-savings">{savings}</div>}

      <div className="card-features">
        <h4>What's included:</h4>
        <ul>
          {features.map((feature, idx) => (
            <li key={idx}>
              <FaCheck className="check-icon" />
              {feature}
            </li>
          ))}
        </ul>
      </div>

      <div className="card-best-for">
        <strong>Best for:</strong> {bestFor}
      </div>

      <div className="card-actions">
        <Link 
          to={`/booking?package=${id}&cycle=${billingCycle}`} 
          className="select-package-btn"
          onClick={onSelect}
        >
          Select Package
        </Link>
        <Link to={`/package-details/${id}`} className="details-link">
          View Details →
        </Link>
      </div>
    </motion.div>
  );
};

export default PricingCard;