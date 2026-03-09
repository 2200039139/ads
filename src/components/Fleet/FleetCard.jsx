import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  FaMotorcycle, 
  FaCalendarAlt, 
  FaMapMarkerAlt, 
  FaCog, 
  FaCheckCircle, 
  FaTimesCircle,
  FaClock,
  FaRoute
} from 'react-icons/fa';
import './FleetCard.css';

const FleetCard = ({ vehicle, index }) => {
  const getStatusClass = (status) => {
    switch(status) {
      case 'available': return 'status-available';
      case 'booked': return 'status-booked';
      case 'maintenance': return 'status-maintenance';
      default: return '';
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'available': return <FaCheckCircle />;
      case 'booked': return <FaTimesCircle />;
      case 'maintenance': return <FaCog />;
      default: return null;
    }
  };

  return (
    <motion.div 
      className="fleet-card"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      whileHover={{ y: -5 }}
    >
      <div className="card-header">
        <div className="vehicle-icon-wrapper">
          <FaMotorcycle className="vehicle-icon" />
        </div>
        <div className="vehicle-info">
          <h3>{vehicle.model}</h3>
          <span className="registration">{vehicle.registration}</span>
        </div>
        <div className={`vehicle-status ${getStatusClass(vehicle.status)}`}>
          {getStatusIcon(vehicle.status)}
          <span>{vehicle.status.charAt(0).toUpperCase() + vehicle.status.slice(1)}</span>
        </div>
      </div>

      <div className="card-body">
        <div className="vehicle-specs">
          <div className="spec">
            <FaCalendarAlt className="spec-icon" />
            <div className="spec-info">
              <span className="spec-label">Year</span>
              <span className="spec-value">{vehicle.year}</span>
            </div>
          </div>
          <div className="spec">
            <FaCog className="spec-icon" />
            <div className="spec-info">
              <span className="spec-label">Type</span>
              <span className="spec-value">{vehicle.type}</span>
            </div>
          </div>
          <div className="spec">
            <FaRoute className="spec-icon" />
            <div className="spec-info">
              <span className="spec-label">Daily Route</span>
              <span className="spec-value">{vehicle.route || 'Flexible'}</span>
            </div>
          </div>
          <div className="spec">
            <FaClock className="spec-icon" />
            <div className="spec-info">
              <span className="spec-label">Operation</span>
              <span className="spec-value">{vehicle.operationHours || '6 AM - 10 PM'}</span>
            </div>
          </div>
        </div>

        <div className="vehicle-features">
          <h4>Features</h4>
          <div className="feature-tags">
            {vehicle.features?.map((feature, idx) => (
              <span key={idx} className="feature-tag">{feature}</span>
            ))}
          </div>
        </div>

        {vehicle.lastMaintenance && (
          <div className="maintenance-info">
            <span className="maintenance-label">Last Maintenance:</span>
            <span className="maintenance-date">{vehicle.lastMaintenance}</span>
            {vehicle.nextMaintenance && (
              <span className="maintenance-next">Next: {vehicle.nextMaintenance}</span>
            )}
          </div>
        )}
      </div>

      <div className="card-footer">
        {vehicle.status === 'available' ? (
          <Link to={`/booking?vehicle=${vehicle.id}`} className="book-vehicle-btn">
            Book This Vehicle
          </Link>
        ) : (
          <button className="notify-btn" disabled>
            Notify When Available
          </button>
        )}
        
        {vehicle.status === 'available' && (
          <span className="availability-badge">
            Available from {vehicle.availableFrom || 'Now'}
          </span>
        )}
      </div>
    </motion.div>
  );
};

export default FleetCard;
