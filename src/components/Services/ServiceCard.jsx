import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FaEye, FaRuler, FaClock, FaRupeeSign, FaInfoCircle, FaArrowRight } from 'react-icons/fa';
import './ServiceCard.css';

const ServiceCard = ({ service, index, onViewDetails }) => {
  // Add a console log to debug
  console.log('ServiceCard rendered with onViewDetails:', typeof onViewDetails);

  return (
    <motion.div 
      className="service-card"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      whileHover={{ y: -10 }}
    >
      <div className="service-image">
        <div className="image-placeholder">
          <span className="service-icon">{service.icon || '📢'}</span>
        </div>
        {service.popular && <div className="popular-badge">Popular</div>}
        <div className="service-badge">
          {service.visibility}
        </div>
      </div>

      <div className="service-content">
        <h3 className="service-title">{service.name}</h3>
        <p className="service-description">{service.shortDescription || service.description}</p>

        <div className="service-specs">
          <div className="spec-item">
            <FaRuler className="spec-icon" />
            <span>{service.dimensions}</span>
          </div>
          <div className="spec-item">
            <FaClock className="spec-icon" />
            <span>Min. {service.minDuration}</span>
          </div>
          <div className="spec-item">
            <FaEye className="spec-icon" />
            <span>{service.visibility}</span>
          </div>
        </div>

        <div className="service-features">
          <h4>Key Features:</h4>
          <ul>
            {service.features?.slice(0, 3).map((feature, idx) => (
              <li key={idx}>{feature}</li>
            ))}
          </ul>
        </div>

        <div className="service-pricing">
          <div className="price-item">
            <span className="price-label">Daily</span>
            <span className="price-value">
              <FaRupeeSign /> {service.pricing?.daily?.toLocaleString()}
            </span>
          </div>
          <div className="price-item">
            <span className="price-label">Monthly</span>
            <span className="price-value highlight">
              <FaRupeeSign /> {service.pricing?.monthly?.toLocaleString()}
            </span>
          </div>
        </div>

        <div className="service-actions">
          <button 
            className="details-btn"
            onClick={() => {
              console.log('Details button clicked for service:', service.name);
              if (onViewDetails) {
                onViewDetails(service);
              } else {
                console.error('onViewDetails is not defined');
              }
            }}
          >
            <FaInfoCircle /> View Details
          </button>
          <Link to={`/booking?service=${service._id}`} className="book-btn">
            Book Now <FaArrowRight />
          </Link>
        </div>
      </div>
    </motion.div>
  );
};

export default ServiceCard;