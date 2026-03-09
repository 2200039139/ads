import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  FaTimes, 
  FaRuler, 
  FaClock, 
  FaEye, 
  FaRupeeSign,
  FaCheck,
  FaInfoCircle,
  FaImage,
  FaFileAlt,
  FaWhatsapp,
  FaPhone,
  FaArrowRight
} from 'react-icons/fa';
import './ServiceDetailModal.css';

const ServiceDetailModal = ({ service, onClose }) => {
  const [activeTab, setActiveTab] = useState('details');

  return (
    <AnimatePresence>
      <motion.div 
        className="modal-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div 
          className="modal-container"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.8, opacity: 0 }}
          onClick={e => e.stopPropagation()}
        >
          <button className="modal-close" onClick={onClose}>
            <FaTimes />
          </button>

          <div className="modal-content">
            <div className="modal-header">
              <div className="service-icon-large">
                {service.icon || '📢'}
              </div>
              <div>
                <h2>{service.name}</h2>
                <p>{service.description}</p>
              </div>
              <span className="visibility-badge">{service.visibility}</span>
            </div>

            <div className="modal-tabs">
              <button 
                className={`tab-btn ${activeTab === 'details' ? 'active' : ''}`}
                onClick={() => setActiveTab('details')}
              >
                <FaInfoCircle /> Details
              </button>
              <button 
                className={`tab-btn ${activeTab === 'specs' ? 'active' : ''}`}
                onClick={() => setActiveTab('specs')}
              >
                <FaRuler /> Specifications
              </button>
              <button 
                className={`tab-btn ${activeTab === 'gallery' ? 'active' : ''}`}
                onClick={() => setActiveTab('gallery')}
              >
                <FaImage /> Gallery
              </button>
            </div>

            <div className="modal-body">
              {activeTab === 'details' && (
                <motion.div 
                  className="tab-pane"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  <div className="features-section">
                    <h3>Features</h3>
                    <ul className="features-list">
                      {service.features?.map((feature, index) => (
                        <li key={index}>
                          <FaCheck className="check-icon" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="dimensions-section">
                    <h3>Dimensions & Specifications</h3>
                    <div className="spec-grid">
                      <div className="spec-item">
                        <span className="spec-label">Dimensions</span>
                        <span className="spec-value">{service.dimensions}</span>
                      </div>
                      <div className="spec-item">
                        <span className="spec-label">Material</span>
                        <span className="spec-value">{service.material}</span>
                      </div>
                      <div className="spec-item">
                        <span className="spec-label">Min. Duration</span>
                        <span className="spec-value">{service.minDuration}</span>
                      </div>
                      <div className="spec-item">
                        <span className="spec-label">Installation Time</span>
                        <span className="spec-value">4-6 hours</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'specs' && (
                <motion.div 
                  className="tab-pane"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  <div className="technical-specs">
                    <h3>Technical Specifications</h3>
                    
                    <div className="specs-table">
                      <div className="spec-row">
                        <div className="spec-title">Material Quality</div>
                        <div className="spec-detail">Premium-grade vinyl with UV protection</div>
                      </div>
                      <div className="spec-row">
                        <div className="spec-title">Lamination</div>
                        <div className="spec-detail">Gloss/Matt finish available</div>
                      </div>
                      <div className="spec-row">
                        <div className="spec-title">Durability</div>
                        <div className="spec-detail">6-12 months outdoor life</div>
                      </div>
                      <div className="spec-row">
                        <div className="spec-title">Weather Resistance</div>
                        <div className="spec-detail">Rain, sun, dust proof</div>
                      </div>
                      <div className="spec-row">
                        <div className="spec-title">Application Method</div>
                        <div className="spec-detail">Professional wet/dry application</div>
                      </div>
                      <div className="spec-row">
                        <div className="spec-title">Removal</div>
                        <div className="spec-detail">No residue, paint-safe</div>
                      </div>
                    </div>
                  </div>

                  <div className="pricing-details">
                    <h3>Pricing Options</h3>
                    <div className="pricing-grid">
                      <div className="price-card">
                        <div className="price-label">Daily</div>
                        <div className="price-amount">
                          <FaRupeeSign /> {service.pricing?.daily?.toLocaleString()}
                        </div>
                        <div className="price-note">Min. 7 days</div>
                      </div>
                      <div className="price-card popular">
                        <div className="price-label">Weekly</div>
                        <div className="price-amount">
                          <FaRupeeSign /> {service.pricing?.weekly?.toLocaleString()}
                        </div>
                        <div className="price-note">Save 10%</div>
                      </div>
                      <div className="price-card">
                        <div className="price-label">Monthly</div>
                        <div className="price-amount">
                          <FaRupeeSign /> {service.pricing?.monthly?.toLocaleString()}
                        </div>
                        <div className="price-note">Save 20%</div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'gallery' && (
                <motion.div 
                  className="tab-pane"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                >
                  <div className="gallery-section">
                    <h3>Gallery</h3>
                    <div className="gallery-grid">
                      {[1, 2, 3, 4].map((item) => (
                        <div key={item} className="gallery-item">
                          <div className="gallery-image-placeholder">
                            <FaImage className="placeholder-icon" />
                          </div>
                          <div className="gallery-caption">
                            {service.name} - Example {item}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </div>

            <div className="modal-footer">
              <div className="quick-actions">
                <a href="tel:+919876543210" className="quick-action-btn">
                  <FaPhone /> Call
                </a>
                <a href="https://wa.me/919876543210" target="_blank" rel="noopener noreferrer" className="quick-action-btn whatsapp">
                  <FaWhatsapp /> WhatsApp
                </a>
                <button className="quick-action-btn download">
                  <FaFileAlt /> Rate Card
                </button>
              </div>

              <div className="main-actions">
                <Link to={`/booking?service=${service._id}`} className="book-now-btn-large">
                  Book Now <FaArrowRight />
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default ServiceDetailModal;