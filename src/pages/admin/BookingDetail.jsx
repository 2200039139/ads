// pages/admin/BookingDetail.jsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import {
  FaArrowLeft,
  FaEdit,
  FaTrash,
  FaEye,
  FaArrowRight,
  FaDownload,
  FaWhatsapp,
  FaPhone,
  FaEnvelope,
  FaCheckCircle,
  FaClock,
  FaExclamationCircle,
  FaUser,
  FaCalendarAlt,
  FaRupeeSign,
  FaFilePdf,
  FaPlus,
  FaSpinner,
  FaPlay,
  FaPause,
  FaStop,
  FaBan,
  FaCheck,
  FaUserPlus,
  FaCar,
  FaRoute,
  FaMapMarkerAlt,
  FaUsers,
  FaBuilding,
  FaImage,
  FaVideo,
  FaCamera,
  FaChartLine,
  FaRocket
} from 'react-icons/fa';
import { useAdmin } from '../../context/AdminContext';
import api from '../../services/api';
import '../admincss/BookingDetail.css';

const BookingDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { fetchBooking, updateBookingStatus, addBookingNote, assignBooking, loading } = useAdmin();
  const [booking, setBooking] = useState(null);
  const [localLoading, setLocalLoading] = useState(true);
  const [noteText, setNoteText] = useState('');
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showConvertModal, setShowConvertModal] = useState(false);
  const [users, setUsers] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [checkingAvailability, setCheckingAvailability] = useState(false);
  const [vehicleAvailability, setVehicleAvailability] = useState({});
  const [convertData, setConvertData] = useState({
    vehicleId: '',
    routeId: '',
    startDate: '',
    endDate: '',
    price: 0
  });
  const [showBudgetModal, setShowBudgetModal] = useState(false);
const [newBudget, setNewBudget] = useState(0);

  useEffect(() => {
    loadBooking();
    loadUsers();
    loadVehicles();
    loadRoutes();
  }, [id]);

  // Check availability when dates or vehicle selection changes
  useEffect(() => {
    if (convertData.startDate && convertData.endDate && showConvertModal) {
      checkAllVehiclesAvailability();
    }
  }, [convertData.startDate, convertData.endDate, showConvertModal]);

  const loadBooking = async () => {
    setLocalLoading(true);
    try {
      const data = await fetchBooking(id);
      setBooking(data);
      
      // Set convert data from booking
      if (data) {
        const startDate = new Date(data.campaignDetails?.startDate);
        const endDate = new Date(startDate);
        endDate.setDate(endDate.getDate() + (data.campaignDetails?.duration || 30));
        
        setConvertData({
          vehicleId: '',
          routeId: '',
          startDate: startDate.toISOString().split('T')[0],
          endDate: endDate.toISOString().split('T')[0],
          price: data.campaignDetails?.budget || 0
        });
      }
    } catch (error) {
      console.error('Error loading booking:', error);
      toast.error('Failed to load booking details');
    } finally {
      setLocalLoading(false);
    }
  };

  const loadUsers = async () => {
    try {
      const response = await api.get('/users');
      setUsers(response.data.users || []);
    } catch (error) {
      console.error('Error loading users:', error);
    }
  };

  const loadVehicles = async () => {
    try {
      const response = await api.get('/vehicles');
      setVehicles(response.data.vehicles || []);
    } catch (error) {
      console.error('Error loading vehicles:', error);
    }
  };

  const loadRoutes = async () => {
    try {
      const response = await api.get('/routes');
      setRoutes(response.data.routes || []);
    } catch (error) {
      console.error('Error loading routes:', error);
    }
  };
