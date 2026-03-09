// pages/admin/Dashboard.jsx
import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import {
  FaCalendarCheck,
  FaUsers,
  FaMotorcycle,
  FaRupeeSign,
  FaArrowUp,
  FaArrowDown,
  FaEye,
  FaCheckCircle,
  FaClock,
  FaExclamationCircle,
  FaChartLine,
  FaSpinner,
  FaTag,
  FaStar,
  FaToggleOn,
  FaToggleOff,
  FaFilter,
  FaDownload,
  FaRocket,
  FaRoad,
  FaChartPie,
  FaChartBar,
  FaUserTie,
  FaUser,
  FaBuilding,
  FaMoneyBillWave,
  FaPercent,
  FaAward,
  FaCrown,
  FaMedal,
  FaSync,
  FaBell,
  FaThLarge,
  FaList,
  FaRegBell,
  FaChevronUp,
  FaChevronDown,
  FaTimes
} from 'react-icons/fa';
import { Line, Doughnut, Bar, Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  Filler
} from 'chart.js';
import { useAdmin } from '../../context/AdminContext';
import api from '../../services/api';
import '../admincss/Dashboard.css';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  Filler
);

const Dashboard = () => {
  const { stats, fetchStats, recentActivity, loading, isAuthenticated } = useAdmin();
  const [timeRange, setTimeRange] = useState('month');
  const [localLoading, setLocalLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState({
    bookings: [],
    revenue: { summary: {}, daily: [], byService: {}, byMonth: {} },
    campaigns: { campaigns: [], summary: {}, byStatus: {}, byType: {} },
    vehicles: { vehicles: [], summary: {}, byStatus: {}, byType: {} },
    users: { users: [], summary: {}, byUserType: {}, byStatus: {} },
    services: { services: [], summary: {}, byCategory: {}, byService: {}, revenueByService: {} }
  });
  const [chartData, setChartData] = useState({});
  const [showFilters, setShowFilters] = useState(false);
  const [filterOptions, setFilterOptions] = useState({
    dateRange: 'month',
    status: 'all',
    category: 'all'
  });
  const [dateRange, setDateRange] = useState({
    startDate: new Date(new Date().setDate(1)).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  });
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [performanceMetrics, setPerformanceMetrics] = useState({});
  const [topPerformers, setTopPerformers] = useState([]);
  const [expandedSections, setExpandedSections] = useState({
    stats: true,
    metrics: true,
    charts: true,
    performers: true,
    activity: true,
    services: true
  });
  const chartRefs = useRef({});
  const navigate = useNavigate();
  const hasFetched = useRef(false);

  useEffect(() => {
    if (!isAuthenticated()) {
      navigate('/admin/login');
      return;
    }
    
    if (!hasFetched.current) {
      hasFetched.current = true;
      loadDashboardData();
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (dashboardData) {
      prepareChartData();
      calculatePerformanceMetrics();
      identifyTopPerformers();
    }
  }, [dashboardData, dateRange, filterOptions]);

  const loadDashboardData = async () => {
    setLocalLoading(true);
    try {
      // Fetch main stats
      const statsResponse = await fetchStats(true);
      
      // Fetch all real data from APIs
      const [
        bookingsRes,
        revenueRes,
        campaignsRes,
        vehiclesRes,
        usersRes,
        servicesRes
      ] = await Promise.allSettled([
        api.get('/bookings', { params: { limit: 100 } }),
        api.get('/reports/revenue', { params: dateRange }),
        api.get('/campaigns', { params: { limit: 100 } }),
        api.get('/vehicles'),
        api.get('/users'),
        api.get('/services')
      ]);

      // Process each response with proper error handling
      const bookings = bookingsRes.status === 'fulfilled' ? bookingsRes.value.data?.bookings || [] : [];
      const revenue = revenueRes.status === 'fulfilled' ? revenueRes.value.data || { summary: {}, daily: [], byService: {}, byMonth: {} } : { summary: {}, daily: [], byService: {}, byMonth: {} };
      const campaigns = campaignsRes.status === 'fulfilled' ? campaignsRes.value.data || { campaigns: [] } : { campaigns: [] };
      const vehicles = vehiclesRes.status === 'fulfilled' ? vehiclesRes.value.data || { vehicles: [] } : { vehicles: [] };
      const users = usersRes.status === 'fulfilled' ? usersRes.value.data || { users: [] } : { users: [] };
      const services = servicesRes.status === 'fulfilled' ? servicesRes.value.data || { services: [] } : { services: [] };

      setDashboardData({
        bookings: Array.isArray(bookings) ? bookings : [],
        revenue: revenue,
        campaigns: campaigns,
        vehicles: vehicles,
        users: users,
        services: services,
        stats: statsResponse || {}
      });

      // Generate notifications based on real data
      generateNotifications(bookings, vehicles, campaigns);
      
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLocalLoading(false);
    }
  };

  const refreshDashboardData = () => {
    loadDashboardData();
  };

  const prepareChartData = () => {
    if (!dashboardData) return;

    const bookings = dashboardData.bookings || [];
    const vehicles = dashboardData.vehicles?.vehicles || [];
    const services = dashboardData.services?.services || [];
    const campaigns = dashboardData.campaigns?.campaigns || [];
    const revenueData = dashboardData.revenue || {};

    // Revenue Trend Data - Use real revenue by month
    const revenueByMonth = revenueData.byMonth || {};
    const revenueLabels = Object.keys(revenueByMonth).length ? Object.keys(revenueByMonth) : [];
    const revenueValues = Object.values(revenueByMonth).length ? Object.values(revenueByMonth) : [];

    const revenueTrend = {
      labels: revenueLabels.length ? revenueLabels : ['No Data'],
      datasets: [
        {
          label: 'Revenue (₹)',
          data: revenueValues.length ? revenueValues : [0],
          borderColor: '#10b981',
          backgroundColor: 'rgba(16, 185, 129, 0.1)',
          tension: 0.4,
          fill: true,
          pointBackgroundColor: '#10b981',
          pointBorderColor: '#fff',
          pointHoverRadius: 6,
          pointHoverBackgroundColor: '#fff',
          pointHoverBorderColor: '#10b981',
          pointHoverBorderWidth: 2
        }
      ]
    };

    // Booking Status Distribution - Real data
    const bookingStatusData = {
      labels: ['New', 'Contacted', 'Quoted', 'Confirmed', 'In Progress', 'Completed', 'Cancelled'],
      datasets: [
        {
          data: [
            bookings.filter(b => b.status === 'new').length,
            bookings.filter(b => b.status === 'contacted').length,
            bookings.filter(b => b.status === 'quoted').length,
            bookings.filter(b => b.status === 'confirmed').length,
            bookings.filter(b => b.status === 'in-progress').length,
            bookings.filter(b => b.status === 'completed').length,
            bookings.filter(b => b.status === 'cancelled').length
          ],
          backgroundColor: ['#ef4444', '#f59e0b', '#8b5cf6', '#10b981', '#2563eb', '#059669', '#6b7280'],
          borderWidth: 0,
          hoverOffset: 10
        }
      ]
    };

    // Vehicle Utilization - Real data
    const vehicleUtilizationData = {
      labels: ['Available', 'Booked', 'Maintenance', 'Active'],
      datasets: [
        {
          data: [
            vehicles.filter(v => v.status === 'available').length,
            vehicles.filter(v => v.status === 'booked').length,
            vehicles.filter(v => v.status === 'maintenance').length,
            vehicles.filter(v => v.status === 'active').length
          ],
          backgroundColor: ['#10b981', '#2563eb', '#f59e0b', '#8b5cf6'],
          borderWidth: 0
        }
      ]
    };

    // Service Popularity - Real data from bookings
    const serviceCount = {};
    bookings.forEach(booking => {
      const service = booking.campaignDetails?.serviceType || 'Other';
      serviceCount[service] = (serviceCount[service] || 0) + 1;
    });

    const servicePopularityData = {
      labels: Object.keys(serviceCount).length ? Object.keys(serviceCount) : ['No Services'],
      datasets: [
        {
          label: 'Number of Bookings',
          data: Object.values(serviceCount).length ? Object.values(serviceCount) : [0],
          backgroundColor: '#2563eb',
          borderRadius: 8,
          barPercentage: 0.6
        }
      ]
    };

    // Campaign Performance - Real data
    const campaignStatusData = {
      labels: ['Active', 'Completed', 'Scheduled', 'Paused', 'Draft', 'Cancelled'],
      datasets: [
        {
          data: [
            campaigns.filter(c => c.status === 'active').length,
            campaigns.filter(c => c.status === 'completed').length,
            campaigns.filter(c => c.status === 'scheduled').length,
            campaigns.filter(c => c.status === 'paused').length,
            campaigns.filter(c => c.status === 'draft').length,
            campaigns.filter(c => c.status === 'cancelled').length
          ],
          backgroundColor: ['#10b981', '#8b5cf6', '#2563eb', '#f59e0b', '#94a3b8', '#ef4444'],
          borderWidth: 0
        }
      ]
    };

    // Revenue by Service - Real data
    const revenueByService = revenueData.byService || {};
    const revenueByServiceData = {
      labels: Object.keys(revenueByService).length ? Object.keys(revenueByService) : ['No Data'],
      datasets: [
        {
          label: 'Revenue (₹)',
          data: Object.values(revenueByService).length ? Object.values(revenueByService) : [0],
          backgroundColor: ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'],
          borderWidth: 0
        }
      ]
    };

    // Daily Trend - Real data from revenue.daily
    const dailyData = revenueData.daily || [];
    const dailyLabels = dailyData.length ? dailyData.map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - dailyData.length + 1 + i);
      return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    }) : ['No Data'];

    const dailyTrendData = {
      labels: dailyLabels,
      datasets: [
        {
          label: 'Revenue (₹)',
          data: dailyData.length ? dailyData : [0],
          borderColor: '#10b981',
          backgroundColor: 'rgba(16, 185, 129, 0.1)',
          tension: 0.4,
          fill: true
        }
      ]
    };

    setChartData({
      revenueTrend,
      bookingStatus: bookingStatusData,
      vehicleUtilization: vehicleUtilizationData,
      servicePopularity: servicePopularityData,
      campaignPerformance: campaignStatusData,
      revenueByService: revenueByServiceData,
      dailyTrend: dailyTrendData
    });
  };

  const calculatePerformanceMetrics = () => {
    if (!dashboardData) return;

    const bookings = dashboardData.bookings || [];
    const vehicles = dashboardData.vehicles?.vehicles || [];
    const revenue = dashboardData.revenue?.summary?.total_revenue || 0;

    const totalBookings = bookings.length;
    const completedBookings = bookings.filter(b => b.status === 'completed').length;
    const conversionRate = totalBookings > 0 ? (completedBookings / totalBookings) * 100 : 0;

    const avgBookingValue = totalBookings > 0 ? revenue / totalBookings : 0;

    const activeVehicles = vehicles.filter(v => v.status === 'active' || v.status === 'booked').length;
    const totalVehicles = vehicles.length || 1;
    const utilizationRate = (activeVehicles / totalVehicles) * 100;

    // Calculate real revenue growth (compare with previous month)
    const revenueByMonth = dashboardData.revenue?.byMonth || {};
    const revenueValues = Object.values(revenueByMonth);
    let revenueGrowth = 0;
    if (revenueValues.length >= 2) {
      const currentMonth = revenueValues[revenueValues.length - 1];
      const previousMonth = revenueValues[revenueValues.length - 2];
      revenueGrowth = previousMonth > 0 ? ((currentMonth - previousMonth) / previousMonth) * 100 : 0;
    }

    setPerformanceMetrics({
      conversionRate: conversionRate.toFixed(1),
      avgBookingValue: Math.round(avgBookingValue),
      utilizationRate: utilizationRate.toFixed(1),
      revenueGrowth: revenueGrowth.toFixed(1)
    });
  };

  const identifyTopPerformers = () => {
    if (!dashboardData) return;

    const bookings = dashboardData.bookings || [];

    // Top services by revenue
    const serviceRevenue = {};
    bookings.forEach(booking => {
      const service = booking.campaignDetails?.serviceType || 'Other';
      const amount = booking.campaignDetails?.budget || 0;
      serviceRevenue[service] = (serviceRevenue[service] || 0) + amount;
    });

    const topServices = Object.entries(serviceRevenue)
      .map(([name, revenue]) => ({ name, revenue, type: 'service' }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 3);

    // Top customers by bookings
    const customerBookings = {};
    bookings.forEach(booking => {
      const customer = booking.customerInfo?.name || 'Unknown';
      customerBookings[customer] = (customerBookings[customer] || 0) + 1;
    });

    const topCustomers = Object.entries(customerBookings)
      .map(([name, count]) => ({ name, count, type: 'customer' }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 3);

    setTopPerformers([...topServices, ...topCustomers]);
  };

  const generateNotifications = (bookings, vehicles, campaigns) => {
    const newNotifications = [];
    const vehiclesList = vehicles?.vehicles || [];

    // Low vehicle availability
    const availableVehicles = vehiclesList.filter(v => v.status === 'available').length || 0;
    if (availableVehicles < 5) {
      newNotifications.push({
        id: Date.now() + 1,
        type: 'warning',
        title: 'Low Vehicle Availability',
        message: `Only ${availableVehicles} vehicles available for booking`,
        time: new Date(),
        icon: <FaMotorcycle />,
        link: '/admin/vehicles'
      });
    }

    // New bookings today
    const today = new Date().toDateString();
    const newBookingsToday = bookings.filter(b => 
      b.createdAt && new Date(b.createdAt).toDateString() === today
    ).length || 0;
    
    if (newBookingsToday > 0) {
      newNotifications.push({
        id: Date.now() + 2,
        type: 'info',
        title: 'New Bookings Today',
        message: `${newBookingsToday} new booking${newBookingsToday > 1 ? 's' : ''} received`,
        time: new Date(),
        icon: <FaCalendarCheck />,
        link: '/admin/bookings?status=new'
      });
    }

    setNotifications(newNotifications);
  };

  const handleChartDownload = (chartId) => {
    if (chartRefs.current[chartId]) {
      const url = chartRefs.current[chartId].toBase64Image();
      const link = document.createElement('a');
      link.download = `${chartId}-${new Date().toISOString().split('T')[0]}.png`;
      link.href = url;
      link.click();
    }
  };

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const handleTimeRangeChange = (e) => {
    const value = e.target.value;
    setTimeRange(value);
    
    // Update date range based on selection
    const end = new Date();
    const start = new Date();
    
    switch(value) {
      case 'day':
        start.setDate(end.getDate());
        break;
      case 'week':
        start.setDate(end.getDate() - 7);
        break;
      case 'month':
        start.setMonth(end.getMonth() - 1);
        break;
      case 'quarter':
        start.setMonth(end.getMonth() - 3);
        break;
      case 'year':
        start.setFullYear(end.getFullYear() - 1);
        break;
      default:
        start.setMonth(end.getMonth() - 1);
    }
    
    setDateRange({
      startDate: start.toISOString().split('T')[0],
      endDate: end.toISOString().split('T')[0]
    });
  };

  const toggleFilterPanel = () => {
    setShowFilters(!showFilters);
  };

  const handleFilterChange = (key, value) => {
    setFilterOptions(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const applyFilters = () => {
    setShowFilters(false);
    loadDashboardData();
  };

  const clearFilters = () => {
    setFilterOptions({
      dateRange: 'month',
      status: 'all',
      category: 'all'
    });
    setDateRange({
      startDate: new Date(new Date().setDate(1)).toISOString().split('T')[0],
      endDate: new Date().toISOString().split('T')[0]
    });
    setTimeRange('month');
    setShowFilters(false);
    loadDashboardData();
  };

  const statCards = [
    {
      title: 'Total Bookings',
      value: dashboardData?.bookings?.length || 0,
      change: performanceMetrics.revenueGrowth ? `${performanceMetrics.revenueGrowth}%` : '0%',
      trend: parseFloat(performanceMetrics.revenueGrowth) >= 0 ? 'up' : 'down',
      icon: <FaCalendarCheck />,
      color: '#2563eb',
      bgColor: '#e6f0ff',
      link: '/admin/bookings'
    },
    {
      title: 'Active Campaigns',
      value: dashboardData?.campaigns?.campaigns?.filter(c => c.status === 'active').length || 0,
      change: '+0%',
      trend: 'up',
      icon: <FaRocket />,
      color: '#10b981',
      bgColor: '#e6f7e6',
      link: '/admin/campaigns'
    },
    {
      title: 'Total Services',
      value: dashboardData?.services?.services?.length || 0,
      change: '+0',
      trend: 'up',
      icon: <FaTag />,
      color: '#8b5cf6',
      bgColor: '#f3e8ff',
      link: '/admin/services'
    },
    {
      title: 'Available Vehicles',
      value: dashboardData?.vehicles?.vehicles?.filter(v => v.status === 'available').length || 0,
      change: '0%',
      trend: 'neutral',
      icon: <FaMotorcycle />,
      color: '#f59e0b',
      bgColor: '#fff3e0',
      link: '/admin/vehicles'
    }
  ];

  const quickActions = [
    { label: 'Add Booking', icon: <FaCalendarCheck />, link: '/admin/bookings', color: '#2563eb' },
    { label: 'Create Campaign', icon: <FaRocket />, link: '/admin/campaigns', color: '#10b981' },
    { label: 'Add Service', icon: <FaTag />, link: '/admin/services', color: '#8b5cf6' },
    { label: 'Add Vehicle', icon: <FaMotorcycle />, link: '/admin/vehicles', color: '#f59e0b' },
    { label: 'View Reports', icon: <FaChartLine />, link: '/admin/reports', color: '#ef4444' },
    { label: 'Manage Routes', icon: <FaRoad />, link: '/admin/routes', color: '#ec4899' }
  ];

  const chartOptions = {
    revenueTrend: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#1e293b',
          titleColor: '#fff',
          bodyColor: '#94a3b8',
          borderColor: '#334155',
          borderWidth: 1,
          callbacks: {
            label: (context) => `₹${context.raw.toLocaleString('en-IN')}`
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: { color: '#e2e8f0' },
          ticks: {
            callback: (value) => `₹${value.toLocaleString('en-IN')}`
          }
        }
      }
    },
    bookingStatus: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'bottom' },
        tooltip: {
          callbacks: {
            label: (context) => {
              const total = context.dataset.data.reduce((a, b) => a + b, 0);
              const percentage = total > 0 ? ((context.raw / total) * 100).toFixed(1) : 0;
              return `${context.label}: ${context.raw} (${percentage}%)`;
            }
          }
        }
      }
    },
    vehicleUtilization: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '70%',
      plugins: {
        legend: { display: false }
      }
    },
    servicePopularity: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false }
      },
      scales: {
        y: { beginAtZero: true }
      }
    },
    dailyTrend: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'top' },
        tooltip: {
          mode: 'index',
          intersect: false,
          callbacks: {
            label: (context) => `₹${context.raw.toLocaleString('en-IN')}`
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: (value) => `₹${value.toLocaleString('en-IN')}`
          }
        }
      }
    }
  };

  if (loading || localLoading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner">
          <FaSpinner className="spinner" />
        </div>
        <p>Loading dashboard...</p>
        <div className="loading-progress">
          <div className="progress-bar">
            <div className="progress-fill"></div>
          </div>
        </div>
      </div>
    );
  }

  // Safely get bookings array with fallback
  const recentBookings = (dashboardData?.bookings && Array.isArray(dashboardData.bookings)) 
    ? dashboardData.bookings.slice(0, 5) 
    : [];

  return (
    <motion.div 
      className={`dashboard ${viewMode === 'list' ? 'list-view' : 'grid-view'}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Header Section */}
      <div className="dashboard-header">
        <div className="header-left">
          <div className="header-icon">
            <FaChartLine />
          </div>
          <div>
            <h1>Dashboard</h1>
            <p className="welcome-text">
              Welcome back, {JSON.parse(localStorage.getItem('adminUser') || '{}')?.name || 'Admin'}
            </p>
            <p className="last-updated">
              Last updated: {lastUpdated.toLocaleTimeString()}
            </p>
          </div>
        </div>
        
        <div className="header-actions">
          <div className="notification-badge" onClick={() => setShowNotifications(!showNotifications)}>
            <FaBell />
            {notifications.length > 0 && <span className="badge">{notifications.length}</span>}
          </div>
          
          <select 
            value={timeRange} 
            onChange={handleTimeRangeChange} 
            className="time-range-select"
          >
            <option value="day">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
            <option value="quarter">This Quarter</option>
            <option value="year">This Year</option>
          </select>
          
          <button className="refresh-btn" onClick={refreshDashboardData} disabled={localLoading}>
            <FaSync className={localLoading ? 'spin' : ''} />
            Refresh
          </button>
          
          <button className="filter-btn" onClick={toggleFilterPanel}>
            <FaFilter />
            Filters
          </button>
          
          <div className="view-toggle">
            <button 
              className={`toggle-btn ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => setViewMode('grid')}
              title="Grid View"
            >
              <FaThLarge />
            </button>
            <button 
              className={`toggle-btn ${viewMode === 'list' ? 'active' : ''}`}
              onClick={() => setViewMode('list')}
              title="List View"
            >
              <FaList />
            </button>
          </div>
        </div>
      </div>

      {/* Filters Panel */}
      <AnimatePresence>
        {showFilters && (
          <motion.div 
            className="filters-panel"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <div className="filters-header">
              <h3>Advanced Filters</h3>
              <button className="close-filters" onClick={() => setShowFilters(false)}>
                <FaTimes />
              </button>
            </div>
            <div className="filters-body">
              <div className="filter-group">
                <label>Date Range</label>
                <select 
                  value={filterOptions.dateRange} 
                  onChange={(e) => handleFilterChange('dateRange', e.target.value)}
                >
                  <option value="today">Today</option>
                  <option value="week">This Week</option>
                  <option value="month">This Month</option>
                  <option value="quarter">This Quarter</option>
                  <option value="year">This Year</option>
                  <option value="custom">Custom Range</option>
                </select>
              </div>
              
              <div className="filter-group">
                <label>Status</label>
                <select 
                  value={filterOptions.status} 
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                >
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="completed">Completed</option>
                  <option value="pending">Pending</option>
                </select>
              </div>
              
              <div className="filter-group">
                <label>Category</label>
                <select 
                  value={filterOptions.category} 
                  onChange={(e) => handleFilterChange('category', e.target.value)}
                >
                  <option value="all">All Categories</option>
                  <option value="bookings">Bookings</option>
                  <option value="campaigns">Campaigns</option>
                  <option value="vehicles">Vehicles</option>
                </select>
              </div>
            </div>
            <div className="filters-footer">
              <button className="clear-filters-btn" onClick={clearFilters}>
                Clear All
              </button>
              <button className="apply-filters-btn" onClick={applyFilters}>
                Apply Filters
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Notifications Panel */}
      <AnimatePresence>
        {showNotifications && (
          <motion.div 
            className="notifications-panel"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <div className="panel-header">
              <h3>Notifications</h3>
              <button onClick={() => setShowNotifications(false)}>
                <FaEye />
              </button>
            </div>
            <div className="notifications-list">
              {notifications.length > 0 ? (
                notifications.map(notif => (
                  <Link to={notif.link} key={notif.id} className={`notification-item ${notif.type}`}>
                    <div className="notif-icon" style={{ backgroundColor: notif.type === 'warning' ? '#fee2e2' : '#e6f7e6' }}>
                      {notif.icon}
                    </div>
                    <div className="notif-content">
                      <h4>{notif.title}</h4>
                      <p>{notif.message}</p>
                      <span className="notif-time">{notif.time.toLocaleTimeString()}</span>
                    </div>
                  </Link>
                ))
              ) : (
                <div className="no-notifications">
                  <FaRegBell />
                  <p>No new notifications</p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Quick Actions */}
      <div className={`quick-actions ${viewMode}`}>
        {quickActions.map((action, index) => (
          <Link to={action.link} key={index} className="quick-action-card">
            <div className="action-icon" style={{ backgroundColor: `${action.color}15`, color: action.color }}>
              {action.icon}
            </div>
            <span>{action.label}</span>
          </Link>
        ))}
      </div>

      {/* Stats Section */}
      <div className="section-container">
        <div className="section-header" onClick={() => toggleSection('stats')}>
          <h2>Key Statistics</h2>
          <button className="section-toggle">
            {expandedSections.stats ? <FaChevronUp /> : <FaChevronDown />}
          </button>
        </div>
        <AnimatePresence>
          {expandedSections.stats && (
            <motion.div 
              className={`stats-grid ${viewMode}`}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              {statCards.map((stat, index) => (
                <Link to={stat.link} key={index} className="stat-card-link">
                  <motion.div 
                    className="stat-card"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ y: -5 }}
                  >
                    <div className="stat-icon" style={{ backgroundColor: stat.bgColor, color: stat.color }}>
                      {stat.icon}
                    </div>
                    <div className="stat-content">
                      <h3>{stat.title}</h3>
                      <div className="stat-value">
                        <span className="value">{stat.value.toLocaleString()}</span>
                        {stat.trend !== 'neutral' && (
                          <span className={`change ${stat.trend}`}>
                            {stat.trend === 'up' ? <FaArrowUp /> : <FaArrowDown />}
                            {stat.change}
                          </span>
                        )}
                      </div>
                    </div>
                  </motion.div>
                </Link>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Performance Metrics */}
      <div className="section-container">
        <div className="section-header" onClick={() => toggleSection('metrics')}>
          <h2>Performance Metrics</h2>
          <button className="section-toggle">
            {expandedSections.metrics ? <FaChevronUp /> : <FaChevronDown />}
          </button>
        </div>
        <AnimatePresence>
          {expandedSections.metrics && (
            <motion.div 
              className={`metrics-grid ${viewMode}`}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              <div className="metric-card">
                <div className="metric-header">
                  <span className="metric-title">Conversion Rate</span>
                  <FaPercent className="metric-icon" style={{ color: '#10b981' }} />
                </div>
                <div className="metric-value">{performanceMetrics.conversionRate || 0}%</div>
              </div>
              
              <div className="metric-card">
                <div className="metric-header">
                  <span className="metric-title">Avg. Booking Value</span>
                  <FaRupeeSign className="metric-icon" style={{ color: '#2563eb' }} />
                </div>
                <div className="metric-value">₹{(performanceMetrics.avgBookingValue || 0).toLocaleString()}</div>
              </div>
              
              <div className="metric-card">
                <div className="metric-header">
                  <span className="metric-title">Vehicle Utilization</span>
                  <FaMotorcycle className="metric-icon" style={{ color: '#f59e0b' }} />
                </div>
                <div className="metric-value">{performanceMetrics.utilizationRate || 0}%</div>
              </div>
              
              <div className="metric-card">
                <div className="metric-header">
                  <span className="metric-title">Revenue Growth</span>
                  <FaChartLine className="metric-icon" style={{ color: '#8b5cf6' }} />
                </div>
                <div className="metric-value">{performanceMetrics.revenueGrowth || 0}%</div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Charts Section */}
      <div className="section-container">
        <div className="section-header" onClick={() => toggleSection('charts')}>
          <h2>Analytics Charts</h2>
          <button className="section-toggle">
            {expandedSections.charts ? <FaChevronUp /> : <FaChevronDown />}
          </button>
        </div>
        <AnimatePresence>
          {expandedSections.charts && (
            <motion.div 
              className={`main-charts-grid ${viewMode}`}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              {/* Revenue Trend Chart */}
              <div className="chart-card large">
                <div className="chart-header">
                  <div>
                    <h3>Revenue Trend</h3>
                    <p className="chart-subtitle">Monthly revenue performance</p>
                  </div>
                  <div className="chart-actions">
                    <button className="chart-action" onClick={() => handleChartDownload('revenueTrend')}>
                      <FaDownload />
                    </button>
                  </div>
                </div>
                <div className="chart-container">
                  <Line 
                    ref={el => chartRefs.current['revenueTrend'] = el}
                    data={chartData.revenueTrend || { labels: ['No Data'], datasets: [{ data: [0] }] }}
                    options={chartOptions.revenueTrend}
                  />
                </div>
              </div>

              {/* Booking Status Distribution */}
              <div className="chart-card">
                <div className="chart-header">
                  <h3>Booking Status</h3>
                  <button className="chart-action" onClick={() => handleChartDownload('bookingStatus')}>
                    <FaDownload />
                  </button>
                </div>
                <div className="pie-chart-container">
                  <Doughnut 
                    ref={el => chartRefs.current['bookingStatus'] = el}
                    data={chartData.bookingStatus || { labels: [], datasets: [{ data: [] }] }}
                    options={chartOptions.bookingStatus}
                  />
                </div>
              </div>

              {/* Vehicle Utilization */}
              <div className="chart-card">
                <div className="chart-header">
                  <h3>Vehicle Status</h3>
                  <button className="chart-action" onClick={() => handleChartDownload('vehicleUtilization')}>
                    <FaDownload />
                  </button>
                </div>
                <div className="doughnut-container">
                  <Doughnut 
                    ref={el => chartRefs.current['vehicleUtilization'] = el}
                    data={chartData.vehicleUtilization || { labels: [], datasets: [{ data: [] }] }}
                    options={chartOptions.vehicleUtilization}
                  />
                  <div className="doughnut-center">
                    <span className="total">{dashboardData?.vehicles?.vehicles?.length || 0}</span>
                    <span>Total Vehicles</span>
                  </div>
                </div>
              </div>

              {/* Service Popularity */}
              <div className="chart-card">
                <div className="chart-header">
                  <h3>Service Popularity</h3>
                  <button className="chart-action" onClick={() => handleChartDownload('servicePopularity')}>
                    <FaDownload />
                  </button>
                </div>
                <div className="chart-container">
                  <Bar 
                    ref={el => chartRefs.current['servicePopularity'] = el}
                    data={chartData.servicePopularity || { labels: ['No Data'], datasets: [{ data: [0] }] }}
                    options={chartOptions.servicePopularity}
                  />
                </div>
              </div>

              {/* Daily Performance */}
              <div className="chart-card large">
                <div className="chart-header">
                  <h3>Daily Performance</h3>
                  <button className="chart-action" onClick={() => handleChartDownload('dailyTrend')}>
                    <FaDownload />
                  </button>
                </div>
                <div className="chart-container">
                  <Line 
                    ref={el => chartRefs.current['dailyTrend'] = el}
                    data={chartData.dailyTrend || { labels: ['No Data'], datasets: [{ data: [0] }] }}
                    options={chartOptions.dailyTrend}
                  />
                </div>
              </div>

              {/* Revenue by Service */}
              <div className="chart-card">
                <div className="chart-header">
                  <h3>Revenue by Service</h3>
                  <button className="chart-action" onClick={() => handleChartDownload('revenueByService')}>
                    <FaDownload />
                  </button>
                </div>
                <div className="pie-chart-container">
                  <Pie 
                    ref={el => chartRefs.current['revenueByService'] = el}
                    data={chartData.revenueByService || { labels: ['No Data'], datasets: [{ data: [0] }] }}
                    options={chartOptions.bookingStatus}
                  />
                </div>
              </div>

              {/* Campaign Performance */}
              <div className="chart-card">
                <div className="chart-header">
                  <h3>Campaign Status</h3>
                  <button className="chart-action" onClick={() => handleChartDownload('campaignPerformance')}>
                    <FaDownload />
                  </button>
                </div>
                <div className="pie-chart-container">
                  <Pie 
                    ref={el => chartRefs.current['campaignPerformance'] = el}
                    data={chartData.campaignPerformance || { labels: [], datasets: [{ data: [] }] }}
                    options={chartOptions.bookingStatus}
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Top Performers Section */}
      <div className="section-container">
        <div className="section-header" onClick={() => toggleSection('performers')}>
          <h2>Top Performers</h2>
          <button className="section-toggle">
            {expandedSections.performers ? <FaChevronUp /> : <FaChevronDown />}
          </button>
        </div>
        <AnimatePresence>
          {expandedSections.performers && (
            <motion.div 
              className={`performers-grid ${viewMode}`}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              {topPerformers.length > 0 ? (
                topPerformers.map((performer, index) => (
                  <div key={index} className="performer-card">
                    <div className="performer-rank">
                      {index === 0 && <FaCrown style={{ color: '#fbbf24' }} />}
                      {index === 1 && <FaMedal style={{ color: '#94a3b8' }} />}
                      {index === 2 && <FaAward style={{ color: '#b45309' }} />}
                    </div>
                    <div className="performer-info">
                      <h4>{performer.name}</h4>
                      <p className="performer-type">{performer.type}</p>
                      {performer.type === 'service' && (
                        <p className="performer-value">Revenue: ₹{performer.revenue?.toLocaleString()}</p>
                      )}
                      {performer.type === 'customer' && (
                        <p className="performer-value">{performer.count} bookings</p>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="no-performers">
                  <p>No performer data available yet</p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Recent Activity Section */}
      <div className="section-container">
        <div className="section-header" onClick={() => toggleSection('activity')}>
          <h2>Recent Activity</h2>
          <Link to="/admin/bookings" className="view-all-link">
            View All <FaEye />
          </Link>
          <button className="section-toggle">
            {expandedSections.activity ? <FaChevronUp /> : <FaChevronDown />}
          </button>
        </div>
        <AnimatePresence>
          {expandedSections.activity && (
            <motion.div 
              className={`activity-grid ${viewMode}`}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              <div className="activity-table">
                <table>
                  <thead>
                    <tr>
                      <th>Booking ID</th>
                      <th>Customer</th>
                      <th>Service</th>
                      <th>Date</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentBookings.length > 0 ? (
                      recentBookings.map((booking, index) => (
                        <tr key={index}>
                          <td>
                            <span className="booking-id">{booking.bookingId || 'N/A'}</span>
                          </td>
                          <td>
                            <div className="customer-info">
                              <span className="customer-name">{booking.customerInfo?.name || 'N/A'}</span>
                              <span className="customer-company">{booking.customerInfo?.company || ''}</span>
                            </div>
                          </td>
                          <td>{booking.campaignDetails?.serviceType || 'N/A'}</td>
                          <td>{booking.createdAt ? new Date(booking.createdAt).toLocaleDateString() : 'N/A'}</td>
                          <td>
                            <span className={`status-badge ${booking.status || 'new'}`}>
                              {booking.status || 'new'}
                            </span>
                          </td>
                          <td>
                            <Link to={`/admin/bookings/${booking._id}`} className="view-link">
                              View
                            </Link>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="6" className="text-center">No recent bookings</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="quick-stats">
                <h4>Quick Stats</h4>
                <div className="stat-items">
                  <div className="stat-item">
                    <div className="stat-icon-small" style={{ backgroundColor: '#e6f0ff', color: '#2563eb' }}>
                      <FaCalendarCheck />
                    </div>
                    <div className="stat-details">
                      <span className="stat-label">Today's Bookings</span>
                      <span className="stat-number">
                        {dashboardData.bookings?.filter(b => 
                          b.createdAt && new Date(b.createdAt).toDateString() === new Date().toDateString()
                        ).length || 0}
                      </span>
                    </div>
                  </div>
                  
                  <div className="stat-item">
                    <div className="stat-icon-small" style={{ backgroundColor: '#e6f7e6', color: '#10b981' }}>
                      <FaMoneyBillWave />
                    </div>
                    <div className="stat-details">
                      <span className="stat-label">Today's Revenue</span>
                      <span className="stat-number">
                        ₹{dashboardData.bookings?.filter(b => 
                          b.createdAt && new Date(b.createdAt).toDateString() === new Date().toDateString()
                        ).reduce((sum, b) => sum + (b.campaignDetails?.budget || 0), 0).toLocaleString() || 0}
                      </span>
                    </div>
                  </div>
                  
                  <div className="stat-item">
                    <div className="stat-icon-small" style={{ backgroundColor: '#fef3c7', color: '#f59e0b' }}>
                      <FaClock />
                    </div>
                    <div className="stat-details">
                      <span className="stat-label">Pending Tasks</span>
                      <span className="stat-number">
                        {dashboardData.bookings?.filter(b => 
                          ['new', 'contacted', 'quoted'].includes(b.status)
                        ).length || 0}
                      </span>
                    </div>
                  </div>
                  
                  <div className="stat-item">
                    <div className="stat-icon-small" style={{ backgroundColor: '#fee2e2', color: '#ef4444' }}>
                      <FaExclamationCircle />
                    </div>
                    <div className="stat-details">
                      <span className="stat-label">Active Campaigns</span>
                      <span className="stat-number">
                        {dashboardData.campaigns?.campaigns?.filter(c => c.status === 'active').length || 0}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Service Stats Summary */}
      <div className="section-container">
        <div className="section-header" onClick={() => toggleSection('services')}>
          <h2>Service Overview</h2>
          <button className="section-toggle">
            {expandedSections.services ? <FaChevronUp /> : <FaChevronDown />}
          </button>
        </div>
        <AnimatePresence>
          {expandedSections.services && (
            <motion.div 
              className={`service-stats-grid ${viewMode}`}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              <div className="service-stat-card">
                <div className="stat-value" style={{ color: '#8b5cf6' }}>{dashboardData?.services?.services?.length || 0}</div>
                <div className="stat-label">Total Services</div>
              </div>
              <div className="service-stat-card">
                <div className="stat-value" style={{ color: '#10b981' }}>{dashboardData?.services?.services?.filter(s => s.isActive).length || 0}</div>
                <div className="stat-label">Active Services</div>
              </div>
              <div className="service-stat-card">
                <div className="stat-value" style={{ color: '#fbbf24' }}>{dashboardData?.services?.services?.filter(s => s.popular).length || 0}</div>
                <div className="stat-label">Popular Services</div>
              </div>
              <div className="service-stat-card">
                <div className="stat-value" style={{ color: '#ef4444' }}>{dashboardData?.services?.services?.filter(s => !s.isActive).length || 0}</div>
                <div className="stat-label">Inactive Services</div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default Dashboard;