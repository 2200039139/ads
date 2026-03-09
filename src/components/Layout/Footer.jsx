import React from 'react';
import { Link } from 'react-router-dom';
import { 
  FaFacebook, 
  FaTwitter, 
  FaInstagram, 
  FaLinkedin, 
  FaYoutube,
  FaPhone,
  FaEnvelope,
  FaMapMarkerAlt,
  FaWhatsapp,
  FaLock
} from 'react-icons/fa';
import { useContact } from '../../hooks/useContact';
import { useAuth } from '../../context/AuthContext';
import './Footer.css';

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const { contactInfo, getPhoneLink, getWhatsAppLink, getEmailLink, getAddressString, getDisplayPhone } = useContact();
  const { isAuthenticated } = useAuth();

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-content">
          
          {/* Company Info */}
          <div className="footer-section">
            <div className="footer-logo">
              <span className="logo-icon">🚛</span>
              <h3>{contactInfo?.general?.companyName || 'AutoRickshaw Ads'}</h3>
            </div>
            <p className="tagline">Mobile Advertising on Wheels</p>
            <p className="company-description">
              We provide innovative and cost-effective mobile advertising solutions 
              through auto rickshaws, helping businesses reach their target audience 
              across major cities.
            </p>
            <div className="social-links">
              <a href={contactInfo?.contact?.social?.facebook || contactInfo?.social?.facebook || '#'} target="_blank" rel="noopener noreferrer">
                <FaFacebook />
              </a>
              <a href={contactInfo?.contact?.social?.twitter || contactInfo?.social?.twitter || '#'} target="_blank" rel="noopener noreferrer">
                <FaTwitter />
              </a>
              <a href={contactInfo?.contact?.social?.instagram || contactInfo?.social?.instagram || '#'} target="_blank" rel="noopener noreferrer">
                <FaInstagram />
              </a>
              <a href={contactInfo?.contact?.social?.linkedin || contactInfo?.social?.linkedin || '#'} target="_blank" rel="noopener noreferrer">
                <FaLinkedin />
              </a>
              <a href={contactInfo?.contact?.social?.youtube || contactInfo?.social?.youtube || '#'} target="_blank" rel="noopener noreferrer">
                <FaYoutube />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="footer-section">
            <h4>Quick Links</h4>
            <ul className="footer-links">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/services">Advertising Services</Link></li>
              <li><Link to="/pricing">Pricing & Packages</Link></li>
              <li><Link to="/fleet-routes">Fleet & Routes</Link></li>
              <li><Link to="/design-services">Design Services</Link></li>
              <li><Link to="/portfolio">Portfolio</Link></li>
              <li><Link to="/about">About Us</Link></li>
              <li><Link to="/contact">Contact</Link></li>
              <li><Link to="/blog">Blog</Link></li>
            </ul>
          </div>

          {/* Services */}
          <div className="footer-section">
            <h4>Our Services</h4>
            <ul className="footer-links">
              <li><Link to="/services#full-wrap">Full Body Wrap</Link></li>
              <li><Link to="/services#side-panel">Side Panel Ads</Link></li>
              <li><Link to="/services#back-panel">Back Panel Ads</Link></li>
              <li><Link to="/services#rooftop">Roof-Top Advertising</Link></li>
              <li><Link to="/services#interior">Interior Advertising</Link></li>
              <li><Link to="/services#combo">Combo Packages</Link></li>
              <li><Link to="/design-services">Professional Design</Link></li>
              <li><Link to="/portfolio">Campaign Management</Link></li>
            </ul>
          </div>

          {/* Contact Info - Conditional Display */}
          <div className="footer-section">
            <h4>Contact Us</h4>
            {isAuthenticated() ? (
              <div className="contact-info">
                <div className="contact-item">
                  <FaPhone />
                  <div>
                    <p>Phone</p>
                    <a href={getPhoneLink('primary')}>{getDisplayPhone('primary')}</a>
                  </div>
                </div>
                {getDisplayPhone('secondary') && (
                  <div className="contact-item">
                    <FaPhone />
                    <div>
                      <p>Alt Phone</p>
                      <a href={getPhoneLink('secondary')}>{getDisplayPhone('secondary')}</a>
                    </div>
                  </div>
                )}
                <div className="contact-item">
                  <FaWhatsapp />
                  <div>
                    <p>WhatsApp</p>
                    <a href={getWhatsAppLink()} target="_blank" rel="noopener noreferrer">
                      Chat Now
                    </a>
                  </div>
                </div>
                <div className="contact-item">
                  <FaEnvelope />
                  <div>
                    <p>Email</p>
                    <a href={getEmailLink('general')}>{contactInfo?.contact?.email?.general || contactInfo?.general?.companyEmail}</a>
                  </div>
                </div>
                <div className="contact-item">
                  <FaMapMarkerAlt />
                  <div>
                    <p>Office</p>
                    <span>{getAddressString()}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="login-to-view">
                <FaLock className="lock-icon" />
                <p>Login to view contact details</p>
                <div className="auth-buttons">
                  <Link to="/login" className="login-btn-small">Login</Link>
                  <Link to="/register" className="register-btn-small">Sign Up</Link>
                </div>
              </div>
            )}
            
            {/* Newsletter - Always visible */}
            <div className="newsletter">
              <h5>Subscribe to Newsletter</h5>
              <form className="newsletter-form">
                <input 
                  type="email" 
                  placeholder="Enter your email" 
                  required 
                />
                <button type="submit">Subscribe</button>
              </form>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="footer-bottom">
          <div className="bottom-content">
            <p>&copy; {currentYear} {contactInfo?.general?.companyName || 'AutoRickshaw Ads'}. All rights reserved.</p>
            <div className="legal-links">
              <Link to="/privacy-policy">Privacy Policy</Link>
              <Link to="/terms">Terms & Conditions</Link>
              <Link to="/refund-policy">Refund Policy</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;