// Add this function
const handleUpdateBudget = async () => {
  try {
    const response = await api.patch(`/bookings/${id}/update-budget`, {
      budget: newBudget
    });
    
    if (response.data.success) {
      toast.success('Budget updated successfully');
      setShowBudgetModal(false);
      loadBooking(); // Reload booking data
    }
  } catch (error) {
    console.error('Error updating budget:', error);
    toast.error('Failed to update budget');
  }
};
  // Check availability for all vehicles for the selected dates
  const checkAllVehiclesAvailability = async () => {
    if (!convertData.startDate || !convertData.endDate) return;
    
    setCheckingAvailability(true);
    try {
      const response = await api.get('/vehicles/available-for-dates', {
        params: {
          startDate: convertData.startDate,
          endDate: convertData.endDate
        }
      });
      
      const availableVehicles = response.data.vehicles;
      const availabilityMap = {};
      
      vehicles.forEach(vehicle => {
        availabilityMap[vehicle._id] = availableVehicles.some(v => v._id === vehicle._id);
      });
      
      setVehicleAvailability(availabilityMap);
    } catch (error) {
      console.error('Error checking availability:', error);
    } finally {
      setCheckingAvailability(false);
    }
  };

  const handleStatusChange = async (newStatus) => {
    try {
      await updateBookingStatus(id, newStatus);
      setShowStatusModal(false);
      loadBooking();
      toast.success(`Booking status updated to ${newStatus}`);
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('Failed to update status');
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (noteText.trim()) {
      try {
        await addBookingNote(id, noteText);
        setNoteText('');
        loadBooking();
        toast.success('Note added successfully');
      } catch (error) {
        console.error('Error adding note:', error);
        toast.error('Failed to add note');
      }
    }
  };

  const handleAssign = async (userId) => {
    try {
      await assignBooking(id, userId);
      setShowAssignModal(false);
      loadBooking();
      toast.success('Booking assigned successfully');
    } catch (error) {
      console.error('Error assigning booking:', error);
      toast.error('Failed to assign booking');
    }
  };

  const handleConvert = async () => {
    try {
      // Validate
      if (!convertData.vehicleId) {
        toast.error('Please select a vehicle');
        return;
      }

      // Validate dates
      const startDate = new Date(convertData.startDate);
      const endDate = new Date(convertData.endDate);
      
      if (startDate >= endDate) {
        toast.error('End date must be after start date');
        return;
      }

      // Check if vehicle is available
      if (vehicleAvailability[convertData.vehicleId] === false) {
        toast.error('Selected vehicle is not available for these dates');
        return;
      }

      const campaignData = {
        vehicleId: convertData.vehicleId,
        routeId: convertData.routeId || null,
        startDate: convertData.startDate,
        endDate: convertData.endDate,
        price: parseFloat(convertData.price) || booking.campaignDetails?.budget || 0
      };

      console.log('Sending campaign data:', campaignData);
      
      const response = await api.post(`/campaigns/from-booking/${booking._id}`, campaignData);
      
      toast.success('Booking converted to campaign successfully');
      setShowConvertModal(false);
      loadBooking();
      
      // Navigate to the new campaign
      if (response.data.campaign) {
        navigate(`/admin/campaigns/${response.data.campaign._id}`);
      }
    } catch (error) {
      console.error('Error converting booking:', error);
      toast.error(error.response?.data?.message || 'Failed to convert booking');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      new: '#ef4444',
      contacted: '#f59e0b',
      quoted: '#8b5cf6',
      confirmed: '#10b981',
      'in-progress': '#2563eb',
      completed: '#10b981',
      cancelled: '#6b7280'
    };
    return colors[status] || '#6b7280';
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'new': return <FaExclamationCircle />;
      case 'contacted': return <FaClock />;
      case 'quoted': return <FaCheck />;
      case 'confirmed': return <FaCheckCircle />;
      case 'in-progress': return <FaPlay />;
      case 'completed': return <FaCheckCircle />;
      case 'cancelled': return <FaBan />;
      default: return null;
    }
  };

  const getCampaignStatusBadge = (campaignStatus) => {
    const statusConfig = {
      scheduled: { class: 'info', icon: <FaClock />, text: 'Scheduled' },
      active: { class: 'success', icon: <FaPlay />, text: 'Active' },
      paused: { class: 'warning', icon: <FaPause />, text: 'Paused' },
      completed: { class: 'secondary', icon: <FaCheckCircle />, text: 'Completed' },
      cancelled: { class: 'danger', icon: <FaStop />, text: 'Cancelled' }
    };
    const config = statusConfig[campaignStatus] || statusConfig.scheduled;
    return (
      <span className={`campaign-status-badge ${config.class}`}>
        {config.icon} {config.text}
      </span>
    );
  };

  if (localLoading) {
    return (
      <div className="loading-container">
        <FaSpinner className="spinner" />
        <p>Loading booking details...</p>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="error-container">
        <h2>Booking not found</h2>
        <button onClick={() => navigate('/admin/bookings')} className="back-btn">
          <FaArrowLeft /> Back to Bookings
        </button>
      </div>
    );
  }

  return (
    <motion.div 
      className="booking-detail-page"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div className="detail-header">
        <button className="back-btn" onClick={() => navigate('/admin/bookings')}>
          <FaArrowLeft /> Back to Bookings
        </button>
        <div className="header-actions">
          <button className="edit-btn" onClick={() => navigate(`/admin/bookings/edit/${booking._id}`)}>
            <FaEdit /> Edit
          </button>
          {/* Add this in the header-actions div */}
<button className="budget-btn" onClick={() => {
  setNewBudget(booking.campaignDetails?.budget || 0);
  setShowBudgetModal(true);
}}>
  <FaRupeeSign /> Update Budget
</button>
          {/* Show Convert button only if not converted and status is confirmed */}
          {!booking.convertedToCampaign && booking.status === 'confirmed' && (
            <button className="convert-btn" onClick={() => setShowConvertModal(true)}>
              <FaRocket /> Convert to Campaign
            </button>
          )}
          
          {/* Show View Campaign button if already converted */}
          {booking.convertedToCampaign && (
            <Link 
              to={`/admin/campaigns/${typeof booking.convertedToCampaign === 'object' ? booking.convertedToCampaign._id : booking.convertedToCampaign}`}
              className="view-campaign-btn"
            >
              <FaEye /> View Campaign
            </Link>
          )}
          
          <button className="status-btn" onClick={() => setShowStatusModal(true)}>
            Change Status
          </button>
          <button className="assign-btn" onClick={() => setShowAssignModal(true)}>
            <FaUserPlus /> Assign
          </button>
        </div>
      </div>

      <div className="booking-id-banner">
        <div>
          <h2>Booking #{booking.bookingId}</h2>
          <p>Created on {new Date(booking.createdAt).toLocaleDateString()}</p>
        </div>
        <div className="status-container">
          <span 
            className="status-badge-large"
            style={{ backgroundColor: `${getStatusColor(booking.status)}20`, color: getStatusColor(booking.status) }}
          >
            {getStatusIcon(booking.status)}
            {booking.status === 'in-progress' ? 'In Progress' : booking.status}
          </span>
        </div>
      </div>

      {/* Campaign Link Section - Show when converted */}
      {booking.convertedToCampaign && (
        <div className="campaign-link-card">
          <div className="campaign-link-header">
            <h3>
              <FaRocket /> Linked Campaign
            </h3>
            <Link 
              to={`/admin/campaigns/${typeof booking.convertedToCampaign === 'object' ? booking.convertedToCampaign._id : booking.convertedToCampaign}`}
              className="view-campaign-link"
            >
              View Full Details <FaArrowRight />
            </Link>
          </div>
          
          <div className="campaign-preview-grid">
            <div className="campaign-preview-item">
              <span className="label">Campaign ID</span>
              <span className="value">{booking.convertedToCampaign.campaignId}</span>
            </div>
            <div className="campaign-preview-item">
              <span className="label">Campaign Name</span>
              <span className="value">{booking.convertedToCampaign.name}</span>
            </div>
            <div className="campaign-preview-item">
              <span className="label">Start Date</span>
              <span className="value">{new Date(booking.convertedToCampaign.startDate).toLocaleDateString()}</span>
            </div>
            <div className="campaign-preview-item">
              <span className="label">End Date</span>
              <span className="value">{new Date(booking.convertedToCampaign.endDate).toLocaleDateString()}</span>
            </div>
            <div className="campaign-preview-item">
              <span className="label">Status</span>
              <span className="value">
                {getCampaignStatusBadge(booking.convertedToCampaign.status)}
              </span>
            </div>
            {booking.convertedToCampaign.vehicleId && (
              <div className="campaign-preview-item">
                <span className="label">Vehicle</span>
                <span className="value">
                  <FaCar /> {booking.convertedToCampaign.vehicleId.registration} - {booking.convertedToCampaign.vehicleId.model}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="detail-grid">
        {/* Customer Information */}
        <div className="detail-section">
          <h3>Customer Information</h3>
          <div className="info-card">
            <div className="info-row">
              <span className="label">Name:</span>
              <span className="value">{booking.customerInfo?.name}</span>
            </div>
            <div className="info-row">
              <span className="label">Company:</span>
              <span className="value">{booking.customerInfo?.company}</span>
            </div>
            <div className="info-row">
              <span className="label">Email:</span>
              <span className="value">
                <a href={`mailto:${booking.customerInfo?.email}`}>
                  {booking.customerInfo?.email}
                </a>
              </span>
            </div>
            <div className="info-row">
              <span className="label">Phone:</span>
              <span className="value">
                <a href={`tel:${booking.customerInfo?.phone}`}>
                  {booking.customerInfo?.phone}
                </a>
              </span>
            </div>
            <div className="info-row">
              <span className="label">WhatsApp:</span>
              <span className="value">
                {booking.customerInfo?.whatsapp || 'Not provided'}
              </span>
            </div>

            <div className="contact-actions">
              <a href={`tel:${booking.customerInfo?.phone}`} className="contact-btn phone">
                <FaPhone /> Call
              </a>
              <a 
                href={`https://wa.me/${booking.customerInfo?.whatsapp || booking.customerInfo?.phone}`} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="contact-btn whatsapp"
              >
                <FaWhatsapp /> WhatsApp
              </a>
              <a href={`mailto:${booking.customerInfo?.email}`} className="contact-btn email">
                <FaEnvelope /> Email
              </a>
            </div>
          </div>
        </div>

        {/* Assignment Information */}
        <div className="detail-section">
          <h3>Assignment</h3>
          <div className="info-card">
            <div className="info-row">
              <span className="label">Assigned To:</span>
              <span className="value">
                {booking.assignedTo ? (
                  <Link to={`/admin/users/${booking.assignedTo._id}`}>
                    {booking.assignedTo.name}
                  </Link>
                ) : (
                  'Not assigned'
                )}
              </span>
            </div>
            <div className="info-row">
              <span className="label">Source:</span>
              <span className="value">{booking.metadata?.source || 'Website'}</span>
            </div>
            <div className="info-row">
              <span className="label">Inquiry Date:</span>
              <span className="value">
                {booking.metadata?.inquiryDate 
                  ? new Date(booking.metadata.inquiryDate).toLocaleDateString() 
                  : new Date(booking.createdAt).toLocaleDateString()}
              </span>
            </div>
            {booking.metadata?.followUpDate && (
              <div className="info-row">
                <span className="label">Follow-up:</span>
                <span className="value">{new Date(booking.metadata.followUpDate).toLocaleDateString()}</span>
              </div>
            )}
            {booking.metadata?.referredBy && (
              <div className="info-row">
                <span className="label">Referred By:</span>
                <span className="value">{booking.metadata.referredBy}</span>
              </div>
            )}
          </div>
        </div>

        {/* Campaign Details */}
        <div className="detail-section">
          <h3>Campaign Details</h3>
          <div className="info-card">
            <div className="info-row">
              <span className="label">Service:</span>
              <span className="value">{booking.campaignDetails?.serviceType}</span>
            </div>
            <div className="info-row">
              <span className="label">Industry:</span>
              <span className="value">{booking.campaignDetails?.industry}</span>
            </div>
            <div className="info-row">
              <span className="label">Format:</span>
              <span className="value">
                {booking.campaignDetails?.preferredFormat?.join(', ')}
              </span>
            </div>
            <div className="info-row">
              <span className="label">Start Date:</span>
              <span className="value">
                {new Date(booking.campaignDetails?.startDate).toLocaleDateString()}
              </span>
            </div>
            <div className="info-row">
              <span className="label">Duration:</span>
              <span className="value">{booking.campaignDetails?.duration} days</span>
            </div>
            <div className="info-row">
              <span className="label">Number of Autos:</span>
              <span className="value">{booking.campaignDetails?.numberOfAutos}</span>
            </div>
            <div className="info-row">
              <span className="label">Budget:</span>
              <span className="value budget">
                <FaRupeeSign /> {booking.campaignDetails?.budget?.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Targeting Information */}
        <div className="detail-section">
          <h3>Targeting Information</h3>
          <div className="info-card">
            <div className="info-row">
              <span className="label">Location:</span>
              <span className="value">{booking.campaignDetails?.targetLocation || 'Not specified'}</span>
            </div>
            <div className="info-row">
              <span className="label">Peak Hours:</span>
              <span className="value">{booking.campaignDetails?.peakHours || 'Not specified'}</span>
            </div>
            <div className="info-row">
              <span className="label">Age Group:</span>
              <span className="value">{booking.campaignDetails?.ageGroup || 'Not specified'}</span>
            </div>
          </div>
        </div>

        {/* Design Requirements */}
        <div className="detail-section">
          <h3>Design Requirements</h3>
          <div className="info-card">
            <div className="info-row">
              <span className="label">Design Service:</span>
              <span className="value">
                {booking.designRequirements?.designRequired ? 'Yes' : 'No'}
              </span>
            </div>
            {booking.designRequirements?.designFile && (
              <div className="info-row">
                <span className="label">Design File:</span>
                <a 
                  href={booking.designRequirements.designFile} 
                  className="file-link" 
                  target="_blank" 
                  rel="noopener noreferrer"
                >
                  View Design
                </a>
              </div>
            )}
            <div className="info-row full-width">
              <span className="label">Requirements:</span>
              <p className="requirements-text">
                {booking.designRequirements?.requirements || 'No special requirements'}
              </p>
            </div>
          </div>
        </div>

        {/* Additional Services */}
        <div className="detail-section">
          <h3>Additional Services</h3>
          <div className="info-card">
            {booking.additionalServices && booking.additionalServices.length > 0 ? (
              <div className="services-list">
                {booking.additionalServices.includes('photography') && (
                  <span className="service-tag">
                    <FaCamera /> Photography (+₹5,000)
                  </span>
                )}
                {booking.additionalServices.includes('videography') && (
                  <span className="service-tag">
                    <FaVideo /> Videography (+₹10,000)
                  </span>
                )}
                {booking.additionalServices.includes('socialMedia') && (
                  <span className="service-tag">
                    <FaUsers /> Social Media (+₹3,000)
                  </span>
                )}
                {booking.additionalServices.includes('performanceTracking') && (
                  <span className="service-tag">
                    <FaChartLine /> Performance Tracking (+₹2,000)
                  </span>
                )}
              </div>
            ) : (
              <p className="no-data">No additional services selected</p>
            )}
          </div>
        </div>
      </div>

      {/* Notes Section */}
      <div className="notes-section">
        <h3>Notes & Activity</h3>
        <div className="notes-list">
          {booking.notes && booking.notes.length > 0 ? (
            booking.notes.map((note, index) => (
              <div key={index} className="note-item">
                <div className="note-header">
                  <span className="note-author">
                    <FaUser /> {note.addedBy?.name || 'System'}
                  </span>
                  <span className="note-date">
                    {new Date(note.addedAt).toLocaleString()}
                  </span>
                </div>
                <p className="note-text">{note.text}</p>
              </div>
            ))
          ) : (
            <p className="no-notes">No notes yet</p>
          )}
        </div>

        <form onSubmit={handleAddNote} className="add-note-form">
          <textarea
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            placeholder="Add a note..."
            rows="3"
          />
          <button type="submit" className="add-note-btn">
            <FaPlus /> Add Note
          </button>
        </form>
      </div>

      {/* Status Change Modal */}
      {showStatusModal && (
        <div className="modal-overlay" onClick={() => setShowStatusModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h3>Change Booking Status</h3>
            <div className="status-options">
              {['new', 'contacted', 'quoted', 'confirmed', 'in-progress', 'completed', 'cancelled'].map(status => (
                <button
                  key={status}
                  className={`status-option ${booking.status === status ? 'active' : ''}`}
                  onClick={() => handleStatusChange(status)}
                  style={{ color: getStatusColor(status) }}
                >
                  {getStatusIcon(status)}
                  {status === 'in-progress' ? 'In Progress' : status.charAt(0).toUpperCase() + status.slice(1)}
                </button>
              ))}
            </div>
            <button className="close-modal" onClick={() => setShowStatusModal(false)}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Assign Modal */}
      {showAssignModal && (
        <div className="modal-overlay" onClick={() => setShowAssignModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h3>Assign Booking to Staff</h3>
            <div className="users-list">
              {users.map(user => (
                <button
                  key={user._id}
                  className={`user-option ${booking.assignedTo?._id === user._id ? 'active' : ''}`}
                  onClick={() => handleAssign(user._id)}
                >
                  <div className="user-avatar">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="user-details">
                    <span className="user-name">{user.name}</span>
                    <span className="user-email">{user.email}</span>
                    <span className="user-role">{user.role}</span>
                  </div>
                  {booking.assignedTo?._id === user._id && <FaCheck className="check-icon" />}
                </button>
              ))}
            </div>
            <button className="close-modal" onClick={() => setShowAssignModal(false)}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Convert to Campaign Modal */}
      {showConvertModal && (
        <div className="modal-overlay" onClick={() => setShowConvertModal(false)}>
          <div className="modal-content large" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Convert Booking to Campaign</h2>
              <p className="modal-subtitle">
                Booking: <strong>{booking.bookingId}</strong> - {booking.customerInfo?.name}
              </p>
              <button className="close-btn" onClick={() => setShowConvertModal(false)}>
                <FaTimes />
              </button>
            </div>
            
            <div className="convert-form">
              <div className="form-group">
                <label>Select Vehicle *</label>
                <select 
                  value={convertData.vehicleId} 
                  onChange={(e) => setConvertData({...convertData, vehicleId: e.target.value})}
                  required
                >
                  <option value="">Choose a vehicle</option>
                  {vehicles.map(vehicle => {
                    const isAvailable = vehicleAvailability[vehicle._id] ?? vehicle.status === 'available';
                    return (
                      <option 
                        key={vehicle._id} 
                        value={vehicle._id}
                        disabled={!isAvailable}
                        style={!isAvailable ? { color: '#999', backgroundColor: '#f5f5f5' } : {}}
                      >
                        {vehicle.registration} - {vehicle.model} 
                        {!isAvailable ? ' (Not Available for selected dates)' : ` (${vehicle.status})`}
                      </option>
                    );
                  })}
                </select>
                {checkingAvailability && <FaSpinner className="spinner-small" />}
              </div>

              <div className="form-group">
                <label>Select Route (Optional)</label>
                <select 
                  value={convertData.routeId} 
                  onChange={(e) => setConvertData({...convertData, routeId: e.target.value})}
                >
                  <option value="">No route assigned</option>
                  {routes.map(route => (
                    <option key={route._id} value={route._id}>
                      {route.name} - {route.area} (₹{route.price}/day)
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Start Date</label>
                  <input
                    type="date"
                    value={convertData.startDate}
                    onChange={(e) => setConvertData({...convertData, startDate: e.target.value})}
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>
                <div className="form-group">
                  <label>End Date</label>
                  <input
                    type="date"
                    value={convertData.endDate}
                    onChange={(e) => setConvertData({...convertData, endDate: e.target.value})}
                    min={convertData.startDate || new Date().toISOString().split('T')[0]}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Campaign Budget (₹)</label>
                <input
                  type="number"
                  value={convertData.price}
                  onChange={(e) => setConvertData({...convertData, price: e.target.value})}
                  min="0"
                />
              </div>

              {/* Availability Summary */}
              {convertData.startDate && convertData.endDate && (
                <div className="availability-summary">
                  <h4>Date Range: {new Date(convertData.startDate).toLocaleDateString()} - {new Date(convertData.endDate).toLocaleDateString()}</h4>
                  <p>
                    <strong>Available Vehicles:</strong>{' '}
                    {Object.values(vehicleAvailability).filter(v => v).length} of {vehicles.length}
                  </p>
                  {convertData.vehicleId && vehicleAvailability[convertData.vehicleId] === false && (
                    <p className="unavailable-warning">
                      ⚠️ Selected vehicle is not available for these dates. Please choose another vehicle.
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="modal-actions">
              <button className="cancel-btn" onClick={() => setShowConvertModal(false)}>
                Cancel
              </button>
              <button 
                className="convert-btn" 
                onClick={handleConvert}
                disabled={!convertData.vehicleId || (convertData.vehicleId && vehicleAvailability[convertData.vehicleId] === false)}
              >
                <FaRocket /> Create Campaign
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Budget Update Modal */}
{showBudgetModal && (
  <div className="modal-overlay" onClick={() => setShowBudgetModal(false)}>
    <div className="modal-content small" onClick={e => e.stopPropagation()}>
      <h3>Update Campaign Budget</h3>
      <p className="modal-subtitle">
        Current Budget: <strong>₹{booking.campaignDetails?.budget?.toLocaleString() || 0}</strong>
      </p>
      
      <div className="form-group">
        <label>New Budget (₹)</label>
        <div className="budget-input-wrapper">
          <span className="currency-symbol">₹</span>
          <input
            type="number"
            value={newBudget}
            onChange={(e) => setNewBudget(parseInt(e.target.value) || 0)}
            min="0"
            step="1000"
            className="budget-input with-symbol"
            placeholder="Enter new budget"
            autoFocus
          />
        </div>
        <small style={{ color: '#64748b', marginTop: '4px', display: 'block' }}>
          Minimum: ₹0 • Step: ₹1,000
        </small>
      </div>

      <div className="modal-actions">
        <button className="cancel-btn" onClick={() => setShowBudgetModal(false)}>
          Cancel
        </button>
        <button 
          className="save-btn" 
          onClick={handleUpdateBudget}
          disabled={newBudget === booking.campaignDetails?.budget}
        >
          <FaRupeeSign /> Save Changes
        </button>
      </div>
    </div>
  </div>
)}
    </motion.div>
  );
};

export default BookingDetail;