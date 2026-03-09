import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';
// import './GetQuote.css';

const GetQuote = () => {
  const { user, isAuthenticated, requestQuote } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    serviceType: '',
    duration: 30,
    numberOfAutos: 1,
    description: '',
    budget: '',
    preferredDate: '',
    additionalInfo: ''
  });

  const serviceTypes = [
    'Full Body Wrap',
    'Side Panel',
    'Back Panel',
    'Roof-Top',
    'Interior',
    'Combo Package'
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!isAuthenticated()) {
      toast.error('Please login to request a quote');
      navigate('/login');
      return;
    }

    setLoading(true);
    
    try {
      await requestQuote({
        ...formData,
        userId: user._id,
        status: 'pending',
        amount: parseInt(formData.budget) || 0
      });
      navigate('/user/dashboard');
    } catch (error) {
      console.error('Error requesting quote:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated()) {
    return (
      <div className="get-quote-page">
        <div className="container">
          <div className="auth-required">
            <h2>Login Required</h2>
            <p>Please login to request a quote</p>
            <button onClick={() => navigate('/login')} className="login-btn">
              Go to Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="get-quote-page">
      <div className="container">
        <motion.div 
          className="quote-form-container"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1>Request a Quote</h1>
          <p>Fill in the details below and we'll get back to you with a custom quote</p>

          <form onSubmit={handleSubmit} className="quote-form">
            <div className="form-group">
              <label>Service Type *</label>
              <select
                name="serviceType"
                value={formData.serviceType}
                onChange={handleChange}
                required
              >
                <option value="">Select a service</option>
                {serviceTypes.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Duration (days) *</label>
                <input
                  type="number"
                  name="duration"
                  value={formData.duration}
                  onChange={handleChange}
                  min="1"
                  max="365"
                  required
                />
              </div>

              <div className="form-group">
                <label>Number of Autos</label>
                <input
                  type="number"
                  name="numberOfAutos"
                  value={formData.numberOfAutos}
                  onChange={handleChange}
                  min="1"
                  max="10"
                />
              </div>
            </div>

            <div className="form-group">
              <label>Campaign Description *</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="4"
                placeholder="Describe your advertising needs..."
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Estimated Budget (₹)</label>
                <input
                  type="number"
                  name="budget"
                  value={formData.budget}
                  onChange={handleChange}
                  min="0"
                  placeholder="e.g., 50000"
                />
              </div>

              <div className="form-group">
                <label>Preferred Start Date</label>
                <input
                  type="date"
                  name="preferredDate"
                  value={formData.preferredDate}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Additional Information</label>
              <textarea
                name="additionalInfo"
                value={formData.additionalInfo}
                onChange={handleChange}
                rows="3"
                placeholder="Any special requirements or questions..."
              />
            </div>

            <div className="form-actions">
              <button type="submit" className="submit-btn" disabled={loading}>
                {loading ? 'Submitting...' : 'Request Quote'}
              </button>
              <button type="button" className="cancel-btn" onClick={() => navigate('/user/dashboard')}>
                Cancel
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
};

export default GetQuote;