// src/components/Services/PricingCalculator.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBooking } from '../../context/BookingContext';
import { advertisingFormats, pricingRules, vehicleInfo } from '../../assets/data/servicesData';
import { FaCalculator, FaRupeeSign, FaCalendarAlt, FaCar, FaMapMarkerAlt, FaInfoCircle, FaDownload, FaPhone, FaEnvelope, FaGlobe, FaFilePdf } from 'react-icons/fa';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import './PricingCalculator.css';

const PricingCalculator = () => {
  const navigate = useNavigate();
  const { bookingData, updateBookingData, calculatePrice } = useBooking();
  const [estimatedPrice, setEstimatedPrice] = useState(null);
  const [bookingType, setBookingType] = useState('local'); // 'local' or 'regional'
  const [durationError, setDurationError] = useState('');
  const [isDownloading, setIsDownloading] = useState(false);
  const [showPrice, setShowPrice] = useState(false); // New state to control price visibility

  // Company details - UPDATED
  const companyDetails = {
    name: 'Mohan Advertisements',
    phone: '8121477008',
    email: 'mohan@mohanadvertisements.com',
    website: 'www.mohanadvertisements.com',
    address: 'Auto Nagar, Vijayawada, Andhra Pradesh - 520001',
    gst: '37ABCDE1234F1Z5'
  };

  // Get the single service (Full Body Wrap)
  const fullBodyWrap = advertisingFormats[0];

  // Calculate price breakdown for display
  const calculatePriceBreakdown = () => {
    const basePrice = fullBodyWrap.pricing.daily * bookingData.duration;
    let discount = 0;
    let discountPercentage = 0;

    // Apply duration-based discounts
    if (bookingData.duration >= 90) {
      discountPercentage = 25;
      discount = basePrice * 0.25;
    } else if (bookingData.duration >= 30) {
      discountPercentage = 20;
      discount = basePrice * 0.20;
    } else if (bookingData.duration >= 7) {
      discountPercentage = 10;
      discount = basePrice * 0.10;
    }

    // Additional services costs
    const designCost = bookingData.designRequired ? 5000 : 0;
    const trackingCost = bookingData.additionalServices.includes('performanceTracking') ? 2000 : 0;
    const additionalCosts = designCost + trackingCost;

    // Calculate final price (base - discount + additional costs)
    const finalPrice = basePrice - discount + additionalCosts;

    return {
      basePrice,
      discount,
      discountPercentage,
      designCost,
      trackingCost,
      additionalCosts,
      finalPrice
    };
  };

  // Check if duration is valid based on booking type
  useEffect(() => {
    if (bookingType === 'local' && bookingData.duration < 1) {
      setDurationError('Local bookings minimum 1 day');
    } else if (bookingType === 'regional' && bookingData.duration < 7) {
      setDurationError('Regional bookings minimum 7 days');
    } else {
      setDurationError('');
    }
  }, [bookingType, bookingData.duration]);

  const handleCalculate = () => {
    // Validate duration based on booking type
    if (bookingType === 'local' && bookingData.duration < 1) {
      setDurationError('Local bookings require at least 1 day');
      return;
    }
    if (bookingType === 'regional' && bookingData.duration < 7) {
      setDurationError('Regional bookings require at least 7 days');
      return;
    }
    
    const price = calculatePrice();
    setEstimatedPrice(price);
    setShowPrice(true); // Show price after calculation
  };

  const handleInputChange = (field, value) => {
    updateBookingData({ [field]: value });
    setEstimatedPrice(null);
    setShowPrice(false); // Hide price when inputs change
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Get minimum duration based on booking type
  const getMinDuration = () => {
    return bookingType === 'local' ? 1 : 7;
  };

  // Get price breakdown for display
  const breakdown = calculatePriceBreakdown();

  // Generate Professional PDF Quote
  const generatePDFQuote = () => {
    setIsDownloading(true);
    
    try {
      // Create new PDF document with better quality
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      // Define colors
      const primaryColor = [41, 128, 185]; // Blue
      const secondaryColor = [52, 73, 94]; // Dark blue-gray
      const accentColor = [46, 204, 113]; // Green
      const textColor = [44, 62, 80]; // Dark gray
      const lightGray = [236, 240, 241]; // Light gray

      // Get current date and quote number
      const currentDate = new Date();
      const formattedDate = currentDate.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
      
      const quoteNumber = 'MQ' + Date.now().toString().slice(-8); // MQ for Mohan Quote

      // --- HEADER SECTION ---
      
      // Add top decorative bar
      doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.rect(0, 0, 210, 8, 'F');
      
      doc.setFillColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
      doc.rect(0, 8, 210, 3, 'F');

      // Company Logo Placeholder (simple design)
      doc.setDrawColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.setFillColor(255, 255, 255);
      doc.circle(25, 30, 10, 'FD');
      
      doc.setFontSize(14);
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.setFont('helvetica', 'bold');
      doc.text('MA', 25, 33, { align: 'center' });

      // Company Name and Details
      doc.setFontSize(24);
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.setFont('helvetica', 'bold');
      doc.text(companyDetails.name, 45, 27);

      doc.setFontSize(10);
      doc.setTextColor(textColor[0], textColor[1], textColor[2]);
      doc.setFont('helvetica', 'normal');
      doc.text(`GST: ${companyDetails.gst}`, 45, 35);

      // Contact Information - Right side
      doc.setFontSize(9);
      doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
      
      // Phone
      doc.text(`📞 ${companyDetails.phone}`, 150, 22);
      doc.text(`✉️ ${companyDetails.email}`, 150, 29);
      doc.text(`🌐 ${companyDetails.website}`, 150, 36);

      // Divider line
      doc.setDrawColor(200, 200, 200);
      doc.line(14, 45, 196, 45);

      // --- QUOTE TITLE AND REFERENCE ---
      doc.setFontSize(18);
      doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
      doc.setFont('helvetica', 'bold');
      doc.text('ADVERTISING QUOTE', 105, 58, { align: 'center' });

      // Quote details box
      doc.setFillColor(lightGray[0], lightGray[1], lightGray[2]);
      doc.roundedRect(14, 65, 182, 18, 2, 2, 'F');
      
      doc.setFontSize(10);
      doc.setTextColor(textColor[0], textColor[1], textColor[2]);
      doc.text(`Quote No: ${quoteNumber}`, 20, 75);
      doc.text(`Date: ${formattedDate}`, 90, 75);
      doc.text(`Valid Until: ${new Date(currentDate.getTime() + 30*24*60*60*1000).toLocaleDateString('en-IN')}`, 140, 75);

      // --- CUSTOMER AND VEHICLE DETAILS SECTION ---
      
      // Vehicle Details Box
      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.setLineWidth(0.5);
      doc.roundedRect(14, 90, 90, 40, 2, 2, 'FD');

      doc.setFontSize(12);
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.setFont('helvetica', 'bold');
      doc.text('VEHICLE DETAILS', 20, 100);

      doc.setFontSize(10);
      doc.setTextColor(textColor[0], textColor[1], textColor[2]);
      doc.setFont('helvetica', 'normal');
      doc.text(`Auto Number: ${vehicleInfo.number}`, 20, 110);
      doc.text(`Model: ${vehicleInfo.model}`, 20, 117);
      doc.text(`Driver: ${vehicleInfo.driver}`, 20, 124);

      // Campaign Details Box
      doc.setDrawColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.roundedRect(106, 90, 90, 40, 2, 2, 'FD');

      doc.setFontSize(12);
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.setFont('helvetica', 'bold');
      doc.text('CAMPAIGN DETAILS', 112, 100);

      doc.setFontSize(10);
      doc.setTextColor(textColor[0], textColor[1], textColor[2]);
      doc.setFont('helvetica', 'normal');
      doc.text(`Service: ${fullBodyWrap.name}`, 112, 110);
      doc.text(`Area: ${bookingType === 'local' ? 'Local (Agrippalli & nearby)' : 'Regional (AP & Telangana)'}`, 112, 117);
      doc.text(`Duration: ${bookingData.duration} days`, 112, 124);

      // --- PRICE BREAKDOWN TABLE ---
      
      // Prepare table data
      const tableBody = [
        ['Base Price', `${formatCurrency(fullBodyWrap.pricing.daily)} × ${bookingData.duration} days`, formatCurrency(breakdown.basePrice)]
      ];
      
      if (breakdown.discount > 0) {
        tableBody.push(['Duration Discount', `${breakdown.discountPercentage}% discount`, `-${formatCurrency(breakdown.discount)}`]);
      }
      
      if (breakdown.designCost > 0) {
        tableBody.push(['Design Service', 'Professional design service', formatCurrency(breakdown.designCost)]);
      }
      
      if (breakdown.trackingCost > 0) {
        tableBody.push(['Performance Tracking', 'Real-time campaign tracking', formatCurrency(breakdown.trackingCost)]);
      }

      // Add price breakdown table using autoTable
      autoTable(doc, {
        startY: 140,
        head: [['Description', 'Details', 'Amount (INR)']],
        body: tableBody,
        foot: [['', 'TOTAL AMOUNT', formatCurrency(breakdown.finalPrice)]],
        theme: 'plain',
        headStyles: { 
          fillColor: [primaryColor[0], primaryColor[1], primaryColor[2]],
          textColor: [255, 255, 255],
          fontStyle: 'bold',
          halign: 'center'
        },
        footStyles: {
          fillColor: [secondaryColor[0], secondaryColor[1], secondaryColor[2]],
          textColor: [255, 255, 255],
          fontStyle: 'bold',
          halign: 'right'
        },
        columnStyles: {
          0: { cellWidth: 60, fontStyle: 'bold' },
          1: { cellWidth: 80 },
          2: { cellWidth: 40, halign: 'right', fontStyle: 'bold' }
        },
        margin: { left: 14, right: 14 },
        didDrawPage: function(data) {
          // Add footer on each page
          const pageCount = doc.internal.getNumberOfPages();
          for(let i = 1; i <= pageCount; i++) {
            doc.setPage(i);
            
            // Bottom line
            doc.setDrawColor(200, 200, 200);
            doc.line(14, 270, 196, 270);
            
            // Footer text
            doc.setFontSize(8);
            doc.setTextColor(150, 150, 150);
            doc.text(`Page ${i} of ${pageCount}`, 185, 280, { align: 'right' });
          }
        }
      });

      // Get the final Y position after the table
      const finalY = doc.lastAutoTable.finalY + 10;

      // --- AMOUNT IN WORDS ---
      doc.setFontSize(10);
      doc.setTextColor(textColor[0], textColor[1], textColor[2]);
      doc.setFont('helvetica', 'bold');
      doc.text('Amount in Words:', 14, finalY);
      
      doc.setFont('helvetica', 'normal');
      doc.text(`${numberToWords(breakdown.finalPrice)} Only`, 14, finalY + 7);

      // --- TERMS AND CONDITIONS ---
      doc.setFontSize(12);
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.setFont('helvetica', 'bold');
      doc.text('Terms & Conditions', 14, finalY + 20);

      // Terms in columns
      const terms = [
        '• This quote is valid for 30 days',
        '• 50% advance required for booking',
        '• Balance 50% before campaign start',
        '• All prices include GST',
        '• Creative design charges extra',
        '• 25% cancellation fee within 7 days',
        '• Damage cover by advertiser',
        '• Campaign monitoring included',
        '• Weekly performance reports',
        '• Extended hours charges apply'
      ];

      // Split terms into two columns
      const leftTerms = terms.slice(0, 5);
      const rightTerms = terms.slice(5, 10);

      doc.setFontSize(8);
      doc.setTextColor(textColor[0], textColor[1], textColor[2]);
      doc.setFont('helvetica', 'normal');
      
      leftTerms.forEach((term, index) => {
        doc.text(term, 14, finalY + 28 + (index * 5));
      });
      
      rightTerms.forEach((term, index) => {
        doc.text(term, 105, finalY + 28 + (index * 5));
      });

      // --- BANK DETAILS ---
      doc.setFontSize(10);
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.setFont('helvetica', 'bold');
      doc.text('Payment Details', 14, finalY + 60);

      doc.setFontSize(8);
      doc.setTextColor(textColor[0], textColor[1], textColor[2]);
      doc.setFont('helvetica', 'normal');
      doc.text('Bank: State Bank of India', 14, finalY + 67);
      doc.text('Account Name: Mohan Advertisements', 14, finalY + 73);
      doc.text('Account No: 12345678901', 14, finalY + 79);
      doc.text('IFSC Code: SBIN0012345', 14, finalY + 85);
      doc.text('Branch: Auto Nagar, Vijayawada', 14, finalY + 91);

      // QR Code placeholder (simple representation)
      doc.setDrawColor(0, 0, 0);
      doc.setFillColor(255, 255, 255);
      doc.roundedRect(150, finalY + 60, 35, 35, 2, 2, 'FD');
      doc.setFontSize(6);
      doc.text('Scan for UPI', 167, finalY + 83, { align: 'center' });
      doc.text('8121477008@okhdfcbank', 167, finalY + 88, { align: 'center' });

      // --- AUTHORIZED SIGNATORY ---
      doc.setFontSize(10);
      doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
      doc.setFont('helvetica', 'bold');
      doc.text('For Mohan Advertisements', 140, 265);
      
      doc.setFont('helvetica', 'normal');
      doc.text('Authorized Signatory', 140, 272);
      
      // Signature line
      doc.line(140, 268, 190, 268);

      // --- THANK YOU NOTE ---
      doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.rect(0, 280, 210, 17, 'F');
      
      doc.setFontSize(10);
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.text('Thank you for choosing Mohan Advertisements!', 105, 290, { align: 'center' });
      
      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.text('Your trusted partner for Auto Rickshaw Advertising in Andhra Pradesh & Telangana', 105, 297, { align: 'center' });

      // Save the PDF
      doc.save(`Mohan_Ad_Quote_${quoteNumber}.pdf`);
      
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Error generating PDF. Please try again. Error: ' + error.message);
    } finally {
      setIsDownloading(false);
    }
  };

  // Helper function to convert number to words (simplified)
  const numberToWords = (num) => {
    const amount = parseInt(num);
    if (amount === 0) return 'Zero';
    
    const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
      'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
    
    if (amount < 20) return ones[amount];
    if (amount < 100) {
      return tens[Math.floor(amount / 10)] + (amount % 10 ? ' ' + ones[amount % 10] : '');
    }
    if (amount < 1000) {
      return ones[Math.floor(amount / 100)] + ' Hundred' + (amount % 100 ? ' ' + numberToWords(amount % 100) : '');
    }
    if (amount < 100000) {
      return numberToWords(Math.floor(amount / 1000)) + ' Thousand' + (amount % 1000 ? ' ' + numberToWords(amount % 1000) : '');
    }
    return 'Rupees ' + amount.toString();
  };

  // Handle proceed to booking
  const handleProceedToBooking = () => {
    // First calculate price to ensure it's updated
    const price = calculatePrice();
    updateBookingData({ 
      estimatedPrice: price,
      bookingType: bookingType,
      serviceType: fullBodyWrap.name,
      vehicleNumber: vehicleInfo.number,
      selectedFormat: fullBodyWrap,
      duration: bookingData.duration,
      designRequired: bookingData.designRequired,
      additionalServices: bookingData.additionalServices
    });
    
    // Navigate to booking page
    navigate('/booking');
  };

  return (
    <div className="pricing-calculator">
      <div className="calculator-header">
        <h3><FaCalculator /> Quick Price Calculator</h3>
        <p>Get an instant estimate for your campaign</p>
      </div>

      {/* Vehicle Info Banner */}
      <div className="vehicle-info-banner">
        <div className="vehicle-icon">
          <FaCar />
        </div>
        <div className="vehicle-details">
          <span className="vehicle-label">Available Vehicle</span>
          <span className="vehicle-number">{vehicleInfo.number}</span>
          <span className="vehicle-model">{vehicleInfo.model} • Driver: {vehicleInfo.driver}</span>
        </div>
        <span className="vehicle-status">1 Auto Only</span>
      </div>

      <div className="calculator-form">
        {/* Service Format - Pre-selected */}
        <div className="input-group">
          <label htmlFor="format">
            <FaCar /> Advertising Format
          </label>
          <div className="selected-format">
            <span className="format-name">{fullBodyWrap.name}</span>
            <span className="format-price">{formatCurrency(fullBodyWrap.pricing.daily)}/day</span>
          </div>
        </div>

        {/* Booking Type Selector */}
        <div className="input-group">
          <label>
            <FaMapMarkerAlt /> Booking Area
          </label>
          <div className="booking-type-selector">
            <button
              type="button"
              className={`type-btn ${bookingType === 'local' ? 'active' : ''}`}
              onClick={() => {
                setBookingType('local');
                if (bookingData.duration < 1) {
                  updateBookingData({ duration: 1 });
                }
                setEstimatedPrice(null);
                setShowPrice(false);
              }}
            >
              <span className="type-name">Local</span>
              <span className="type-desc">Agrippalli & nearby (50km)</span>
              <span className="type-min">Min 1 day</span>
            </button>
            <button
              type="button"
              className={`type-btn ${bookingType === 'regional' ? 'active' : ''}`}
              onClick={() => {
                setBookingType('regional');
                if (bookingData.duration < 7) {
                  updateBookingData({ duration: 7 });
                }
                setEstimatedPrice(null);
                setShowPrice(false);
              }}
            >
              <span className="type-name">Regional</span>
              <span className="type-desc">AP & Telangana</span>
              <span className="type-min">Min 7 days</span>
            </button>
          </div>
        </div>

        {/* Duration Input */}
        <div className="input-group">
          <label htmlFor="duration">
            <FaCalendarAlt /> Duration (Days)
            {bookingType === 'local' && <span className="min-badge">Min 1 day</span>}
            {bookingType === 'regional' && <span className="min-badge">Min 7 days</span>}
          </label>
          <div className="duration-controls">
            <button
              type="button"
              onClick={() => handleInputChange('duration', Math.max(getMinDuration(), bookingData.duration - 1))}
              disabled={bookingData.duration <= getMinDuration()}
            >
              -
            </button>
            <input
              type="number"
              id="duration"
              value={bookingData.duration}
              onChange={(e) => {
                const value = parseInt(e.target.value) || getMinDuration();
                handleInputChange('duration', Math.max(getMinDuration(), value));
              }}
              min={getMinDuration()}
              max="365"
            />
            <button
              type="button"
              onClick={() => handleInputChange('duration', bookingData.duration + 1)}
              disabled={bookingData.duration >= 365}
            >
              +
            </button>
            <div className="duration-presets">
              {bookingType === 'local' ? (
                <>
                  <button onClick={() => handleInputChange('duration', 1)}>1 Day</button>
                  <button onClick={() => handleInputChange('duration', 2)}>2 Days</button>
                  <button onClick={() => handleInputChange('duration', 7)}>7 Days</button>
                </>
              ) : (
                <>
                  <button onClick={() => handleInputChange('duration', 7)}>7 Days</button>
                  <button onClick={() => handleInputChange('duration', 30)}>30 Days</button>
                  <button onClick={() => handleInputChange('duration', 90)}>90 Days</button>
                </>
              )}
            </div>
          </div>
          {durationError && <p className="error-message">{durationError}</p>}
        </div>

        {/* Number of Autos - Disabled */}
        <div className="input-group">
          <label htmlFor="autos">
            <FaCar /> Number of Auto Rickshaws
          </label>
          <div className="auto-controls disabled">
            <button disabled> - </button>
            <input
              type="number"
              id="autos"
              value="1"
              disabled
              readOnly
            />
            <button disabled> + </button>
          </div>
          <p className="info-note">
            <FaInfoCircle /> Only 1 auto rickshaw available ({vehicleInfo.number})
          </p>
        </div>

        {/* Additional Services */}
        <div className="input-group">
          <label>Additional Services</label>
          <div className="checkbox-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={bookingData.designRequired}
                onChange={(e) => {
                  updateBookingData({ designRequired: e.target.checked });
                  setEstimatedPrice(null);
                  setShowPrice(false);
                }}
              />
              <span>Professional Design Service (₹5,000 one-time)</span>
            </label>
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={bookingData.additionalServices.includes('performanceTracking')}
                onChange={(e) => {
                  const services = e.target.checked
                    ? [...bookingData.additionalServices, 'performanceTracking']
                    : bookingData.additionalServices.filter(s => s !== 'performanceTracking');
                  updateBookingData({ additionalServices: services });
                  setEstimatedPrice(null);
                  setShowPrice(false);
                }}
              />
              <span>Performance Tracking (₹2,000 one-time)</span>
            </label>
          </div>
        </div>

        {/* Calculate Button */}
        <button 
          className="calculate-btn" 
          onClick={handleCalculate}
          disabled={durationError !== ''}
        >
          Calculate Estimated Price
        </button>

        {/* Price Result - Show only after calculation and if no error */}
        {showPrice && !durationError && (
          <div className="price-result">
            <div className="price-breakdown">
              <h4>Estimated Price Breakdown</h4>
              
              <div className="breakdown-item">
                <span>Base Price ({fullBodyWrap.name})</span>
                <span>
                  {formatCurrency(fullBodyWrap.pricing.daily)} × {bookingData.duration} days
                </span>
                <span>{formatCurrency(breakdown.basePrice)}</span>
              </div>
              
              {breakdown.discount > 0 && (
                <div className="breakdown-item discount">
                  <span>Duration Discount ({breakdown.discountPercentage}%)</span>
                  <span>-{formatCurrency(breakdown.discount)}</span>
                </div>
              )}
              
              <div className="breakdown-item subtotal">
                <span>Subtotal after discount</span>
                <span>{formatCurrency(breakdown.basePrice - breakdown.discount)}</span>
              </div>
              
              {breakdown.designCost > 0 && (
                <div className="breakdown-item">
                  <span>Design Service</span>
                  <span>{formatCurrency(breakdown.designCost)}</span>
                </div>
              )}
              
              {breakdown.trackingCost > 0 && (
                <div className="breakdown-item">
                  <span>Performance Tracking</span>
                  <span>{formatCurrency(breakdown.trackingCost)}</span>
                </div>
              )}
              
              <div className="breakdown-item total">
                <span>Total Estimated Cost</span>
                <span className="total-price">
                  <FaRupeeSign /> {formatCurrency(breakdown.finalPrice)}
                </span>
              </div>
            </div>
            
            <div className="price-actions">
              <p className="price-note">
                <FaInfoCircle /> Note: Local bookings (1-2 days) available for Agrippalli & nearby villages. Regional bookings (7+ days) for AP & Telangana. All prices include GST.
              </p>
              <div className="action-buttons">
                <button 
                  className="download-quote" 
                  onClick={generatePDFQuote}
                  disabled={isDownloading}
                >
                  {isDownloading ? 'Generating PDF...' : (
                    <>
                      <FaFilePdf /> Download Quote PDF
                    </>
                  )}
                </button>
                <button 
                  className="proceed-booking" 
                  onClick={handleProceedToBooking}
                >
                  Proceed to Booking
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PricingCalculator;