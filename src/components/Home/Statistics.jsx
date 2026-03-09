import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaCar, FaEye, FaMapMarkedAlt, FaSmile, FaSpinner } from 'react-icons/fa';

import api from '../../services/api';

const Statistics = ({ stats: propStats }) => {
  const [stats, setStats] = useState(propStats || []);
  const [coverage, setCoverage] = useState(null);
  const [loading, setLoading] = useState(!propStats);

  const iconMap = {
    FaCar: <FaCar />,
    FaEye: <FaEye />,
    FaMapMarkedAlt: <FaMapMarkedAlt />,
    FaSmile: <FaSmile />
  };

  useEffect(() => {
    if (!propStats) {
      fetchStatisticsData();
    }
  }, [propStats]);

  const fetchStatisticsData = async () => {
    try {
      const [statsRes, coverageRes] = await Promise.all([
        api.get('/public/statistics'),
        api.get('/public/coverage')
      ]);
      
      setStats(statsRes.data.stats || []);
      setCoverage(coverageRes.data);
    } catch (error) {
      console.error('Error fetching statistics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <section className="statistics-section">
        <div className="container">
          <div className="loading-spinner">
            <FaSpinner className="spinner" />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="statistics-section">
      <div className="container">
        <motion.div 
          className="section-header"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2>Our Impact in Numbers</h2>
          <p>Join hundreds of successful brands who have amplified their reach with our mobile advertising platform</p>
        </motion.div>

        <div className="stats-grid">
          {stats.map((stat, index) => (
            <motion.div 
              key={stat._id || index}
              className="stat-card"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -10 }}
            >
              <div className="stat-icon">{iconMap[stat.icon] || <FaCar />}</div>
              <h3 className="stat-value">{stat.value}</h3>
              <h4 className="stat-label">{stat.label}</h4>
              <p className="stat-description">{stat.description}</p>
            </motion.div>
          ))}
        </div>

        <motion.div 
          className="coverage-info"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
        >
          <div className="coverage-content">
            <div className="coverage-text">
              <h3>{coverage?.title || 'Our Coverage Area'}</h3>
              <div className="coverage-highlight">
                <FaMapMarkedAlt className="location-icon" />
                <span>{coverage?.mainArea || 'Agrippalli & Nearby 100km Radius'}</span>
              </div>
              <p>{coverage?.description || 'Our auto rickshaws cover Agrippalli and all major locations within 100km including:'}</p>
              <ul>
                {coverage?.locations?.map((location, index) => (
                  <li key={index}>{location}</li>
                ))}
              </ul>
            </div>
            <div className="coverage-map">
              <div className="map-placeholder">
                <div className="map-center" style={{ top: '50%', left: '50%' }}>
                  <div className="pulse"></div>
                  <span className="center-label">{coverage?.centerLabel || 'Agrippalli'}</span>
                </div>
                <div className="radius-circle"></div>
                <div className="map-routes">
                  <div className="route route-1"></div>
                  <div className="route route-2"></div>
                  <div className="route route-3"></div>
                  <div className="route route-4"></div>
                </div>
                <div className="radius-text">{coverage?.radiusText || '100km Radius'}</div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Statistics;