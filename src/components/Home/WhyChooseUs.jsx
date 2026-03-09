import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  FaEye, 
  FaMoneyBillWave, 
  FaBullseye, 
  FaMapMarkerAlt,
  FaSignal,
  FaRoute,
  FaShieldAlt,
  FaHeadset,
  FaSpinner
} from 'react-icons/fa';
import api from '../../services/api';
import './WhyChooseUs.css';

const WhyChooseUs = () => {
  const [features, setFeatures] = useState([]);
  const [uspData, setUspData] = useState([]);
  const [loading, setLoading] = useState(true);

  const iconMap = {
    FaEye: <FaEye />,
    FaMoneyBillWave: <FaMoneyBillWave />,
    FaBullseye: <FaBullseye />,
    FaMapMarkerAlt: <FaMapMarkerAlt />,
    FaSignal: <FaSignal />,
    FaRoute: <FaRoute />,
    FaShieldAlt: <FaShieldAlt />,
    FaHeadset: <FaHeadset />
  };

  useEffect(() => {
    const fetchWhyChooseUsData = async () => {
      try {
        const [featuresRes, uspRes] = await Promise.all([
          api.get('/public/why-choose-us/features'),
          api.get('/public/why-choose-us/usp')
        ]);
        
        setFeatures(featuresRes.data.features || []);
        setUspData(uspRes.data.usp || []);
      } catch (error) {
        console.error('Error fetching why choose us data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchWhyChooseUsData();
  }, []);

  if (loading) {
    return (
      <section className="why-choose-us">
        <div className="container">
          <div className="loading-spinner">
            <FaSpinner className="spinner" />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="why-choose-us" id="why-choose-us">
      <div className="container">
        <motion.div 
          className="section-header"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <span className="section-subtitle">Why Choose Us</span>
          <h2>Advantages of Auto Rickshaw Advertising</h2>
          <p>Discover why hundreds of businesses choose us for their mobile advertising needs</p>
        </motion.div>

        <div className="features-grid">
          {features.map((feature, index) => (
            <motion.div 
              key={feature._id || feature.id}
              className="feature-card"
              data-index={index + 1}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.05, duration: 0.4 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="feature-icon-wrapper">
                <div className="feature-icon">{iconMap[feature.icon] || <FaEye />}</div>
              </div>
              <h3 className="feature-title">{feature.title}</h3>
              <p className="feature-description">{feature.description}</p>
            </motion.div>
          ))}
        </div>

        <motion.div 
          className="unique-selling-points"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          {uspData.map((usp, index) => (
            <div key={index} className={`usp-card usp-${index === 0 ? 'primary' : 'secondary'}`}>
              <div className="usp-content">
                <h3>{usp.title}</h3>
                <p>{usp.description}</p>
                <ul>
                  {usp.points?.map((point, idx) => (
                    <li key={idx}>{point}</li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default WhyChooseUs;