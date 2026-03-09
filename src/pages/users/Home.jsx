import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaArrowRight, FaCheckCircle, FaSpinner } from 'react-icons/fa';
import HeroSection from '../../components/Home/HeroSection';
import HowItWorks from '../../components/Home/HowItWorks';
import WhyChooseUs from '../../components/Home/WhyChooseUs';
import Statistics from '../../components/Home/Statistics';
// import Testimonials from './Testimonials';
import api from '../../services/api';
import Testimonials from '../../components/Home/Testimonials'
import './Home.css';
// C:\Users\manee\OneDrive\Desktop\Mohan\frontend\src\components\Home\HeroSection.jsx
const Home = () => {
  const [stats, setStats] = useState([]);
  const [features, setFeatures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        setLoading(true);
        
        // Fetch all data in parallel
        const [statsRes, featuresRes] = await Promise.all([
          api.get('/public/stats'),
          api.get('/public/features')
        ]);

        setStats(statsRes.data.stats || []);
        setFeatures(featuresRes.data.features || []);
        setError(null);
      } catch (err) {
        console.error('Error fetching home data:', err);
        setError('Failed to load data. Please refresh the page.');
      } finally {
        setLoading(false);
      }
    };

    fetchHomeData();
  }, []);

  if (loading) {
    return (
      <div className="loading-container">
        <FaSpinner className="spinner" />
        <p>Loading amazing content...</p>
      </div>
    );
  }

  return (
    <div className="home-page">
      {/* Hero Section - Already has its own data fetching */}
      <HeroSection />
      
      {/* Statistics Section */}
      <Statistics stats={stats} />
      
      {/* Features Section */}
      <section className="features-section">
        <div className="container">
          <div className="section-header">
            <h2>Why Choose Us</h2>
            <p>Discover the advantages of mobile advertising with us</p>
          </div>
          <div className="features-grid">
            {features.map((feature, index) => (
              <motion.div 
                key={feature._id || index}
                className="feature-card"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <div className="feature-icon">{feature.icon}</div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <HowItWorks />

      {/* Why Choose Us */}
      <WhyChooseUs />

      {/* Testimonials */}
      <Testimonials />

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-content">
            <h2>Ready to Start Your Campaign?</h2>
            <p>Join hundreds of satisfied clients who trust us with their advertising</p>
            <div className="cta-buttons">
              <Link to="/booking" className="primary-btn">
                Get Free Quote
              </Link>
              <Link to="/contact" className="secondary-btn">
                Contact Us
              </Link>
            </div>
            <div className="trust-badges">
              <span><FaCheckCircle /> No Hidden Costs</span>
              <span><FaCheckCircle /> Flexible Durations</span>
              <span><FaCheckCircle /> 24/7 Support</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;