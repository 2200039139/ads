import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  FaCalendarAlt, 
  FaChevronLeft, 
  FaChevronRight,
  FaCheckCircle,
  FaTimesCircle,
  FaClock,
  FaMotorcycle
} from 'react-icons/fa';
import './AvailabilityCalendar.css';

const AvailabilityCalendar = ({ fleet, routes }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedVehicle, setSelectedVehicle] = useState(null);

  const daysInMonth = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth() + 1,
    0
  ).getDate();

  const firstDayOfMonth = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth(),
    1
  ).getDay();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const generateCalendarDays = () => {
    const days = [];
    
    // Add empty cells for days before the first day of month
    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push(<div key={`empty-${i}`} className="calendar-day empty"></div>);
    }

    // Add actual days
    for (let i = 1; i <= daysInMonth; i++) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), i);
      const isToday = date.toDateString() === new Date().toDateString();
      const isSelected = selectedDate?.toDateString() === date.toDateString();
      const isAvailable = i > new Date().getDate() || currentDate.getMonth() > new Date().getMonth();

      days.push(
        <div 
          key={i}
          className={`calendar-day ${isToday ? 'today' : ''} ${isSelected ? 'selected' : ''} ${!isAvailable ? 'past' : ''}`}
          onClick={() => isAvailable && setSelectedDate(date)}
        >
          <span className="day-number">{i}</span>
          {isAvailable && i <= new Date().getDate() + 7 && (
            <span className="availability-badge">Available</span>
          )}
          {!isAvailable && (
            <span className="unavailable-badge">Full</span>
          )}
        </div>
      );
    }

    return days;
  };

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const availableVehicles = fleet.filter(v => v.status === 'available');

  return (
    <div className="availability-calendar">
      <div className="calendar-grid">
        {/* Calendar Header */}
        <div className="calendar-header">
          <h3>
            <FaCalendarAlt /> Fleet Availability
          </h3>
          <div className="calendar-nav">
            <button onClick={prevMonth} className="nav-btn">
              <FaChevronLeft />
            </button>
            <span className="current-month">
              {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
            </span>
            <button onClick={nextMonth} className="nav-btn">
              <FaChevronRight />
            </button>
          </div>
        </div>

        {/* Week Days */}
        <div className="week-days">
          <div>Sun</div>
          <div>Mon</div>
          <div>Tue</div>
          <div>Wed</div>
          <div>Thu</div>
          <div>Fri</div>
          <div>Sat</div>
        </div>

        {/* Calendar Days */}
        <div className="calendar-days">
          {generateCalendarDays()}
        </div>

        {/* Legend */}
        <div className="calendar-legend">
          <div className="legend-item">
            <span className="dot available"></span>
            <span>Available</span>
          </div>
          <div className="legend-item">
            <span className="dot selected"></span>
            <span>Selected</span>
          </div>
          <div className="legend-item">
            <span className="dot past"></span>
            <span>Fully Booked</span>
          </div>
          <div className="legend-item">
            <span className="dot today"></span>
            <span>Today</span>
          </div>
        </div>
      </div>

      {/* Available Vehicles Section */}
      {selectedDate && (
        <motion.div 
          className="available-vehicles"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="available-header">
            <h4>
              <FaMotorcycle /> Available Vehicles on {selectedDate.toLocaleDateString('en-IN', { 
                day: 'numeric', 
                month: 'long', 
                year: 'numeric' 
              })}
            </h4>
            <span className="available-count">{availableVehicles.length} vehicles available</span>
          </div>

          <div className="vehicles-list">
            {availableVehicles.slice(0, 5).map((vehicle) => (
              <div 
                key={vehicle.id} 
                className={`vehicle-item ${selectedVehicle === vehicle.id ? 'selected' : ''}`}
                onClick={() => setSelectedVehicle(vehicle.id)}
              >
                <div className="vehicle-info-mini">
                  <FaMotorcycle className="vehicle-icon-mini" />
                  <div>
                    <strong>{vehicle.model}</strong>
                    <span className="vehicle-reg">{vehicle.registration}</span>
                  </div>
                </div>
                <div className="vehicle-status-mini">
                  <FaCheckCircle className="status-icon available" />
                  <span>Ready</span>
                </div>
              </div>
            ))}
          </div>

          {selectedVehicle && (
            <div className="booking-prompt">
              <p>Selected vehicle is ready for booking</p>
              <Link 
                to={`/booking?vehicle=${selectedVehicle}&date=${selectedDate.toISOString()}`} 
                className="proceed-booking-btn"
              >
                Proceed to Booking
              </Link>
            </div>
          )}

          <div className="view-all-link">
            <Link to="/fleet">View All Vehicles →</Link>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default AvailabilityCalendar;