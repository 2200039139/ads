// pages/admin/Bookings.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import {
  FaPlus,
  FaSave,
  FaSearch,
  FaFilter,
  FaEye,
  FaEdit,
  FaTrash,
  FaDownload,
  FaCheckCircle,
  FaClock,
  FaExclamationCircle,
  FaWhatsapp,
  FaPhone,
  FaEnvelope,
  FaSpinner,
  FaCalendarAlt,
  FaRupeeSign,
  FaUser,
  FaBuilding,
  FaTimes,
  FaCheck,
  FaBan,
  FaPlay,
  FaPause,
  FaStop,
  FaUserPlus,
  FaFileInvoice,
  FaMoneyBill,
  FaCalendarCheck,
  FaRocket
} from 'react-icons/fa';
import { useAdmin } from '../../context/AdminContext';
import api from '../../services/api';
import '../admincss/Bookings.css';

const Bookings = () => {
  const navigate = useNavigate();
  const { bookings, fetchBookings, deleteBooking, loading } = useAdmin();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showManualModal, setShowManualModal] = useState(false);
  const [showConvertModal, setShowConvertModal] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [statusUpdateLoading, setStatusUpdateLoading] = useState(false);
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

  // Form Data for Online Booking
  const [formData, setFormData] = useState({
    // Customer Information
    customerName: '',
    customerCompany: '',
    customerEmail: '',
    customerPhone: '',
    customerWhatsapp: '',
    
    // Campaign Details
    serviceType: 'Full Body Wrap',
    industry: '',
    campaignObjective: '',
    preferredFormats: [],
    startDate: '',
    duration: 30,
    numberOfAutos: 1,
    budget: '',
    targetLocation: '',
    peakHours: '',
    ageGroup: '',
    
    // Design Requirements
    designRequired: false,
    designNotes: '',
    
    // Additional Services
    additionalServices: [],
    
    // Source
    source: 'manual',
    sourceDetails: '',
    notes: ''
  });

  // Form Data for Manual Booking
  const [manualFormData, setManualFormData] = useState({
    // Customer Information
    customerName: '',
    customerCompany: '',
    customerEmail: '',
    customerPhone: '',
    customerWhatsapp: '',
    
    // Campaign Details
    serviceType: 'Full Body Wrap',
    industry: '',
    campaignObjective: '',
    preferredFormat: '',
    startDate: '',
    duration: 30,
    numberOfAutos: 1,
    budget: '',
    targetLocation: '',
    peakHours: '',
    
    // Design Requirements
    designRequired: false,
    designNotes: '',
    
    // Additional Info
    contactPerson: '',
    contactMethod: 'phone',
    inquiryDate: new Date().toISOString().split('T')[0],
    followUpDate: '',
    initialNotes: '',
    
    // Source
    source: 'walkin',
    referredBy: ''
  });

  const advertisingFormats = [
    'Full Body Wrap',
    'Side Panel',
    'Back Panel',
    'Roof-Top',
    'Interior'
  ];

  const industries = [
    'Food & Beverage',
    'Retail',
    'Real Estate',
    'Education',
    'Healthcare',
    'Automotive',
    'Fashion',
    'Technology',
    'Entertainment',
    'Other'
  ];

  const peakHoursOptions = [
    'Morning (6AM - 10AM)',
    'Mid-Day (11AM - 2PM)',
    'Evening (4PM - 8PM)',
    'Night (8PM - 11PM)',
    'All Day',
    'Weekend Only',
    'Custom Timing'
  ];

  const sourceOptions = [
    { value: 'walkin', label: 'Walk-in Customer' },
    { value: 'phone', label: 'Phone Inquiry' },
    { value: 'whatsapp', label: 'WhatsApp' },
    { value: 'email', label: 'Email' },
    { value: 'referral', label: 'Referral' },
    { value: 'event', label: 'Event/Exhibition' },
    { value: 'other', label: 'Other' }
  ];

  useEffect(() => {
    loadBookings();
    loadVehicles();
    loadRoutes();
  }, [currentPage, statusFilter, dateRange]);

  // Check availability when dates or vehicle selection changes
  useEffect(() => {
    if (convertData.startDate && convertData.endDate && showConvertModal) {
      checkAllVehiclesAvailability();
    }
  }, [convertData.startDate, convertData.endDate, showConvertModal]);

  const loadBookings = async () => {
    const params = {
      page: currentPage,
      limit: itemsPerPage,
      status: statusFilter !== 'all' ? statusFilter : '',
      startDate: dateRange.start,
      endDate: dateRange.end,
      search: searchTerm
    };
    
    const response = await fetchBookings(params);
    if (response) {
      setTotalPages(response.totalPages || 1);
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
      // Filter only active routes
      const activeRoutes = (response.data.routes || []).filter(route => route.isActive !== false);
      setRoutes(activeRoutes);
    } catch (error) {
      console.error('Error loading routes:', error);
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

  const handleSearch = useCallback(() => {
    setCurrentPage(1);
    loadBookings();
  }, [searchTerm]);

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      if (searchTerm) {
        handleSearch();
      }
    }, 500);

    return () => clearTimeout(debounceTimer);
  }, [searchTerm, handleSearch]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleManualInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setManualFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleFormatChange = (format) => {
    setFormData(prev => {
      const newFormats = prev.preferredFormats.includes(format)
        ? prev.preferredFormats.filter(f => f !== format)
        : [...prev.preferredFormats, format];
      return { ...prev, preferredFormats: newFormats };
    });
  };

  const handleAdditionalServiceChange = (service) => {
    setFormData(prev => {
      const newServices = prev.additionalServices.includes(service)
        ? prev.additionalServices.filter(s => s !== service)
        : [...prev.additionalServices, service];
      return { ...prev, additionalServices: newServices };
    });
  };

  const resetForm = () => {
    setFormData({
      customerName: '',
      customerCompany: '',
      customerEmail: '',
      customerPhone: '',
      customerWhatsapp: '',
      serviceType: 'Full Body Wrap',
      industry: '',
      campaignObjective: '',
      preferredFormats: [],
      startDate: '',
      duration: 30,
      numberOfAutos: 1,
      budget: '',
      targetLocation: '',
      peakHours: '',
      ageGroup: '',
      designRequired: false,
      designNotes: '',
      additionalServices: [],
      source: 'manual',
      sourceDetails: '',
      notes: ''
    });
  };

  const resetManualForm = () => {
    setManualFormData({
      customerName: '',
      customerCompany: '',
      customerEmail: '',
      customerPhone: '',
      customerWhatsapp: '',
      serviceType: 'Full Body Wrap',
      industry: '',
      campaignObjective: '',
      preferredFormat: '',
      startDate: '',
      duration: 30,
      numberOfAutos: 1,
      budget: '',
      targetLocation: '',
      peakHours: '',
      designRequired: false,
      designNotes: '',
      contactPerson: '',
      contactMethod: 'phone',
      inquiryDate: new Date().toISOString().split('T')[0],
      followUpDate: '',
      initialNotes: '',
      source: 'walkin',
      referredBy: ''
    });
  };

  const generateBookingId = () => {
    const prefix = 'BK';
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `${prefix}${timestamp}${random}`;
  };

  const handleAddManualBooking = async (e) => {
    e.preventDefault();
    
    try {
      // Validate required fields
      if (!manualFormData.customerName || !manualFormData.customerPhone) {
        toast.error('Customer name and phone are required');
        return;
      }

      const bookingData = {
        bookingId: generateBookingId(),
        customerInfo: {
          name: manualFormData.customerName,
          company: manualFormData.customerCompany || 'Individual',
          email: manualFormData.customerEmail || '',
          phone: manualFormData.customerPhone,
          whatsapp: manualFormData.customerWhatsapp || manualFormData.customerPhone
        },
        campaignDetails: {
          serviceType: manualFormData.serviceType,
          industry: manualFormData.industry || 'Other',
          campaignObjective: manualFormData.campaignObjective || 'General advertising',
          preferredFormat: manualFormData.preferredFormat ? [manualFormData.preferredFormat] : ['Full Body Wrap'],
          startDate: manualFormData.startDate ? new Date(manualFormData.startDate) : new Date(),
          duration: parseInt(manualFormData.duration) || 30,
          numberOfAutos: parseInt(manualFormData.numberOfAutos) || 1,
          budget: parseInt(manualFormData.budget) || 0,
          targetLocation: manualFormData.targetLocation || 'Agrippalli',
          peakHours: manualFormData.peakHours || 'Flexible'
        },
        designRequirements: {
          designRequired: manualFormData.designRequired,
          requirements: manualFormData.designNotes || ''
        },
        additionalServices: [],
        metadata: {
          source: manualFormData.source,
          contactPerson: manualFormData.contactPerson,
          contactMethod: manualFormData.contactMethod,
          inquiryDate: new Date(manualFormData.inquiryDate),
          followUpDate: manualFormData.followUpDate ? new Date(manualFormData.followUpDate) : null,
          referredBy: manualFormData.referredBy || null,
          initialNotes: manualFormData.initialNotes || ''
        },
        status: 'new',
        notes: [
          {
            text: `Manual booking created via ${manualFormData.source} | Contact: ${manualFormData.contactMethod}`,
            addedAt: new Date()
          }
        ],
        followUpDate: manualFormData.followUpDate ? new Date(manualFormData.followUpDate) : null,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const response = await api.post('/bookings', bookingData);
      toast.success('Manual booking added successfully');
      setShowManualModal(false);
      resetManualForm();
      loadBookings();
    } catch (error) {
      console.error('Error adding manual booking:', error);
      toast.error(error.response?.data?.message || 'Failed to add booking');
    }
  };

  const handleAddOnlineBooking = async (e) => {
    e.preventDefault();
    
    try {
      // Validate required fields
      if (!formData.customerName || !formData.customerPhone || !formData.customerEmail) {
        toast.error('Please fill all required fields');
        return;
      }

      const bookingData = {
        bookingId: generateBookingId(),
        customerInfo: {
          name: formData.customerName,
          company: formData.customerCompany || 'Individual',
          email: formData.customerEmail,
          phone: formData.customerPhone,
          whatsapp: formData.customerWhatsapp || formData.customerPhone
        },
        campaignDetails: {
          serviceType: formData.serviceType,
          industry: formData.industry || 'Other',
          campaignObjective: formData.campaignObjective || 'General advertising',
          preferredFormat: formData.preferredFormats.length ? formData.preferredFormats : ['Full Body Wrap'],
          startDate: formData.startDate ? new Date(formData.startDate) : new Date(),
          duration: parseInt(formData.duration) || 30,
          numberOfAutos: parseInt(formData.numberOfAutos) || 1,
          budget: parseInt(formData.budget) || 0,
          targetLocation: formData.targetLocation || 'Agrippalli',
          peakHours: formData.peakHours || 'Flexible',
          ageGroup: formData.ageGroup || ''
        },
        designRequirements: {
          designRequired: formData.designRequired,
          requirements: formData.designNotes || ''
        },
        additionalServices: formData.additionalServices,
        metadata: {
          source: 'online_form',
          submittedAt: new Date()
        },
        status: 'new',
        notes: [
          {
            text: `Booking created via online form`,
            addedAt: new Date()
          }
        ],
        followUpDate: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const response = await api.post('/bookings', bookingData);
      toast.success('Booking added successfully');
      setShowAddModal(false);
      resetForm();
      loadBookings();
    } catch (error) {
      console.error('Error adding booking:', error);
      toast.error(error.response?.data?.message || 'Failed to add booking');
    }
  };

  const handleConvertClick = (booking) => {
    if (booking.convertedToCampaign) {
      toast.error('This booking is already converted to a campaign');
      return;
    }
    
    // Allow conversion for confirmed and in-progress bookings
    if (booking.status !== 'confirmed' && booking.status !== 'in-progress') {
      toast.error('Only confirmed or in-progress bookings can be converted to campaigns');
      return;
    }

    setSelectedBooking(booking);
    
    // Set initial convert data from booking
    const startDate = new Date(booking.campaignDetails?.startDate);
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + (booking.campaignDetails?.duration || 30));
    
    setConvertData({
      vehicleId: '',
      routeId: '',
      startDate: startDate.toISOString().split('T')[0],
      endDate: endDate.toISOString().split('T')[0],
      price: booking.campaignDetails?.budget || 0
    });
    
    setShowConvertModal(true);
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
        price: parseFloat(convertData.price) || selectedBooking.campaignDetails?.budget || 0
      };

      console.log('Sending campaign data:', campaignData);
      
      const response = await api.post(`/campaigns/from-booking/${selectedBooking._id}`, campaignData);
      
      toast.success('Booking converted to campaign successfully');
      setShowConvertModal(false);
      setSelectedBooking(null);
      loadBookings(); // Refresh the bookings list
      
      // Navigate to the new campaign
      if (response.data.campaign) {
        navigate(`/admin/campaigns/${response.data.campaign._id}`);
      }
    } catch (error) {
      console.error('Error converting booking:', error);
      toast.error(error.response?.data?.message || 'Failed to convert booking');
    }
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

  const handleDeleteClick = (booking) => {
    setSelectedBooking(booking);
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = async () => {
    if (selectedBooking) {
      const success = await deleteBooking(selectedBooking._id);
      if (success) {
        setShowDeleteModal(false);
        setSelectedBooking(null);
        loadBookings();
      }
    }
  };

  const handleStatusUpdate = async (bookingId, newStatus) => {
    setStatusUpdateLoading(true);
    try {
      await api.patch(`/bookings/${bookingId}/status`, { status: newStatus });
      toast.success(`Booking status updated to ${newStatus}`);
      loadBookings();
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('Failed to update booking status');
    } finally {
      setStatusUpdateLoading(false);
    }
  };

  const clearFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setDateRange({ start: '', end: '' });
    setCurrentPage(1);
    loadBookings();
  };

  const exportToCSV = () => {
    const headers = [
      'Booking ID',
      'Customer Name',
      'Company',
      'Email',
      'Phone',
      'WhatsApp',
      'Service',
      'Industry',
      'Format',
      'Start Date',
      'Duration',
      'Number of Autos',
      'Budget',
      'Status',
      'Created Date',
      'Source',
      'Design Required',
      'Additional Services',
      'Campaign Status'
    ];
    
    const csvData = filteredBookings.map(booking => [
      booking.bookingId,
      booking.customerInfo?.name,
      booking.customerInfo?.company,
      booking.customerInfo?.email,
      booking.customerInfo?.phone,
      booking.customerInfo?.whatsapp || 'N/A',
      booking.campaignDetails?.serviceType,
      booking.campaignDetails?.industry,
      (booking.campaignDetails?.preferredFormat || []).join('; '),
      booking.campaignDetails?.startDate ? new Date(booking.campaignDetails.startDate).toLocaleDateString() : 'N/A',
      booking.campaignDetails?.duration,
      booking.campaignDetails?.numberOfAutos || 1,
      booking.campaignDetails?.budget,
      booking.status,
      new Date(booking.createdAt).toLocaleDateString(),
      booking.metadata?.source || 'website',
      booking.designRequirements?.designRequired ? 'Yes' : 'No',
      (booking.additionalServices || []).join('; '),
      booking.convertedToCampaign ? 'Converted' : 'Not Converted'
    ]);

    const csv = [headers, ...csvData].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bookings_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const filteredBookings = bookings.filter(booking => {
    const matchesSearch = 
      booking.bookingId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.customerInfo?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.customerInfo?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.customerInfo?.phone?.includes(searchTerm) ||
      booking.campaignDetails?.serviceType?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || booking.status === statusFilter;
    
    let matchesDate = true;
    if (dateRange.start && dateRange.end) {
      const bookingDate = new Date(booking.createdAt);
      const start = new Date(dateRange.start);
      const end = new Date(dateRange.end);
      matchesDate = bookingDate >= start && bookingDate <= end;
    }

    return matchesSearch && matchesStatus && matchesDate;
  });

  const paginatedBookings = filteredBookings.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <motion.div 
      className="admin-page bookings-page"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div className="page-header">
        <div>
          <h1>Bookings Management</h1>
          <p>Manage all booking requests and track their status</p>
        </div>
        <div className="header-actions">
          <button className="export-btn" onClick={exportToCSV}>
            <FaDownload /> Export CSV
          </button>
          <button className="filter-btn" onClick={() => setShowFilterModal(true)}>
            <FaFilter /> Advanced Filters
          </button>
          <div className="add-booking-dropdown">
            <button className="add-btn" onClick={() => setShowAddModal(true)}>
              <FaPlus /> Add Online Booking
            </button>
            <button className="add-manual-btn" onClick={() => setShowManualModal(true)}>
              <FaUserPlus /> Add Manual Booking
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e6f0ff', color: '#2563eb' }}>
            <FaCalendarAlt />
          </div>
          <div className="stat-content">
            <h3>Total Bookings</h3>
            <div className="stat-value">{bookings.length}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fee2e2', color: '#ef4444' }}>
            <FaExclamationCircle />
          </div>
          <div className="stat-content">
            <h3>New</h3>
            <div className="stat-value">{bookings.filter(b => b.status === 'new').length}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fef3c7', color: '#f59e0b' }}>
            <FaClock />
          </div>
          <div className="stat-content">
            <h3>Contacted</h3>
            <div className="stat-value">{bookings.filter(b => b.status === 'contacted').length}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e6f7e6', color: '#10b981' }}>
            <FaCheckCircle />
          </div>
          <div className="stat-content">
            <h3>Confirmed</h3>
            <div className="stat-value">{bookings.filter(b => b.status === 'confirmed').length}</div>
          </div>
        </div>
      </div>

      {/* Quick Filters */}
      <div className="quick-filters">
        <button 
          className={`quick-filter-btn ${statusFilter === 'all' ? 'active' : ''}`}
          onClick={() => setStatusFilter('all')}
        >
          All
        </button>
        <button 
          className={`quick-filter-btn new ${statusFilter === 'new' ? 'active' : ''}`}
          onClick={() => setStatusFilter('new')}
        >
          <FaExclamationCircle /> New
        </button>
        <button 
          className={`quick-filter-btn contacted ${statusFilter === 'contacted' ? 'active' : ''}`}
          onClick={() => setStatusFilter('contacted')}
        >
          <FaClock /> Contacted
        </button>
        <button 
          className={`quick-filter-btn quoted ${statusFilter === 'quoted' ? 'active' : ''}`}
          onClick={() => setStatusFilter('quoted')}
        >
          <FaCheck /> Quoted
        </button>
        <button 
          className={`quick-filter-btn confirmed ${statusFilter === 'confirmed' ? 'active' : ''}`}
          onClick={() => setStatusFilter('confirmed')}
        >
          <FaCheckCircle /> Confirmed
        </button>
        <button 
          className={`quick-filter-btn in-progress ${statusFilter === 'in-progress' ? 'active' : ''}`}
          onClick={() => setStatusFilter('in-progress')}
        >
          <FaPlay /> In Progress
        </button>
        <button 
          className={`quick-filter-btn completed ${statusFilter === 'completed' ? 'active' : ''}`}
          onClick={() => setStatusFilter('completed')}
        >
          <FaCheckCircle /> Completed
        </button>
        <button 
          className={`quick-filter-btn cancelled ${statusFilter === 'cancelled' ? 'active' : ''}`}
          onClick={() => setStatusFilter('cancelled')}
        >
          <FaBan /> Cancelled
        </button>
      </div>

      {/* Search Bar */}
      <div className="search-section">
        <div className="search-box">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search by ID, name, email, phone or service..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        {(searchTerm || statusFilter !== 'all' || dateRange.start || dateRange.end) && (
          <button className="clear-filters" onClick={clearFilters}>
            <FaTimes /> Clear Filters
          </button>
        )}
      </div>

      {/* Loading State */}
      {loading ? (
        <div className="loading-container">
          <FaSpinner className="spinner" />
          <p>Loading bookings...</p>
        </div>
      ) : (
        <>
          {/* Bookings Table */}
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Booking ID</th>
                  <th>Customer</th>
                  <th>Service</th>
                  <th>Date</th>
                  <th>Budget</th>
                  <th>Status</th>
                  <th>Campaign</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedBookings.length > 0 ? (
                  paginatedBookings.map((booking) => (
                    <tr key={booking._id}>
                      <td>
                        <span className="booking-id">{booking.bookingId}</span>
                        {booking.metadata?.source === 'manual' && (
                          <span className="source-badge manual">Manual</span>
                        )}
                        {booking.metadata?.source === 'walkin' && (
                          <span className="source-badge walkin">Walk-in</span>
                        )}
                        {booking.metadata?.source === 'phone' && (
                          <span className="source-badge phone">Phone</span>
                        )}
                      </td>
                      <td>
                        <div className="customer-cell">
                          <div className="customer-avatar">
                            {booking.customerInfo?.name?.charAt(0).toUpperCase()}
                          </div>
                          <div className="customer-details">
                            <span className="customer-name">{booking.customerInfo?.name}</span>
                            <span className="customer-company">{booking.customerInfo?.company}</span>
                            <span className="customer-phone">{booking.customerInfo?.phone}</span>
                          </div>
                          <div className="contact-icons">
                            <a href={`tel:${booking.customerInfo?.phone}`} className="contact-icon phone" title="Call">
                              <FaPhone />
                            </a>
                            <a 
                              href={`https://wa.me/${booking.customerInfo?.whatsapp || booking.customerInfo?.phone}`} 
                              target="_blank" 
                              rel="noopener noreferrer" 
                              className="contact-icon whatsapp"
                              title="WhatsApp"
                            >
                              <FaWhatsapp />
                            </a>
                            <a 
                              href={`mailto:${booking.customerInfo?.email}`} 
                              className="contact-icon email"
                              title="Email"
                            >
                              <FaEnvelope />
                            </a>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="service-info">
                          <span className="service-type">{booking.campaignDetails?.serviceType}</span>
                          <span className="service-industry">{booking.campaignDetails?.industry}</span>
                        </div>
                      </td>
                      <td>
                        <div className="date-info">
                          <span className="date-created">
                            {new Date(booking.createdAt).toLocaleDateString()}
                          </span>
                          {booking.campaignDetails?.startDate && (
                            <span className="date-start">
                              Starts: {new Date(booking.campaignDetails.startDate).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      </td>
                      <td>
                        <span className="budget-amount">
                          <FaRupeeSign /> {booking.campaignDetails?.budget?.toLocaleString() || 0}
                        </span>
                      </td>
                      <td>
                        <div className="status-container">
                          <span 
                            className={`status-badge ${booking.status}`}
                            style={{ backgroundColor: `${getStatusColor(booking.status)}20`, color: getStatusColor(booking.status) }}
                          >
                            {getStatusIcon(booking.status)}
                            {booking.status}
                          </span>
                          <select 
                            className="status-quick-change"
                            value={booking.status}
                            onChange={(e) => handleStatusUpdate(booking._id, e.target.value)}
                            disabled={statusUpdateLoading}
                          >
                            <option value="new">New</option>
                            <option value="contacted">Contacted</option>
                            <option value="quoted">Quoted</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="in-progress">In Progress</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </div>
                      </td>
                      <td>
                        {booking.convertedToCampaign ? (
                          <Link 
                            to={`/admin/campaigns/${typeof booking.convertedToCampaign === 'object' ? booking.convertedToCampaign._id : booking.convertedToCampaign}`}
                            className="campaign-badge active"
                            title="View Campaign"
                          >
                            <FaRocket /> Active
                          </Link>
                        ) : (
                          <span className="campaign-badge inactive">
                            Not Converted
                          </span>
                        )}
                      </td>
                      <td>
                        <div className="action-buttons">
                          <Link to={`/admin/bookings/${booking._id}`} className="action-btn view" title="View Details">
                            <FaEye />
                          </Link>
                          <Link to={`/admin/bookings/edit/${booking._id}`} className="action-btn edit" title="Edit">
                            <FaEdit />
                          </Link>
                          {!booking.convertedToCampaign && (booking.status === 'confirmed' || booking.status === 'in-progress') && (
                            <button 
                              className="action-btn convert"
                              onClick={() => handleConvertClick(booking)}
                              title="Convert to Campaign"
                            >
                              <FaRocket />
                            </button>
                          )}
                          <button 
                            className="action-btn delete"
                            onClick={() => handleDeleteClick(booking)}
                            title="Delete"
                          >
                            <FaTrash />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" className="no-results">
                      <div className="no-results-content">
                        <FaSearch className="no-results-icon" />
                        <h3>No bookings found</h3>
                        <p>Try adjusting your search or add a new booking</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {filteredBookings.length > 0 && (
            <div className="pagination">
              <button 
                className="pagination-btn"
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
              >
                Previous
              </button>
              <span className="page-info">
                Page {currentPage} of {totalPages}
              </span>
              <button 
                className="pagination-btn"
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      {/* Online Booking Modal */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-content large" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add New Online Booking</h2>
              <button className="close-btn" onClick={() => setShowAddModal(false)}>
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleAddOnlineBooking} className="modal-form">
              <div className="form-section">
                <h3>Customer Information</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label>Full Name *</label>
                    <input
                      type="text"
                      name="customerName"
                      value={formData.customerName}
                      onChange={handleInputChange}
                      placeholder="e.g., John Doe"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Company Name</label>
                    <input
                      type="text"
                      name="customerCompany"
                      value={formData.customerCompany}
                      onChange={handleInputChange}
                      placeholder="e.g., ABC Corp"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Email *</label>
                    <input
                      type="email"
                      name="customerEmail"
                      value={formData.customerEmail}
                      onChange={handleInputChange}
                      placeholder="customer@example.com"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Phone *</label>
                    <input
                      type="tel"
                      name="customerPhone"
                      value={formData.customerPhone}
                      onChange={handleInputChange}
                      placeholder="9876543210"
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>WhatsApp (optional)</label>
                  <input
                    type="tel"
                    name="customerWhatsapp"
                    value={formData.customerWhatsapp}
                    onChange={handleInputChange}
                    placeholder="Same as phone if not specified"
                  />
                </div>
              </div>

              <div className="form-section">
                <h3>Campaign Details</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label>Industry</label>
                    <select name="industry" value={formData.industry} onChange={handleInputChange}>
                      <option value="">Select Industry</option>
                      {industries.map(ind => (
                        <option key={ind} value={ind}>{ind}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Service Type</label>
                    <select name="serviceType" value={formData.serviceType} onChange={handleInputChange}>
                      {advertisingFormats.map(format => (
                        <option key={format} value={format}>{format}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label>Campaign Objective</label>
                  <textarea
                    name="campaignObjective"
                    value={formData.campaignObjective}
                    onChange={handleInputChange}
                    rows="2"
                    placeholder="What does the customer want to achieve?"
                  />
                </div>

                <div className="form-group">
                  <label>Preferred Formats</label>
                  <div className="checkbox-group">
                    {advertisingFormats.map(format => (
                      <label key={format} className="checkbox-label">
                        <input
                          type="checkbox"
                          checked={formData.preferredFormats.includes(format)}
                          onChange={() => handleFormatChange(format)}
                        />
                        <span>{format}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Start Date</label>
                    <input
                      type="date"
                      name="startDate"
                      value={formData.startDate}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="form-group">
                    <label>Duration (days)</label>
                    <input
                      type="number"
                      name="duration"
                      value={formData.duration}
                      onChange={handleInputChange}
                      min="1"
                      max="365"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Number of Autos</label>
                    <input
                      type="number"
                      name="numberOfAutos"
                      value={formData.numberOfAutos}
                      onChange={handleInputChange}
                      min="1"
                      max="10"
                    />
                  </div>
                  <div className="form-group">
                    <label>Budget (₹)</label>
                    <input
                      type="number"
                      name="budget"
                      value={formData.budget}
                      onChange={handleInputChange}
                      placeholder="50000"
                      min="0"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Target Location</label>
                    <select name="targetLocation" value={formData.targetLocation} onChange={handleInputChange}>
                      <option value="">Select Location</option>
                      {routes.map(route => (
                        <option key={route._id} value={route.name}>
                          {route.name} - {route.area} (₹{route.price}/day)
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Peak Hours</label>
                    <select name="peakHours" value={formData.peakHours} onChange={handleInputChange}>
                      <option value="">Select Timing</option>
                      {peakHoursOptions.map(time => (
                        <option key={time} value={time}>{time}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3>Design Requirements</h3>
                <div className="form-group">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      name="designRequired"
                      checked={formData.designRequired}
                      onChange={handleInputChange}
                    />
                    <span>Customer needs design service</span>
                  </label>
                </div>

                <div className="form-group">
                  <label>Design Notes</label>
                  <textarea
                    name="designNotes"
                    value={formData.designNotes}
                    onChange={handleInputChange}
                    rows="3"
                    placeholder="Any specific design requirements..."
                  />
                </div>
              </div>

              <div className="form-section">
                <h3>Additional Services</h3>
                <div className="checkbox-group">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={formData.additionalServices.includes('photography')}
                      onChange={() => handleAdditionalServiceChange('photography')}
                    />
                    <span>Professional Photography (+₹5,000)</span>
                  </label>
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={formData.additionalServices.includes('videography')}
                      onChange={() => handleAdditionalServiceChange('videography')}
                    />
                    <span>Videography (+₹10,000)</span>
                  </label>
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={formData.additionalServices.includes('socialMedia')}
                      onChange={() => handleAdditionalServiceChange('socialMedia')}
                    />
                    <span>Social Media Coverage (+₹3,000)</span>
                  </label>
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={formData.additionalServices.includes('performanceTracking')}
                      onChange={() => handleAdditionalServiceChange('performanceTracking')}
                    />
                    <span>Performance Tracking (+₹2,000)</span>
                  </label>
                </div>
              </div>

              <div className="form-section">
                <h3>Additional Notes</h3>
                <div className="form-group">
                  <textarea
                    name="notes"
                    value={formData.notes}
                    onChange={handleInputChange}
                    rows="3"
                    placeholder="Any additional information or special requirements..."
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button type="button" className="cancel-btn" onClick={() => setShowAddModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="submit-btn">
                  <FaSave /> Add Booking
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Manual Booking Modal */}
      {showManualModal && (
        <div className="modal-overlay" onClick={() => setShowManualModal(false)}>
          <div className="modal-content large" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add Manual Booking</h2>
              <p className="modal-subtitle">For walk-in customers, phone inquiries, etc.</p>
              <button className="close-btn" onClick={() => setShowManualModal(false)}>
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleAddManualBooking} className="modal-form">
              <div className="form-section">
                <h3>Customer Information</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label>Full Name *</label>
                    <input
                      type="text"
                      name="customerName"
                      value={manualFormData.customerName}
                      onChange={handleManualInputChange}
                      placeholder="e.g., Rajesh Kumar"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Company Name</label>
                    <input
                      type="text"
                      name="customerCompany"
                      value={manualFormData.customerCompany}
                      onChange={handleManualInputChange}
                      placeholder="e.g., Spice Kitchen"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Phone Number *</label>
                    <input
                      type="tel"
                      name="customerPhone"
                      value={manualFormData.customerPhone}
                      onChange={handleManualInputChange}
                      placeholder="9876543210"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Email</label>
                    <input
                      type="email"
                      name="customerEmail"
                      value={manualFormData.customerEmail}
                      onChange={handleManualInputChange}
                      placeholder="customer@example.com"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>WhatsApp</label>
                    <input
                      type="tel"
                      name="customerWhatsapp"
                      value={manualFormData.customerWhatsapp}
                      onChange={handleManualInputChange}
                      placeholder="Same as phone if not specified"
                    />
                  </div>
                  <div className="form-group">
                    <label>Contact Person</label>
                    <input
                      type="text"
                      name="contactPerson"
                      value={manualFormData.contactPerson}
                      onChange={handleManualInputChange}
                      placeholder="Person who took the inquiry"
                    />
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3>Inquiry Details</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label>Source *</label>
                    <select name="source" value={manualFormData.source} onChange={handleManualInputChange} required>
                      {sourceOptions.map(opt => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Contact Method</label>
                    <select name="contactMethod" value={manualFormData.contactMethod} onChange={handleManualInputChange}>
                      <option value="phone">Phone Call</option>
                      <option value="whatsapp">WhatsApp</option>
                      <option value="email">Email</option>
                      <option value="inperson">In Person</option>
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Inquiry Date</label>
                    <input
                      type="date"
                      name="inquiryDate"
                      value={manualFormData.inquiryDate}
                      onChange={handleManualInputChange}
                    />
                  </div>
                  <div className="form-group">
                    <label>Follow-up Date</label>
                    <input
                      type="date"
                      name="followUpDate"
                      value={manualFormData.followUpDate}
                      onChange={handleManualInputChange}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Referred By</label>
                  <input
                    type="text"
                    name="referredBy"
                    value={manualFormData.referredBy}
                    onChange={handleManualInputChange}
                    placeholder="If referred by someone"
                  />
                </div>
              </div>

              <div className="form-section">
                <h3>Campaign Requirements</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label>Service Type</label>
                    <select name="serviceType" value={manualFormData.serviceType} onChange={handleManualInputChange}>
                      {advertisingFormats.map(format => (
                        <option key={format} value={format}>{format}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Industry</label>
                    <input
                      type="text"
                      name="industry"
                      value={manualFormData.industry}
                      onChange={handleManualInputChange}
                      placeholder="e.g., Restaurant, Retail"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Preferred Format</label>
                  <select name="preferredFormat" value={manualFormData.preferredFormat} onChange={handleManualInputChange}>
                    <option value="">Select Format</option>
                    {advertisingFormats.map(format => (
                      <option key={format} value={format}>{format}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Campaign Objective</label>
                  <textarea
                    name="campaignObjective"
                    value={manualFormData.campaignObjective}
                    onChange={handleManualInputChange}
                    rows="2"
                    placeholder="What does the customer want to achieve?"
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Start Date</label>
                    <input
                      type="date"
                      name="startDate"
                      value={manualFormData.startDate}
                      onChange={handleManualInputChange}
                    />
                  </div>
                  <div className="form-group">
                    <label>Duration (days)</label>
                    <input
                      type="number"
                      name="duration"
                      value={manualFormData.duration}
                      onChange={handleManualInputChange}
                      min="1"
                      max="365"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Number of Autos</label>
                    <input
                      type="number"
                      name="numberOfAutos"
                      value={manualFormData.numberOfAutos}
                      onChange={handleManualInputChange}
                      min="1"
                      max="10"
                    />
                  </div>
                  <div className="form-group">
                    <label>Budget (₹)</label>
                    <input
                      type="number"
                      name="budget"
                      value={manualFormData.budget}
                      onChange={handleManualInputChange}
                      placeholder="50000"
                      min="0"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Target Location</label>
                    <select name="targetLocation" value={manualFormData.targetLocation} onChange={handleManualInputChange}>
                      <option value="">Select Location</option>
                      {routes.map(route => (
                        <option key={route._id} value={route.name}>
                          {route.name} - {route.area} (₹{route.price}/day)
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Peak Hours</label>
                    <select name="peakHours" value={manualFormData.peakHours} onChange={handleManualInputChange}>
                      <option value="">Select Timing</option>
                      {peakHoursOptions.map(time => (
                        <option key={time} value={time}>{time}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3>Design Requirements</h3>
                <div className="form-group">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      name="designRequired"
                      checked={manualFormData.designRequired}
                      onChange={handleManualInputChange}
                    />
                    <span>Customer needs design service</span>
                  </label>
                </div>

                <div className="form-group">
                  <label>Design Notes</label>
                  <textarea
                    name="designNotes"
                    value={manualFormData.designNotes}
                    onChange={handleManualInputChange}
                    rows="2"
                    placeholder="Any specific design requirements..."
                  />
                </div>
              </div>

              <div className="form-section">
                <h3>Initial Notes</h3>
                <div className="form-group">
                  <textarea
                    name="initialNotes"
                    value={manualFormData.initialNotes}
                    onChange={handleManualInputChange}
                    rows="3"
                    placeholder="Any notes from the initial conversation..."
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button type="button" className="cancel-btn" onClick={() => setShowManualModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="submit-btn">
                  <FaSave /> Add Manual Booking
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Convert to Campaign Modal */}
      {showConvertModal && selectedBooking && (
        <div className="modal-overlay" onClick={() => setShowConvertModal(false)}>
          <div className="modal-content large" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Convert Booking to Campaign</h2>
              <p className="modal-subtitle">
                Booking: <strong>{selectedBooking.bookingId}</strong> - {selectedBooking.customerInfo?.name}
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

      {/* Advanced Filters Modal */}
      {showFilterModal && (
        <div className="modal-overlay" onClick={() => setShowFilterModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Advanced Filters</h2>
              <button className="close-btn" onClick={() => setShowFilterModal(false)}>
                <FaTimes />
              </button>
            </div>

            <div className="filter-form">
              <div className="form-group">
                <label>Date Range</label>
                <div className="date-range">
                  <input
                    type="date"
                    value={dateRange.start}
                    onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                    placeholder="Start Date"
                  />
                  <span>to</span>
                  <input
                    type="date"
                    value={dateRange.end}
                    onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                    placeholder="End Date"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Status</label>
                <select 
                  value={statusFilter} 
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="all">All Status</option>
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="quoted">Quoted</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="in-progress">In Progress</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <div className="form-group">
                <label>Campaign Status</label>
                <select>
                  <option value="all">All</option>
                  <option value="converted">Converted</option>
                  <option value="not-converted">Not Converted</option>
                </select>
              </div>

              <div className="form-group">
                <label>Source</label>
                <select>
                  <option value="all">All Sources</option>
                  <option value="website">Website</option>
                  <option value="manual">Manual</option>
                  <option value="walkin">Walk-in</option>
                  <option value="phone">Phone</option>
                  <option value="whatsapp">WhatsApp</option>
                </select>
              </div>
            </div>

            <div className="modal-actions">
              <button className="cancel-btn" onClick={() => setShowFilterModal(false)}>
                Cancel
              </button>
              <button 
                className="apply-btn" 
                onClick={() => {
                  setCurrentPage(1);
                  setShowFilterModal(false);
                  loadBookings();
                }}
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="modal-overlay" onClick={() => setShowDeleteModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h2>Delete Booking</h2>
            <p>Are you sure you want to delete booking <strong>{selectedBooking?.bookingId}</strong>?</p>
            <p className="warning-text">This action cannot be undone. All data associated with this booking will be permanently removed.</p>
            
            <div className="modal-actions">
              <button className="cancel-btn" onClick={() => setShowDeleteModal(false)}>
                Cancel
              </button>
              <button className="delete-btn" onClick={handleDeleteConfirm}>
                Delete Booking
              </button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default Bookings;