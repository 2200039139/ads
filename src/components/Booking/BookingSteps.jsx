import React from 'react';
import { 
  FaClipboardList, 
  FaPalette, 
  FaRupeeSign, 
  FaCheckCircle,
  FaMotorcycle,
  FaCalendarAlt
} from 'react-icons/fa';
import './BookingSteps.css';

const BookingSteps = ({ currentStep }) => {
  const steps = [
    {
      id: 1,
      name: 'Campaign Details',
      icon: <FaClipboardList />,
      description: 'Choose format, duration & location'
    },
    {
      id: 2,
      name: 'Design Requirements',
      icon: <FaPalette />,
      description: 'Upload creative or request design'
    },
    {
      id: 3,
      name: 'Budget & Timeline',
      icon: <FaRupeeSign />,
      description: 'Review pricing & set dates'
    },
    {
      id: 4,
      name: 'Confirmation',
      icon: <FaCheckCircle />,
      description: 'Review & submit booking'
    }
  ];

  return (
    <div className="booking-steps">
      {steps.map((step, index) => (
        <React.Fragment key={step.id}>
          <div className={`step-item ${currentStep === step.id ? 'active' : ''} ${currentStep > step.id ? 'completed' : ''}`}>
            <div className="step-content">
              <div className="step-icon-wrapper">
                <div className="step-icon">
                  {currentStep > step.id ? <FaCheckCircle /> : step.icon}
                </div>
                <div className="step-info">
                  <span className="step-number">Step {step.id}</span>
                  <h4 className="step-name">{step.name}</h4>
                  <p className="step-description">{step.description}</p>
                </div>
              </div>
              
              {/* Show preview of selected data on completed steps */}
              {currentStep > step.id && (
                <div className="step-preview">
                  {step.id === 1 && (
                    <div className="preview-badge">
                      <FaMotorcycle /> 1 Auto • 30 days
                    </div>
                  )}
                  {step.id === 2 && (
                    <div className="preview-badge">
                      <FaPalette /> Design Required
                    </div>
                  )}
                  {step.id === 3 && (
                    <div className="preview-badge">
                      <FaRupeeSign /> ₹45,000 estimated
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
          
          {index < steps.length - 1 && (
            <div className={`step-connector ${currentStep > step.id ? 'active' : ''}`}>
              <div className="connector-line"></div>
            </div>
          )}
        </React.Fragment>
      ))}
    </div>
  );
};

export default BookingSteps;