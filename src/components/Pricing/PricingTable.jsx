// src/components/Pricing/PricingTable.jsx
import React from 'react';
import { FaRupeeSign, FaInfoCircle } from 'react-icons/fa';
import { advertisingFormats } from '../../assets/data/servicesData';
import './PricingTable.css';

const PricingTable = () => {
  // Calculate quarterly price with 15% discount (3 months * monthly rate * 0.85)
  const calculateQuarterlyPrice = (monthlyPrice) => {
    return Math.round(monthlyPrice * 3 * 0.85);
  };

  // Format price in Indian Rupees
  const formatPrice = (price) => {
    return price.toLocaleString('en-IN');
  };

  return (
    <div className="pricing-table-wrapper">
      <table className="pricing-table">
        <thead>
          <tr>
            <th className="col-format">Advertising Format</th>
            <th className="col-dimensions">Dimensions</th>
            <th className="col-price">Daily Rate</th>
            <th className="col-price">Weekly Rate</th>
            <th className="col-price">Monthly Rate</th>
            <th className="col-price">Quarterly Rate</th>
            <th className="col-duration">Min. Duration</th>
          </tr>
        </thead>
        <tbody>
          {advertisingFormats.map((format) => (
            <tr key={format.id} className={format.popular ? 'popular-row' : ''}>
              {/* Advertising Format Column */}
              <td className="format-cell">
                <div className="format-content">
                  <strong>{format.name}</strong>
                  <span className="format-desc">{format.description.substring(0, 60)}...</span>
                  {format.popular && (
                    <span className="popular-badge">Most Popular</span>
                  )}
                </div>
              </td>
              
              {/* Dimensions Column */}
              <td className="dimensions-cell">
                <span>{format.dimensions}</span>
              </td>
              
              {/* Daily Rate Column */}
              <td className="price-cell">
                <div className="price-wrapper">
                  <span className="price-amount">
                    <FaRupeeSign /> {formatPrice(format.pricing.daily)}
                  </span>
                </div>
              </td>
              
              {/* Weekly Rate Column */}
              <td className="price-cell">
                <div className="price-wrapper">
                  <span className="price-amount">
                    <FaRupeeSign /> {formatPrice(format.pricing.weekly)}
                  </span>
                  <span className="savings-badge">Save 10%</span>
                </div>
              </td>
              
              {/* Monthly Rate Column */}
              <td className="price-cell highlight">
                <div className="price-wrapper">
                  <span className="price-amount">
                    <FaRupeeSign /> {formatPrice(format.pricing.monthly)}
                  </span>
                  <span className="savings-badge">Save 20%</span>
                </div>
              </td>
              
              {/* Quarterly Rate Column */}
              <td className="price-cell">
                <div className="price-wrapper">
                  <span className="price-amount">
                    <FaRupeeSign /> {formatPrice(calculateQuarterlyPrice(format.pricing.monthly))}
                  </span>
                  <span className="savings-badge">Save 25%</span>
                </div>
              </td>
              
              {/* Minimum Duration Column - Handle object properly */}
              <td className="duration-cell">
                <div className="duration-info">
                  {typeof format.minDuration === 'object' ? (
                    <>
                      <span className="duration-local">
                        <strong>Local:</strong> {format.minDuration.local}
                      </span>
                      <span className="duration-regional">
                        <strong>Regional:</strong> {format.minDuration.regional}
                      </span>
                    </>
                  ) : (
                    <span>{format.minDuration}</span>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="table-footer">
        <div className="notes-list">
          <div className="note-item">
            <FaInfoCircle className="note-icon" />
            <span>All prices are per auto rickshaw (AP16 TS 3616)</span>
          </div>
          <div className="note-item">
            <FaInfoCircle className="note-icon" />
            <span>Installation and removal included in all packages</span>
          </div>
          <div className="note-item">
            <FaInfoCircle className="note-icon" />
            <span>GST 18% applicable on all rates</span>
          </div>
          <div className="note-item">
            <FaInfoCircle className="note-icon" />
            <span>Quarterly rates include 15% volume discount</span>
          </div>
          <div className="note-item">
            <FaInfoCircle className="note-icon" />
            <span>Local: Within 50km radius (Agrippalli & nearby villages)</span>
          </div>
          <div className="note-item">
            <FaInfoCircle className="note-icon" />
            <span>Regional: Andhra Pradesh & Telangana regions</span>
          </div>
        </div>

        <div className="table-legend">
          <div className="legend-item">
            <span className="legend-color highlight"></span>
            <span>Best value - Monthly rates</span>
          </div>
          <div className="legend-item">
            <span className="legend-color popular"></span>
            <span>Most popular package</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PricingTable;