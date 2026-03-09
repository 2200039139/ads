import React from 'react';
import { 
  FaCreditCard, 
  FaMobile, 
  FaUniversity, 
  FaBitcoin,
  FaShieldAlt,
  FaCheckCircle
} from 'react-icons/fa';
import './PaymentOptions.css';

const PaymentOptions = () => {
  const paymentMethods = [
    {
      id: 1,
      name: 'Credit/Debit Card',
      icon: <FaCreditCard />,
      description: 'Visa, MasterCard, RuPay, Amex',
      processors: ['Visa', 'Mastercard', 'RuPay', 'Amex']
    },
    {
      id: 2,
      name: 'UPI',
      icon: <FaMobile />,
      description: 'Google Pay, PhonePe, Paytm, BHIM',
      processors: ['Google Pay', 'PhonePe', 'Paytm', 'BHIM']
    },
    {
      id: 3,
      name: 'Net Banking',
      icon: <FaUniversity />,
      description: 'All major banks',
      processors: ['SBI', 'HDFC', 'ICICI', 'Axis', 'Yes Bank']
    },
    {
      id: 4,
      name: 'EMI Options',
      icon: <FaBitcoin />,
      description: 'No cost EMI available',
      processors: ['3 months', '6 months', '9 months', '12 months']
    }
  ];

  return (
    <div className="payment-options">
      <div className="payment-header">
        <h3>Secure Payment Options</h3>
        <p>100% secure transactions with industry-standard encryption</p>
      </div>

      <div className="payment-grid">
        {paymentMethods.map(method => (
          <div key={method.id} className="payment-card">
            <div className="payment-icon-wrapper">
              {method.icon}
            </div>
            <div className="payment-info">
              <h4>{method.name}</h4>
              <p>{method.description}</p>
              <div className="processor-tags">
                {method.processors.map((processor, idx) => (
                  <span key={idx} className="processor-tag">{processor}</span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="security-badges">
        <div className="security-badge">
          <FaShieldAlt />
          <span>256-bit SSL Encryption</span>
        </div>
        <div className="security-badge">
          <FaCheckCircle />
          <span>PCI DSS Compliant</span>
        </div>
        <div className="security-badge">
          <FaCheckCircle />
          <span>ISO 27001 Certified</span>
        </div>
      </div>

      <div className="emi-note">
        <h4>No Cost EMI Available</h4>
        <p>On all credit cards for orders above ₹25,000</p>
        <ul>
          <li>No hidden charges</li>
          <li>Instant approval</li>
          <li>Flexible tenure</li>
        </ul>
      </div>
    </div>
  );
};

export default PaymentOptions;