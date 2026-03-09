import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FaSpinner, FaDownload } from 'react-icons/fa';
import api from '../../services/api';
import PricingCalculator from '../../components/Services/PricingCalculator';
import './Pricing.css';

const Pricing = () => {
  const [packages, setPackages] = useState([]);
  const [pricingFactors, setPricingFactors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [billingCycle, setBillingCycle] = useState('monthly');

  useEffect(() => {
    fetchPricingData();
  }, []);

  const fetchPricingData = async () => {
    try {
      const [packagesRes, factorsRes] = await Promise.all([
        api.get('/pricing/packages'),
        api.get('/pricing/factors')
      ]);
      setPackages(packagesRes.data.packages || []);
      setPricingFactors(factorsRes.data.factors || []);
    } catch (error) {
      console.error('Error fetching pricing data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <FaSpinner className="spinner" />
        <p>Loading pricing...</p>
      </div>
    );
  }

  return (
    <div className="pricing-page">
      {/* Hero Section */}
      <section className="pricing-hero">
        <div className="container">
          <motion.div 
            className="hero-content"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1>Simple & Transparent Pricing</h1>
            <p>Choose the perfect package for your business. No hidden costs, flexible durations.</p>
          </motion.div>
        </div>
      </section>

      {/* Billing Toggle */}
      <section className="billing-toggle-section">
        <div className="container">
          <div className="billing-toggle">
            <span className={billingCycle === 'daily' ? 'active' : ''} onClick={() => setBillingCycle('daily')}>Daily</span>
            <span className={billingCycle === 'weekly' ? 'active' : ''} onClick={() => setBillingCycle('weekly')}>Weekly</span>
            <span className={billingCycle === 'monthly' ? 'active' : ''} onClick={() => setBillingCycle('monthly')}>Monthly</span>
            <span className={billingCycle === 'quarterly' ? 'active' : ''} onClick={() => setBillingCycle('quarterly')}>Quarterly</span>
          </div>
          <p className="billing-note">Save up to 25% on longer durations</p>
        </div>
      </section>

      {/* Packages Grid */}
      <section className="packages-section">
        <div className="container">
          <motion.div 
            className="section-header"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2>Advertising Packages</h2>
            <p>Choose the package that best fits your goals</p>
          </motion.div>

          <div className="packages-grid">
            {packages.map((pkg, index) => (
              <div key={pkg._id} className={`package-card ${pkg.popular ? 'popular' : ''}`}>
                {pkg.popular && <div className="popular-badge">Most Popular</div>}
                <h3>{pkg.name}</h3>
                <div className="package-price">
                  <span className="currency">₹</span>
                  <span className="amount">
                    {billingCycle === 'daily' ? pkg.price.daily :
                     billingCycle === 'weekly' ? pkg.price.weekly :
                     billingCycle === 'monthly' ? pkg.price.monthly :
                     pkg.price.quarterly}
                  </span>
                  <span className="duration">/{billingCycle}</span>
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

      {/* Pricing Calculator */}
      <section className="calculator-section">
        <div className="container">
          <PricingCalculator />
        </div>
      </section>

      {/* Download Rate Card */}
      <section className="download-section">
        <div className="container">
          <div className="download-content">
            <h2>Download Complete Rate Card</h2>
            <p>Get detailed pricing for all advertising formats</p>
            <button className="download-btn">
              <FaDownload /> Download PDF
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Pricing;