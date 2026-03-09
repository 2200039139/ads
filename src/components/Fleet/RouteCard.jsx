import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  FaRoute, 
  FaClock, 
  FaMapMarkerAlt, 
  FaUsers, 
  FaEye,
  FaArrowRight,
  FaBuilding,
  FaHome,
  FaUniversity,
  FaShoppingCart,
  FaRoad
} from 'react-icons/fa';
import './RouteCard.css';

const RouteCard = ({ route, index, onSelect, isSelected }) => {
  const getCategoryIcon = (category) => {
    switch(category) {
      case 'commercial': return <FaBuilding />;
      case 'residential': return <FaHome />;
      case 'educational': return <FaUniversity />;
      case 'market': return <FaShoppingCart />;
      case 'highway': return <FaRoad />;
      default: return <FaRoute />;
    }
  };

  const getCategoryClass = (category) => {
    switch(category) {
      case 'commercial': return 'category-commercial';
      case 'residential': return 'category-residential';
      case 'educational': return 'category-educational';
      case 'market': return 'category-market';
      case 'highway': return 'category-highway';
      default: return '';
    }
  };

  return (
    <motion.div 
      className={`route-card ${isSelected ? 'selected' : ''}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      whileHover={{ y: -5 }}
      onClick={() => onSelect(route)}
    >
      <div className="route-header">
        <div className={`route-icon ${getCategoryClass(route.category)}`}>
          {getCategoryIcon(route.category)}
        </div>
        <div className="route-info">
          <h3>{route.name}</h3>
          <span className="route-area">
            <FaMapMarkerAlt /> {route.area}
          </span>
        </div>
        <span className={`route-category ${route.category}`}>
          {route.category}
        </span>
      </div>

      <div className="route-stats">
        <div className="stat">
          <FaClock className="stat-icon" />
          <div className="stat-content">
            <span className="stat-label">Duration</span>
            <span className="stat-value">{route.duration}</span>
          </div>
        </div>
        <div className="stat">
          <FaRoute className="stat-icon" />
          <div className="stat-content">
            <span className="stat-label">Distance</span>
            <span className="stat-value">{route.length}</span>
          </div>
        </div>
        <div className="stat">
          <FaEye className="stat-icon" />
          <div className="stat-content">
            <span className="stat-label">Daily Views</span>
            <span className="stat-value">{route.impressions}</span>
          </div>
        </div>
      </div>

      <div className="route-timings">
        <h4>Peak Hours</h4>
        <div className="timing-tags">
          {route.peakHours?.map((time, idx) => (
            <span key={idx} className="timing-tag">{time}</span>
          ))}
        </div>
      </div>

      <div className="route-landmarks">
        <h4>Key Landmarks</h4>
        <div className="landmark-tags">
          {route.landmarks?.slice(0, 3).map((landmark, idx) => (
            <span key={idx} className="landmark-tag">{landmark}</span>
          ))}
          {route.landmarks?.length > 3 && (
            <span className="landmark-tag more">+{route.landmarks.length - 3}</span>
          )}
        </div>
      </div>

      <div className="route-footer">
        <div className="route-pricing">
          <span className="price-label">Starting from</span>
          <span className="price-value">₹{route.price}/day</span>
        </div>
        <Link 
          to={`/booking?route=${route.id}`} 
          className="route-book-btn"
          onClick={(e) => e.stopPropagation()}
        >
          Book Route <FaArrowRight />
        </Link>
      </div>

      {isSelected && (
        <div className="selected-indicator">
          <FaCheckCircle />
          <span>Selected</span>
        </div>
      )}
    </motion.div>
  );
};

export default RouteCard;