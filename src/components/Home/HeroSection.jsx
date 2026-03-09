import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  FaPlay, 
  FaArrowRight, 
  FaSpinner,
  FaCheckCircle,
  FaShieldAlt,
  FaRocket,
  FaStar
} from 'react-icons/fa';
import api from '../../services/api';
import './HeroSection.css';

const HeroSection = () => {
  const [heroData, setHeroData] = useState(null);
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHeroData = async () => {
      try {
        const [heroRes, statsRes] = await Promise.all([
          api.get('/public/hero'),
          api.get('/public/stats/hero')
        ]);
        
        setHeroData(heroRes.data);
        setStats(statsRes.data.stats || []);
      } catch (error) {
        console.error('Error fetching hero data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchHeroData();
  }, []);

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { 
        type: "spring", 
        stiffness: 100,
        damping: 10
      }
    }
  };

  const imageVariants = {
    hidden: { opacity: 0, scale: 0.8, rotate: -5 },
    visible: { 
      opacity: 1, 
      scale: 1, 
      rotate: 0,
      transition: { 
        type: "spring", 
        stiffness: 100,
        damping: 15,
        delay: 0.3
      }
    }
  };

  const statVariants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: { 
      opacity: 1, 
      scale: 1,
      transition: { type: "spring", stiffness: 200 }
    }
  };

  if (loading) {
    return (
      <section className="hero-section">
        <div className="container">
          <div className="hero-loading">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            >
              <FaSpinner className="loading-spinner" />
            </motion.div>
            <p>Preparing something amazing...</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="hero-section">
      <div className="hero-pattern"></div>
      <div className="container">
        <motion.div 
          className="hero-wrapper"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <div className="hero-content">
            {/* Left Content */}
            <motion.div className="hero-text" variants={itemVariants}>
              <motion.div className="hero-tagline" variants={itemVariants}>
                <span className="tagline-badge">
                  <FaStar className="tagline-icon" />
                  India's Most Trusted Mobile Advertising
                </span>
              </motion.div>

              <motion.h1 variants={itemVariants}>
                {heroData?.title || 'Turn Your Brand Into a Moving Masterpiece'}
              </motion.h1>
              
              <motion.p className="hero-description" variants={itemVariants}>
                {heroData?.subtitle || 'Transform your brand visibility with our premium auto rickshaw advertising. Reach millions daily across major cities with campaigns that captivate, engage, and convert.'}
              </motion.p>

              {/* Key Benefits */}
              <motion.div className="hero-benefits" variants={itemVariants}>
                <div className="benefit-item">
                  <FaCheckCircle className="benefit-icon" />
                  <span>Pan-India Coverage</span>
                </div>
                <div className="benefit-item">
                  <FaShieldAlt className="benefit-icon" />
                  <span>100% Brand Safety</span>
                </div>
                <div className="benefit-item">
                  <FaRocket className="benefit-icon" />
                  <span>Quick Campaign Setup</span>
                </div>
              </motion.div>

              {/* Stats Grid */}
              <motion.div className="hero-stats-grid" variants={itemVariants}>
                {stats.map((stat, index) => (
                  <motion.div 
                    key={stat._id || index} 
                    className="stat-item"
                    variants={statVariants}
                    whileHover={{ y: -3, boxShadow: "0 8px 20px rgba(0,0,0,0.08)" }}
                  >
                    <span className="stat-value">{stat.value}</span>
                    <span className="stat-label">{stat.label}</span>
                  </motion.div>
                ))}
              </motion.div>

              {/* CTA Buttons */}
              <motion.div className="hero-cta" variants={itemVariants}>
                <Link 
                  to={heroData?.primaryBtnLink || "/booking"} 
                  className="btn-primary"
                >
                  <span>Start Your Campaign</span>
                  <FaArrowRight className="btn-icon" />
                </Link>
                
                <Link 
                  to={heroData?.secondaryBtnLink || "/portfolio"} 
                  className="btn-outline"
                >
                  View Success Stories
                </Link>
                
                <button className="btn-play">
                  <FaPlay className="play-icon" />
                  <span>Watch Showreel</span>
                </button>
              </motion.div>

              {/* Trust Indicators */}
              <motion.div className="hero-trust" variants={itemVariants}>
                <div className="trust-item">
                  <span className="trust-number">10K+</span>
                  <span className="trust-label">Happy Brands</span>
                </div>
                <div className="trust-divider"></div>
                <div className="trust-item">
                  <span className="trust-number">50M+</span>
                  <span className="trust-label">Daily Views</span>
                </div>
                <div className="trust-divider"></div>
                <div className="trust-item">
                  <span className="trust-number">4.9</span>
                  <span className="trust-label">Client Rating</span>
                </div>
              </motion.div>
            </motion.div>

            {/* Right Image */}
            <motion.div 
              className="hero-visual"
              variants={imageVariants}
            >
              <div className="image-frame">
                <div className="image-glow"></div>
                <img 
                  src={heroData?.imageUrl || "https://images.unsplash.com/photo-1597391037341-314defc7b5b0?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"} 
                  alt="Auto Rickshaw Advertising"
                  className="hero-image"
                />
                
                {/* Floating Cards */}
                <motion.div 
                  className="floating-card card-1"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.8, duration: 0.5 }}
                >
                  <span className="card-icon">🚀</span>
                  <div className="card-content">
                    <span className="card-label">Campaign Reach</span>
                    <span className="card-value">2M+ Daily</span>
                  </div>
                </motion.div>

                <motion.div 
                  className="floating-card card-2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 1, duration: 0.5 }}
                >
                  <span className="card-icon">💰</span>
                  <div className="card-content">
                    <span className="card-label">Starting From</span>
                    <span className="card-value">{heroData?.badgeText || "₹999/day"}</span>
                  </div>
                </motion.div>

                <motion.div 
                  className="floating-badge"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 1.2, type: "spring", stiffness: 200 }}
                >
                  <FaStar className="badge-star" />
                  <span>Featured on Economic Times</span>
                </motion.div>
              </div>
            </motion.div>
          </div>

          {/* Client Logos Strip */}
          <motion.div 
            className="client-strip"
            variants={itemVariants}
          >
            <p className="strip-label">Trusted by industry leaders</p>
            <div className="strip-logos">
              <span>Amazon</span>
              <span>Flipkart</span>
              <span>Swiggy</span>
              <span>Zomato</span>
              <span>PhonePe</span>
              <span>Razorpay</span>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;