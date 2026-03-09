import React, { useState } from 'react';
import { Formik, Form, Field } from 'formik';
import * as Yup from 'yup';
import { toast } from 'react-hot-toast';
import { FaWhatsapp, FaPhone, FaEnvelope, FaPaperPlane } from 'react-icons/fa';
import './QuickQuoteForm.css';

const validationSchema = Yup.object({
  name: Yup.string().required('Name is required'),
  phone: Yup.string()
    .matches(/^[0-9]{10}$/, 'Phone must be 10 digits')
    .required('Phone is required'),
  serviceType: Yup.string().required('Please select a service'),
  budget: Yup.string().required('Please select your budget range')
});

const QuickQuoteForm = () => {
  const [submitted, setSubmitted] = useState(false);

  const initialValues = {
    name: '',
    phone: '',
    email: '',
    serviceType: '',
    budget: '',
    message: ''
  };

  const handleSubmit = async (values, { setSubmitting, resetForm }) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 800));
      
      toast.success('Quote request sent! We\'ll contact you shortly.');
      setSubmitted(true);
      resetForm();
      
      // Reset success message after 5 seconds
      setTimeout(() => setSubmitted(false), 5000);
    } catch (error) {
      toast.error('Failed to send. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const serviceOptions = [
    'Full Body Wrap',
    'Side Panel',
    'Back Panel',
    'Roof-Top',
    'Interior',
    'Combo Package'
  ];

  const budgetOptions = [
    'Under ₹25,000',
    '₹25,000 - ₹50,000',
    '₹50,000 - ₹1,00,000',
    '₹1,00,000 - ₹2,00,000',
    'Above ₹2,00,000'
  ];

  return (
    <div className="quick-quote-form">
      <Formik
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
      >
        {({ errors, touched, isSubmitting }) => (
          <Form>
            <div className="form-row">
              <div className="form-group">
                <Field 
                  type="text" 
                  name="name" 
                  placeholder="Your Name *" 
                  className={errors.name && touched.name ? 'error' : ''}
                />
                {errors.name && touched.name && (
                  <div className="error-message">{errors.name}</div>
                )}
              </div>

              <div className="form-group">
                <Field 
                  type="tel" 
                  name="phone" 
                  placeholder="Phone Number *" 
                  className={errors.phone && touched.phone ? 'error' : ''}
                />
                {errors.phone && touched.phone && (
                  <div className="error-message">{errors.phone}</div>
                )}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <Field 
                  type="email" 
                  name="email" 
                  placeholder="Email (Optional)" 
                />
              </div>

              <div className="form-group">
                <Field as="select" name="serviceType">
                  <option value="">Select Service *</option>
                  {serviceOptions.map(service => (
                    <option key={service} value={service}>{service}</option>
                  ))}
                </Field>
                {errors.serviceType && touched.serviceType && (
                  <div className="error-message">{errors.serviceType}</div>
                )}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <Field as="select" name="budget">
                  <option value="">Select Budget *</option>
                  {budgetOptions.map(budget => (
                    <option key={budget} value={budget}>{budget}</option>
                  ))}
                </Field>
                {errors.budget && touched.budget && (
                  <div className="error-message">{errors.budget}</div>
                )}
              </div>

              <div className="form-group">
                <Field 
                  as="textarea" 
                  name="message" 
                  placeholder="Additional requirements (Optional)" 
                  rows="1"
                />
              </div>
            </div>

            <button 
              type="submit" 
              className="submit-btn"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                'Sending...'
              ) : (
                <>
                  <FaPaperPlane /> Get Free Quote
                </>
              )}
            </button>

            {submitted && (
              <div className="success-message">
                ✓ Quote request sent! We'll contact you within 30 minutes.
              </div>
            )}
          </Form>
        )}
      </Formik>

      <div className="quick-contact">
        <div className="divider">
          <span>or</span>
        </div>
        
        <div className="contact-buttons">
          <a href="tel:+919876543210" className="contact-btn phone">
            <FaPhone /> Call Now
          </a>
          <a 
            href="https://wa.me/919876543210" 
            target="_blank" 
            rel="noopener noreferrer" 
            className="contact-btn whatsapp"
          >
            <FaWhatsapp /> WhatsApp
          </a>
          <a href="mailto:info@autorickshawads.com" className="contact-btn email">
            <FaEnvelope /> Email
          </a>
        </div>
      </div>
    </div>
  );
};

export default QuickQuoteForm;