import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { 
  FaPhone, 
  FaWhatsapp, 
  FaEnvelope, 
  FaMapMarkerAlt,
  FaClock,
  FaSpinner,
  FaFacebook,
  FaInstagram,
  FaTwitter,
  FaLinkedin,
  FaYoutube,
  FaLock,
  FaUser
} from 'react-icons/fa';
import { useContact } from '../../hooks/useContact';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import './Contact.css';

const Contact = () => {
  const [loading, setLoading] = useState(false);
  const { contactInfo, loading: contactLoading, getPhoneLink, getWhatsAppLink, getEmailLink, getAddressString, getDisplayPhone } = useContact();
  const { isAuthenticated, user } = useAuth();
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: '',
    subject: '',
    message: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!isAuthenticated()) {
      toast.error('Please login to send a message');
      return;
    }

    setLoading(true);
    
    try {
      await api.post('/contact', formData);
      toast.success('Message sent successfully! We\'ll contact you soon.');
      setFormData({ ...formData, subject: '', message: '' });
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('Failed to send message. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (contactLoading) {
    return (
      <div className="loading-container">
        <FaSpinner className="spinner" />
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="contact-page">
      {/* Hero Section */}
      <section className="contact-hero">
        <div className="container">
          <motion.div 
            className="hero-content"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1>Get in Touch</h1>
            <p>Have questions about our services? Reach out to us</p>
          </motion.div>
        </div>
      </section>

      <div className="container">
        <div className="contact-grid">
          {/* Contact Info - Conditional Display */}
          <div className="contact-info">
            <h2>Contact Information</h2>
            
            {isAuthenticated() ? (
              <>
                <p>We're here to help with any questions about our advertising services</p>
                <div className="info-cards">
                  <div className="info-card">
                    <div className="info-icon phone">
                      <FaPhone />
                    </div>
                    <div className="info-details">
                      <h3>Phone</h3>
                      <a href={getPhoneLink('primary')}>
                        {getDisplayPhone('primary')}
                      </a>
                      {getDisplayPhone('secondary') && (
                        <a href={getPhoneLink('secondary')} className="secondary-phone">
                          {getDisplayPhone('secondary')}
                        </a>
                      )}
                      {getDisplayPhone('tollFree') && (
                        <p className="toll-free">Toll Free: {getDisplayPhone('tollFree')}</p>
                      )}
                      <p className="hours">Mon-Sat, 9AM-8PM</p>
                    </div>
                  </div>

                  <div className="info-card">
                    <div className="info-icon whatsapp">
                      <FaWhatsapp />
                    </div>
                    <div className="info-details">
                      <h3>WhatsApp</h3>
                      <a 
                        href={getWhatsAppLink()}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Chat on WhatsApp
                      </a>
                      <p>Instant reply within 5 mins</p>
                    </div>
                  </div>

                  <div className="info-card">
                    <div className="info-icon email">
                      <FaEnvelope />
                    </div>
                    <div className="info-details">
                      <h3>Email</h3>
                      <a href={getEmailLink('general')}>
                        {contactInfo?.contact?.email?.general || contactInfo?.general?.companyEmail}
                      </a>
                      {contactInfo?.contact?.email?.support && (
                        <a href={getEmailLink('support')} className="secondary-email">
                          Support: {contactInfo.contact.email.support}
                        </a>
                      )}
                      <p>24/7 support</p>
                    </div>
                  </div>

                  <div className="info-card">
                    <div className="info-icon location">
                      <FaMapMarkerAlt />
                    </div>
                    <div className="info-details">
                      <h3>Office</h3>
                      <p>{getAddressString()}</p>
                      {contactInfo?.contact?.address?.landmark && (
                        <p className="landmark">Landmark: {contactInfo.contact.address.landmark}</p>
                      )}
                      <a 
                        href={contactInfo?.contact?.address?.mapLink || '#'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="map-link"
                      >
                        View on Map
                      </a>
                    </div>
                  </div>
                </div>

                {/* Business Hours */}
                {contactInfo?.contact?.businessHours && (
                  <div className="business-hours">
                    <h3>
                      <FaClock /> Business Hours
                    </h3>
                    <div className="hours-grid">
                      <div className="hour-item">
                        <span>Monday</span>
                        <span>{contactInfo.contact.businessHours.monday}</span>
                      </div>
                      <div className="hour-item">
                        <span>Tuesday</span>
                        <span>{contactInfo.contact.businessHours.tuesday}</span>
                      </div>
                      <div className="hour-item">
                        <span>Wednesday</span>
                        <span>{contactInfo.contact.businessHours.wednesday}</span>
                      </div>
                      <div className="hour-item">
                        <span>Thursday</span>
                        <span>{contactInfo.contact.businessHours.thursday}</span>
                      </div>
                      <div className="hour-item">
                        <span>Friday</span>
                        <span>{contactInfo.contact.businessHours.friday}</span>
                      </div>
                      <div className="hour-item">
                        <span>Saturday</span>
                        <span>{contactInfo.contact.businessHours.saturday}</span>
                      </div>
                      <div className="hour-item">
                        <span>Sunday</span>
                        <span>{contactInfo.contact.businessHours.sunday}</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Social Media Links */}
                <div className="social-media">
                  <h3>Follow Us</h3>
                  <div className="social-icons">
                    {contactInfo?.contact?.social?.facebook && (
                      <a href={contactInfo.contact.social.facebook} target="_blank" rel="noopener noreferrer">
                        <FaFacebook />
                      </a>
                    )}
                    {contactInfo?.contact?.social?.instagram && (
                      <a href={contactInfo.contact.social.instagram} target="_blank" rel="noopener noreferrer">
                        <FaInstagram />
                      </a>
                    )}
                    {contactInfo?.contact?.social?.twitter && (
                      <a href={contactInfo.contact.social.twitter} target="_blank" rel="noopener noreferrer">
                        <FaTwitter />
                      </a>
                    )}
                    {contactInfo?.contact?.social?.linkedin && (
                      <a href={contactInfo.contact.social.linkedin} target="_blank" rel="noopener noreferrer">
                        <FaLinkedin />
                      </a>
                    )}
                    {contactInfo?.contact?.social?.youtube && (
                      <a href={contactInfo.contact.social.youtube} target="_blank" rel="noopener noreferrer">
                        <FaYoutube />
                      </a>
                    )}
                  </div>
                </div>
              </>
            ) : (
              <div className="login-required">
                <FaLock className="lock-icon-large" />
                <h3>Login to View Contact Details</h3>
                <p>Please login or create an account to see our contact information and get in touch with us.</p>
                <div className="auth-actions">
                  <Link to="/login" className="login-btn-large">
                    <FaUser /> Login
                  </Link>
                  <Link to="/register" className="register-btn-large">
                    Sign Up
                  </Link>
                </div>
                <p className="guest-note">Already have an account? <Link to="/login">Login here</Link></p>
              </div>
            )}
          </div>

          {/* Contact Form - Only shown to logged in users */}
          {isAuthenticated() ? (
            <div className="contact-form">
              <h2>Send us a Message</h2>
              <p>We'll get back to you within 30 minutes</p>

              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <input
                    type="text"
                    name="name"
                    placeholder="Your Name *"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <input
                      type="email"
                      name="email"
                      placeholder="Email Address *"
                      value={formData.email}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <input
                      type="tel"
                      name="phone"
                      placeholder="Phone Number *"
                      value={formData.phone}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <input
                    type="text"
                    name="subject"
                    placeholder="Subject"
                    value={formData.subject}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <textarea
                    name="message"
                    rows="5"
                    placeholder="Your Message *"
                    value={formData.message}
                    onChange={handleChange}
                    required
                  />
                </div>

                <button type="submit" className="submit-btn" disabled={loading}>
                  {loading ? <FaSpinner className="spinner" /> : 'Send Message'}
                </button>
              </form>
            </div>
          ) : (
            <div className="login-prompt">
              <div className="prompt-content">
                <h3>Want to send us a message?</h3>
                <p>Please login or create an account to contact us.</p>
                <div className="prompt-buttons">
                  <Link to="/login" className="prompt-login-btn">
                    Login
                  </Link>
                  <Link to="/register" className="prompt-register-btn">
                    Sign Up
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Contact;