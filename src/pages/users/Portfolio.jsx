import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaSpinner, FaEye, FaHeart, FaStar } from 'react-icons/fa';
import api from '../../services/api';
import './Portfolio.css';

const Portfolio = () => {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [selectedCampaign, setSelectedCampaign] = useState(null);

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const fetchCampaigns = async () => {
    try {
      const response = await api.get('/portfolio/campaigns');
      setCampaigns(response.data.campaigns || []);
    } catch (error) {
      console.error('Error fetching campaigns:', error);
    } finally {
      setLoading(false);
    }
  };

  const categories = ['all', 'Food', 'Fashion', 'Retail', 'Education', 'Tech'];
  
  const filteredCampaigns = filter === 'all' 
    ? campaigns 
    : campaigns.filter(c => c.category === filter);

  if (loading) {
    return (
      <div className="loading-container">
        <FaSpinner className="spinner" />
        <p>Loading portfolio...</p>
      </div>
    );
  }

  return (
    <div className="portfolio-page">
      {/* Hero Section */}
      <section className="portfolio-hero">
        <div className="container">
          <motion.div 
            className="hero-content"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1>Our Success Stories</h1>
            <p>Real results from real businesses</p>
          </motion.div>
        </div>
      </section>

      {/* Filter Section */}
      <section className="filter-section">
        <div className="container">
          <div className="filter-buttons">
            {categories.map(cat => (
              <button
                key={cat}
                className={`filter-btn ${filter === cat ? 'active' : ''}`}
                onClick={() => setFilter(cat)}
              >
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Campaigns Grid */}
      <section className="campaigns-section">
        <div className="container">
          <div className="campaigns-grid">
            {filteredCampaigns.map((campaign, index) => (
              <motion.div 
                key={campaign._id}
                className="campaign-card"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => setSelectedCampaign(campaign)}
              >
                <div className="campaign-image">
                  <img src={campaign.image || '/api/placeholder/400/300'} alt={campaign.title} />
                </div>
                <div className="campaign-content">
                  <span className="campaign-category">{campaign.category}</span>
                  <h3>{campaign.title}</h3>
                  <p className="campaign-client">for {campaign.client}</p>
                  <div className="campaign-stats">
                    <span><FaEye /> {campaign.views}k</span>
                    <span><FaHeart /> {campaign.likes}</span>
                    <span><FaStar /> {campaign.rating}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Campaign Modal */}
      {selectedCampaign && (
        <div className="modal-overlay" onClick={() => setSelectedCampaign(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <button className="close-btn" onClick={() => setSelectedCampaign(null)}>×</button>
            <div className="modal-grid">
              <div className="modal-image">
                <img src={selectedCampaign.image || '/api/placeholder/600/400'} alt={selectedCampaign.title} />
              </div>
              <div className="modal-details">
                <span className="modal-category">{selectedCampaign.category}</span>
                <h2>{selectedCampaign.title}</h2>
                <p className="modal-client">Client: {selectedCampaign.client}</p>
                <p className="modal-description">{selectedCampaign.description}</p>
                <div className="modal-metrics">
                  <div className="metric">
                    <label>Duration</label>
                    <span>{selectedCampaign.duration}</span>
                  </div>
                  <div className="metric">
                    <label>Impressions</label>
                    <span>{selectedCampaign.impressions}</span>
                  </div>
                  <div className="metric">
                    <label>Budget</label>
                    <span>₹{selectedCampaign.budget}</span>
                  </div>
                </div>
                <div className="modal-results">
                  <h3>Key Results</h3>
                  <ul>
                    {selectedCampaign.results?.map((result, idx) => (
                      <li key={idx}>✓ {result}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Portfolio;