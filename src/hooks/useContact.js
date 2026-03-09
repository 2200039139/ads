import { useState, useEffect } from 'react';
import api from '../services/api';

export const useContact = () => {
  const [contactInfo, setContactInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchContactInfo();
  }, []);

  const fetchContactInfo = async () => {
    try {
      setLoading(true);
      const response = await api.get('/settings/public');
      console.log('🔍 Contact info from DB:', response.data);
      
      setContactInfo(response.data);
      setError(null);
    } catch (err) {
      console.error('❌ Error fetching contact info:', err);
      setError('Failed to load contact information');
    } finally {
      setLoading(false);
    }
  };

  const formatPhone = (phone) => {
    if (!phone) return '';
    // Remove all non-numeric characters
    const cleaned = phone.replace(/\D/g, '');
    return cleaned;
  };

  const getWhatsAppLink = (message) => {
    // Try to get from contact.whatsapp.number first, then fallback
    const whatsappNumber = 
      contactInfo?.contact?.whatsapp?.number || 
      contactInfo?.contact?.phone?.primary || 
      contactInfo?.general?.companyPhone ||
      contactInfo?.social?.whatsapp ||
      '+916305622539';
    
    const number = formatPhone(whatsappNumber);
    const text = encodeURIComponent(message || contactInfo?.contact?.whatsapp?.message || 'Hello! I need assistance with advertising.');
    return `https://wa.me/${number}?text=${text}`;
  };

  const getPhoneLink = (type = 'primary') => {
    let phoneNumber;
    
    if (type === 'primary') {
      phoneNumber = 
        contactInfo?.contact?.phone?.primary || 
        contactInfo?.general?.companyPhone ||
        '+916305622539';
    } else if (type === 'secondary') {
      phoneNumber = contactInfo?.contact?.phone?.secondary || '';
    } else if (type === 'tollFree') {
      return contactInfo?.contact?.phone?.tollFree || ''; // toll-free is not a tel: link
    }
    
    const number = formatPhone(phoneNumber);
    return number ? `tel:${number}` : '#';
  };

  const getEmailLink = (type = 'general') => {
    const email = 
      contactInfo?.contact?.email?.[type] || 
      contactInfo?.general?.companyEmail ||
      'info@autorickshawads.com';
    
    return email ? `mailto:${email}` : '#';
  };

  const getAddressString = () => {
    const addr = contactInfo?.contact?.address;
    if (addr) {
      return `${addr.street}, ${addr.area}, ${addr.city} - ${addr.pincode}, ${addr.state}`;
    }
    return contactInfo?.general?.companyAddress || 'Agrippalli, Andhra Pradesh';
  };

  const getDisplayPhone = (type = 'primary') => {
    if (type === 'primary') {
      return contactInfo?.contact?.phone?.primary || contactInfo?.general?.companyPhone || '+91 6305622539';
    } else if (type === 'secondary') {
      return contactInfo?.contact?.phone?.secondary || '';
    } else if (type === 'tollFree') {
      return contactInfo?.contact?.phone?.tollFree || '';
    }
    return '';
  };

  const getBusinessHours = () => {
    return contactInfo?.contact?.businessHours || null;
  };

  const getSocialLinks = () => {
    return contactInfo?.contact?.social || contactInfo?.social || null;
  };

  return {
    contactInfo,
    loading,
    error,
    fetchContactInfo,
    formatPhone,
    getWhatsAppLink,
    getPhoneLink,
    getEmailLink,
    getAddressString,
    getDisplayPhone,
    getBusinessHours,
    getSocialLinks
  };
};