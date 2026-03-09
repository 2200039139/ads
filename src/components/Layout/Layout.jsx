import React from 'react';
import { Outlet } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import './Layout.css';

const Layout = () => {
  return (
    <div className="layout">
      <Header />
      <main className="main-content">
        <Outlet /> {/* This renders the child routes */}
      </main>
      <Footer />
      
      {/* WhatsApp Floating Button */}
      <a 
        href="https://wa.me/918121477008" 
        className="whatsapp-float"
        target="_blank"
        rel="noopener noreferrer"
      >
        <span className="whatsapp-icon">💬</span>
        <span className="whatsapp-text">Chat on WhatsApp</span>
      </a>

      {/* Quick Contact Sidebar */}
      <div className="quick-contact-sidebar">
        <a href="tel:+918121477008" className="quick-contact-btn phone">
          📞 Call Now
        </a>
        <a href="/booking" className="quick-contact-btn quote">
          📝 Get Quote
        </a>
      </div>
    </div>
  );
};

export default Layout;