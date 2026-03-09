import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  FaPhoneAlt, 
  FaPalette, 
  FaCar, 
  FaChartLine,
  FaArrowRight,
  FaSpinner
} from 'react-icons/fa';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import './HowItWorks.css';

const HowItWorks = () => {
  const [steps, setSteps] = useState([]);
  const [ctaData, setCtaData] = useState(null);
  const [loading, setLoading] = useState(true);

  const iconMap = {
    FaPhoneAlt: <FaPhoneAlt />,
    FaPalette: <FaPalette />,
    FaCar: <FaCar />,
    FaChartLine: <FaChartLine />
  };

  useEffect(() => {
    const fetchHowItWorksData = async () => {
      try {
        const [stepsRes, ctaRes] = await Promise.all([
          api.get('/public/how-it-works/steps'),
          api.get('/public/how-it-works/cta')
        ]);
        
        setSteps(stepsRes.data.steps || []);
        setCtaData(ctaRes.data);
      } catch (error) {
        console.error('Error fetching how it works data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchHowItWorksData();
  }, []);

  if (loading) {
    return (
      <section className="how-it-works">
        <div className="container">
          <div className="loading-spinner">
            <FaSpinner className="spinner" />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="how-it-works" id="how-it-works">
      <div className="container">
        <motion.div 
          className="section-header"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <span className="section-subtitle">{ctaData?.subtitle || 'Simple Process'}</span>
          <h2>{ctaData?.title || 'How It Works'}</h2>
          <p>{ctaData?.description || 'Get your mobile advertising campaign up and running in 4 easy steps'}</p>
        </motion.div>

        <div className="steps-wrapper">
          <div className="steps-container">
            {steps.map((step, index) => (
              <motion.div 
                key={step._id || step.id}
                className="step-item"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1, duration: 0.4 }}
              >
                <div className="step-card">
                  <div className="step-header">
                    <div className="step-number">0{step.id}</div>
                    <div className="step-icon-wrapper">
                      <div className="step-icon">{iconMap[step.icon] || <FaPhoneAlt />}</div>
                    </div>
                  </div>
                  
                  <div className="step-content">
                    <h3 className="step-title">{step.title}</h3>
                    <p className="step-description">{step.description}</p>
                    
                    <div className="step-details">
                      <h4 className="details-title">Includes:</h4>
                      <ul className="details-list">
                        {step.details?.map((detail, idx) => (
                          <li key={idx} className="detail-item">
                            <span className="bullet"></span>
                            <span>{detail}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                {index < steps.length - 1 && (
                  <div className="step-connector">
                    <div className="connector-line"></div>
                    <FaArrowRight className="connector-arrow" />
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>

        <motion.div 
          className="process-cta"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <div className="cta-content">
            <div className="cta-text">
              <h3 className="cta-title">{ctaData?.ctaTitle || 'Ready to Start Your Campaign?'}</h3>
              <p className="cta-description">{ctaData?.ctaDescription || 'Join hundreds of successful brands who trust us with their advertising'}</p>
            </div>
            
            <div className="cta-buttons">
              <Link to={ctaData?.primaryBtnLink || "/booking"} className="cta-btn primary-btn">
                {ctaData?.primaryBtnText || 'Start Your Campaign'}
              </Link>
              <Link to={ctaData?.secondaryBtnLink || "/portfolio"} className="cta-btn secondary-btn">
                {ctaData?.secondaryBtnText || 'View Case Studies'}
              </Link>
            </div>
          </div>
          
          <div className="cta-stats">
            {ctaData?.stats?.map((stat, index) => (
              <div key={index} className="stat-item">
                <div className="stat-value">{stat.value}</div>
                <div className="stat-label">{stat.label}</div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default HowItWorks;