import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FaSpinner, FaPalette, FaClock, FaUndo, FaDownload } from 'react-icons/fa';
import api from '../../services/api';
import './DesignServices.css';

const DesignServices = () => {
  const [packages, setPackages] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDesignData();
  }, []);

  const fetchDesignData = async () => {
    try {
      const [packagesRes, galleryRes] = await Promise.all([
        api.get('/design/packages'),
        api.get('/design/gallery')
      ]);
      setPackages(packagesRes.data.packages || []);
      setGallery(galleryRes.data.gallery || []);
    } catch (error) {
      console.error('Error fetching design data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <FaSpinner className="spinner" />
        <p>Loading design services...</p>
      </div>
    );
  }

  return (
    <div className="design-services-page">
      {/* Hero Section */}
      <section className="design-hero">
        <div className="container">
          <motion.div 
            className="hero-content"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1>Professional Design Services</h1>
            <p>Transform your brand with stunning, eye-catching designs</p>
          </motion.div>
        </div>
      </section>

      {/* Packages Section */}
      <section className="packages-section">
        <div className="container">
          <h2>Design Packages</h2>
          <div className="packages-grid">
            {packages.map((pkg, index) => (
              <div key={pkg._id} className={`package-card ${pkg.popular ? 'popular' : ''}`}>
                {pkg.popular && <span className="popular-badge">Most Popular</span>}
                <div className="package-icon">
                  <FaPalette />
                </div>
                <h3>{pkg.name}</h3>
                <div className="package-price">
                  <span className="currency">₹</span>
                  <span className="amount">{pkg.price}</span>
                </div>
                <div className="package-meta">
                  <span><FaClock /> {pkg.duration}</span>
                  <span><FaUndo /> {pkg.revisions}</span>
                </div>
                <ul className="package-features">
                  {pkg.features.map((feature, idx) => (
                    <li key={idx}>✓ {feature}</li>
                  ))}
                </ul>
                <Link to="/booking" className="select-btn">Select Package</Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery Section */}
      <section className="gallery-section">
        <div className="container">
          <h2>Design Gallery</h2>
          <div className="gallery-grid">
            {gallery.map(item => (
              <div key={item._id} className="gallery-item">
                <img src={item.image || '/api/placeholder/400/300'} alt={item.title} />
                <div className="gallery-overlay">
                  <h4>{item.title}</h4>
                  <p>{item.category}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Guidelines Section */}
      <section className="guidelines-section">
        <div className="container">
          <h2>Design Guidelines</h2>
          <div className="guidelines-grid">
            <div className="guideline-card">
              <h3>Dimensions</h3>
              <ul>
                <li>Full Body Wrap: Custom fit</li>
                <li>Side Panel: 48" x 36"</li>
                <li>Back Panel: 36" x 24"</li>
                <li>Roof-Top: Custom sizes</li>
              </ul>
            </div>
            <div className="guideline-card">
              <h3>Resolution</h3>
              <ul>
                <li>Print: 300 DPI minimum</li>
                <li>Digital: 72 DPI</li>
                <li>Vector files preferred</li>
              </ul>
            </div>
            <div className="guideline-card">
              <h3>Formats</h3>
              <ul>
                <li>Adobe Illustrator (.ai)</li>
                <li>Photoshop (.psd)</li>
                <li>PDF (.pdf)</li>
                <li>PNG with transparency</li>
              </ul>
            </div>
          </div>
          <div className="template-download">
            <button className="download-btn">
              <FaDownload /> Download Templates
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default DesignServices;