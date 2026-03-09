import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FaArrowRight, FaFilter, FaSearch, FaSpinner, FaInfoCircle } from 'react-icons/fa';
import api from '../../services/api';
import ServiceCard from '../../components/Services/ServiceCard';
import ServiceDetailModal from '../../components/Services/ServiceDetailModal';
// import './Services.css';

const Services = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterCategory, setFilterCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedService, setSelectedService] = useState(null);

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      const response = await api.get('/services');
      setServices(response.data.services || []);
    } catch (error) {
      console.error('Error fetching services:', error);
    } finally {
      setLoading(false);
    }
  };

  const categories = [
    { id: 'all', name: 'All Services' },
    { id: 'full-wrap', name: 'Full Body Wrap' },
    { id: 'side-panel', name: 'Side Panel' },
    { id: 'back-panel', name: 'Back Panel' },
    { id: 'rooftop', name: 'Roof-Top' },
    { id: 'interior', name: 'Interior' },
    { id: 'combo', name: 'Combo Packages' }
  ];

  const filteredServices = services.filter(service => {
    const matchesCategory = filterCategory === 'all' || service.category === filterCategory;
    const matchesSearch = service.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         service.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  if (loading) {
    return (
      <div className="loading-container">
        <FaSpinner className="spinner" />
        <p>Loading services...</p>
      </div>
    );
  }

  return (
    <div className="services-page">
      {/* Hero Section */}
      <section className="services-hero">
        <div className="container">
          <motion.div 
            className="hero-content"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1>Advertising Services</h1>
            <p>Choose from multiple advertising formats to reach your target audience effectively. All our services come with professional installation and quality assurance.</p>
            
            <div className="hero-stats">
              <div className="stat">
                <h3>{services.length}+</h3>
                <p>Service Options</p>
              </div>
              <div className="stat">
                <h3>24-48h</h3>
                <p>Installation Time</p>
              </div>
              <div className="stat">
                <h3>100%</h3>
                <p>Weather Proof</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Services Navigation */}
      <section className="services-navigation">
        <div className="container">
          <div className="nav-wrapper">
            <div className="categories">
              {categories.map(category => (
                <button
                  key={category.id}
                  className={`category-btn ${filterCategory === category.id ? 'active' : ''}`}
                  onClick={() => setFilterCategory(category.id)}
                >
                  {category.name}
                </button>
              ))}
            </div>

            <div className="search-box">
              <FaSearch className="search-icon" />
              <input
                type="text"
                placeholder="Search services..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="services-grid-section">
        <div className="container">
          {filteredServices.length > 0 ? (
            <div className="services-grid">
              {filteredServices.map((service, index) => (
                <ServiceCard 
                  key={service._id} 
                  service={service}
                  index={index}
                  onViewDetails={setSelectedService} // Pass the function here
                />
              ))}
            </div>
          ) : (
            <div className="no-results">
              <FaInfoCircle className="no-results-icon" />
              <h3>No services found</h3>
              <p>Try adjusting your search or filter criteria</p>
              <button 
                className="clear-filters-btn"
                onClick={() => {
                  setFilterCategory('all');
                  setSearchTerm('');
                }}
              >
                Clear Filters
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="why-choose-us">
        <div className="container">
          <motion.div 
            className="section-header"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2>Why Choose Our Services</h2>
            <p>We deliver quality, visibility, and results</p>
          </motion.div>

          <div className="benefits-grid">
            <div className="benefit-item">
              <div className="benefit-icon">🎯</div>
              <h3>Targeted Reach</h3>
              <p>Choose specific routes to reach your exact target audience</p>
            </div>
            <div className="benefit-item">
              <div className="benefit-icon">🛡️</div>
              <h3>Premium Materials</h3>
              <p>High-quality vinyl with UV protection and weather resistance</p>
            </div>
            <div className="benefit-item">
              <div className="benefit-icon">⚡</div>
              <h3>Quick Installation</h3>
              <p>Professional installation within 24-48 hours</p>
            </div>
            <div className="benefit-item">
              <div className="benefit-icon">📊</div>
              <h3>Performance Tracking</h3>
              <p>Detailed reports with impressions and route coverage</p>
            </div>
          </div>
        </div>
      </section>

      {/* Service Detail Modal */}
      {selectedService && (
        <ServiceDetailModal 
          service={selectedService} 
          onClose={() => setSelectedService(null)} 
        />
      )}
    </div>
  );
};

export default Services;