// pages/admin/Reports.jsx
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';
import {
  FaFileInvoice,
  FaRupeeSign,
  FaCalendarAlt,
  FaFilter,
  FaSpinner,
  FaChartLine,
  FaUsers,
  FaMotorcycle,
  FaArrowUp,
  FaArrowDown,
  FaTag,
  FaMoneyBillWave,
  FaFilePdf,
  FaFileExcel,
  FaPrint,
  FaExclamationTriangle,
  FaSync,
  FaDownload,
  FaShareAlt,
  FaEnvelope,
  FaChartPie,
  FaChartBar,
  FaChartArea,
  FaEye,
  FaEyeSlash,
  FaChevronDown,
  FaExclamationCircle,
  FaChevronUp,
  FaSearch,
  FaTimes,
  FaCheckCircle,
  FaClock,
  FaBan,
  FaPlay,
  FaPause,
  FaStop,
  FaUserTie,
  FaUser,
  FaBuilding,
  FaCalendarCheck,
  FaRocket,
  FaStar,
  FaCrown,
  FaAward
} from 'react-icons/fa';
import { Line, Pie, Bar, Doughnut } from 'react-chartjs-2';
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
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import api from '../../services/api';
import '../admincss/Reports.css';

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

const Reports = () => {
  const [loading, setLoading] = useState(true);
  const [reportType, setReportType] = useState('bookings');
  const [dateRange, setDateRange] = useState({
    startDate: new Date(new Date().setDate(1)).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  });
  const [reportData, setReportData] = useState(null);
  const [exporting, setExporting] = useState(false);
  const [fetchError, setFetchError] = useState(null);
  const [apiAvailable, setApiAvailable] = useState(true);
  const [comparisonData, setComparisonData] = useState(null);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState('custom');
  const [chartType, setChartType] = useState('line');
  const [showSummaryCards, setShowSummaryCards] = useState(true);
  const [showCharts, setShowCharts] = useState(true);
  const [showTables, setShowTables] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [exportFormat, setExportFormat] = useState('pdf');
  const [emailRecipient, setEmailRecipient] = useState('');
  const [scheduledReports, setScheduledReports] = useState([]);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [scheduleData, setScheduleData] = useState({
    frequency: 'weekly',
    dayOfWeek: 'monday',
    dayOfMonth: 1,
    time: '09:00',
    recipients: ['']
  });
  const chartRef = useRef(null);
  const printRef = useRef(null);

  const reportTypes = [
    { id: 'bookings', label: 'Bookings Report', icon: <FaFileInvoice />, color: '#2563eb', gradient: 'linear-gradient(135deg, #2563eb, #1e40af)' },
    { id: 'revenue', label: 'Revenue Report', icon: <FaMoneyBillWave />, color: '#10b981', gradient: 'linear-gradient(135deg, #10b981, #059669)' },
    { id: 'campaigns', label: 'Campaigns Report', icon: <FaChartLine />, color: '#8b5cf6', gradient: 'linear-gradient(135deg, #8b5cf6, #6d28d9)' },
    { id: 'vehicles', label: 'Vehicles Report', icon: <FaMotorcycle />, color: '#f59e0b', gradient: 'linear-gradient(135deg, #f59e0b, #d97706)' },
    { id: 'users', label: 'Users Report', icon: <FaUsers />, color: '#ef4444', gradient: 'linear-gradient(135deg, #ef4444, #dc2626)' },
    { id: 'services', label: 'Services Report', icon: <FaTag />, color: '#ec4899', gradient: 'linear-gradient(135deg, #ec4899, #db2777)' }
  ];

  const periods = [
    { id: 'today', label: 'Today', days: 1 },
    { id: 'yesterday', label: 'Yesterday', days: 1, offset: 1 },
    { id: 'thisWeek', label: 'This Week', days: 7 },
    { id: 'lastWeek', label: 'Last Week', days: 7, offset: 7 },
    { id: 'thisMonth', label: 'This Month', days: 30 },
    { id: 'lastMonth', label: 'Last Month', days: 30, offset: 30 },
    { id: 'thisQuarter', label: 'This Quarter', days: 90 },
    { id: 'lastQuarter', label: 'Last Quarter', days: 90, offset: 90 },
    { id: 'thisYear', label: 'This Year', days: 365 },
    { id: 'lastYear', label: 'Last Year', days: 365, offset: 365 },
    { id: 'custom', label: 'Custom Range', custom: true }
  ];

  useEffect(() => {
    checkApiAvailability();
  }, []);

  useEffect(() => {
    if (apiAvailable) {
      fetchReportData();
      if (selectedPeriod !== 'custom') {
        fetchComparisonData();
      }
    }
  }, [reportType, dateRange, apiAvailable, selectedPeriod]);

  const checkApiAvailability = async () => {
    try {
      await api.get('/health', { timeout: 3000 });
      setApiAvailable(true);
    } catch (error) {
      console.warn('API health check failed, using mock data');
      setApiAvailable(false);
      setLoading(false);
      generateMockData();
    }
  };

  const generateMockData = () => {
    const mockData = {
      bookings: {
        summary: {
          total_bookings: 156,
          confirmed_bookings: 89,
          pending_bookings: 42,
          cancelled_bookings: 25,
          completed_bookings: 67,
          completion_rate: 43,
          total_revenue: 4567890
        },
        daily: Array(30).fill(0).map(() => Math.floor(Math.random() * 10) + 1),
        byStatus: {
          new: 15,
          contacted: 12,
          quoted: 15,
          confirmed: 32,
          'in-progress': 24,
          completed: 43,
          cancelled: 15
        },
        byService: {
          'Full Body Wrap': 45,
          'Rear Panel': 32,
          'Side Panel': 28,
          'Digital Display': 15,
          'Fleet Package': 36
        }
      },
      revenue: {
        summary: {
          total_revenue: 4567890,
          average_booking_value: 32500,
          total_bookings: 156,
          pending_payments: 23,
          paid_bookings: 133
        },
        daily: Array(30).fill(0).map(() => Math.floor(Math.random() * 50000) + 10000),
        byService: {
          'Full Body Wrap': 1450000,
          'Rear Panel': 890000,
          'Side Panel': 780000,
          'Digital Display': 450000,
          'Fleet Package': 997890
        }
      },
      campaigns: {
        summary: {
          total_campaigns: 45,
          active_campaigns: 12,
          completed_campaigns: 28,
          scheduled_campaigns: 5,
          paused_campaigns: 3,
          cancelled_campaigns: 2,
          total_budget: 2345000,
          total_paid: 1450000,
          total_remaining: 895000,
          average_roi: 185
        },
        daily: Array(30).fill(0).map(() => Math.floor(Math.random() * 3) + 1),
        byStatus: {
          draft: 5,
          scheduled: 5,
          active: 12,
          paused: 3,
          completed: 28,
          cancelled: 2
        },
        byType: {
          'Brand Awareness': 18,
          'Lead Generation': 15,
          'Event Promotion': 7,
          'Product Launch': 5
        }
      },
      vehicles: {
        summary: {
          total_vehicles: 250,
          available_vehicles: 85,
          booked_vehicles: 142,
          maintenance_vehicles: 23,
          active_vehicles: 227,
          utilization_rate: 57,
          total_revenue_generated: 5678900
        },
        byStatus: {
          available: 85,
          booked: 142,
          maintenance: 23,
          active: 227
        },
        byType: {
          'Bajaj': 120,
          'TVS': 80,
          'Piaggio': 50
        }
      },
      users: {
        summary: {
          total_users: 850,
          active_users: 623,
          inactive_users: 200,
          suspended_users: 27,
          verified_users: 415,
          unverified_users: 435,
          new_users_this_month: 45,
          new_users_this_week: 12
        },
        byUserType: {
          customer: 450,
          advertiser: 380,
          admin: 5,
          manager: 15
        },
        byStatus: {
          active: 623,
          inactive: 200,
          suspended: 27
        },
        byVerification: {
          verified: 415,
          unverified: 435
        },
        daily: Array(30).fill(0).map(() => Math.floor(Math.random() * 5) + 1)
      },
      services: {
        summary: {
          total_services: 12,
          active_services: 10,
          inactive_services: 2,
          popular_services: 5,
          total_revenue: 4567890,
          average_service_price: 12500
        },
        byCategory: {
          'Wrapping': 5,
          'Digital': 3,
          'Traditional': 4
        },
        byService: {
          'Full Body Wrap': 45,
          'Rear Panel': 32,
          'Side Panel': 28,
          'Digital Display': 15,
          'Fleet Package': 36
        }
      }
    };

    setReportData(mockData[reportType] || mockData.bookings);
  };

  const fetchReportData = async () => {
    setLoading(true);
    setFetchError(null);
    
    try {
      let response;
      const params = { 
        startDate: dateRange.startDate, 
        endDate: dateRange.endDate 
      };
      
      console.log(`📊 Fetching ${reportType} report for:`, params);
      
      const endpoint = `/reports/${reportType}`;
      response = await api.get(endpoint, { params });
      
      console.log('✅ Report data received:', response.data);
      
      if (response.data.success) {
        setReportData(response.data);
      } else {
        throw new Error('Failed to load report data');
      }
    } catch (error) {
      console.error('❌ Error fetching report data:', error);
      
      if (error.response?.status === 404) {
        setFetchError(`Reports API endpoint not found. Please ensure backend reports route is set up.`);
        generateMockData();
      } else {
        setFetchError(error.response?.data?.message || 'Failed to load report data');
        generateMockData();
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchComparisonData = async () => {
    try {
      const period = periods.find(p => p.id === selectedPeriod);
      if (!period || !period.offset) return;

      const endDate = new Date(dateRange.endDate);
      endDate.setDate(endDate.getDate() - period.offset);
      const startDate = new Date(dateRange.startDate);
      startDate.setDate(startDate.getDate() - period.offset);

      const params = {
        startDate: startDate.toISOString().split('T')[0],
        endDate: endDate.toISOString().split('T')[0]
      };

      const response = await api.get(`/reports/${reportType}`, { params });
      if (response.data.success) {
        setComparisonData(response.data);
      }
    } catch (error) {
      console.error('Error fetching comparison data:', error);
    }
  };

  const handlePeriodChange = (periodId) => {
    setSelectedPeriod(periodId);
    if (periodId !== 'custom') {
      const period = periods.find(p => p.id === periodId);
      const endDate = new Date();
      const startDate = new Date();
      
      if (period.offset) {
        startDate.setDate(startDate.getDate() - period.days - period.offset);
        endDate.setDate(endDate.getDate() - period.offset);
      } else {
        startDate.setDate(startDate.getDate() - period.days + 1);
      }
      
      setDateRange({ 
        startDate: startDate.toISOString().split('T')[0], 
        endDate: endDate.toISOString().split('T')[0] 
      });
    }
  };

  // ==================== EXPORT FUNCTIONS ====================

  const handleExport = async (format) => {
    setExporting(true);
    setExportFormat(format);
    
    try {
      if (format === 'pdf') {
        await exportToPDF();
      } else if (format === 'csv') {
        await exportToCSV();
      } else if (format === 'excel') {
        await exportToExcel();
      } else if (format === 'print') {
        handlePrint();
      }
      
      toast.success(`Report exported as ${format.toUpperCase()}`);
    } catch (error) {
      console.error(`Error exporting to ${format}:`, error);
      toast.error(`Failed to export as ${format.toUpperCase()}`);
    } finally {
      setExporting(false);
    }
  };

  const exportToPDF = async () => {
    const doc = new jsPDF('landscape');
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    
    // Add header
    doc.setFontSize(20);
    doc.setTextColor(37, 99, 235);
    doc.text('Mohan Advertisements', pageWidth / 2, 20, { align: 'center' });
    
    doc.setFontSize(16);
    doc.setTextColor(0, 0, 0);
    const reportTitle = reportTypes.find(r => r.id === reportType)?.label || 'Report';
    doc.text(reportTitle, pageWidth / 2, 30, { align: 'center' });
    
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    doc.text(`Period: ${new Date(dateRange.startDate).toLocaleDateString()} to ${new Date(dateRange.endDate).toLocaleDateString()}`, pageWidth / 2, 38, { align: 'center' });
    doc.text(`Generated: ${new Date().toLocaleString()}`, pageWidth / 2, 44, { align: 'center' });
    
    // Add summary cards as a table
    if (reportData?.summary) {
      const summaryData = Object.entries(reportData.summary).map(([key, value]) => [
        key.replace(/_/g, ' ').toUpperCase(),
        formatValue(key, value)
      ]);
      
      autoTable(doc, {
        startY: 50,
        head: [['Metric', 'Value']],
        body: summaryData,
        theme: 'striped',
        headStyles: { fillColor: [37, 99, 235] },
        styles: { fontSize: 9 }
      });
    }
    
    // Add chart as image if available
    if (chartRef.current && getChartData()) {
      try {
        const chartCanvas = chartRef.current.canvas;
        const chartImage = chartCanvas.toDataURL('image/png');
        const yPos = doc.lastAutoTable?.finalY + 10 || 100;
        doc.addImage(chartImage, 'PNG', 10, yPos, pageWidth - 20, 60);
      } catch (error) {
        console.error('Error adding chart to PDF:', error);
      }
    }
    
    // Add detailed tables
    let yPos = doc.lastAutoTable?.finalY + 70 || 170;
    
    if (reportType === 'bookings' && reportData?.byStatus) {
      const statusData = Object.entries(reportData.byStatus).map(([status, count]) => {
        const total = Object.values(reportData.byStatus).reduce((a, b) => a + b, 0);
        const percentage = total ? ((count / total) * 100).toFixed(1) : 0;
        return [status.charAt(0).toUpperCase() + status.slice(1), count, `${percentage}%`];
      });
      
      autoTable(doc, {
        startY: yPos,
        head: [['Status', 'Count', 'Percentage']],
        body: statusData,
        theme: 'striped',
        headStyles: { fillColor: [37, 99, 235] },
        styles: { fontSize: 9 }
      });
      yPos = doc.lastAutoTable.finalY + 10;
    }
    
    if (reportData?.byService) {
      const serviceData = Object.entries(reportData.byService).map(([service, value]) => {
        const total = Object.values(reportData.byService).reduce((a, b) => a + b, 0);
        const percentage = total ? ((value / total) * 100).toFixed(1) : 0;
        return [
          service,
          reportType === 'revenue' ? `₹${value.toLocaleString()}` : value,
          `${percentage}%`
        ];
      });
      
      autoTable(doc, {
        startY: yPos,
        head: [['Service', reportType === 'revenue' ? 'Revenue (₹)' : 'Count', 'Percentage']],
        body: serviceData,
        theme: 'striped',
        headStyles: { fillColor: [37, 99, 235] },
        styles: { fontSize: 9 }
      });
    }
    
    // Add footer
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.text(`Page ${i} of ${pageCount}`, pageWidth - 30, pageHeight - 10);
      doc.text('Mohan Advertisements - Confidential', 10, pageHeight - 10);
    }
    
    doc.save(`${reportType}_report_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  const exportToCSV = () => {
    if (!reportData) return;
    
    let csv = '';
    let filename = `${reportType}_report_${new Date().toISOString().split('T')[0]}.csv`;
    
    // Summary section
    if (reportData.summary) {
      csv += 'SUMMARY\n';
      csv += 'Metric,Value\n';
      Object.entries(reportData.summary).forEach(([key, value]) => {
        csv += `${key.replace(/_/g, ' ')},${value}\n`;
      });
      csv += '\n';
    }
    
    // Daily data
    if (reportData.daily) {
      csv += 'DAILY TREND\n';
      csv += 'Day,Value\n';
      reportData.daily.forEach((value, index) => {
        csv += `Day ${index + 1},${value}\n`;
      });
      csv += '\n';
    }
    
    // Status breakdown
    if (reportData.byStatus) {
      csv += 'STATUS BREAKDOWN\n';
      csv += 'Status,Count\n';
      Object.entries(reportData.byStatus).forEach(([status, count]) => {
        csv += `${status},${count}\n`;
      });
      csv += '\n';
    }
    
    // Service breakdown
    if (reportData.byService) {
      csv += 'SERVICE DISTRIBUTION\n';
      csv += 'Service,Value\n';
      Object.entries(reportData.byService).forEach(([service, value]) => {
        csv += `${service},${value}\n`;
      });
    }
    
    // Create and download CSV file
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    saveAs(blob, filename);
  };

  const exportToExcel = () => {
    if (!reportData) return;
    
    const wb = XLSX.utils.book_new();
    
    // Summary sheet
    if (reportData.summary) {
      const summaryData = [
        ['Metric', 'Value'],
        ...Object.entries(reportData.summary).map(([key, value]) => [
          key.replace(/_/g, ' ').toUpperCase(),
          value
        ])
      ];
      const ws = XLSX.utils.aoa_to_sheet(summaryData);
      XLSX.utils.book_append_sheet(wb, ws, 'Summary');
    }
    
    // Daily trend sheet
    if (reportData.daily) {
      const dailyData = [
        ['Day', 'Value'],
        ...reportData.daily.map((value, index) => [`Day ${index + 1}`, value])
      ];
      const ws = XLSX.utils.aoa_to_sheet(dailyData);
      XLSX.utils.book_append_sheet(wb, ws, 'Daily Trend');
    }
    
    // Status breakdown sheet
    if (reportData.byStatus) {
      const statusData = [
        ['Status', 'Count'],
        ...Object.entries(reportData.byStatus).map(([status, count]) => [status, count])
      ];
      const ws = XLSX.utils.aoa_to_sheet(statusData);
      XLSX.utils.book_append_sheet(wb, ws, 'Status Breakdown');
    }
    
    // Service distribution sheet
    if (reportData.byService) {
      const serviceData = [
        ['Service', 'Value'],
        ...Object.entries(reportData.byService).map(([service, value]) => [service, value])
      ];
      const ws = XLSX.utils.aoa_to_sheet(serviceData);
      XLSX.utils.book_append_sheet(wb, ws, 'Service Distribution');
    }
    
    // Save Excel file
    XLSX.writeFile(wb, `${reportType}_report_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      toast.error('Please allow pop-ups to print');
      return;
    }
    
    const reportTitle = reportTypes.find(r => r.id === reportType)?.label || 'Report';
    const currentDate = new Date().toLocaleString();
    const periodText = `${new Date(dateRange.startDate).toLocaleDateString()} to ${new Date(dateRange.endDate).toLocaleDateString()}`;
    
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${reportTitle} - Mohan Advertisements</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 40px; color: #333; }
            .header { text-align: center; margin-bottom: 30px; }
            h1 { color: #2563eb; margin: 0; }
            h2 { color: #1e293b; margin: 10px 0; }
            .meta { color: #64748b; font-size: 12px; margin: 5px 0; }
            .summary-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px; margin: 30px 0; }
            .summary-card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 15px; }
            .card-label { font-size: 12px; color: #64748b; text-transform: uppercase; }
            .card-value { font-size: 24px; font-weight: bold; color: #1e293b; margin-top: 5px; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            th { background: #2563eb; color: white; padding: 10px; text-align: left; }
            td { padding: 8px 10px; border-bottom: 1px solid #e2e8f0; }
            tr:nth-child(even) { background: #f8fafc; }
            .footer { text-align: center; margin-top: 40px; font-size: 10px; color: #94a3b8; border-top: 1px solid #e2e8f0; padding-top: 20px; }
            @media print {
              body { margin: 20px; }
              .summary-card { break-inside: avoid; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Mohan Advertisements</h1>
            <h2>${reportTitle}</h2>
            <div class="meta">Period: ${periodText}</div>
            <div class="meta">Generated: ${currentDate}</div>
          </div>
    `);
    
    // Add summary cards
    if (reportData?.summary) {
      printWindow.document.write('<div class="summary-grid">');
      Object.entries(reportData.summary).forEach(([key, value]) => {
        const isRevenueField = key.includes('revenue') || key.includes('budget') || key.includes('amount');
        printWindow.document.write(`
          <div class="summary-card">
            <div class="card-label">${key.replace(/_/g, ' ').toUpperCase()}</div>
            <div class="card-value">${isRevenueField ? '₹' : ''}${value.toLocaleString('en-IN')}${key.includes('rate') ? '%' : ''}</div>
          </div>
        `);
      });
      printWindow.document.write('</div>');
    }
    
    // Add status breakdown table
    if (reportType === 'bookings' && reportData?.byStatus) {
      printWindow.document.write('<h3>Status Breakdown</h3>');
      printWindow.document.write('<table><thead><tr><th>Status</th><th>Count</th><th>Percentage</th></tr></thead><tbody>');
      
      const total = Object.values(reportData.byStatus).reduce((a, b) => a + b, 0);
      Object.entries(reportData.byStatus).forEach(([status, count]) => {
        const percentage = total ? ((count / total) * 100).toFixed(1) : 0;
        printWindow.document.write(`
          <tr>
            <td>${status.charAt(0).toUpperCase() + status.slice(1)}</td>
            <td>${count}</td>
            <td>${percentage}%</td>
          </tr>
        `);
      });
      printWindow.document.write('</tbody></table>');
    }
    
    // Add service distribution table
    if (reportData?.byService) {
      printWindow.document.write(`<h3>Service Distribution</h3>`);
      printWindow.document.write(`<table><thead><tr><th>Service</th><th>${reportType === 'revenue' ? 'Revenue (₹)' : 'Count'}</th><th>Percentage</th></tr></thead><tbody>`);
      
      const total = Object.values(reportData.byService).reduce((a, b) => a + b, 0);
      Object.entries(reportData.byService).forEach(([service, value]) => {
        const percentage = total ? ((value / total) * 100).toFixed(1) : 0;
        printWindow.document.write(`
          <tr>
            <td>${service}</td>
            <td>${reportType === 'revenue' ? `₹${value.toLocaleString()}` : value}</td>
            <td>${percentage}%</td>
          </tr>
        `);
      });
      printWindow.document.write('</tbody></table>');
    }
    
    printWindow.document.write(`
          <div class="footer">
            <p>Mohan Advertisements - Confidential Report</p>
            <p>This report is generated for internal use only.</p>
          </div>
        </body>
      </html>
    `);
    
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  };

  const handleShareEmail = async () => {
    if (!emailRecipient) {
      toast.error('Please enter an email address');
      return;
    }
    
    setExporting(true);
    try {
      // In production, you would call your backend API to send email
      toast.success(`Report will be sent to ${emailRecipient}`);
      setShowShareModal(false);
      setEmailRecipient('');
    } catch (error) {
      console.error('Error sharing report:', error);
      toast.error('Failed to share report');
    } finally {
      setExporting(false);
    }
  };

  const handleScheduleReport = async () => {
    setExporting(true);
    try {
      // In production, you would save this to your database
      const newSchedule = {
        id: Date.now(),
        reportType,
        ...scheduleData,
        createdAt: new Date().toISOString()
      };
      setScheduledReports([...scheduledReports, newSchedule]);
      toast.success('Report scheduled successfully');
      setShowScheduleModal(false);
    } catch (error) {
      console.error('Error scheduling report:', error);
      toast.error('Failed to schedule report');
    } finally {
      setExporting(false);
    }
  };

  const getChartData = () => {
    if (!reportData?.daily) return null;

    const start = new Date(dateRange.startDate);
    const daysInRange = reportData.daily.length;
    
    const labels = Array.from({ length: daysInRange }, (_, i) => {
      const date = new Date(start);
      date.setDate(date.getDate() + i);
      return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    });

    let label = 'Daily Count';
    let borderColor = '#2563eb';
    let bgColor = 'rgba(37, 99, 235, 0.1)';

    if (reportType === 'revenue') {
      label = 'Daily Revenue (₹)';
      borderColor = '#10b981';
      bgColor = 'rgba(16, 185, 129, 0.1)';
    } else if (reportType === 'users') {
      label = 'Daily Registrations';
      borderColor = '#ef4444';
      bgColor = 'rgba(239, 68, 68, 0.1)';
    } else if (reportType === 'campaigns') {
      label = 'Daily Campaigns';
      borderColor = '#8b5cf6';
      bgColor = 'rgba(139, 92, 246, 0.1)';
    }

    const datasets = [
      {
        label,
        data: reportData.daily,
        borderColor,
        backgroundColor: bgColor,
        tension: 0.4,
        fill: true,
        pointBackgroundColor: borderColor,
        pointBorderColor: '#fff',
        pointHoverRadius: 6,
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: borderColor,
        pointHoverBorderWidth: 2
      }
    ];

    if (comparisonData?.daily) {
      datasets.push({
        label: 'Previous Period',
        data: comparisonData.daily,
        borderColor: '#94a3b8',
        backgroundColor: 'rgba(148, 163, 184, 0.1)',
        tension: 0.4,
        fill: true,
        borderDash: [5, 5],
        pointBackgroundColor: '#94a3b8',
        pointBorderColor: '#fff'
      });
    }

    return { labels, datasets };
  };

  const getPieChartData = () => {
    if (!reportData) return null;

    let data, labels, colors;

    if (reportType === 'bookings' && reportData.byStatus) {
      labels = Object.keys(reportData.byStatus).map(key => 
        key.charAt(0).toUpperCase() + key.slice(1)
      );
      data = Object.values(reportData.byStatus);
      colors = ['#ef4444', '#f59e0b', '#8b5cf6', '#10b981', '#2563eb', '#6b7280', '#9ca3af'];
    } else if (reportType === 'vehicles' && reportData.byStatus) {
      labels = Object.keys(reportData.byStatus).map(key => 
        key.charAt(0).toUpperCase() + key.slice(1)
      );
      data = Object.values(reportData.byStatus);
      colors = ['#10b981', '#2563eb', '#f59e0b', '#9ca3af'];
    } else if (reportType === 'users' && reportData.byUserType) {
      labels = Object.keys(reportData.byUserType).map(key => 
        key.charAt(0).toUpperCase() + key.slice(1)
      );
      data = Object.values(reportData.byUserType);
      colors = ['#2563eb', '#ef4444', '#f59e0b', '#10b981', '#8b5cf6', '#ec4899'];
    } else if (reportType === 'users' && reportData.byVerification) {
      labels = Object.keys(reportData.byVerification).map(key => 
        key.charAt(0).toUpperCase() + key.slice(1)
      );
      data = Object.values(reportData.byVerification);
      colors = ['#10b981', '#94a3b8'];
    } else if (reportType === 'services' && reportData.byService) {
      labels = Object.keys(reportData.byService).map(key => 
        key.charAt(0).toUpperCase() + key.slice(1)
      );
      data = Object.values(reportData.byService);
      colors = ['#ec4899', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#2563eb'];
    } else if (reportType === 'campaigns' && reportData.byStatus) {
      labels = Object.keys(reportData.byStatus).map(key => 
        key.charAt(0).toUpperCase() + key.slice(1)
      );
      data = Object.values(reportData.byStatus);
      colors = ['#94a3b8', '#f59e0b', '#10b981', '#2563eb', '#8b5cf6', '#ef4444'];
    } else {
      return null;
    }

    return {
      labels,
      datasets: [
        {
          data,
          backgroundColor: colors,
          borderWidth: 2,
          borderColor: '#ffffff',
          hoverOffset: 10
        }
      ]
    };
  };

  const getBarChartData = () => {
    if (!reportData) return null;

    let data, labels, colors;

    if (reportType === 'revenue' && reportData.byService) {
      labels = Object.keys(reportData.byService);
      data = Object.values(reportData.byService);
      colors = '#10b981';
    } else if (reportType === 'campaigns' && reportData.byType) {
      labels = Object.keys(reportData.byType);
      data = Object.values(reportData.byType);
      colors = '#8b5cf6';
    } else if (reportType === 'vehicles' && reportData.byType) {
      labels = Object.keys(reportData.byType);
      data = Object.values(reportData.byType);
      colors = '#f59e0b';
    } else {
      return null;
    }

    return {
      labels,
      datasets: [
        {
          label: 'Count',
          data,
          backgroundColor: colors,
          borderRadius: 8,
          barPercentage: 0.6
        }
      ]
    };
  };

  const formatValue = (key, value) => {
    if (typeof value !== 'number') return value;
    
    // Check if it's a revenue/budget field
    if (key.includes('revenue') || key.includes('budget') || key.includes('total') || 
        key.includes('paid') || key.includes('amount') || key.includes('price')) {
      return `₹${value.toLocaleString('en-IN')}`;
    }
    
    // Check if it's a percentage
    if (key.includes('rate') || key.includes('percentage') || key.includes('percent')) {
      return `${value}%`;
    }
    
    // Default formatting for counts
    return value.toLocaleString('en-IN');
  };

  const getComparisonPercentage = (current, previous) => {
    if (!previous || previous === 0) return null;
    const change = ((current - previous) / previous) * 100;
    return {
      value: Math.abs(change).toFixed(1),
      direction: change > 0 ? 'up' : change < 0 ? 'down' : 'neutral'
    };
  };

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const getSortedData = (data) => {
    if (!sortConfig.key) return data;
    
    return [...data].sort((a, b) => {
      if (a[sortConfig.key] < b[sortConfig.key]) {
        return sortConfig.direction === 'asc' ? -1 : 1;
      }
      if (a[sortConfig.key] > b[sortConfig.key]) {
        return sortConfig.direction === 'asc' ? 1 : -1;
      }
      return 0;
    });
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner">
          <FaSpinner className="spinner" />
        </div>
        <p>Loading reports...</p>
        <div className="loading-progress">
          <div className="progress-bar">
            <div className="progress-fill"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <motion.div 
      className="reports-page"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      ref={printRef}
    >
      {/* Header Section */}
      <div className="page-header">
        <div>
          <h1><FaChartLine /> Reports & Analytics</h1>
          <p>View and analyze your business performance</p>
        </div>
        <div className="header-actions">
          <button 
            className="export-btn pdf"
            onClick={() => handleExport('pdf')}
            disabled={exporting}
          >
            {exporting && exportFormat === 'pdf' ? <FaSpinner className="spinner" /> : <FaFilePdf />}
            PDF
          </button>
          <button 
            className="export-btn csv"
            onClick={() => handleExport('csv')}
            disabled={exporting}
          >
            {exporting && exportFormat === 'csv' ? <FaSpinner className="spinner" /> : <FaFileExcel />}
            CSV
          </button>
          <button 
            className="export-btn excel"
            onClick={() => handleExport('excel')}
            disabled={exporting}
          >
            {exporting && exportFormat === 'excel' ? <FaSpinner className="spinner" /> : <FaFileExcel />}
            Excel
          </button>
          <button 
            className="export-btn print"
            onClick={() => handleExport('print')}
            disabled={exporting}
          >
            <FaPrint /> Print
          </button>
          <button 
            className="export-btn share"
            onClick={() => setShowShareModal(true)}
            disabled={exporting}
          >
            <FaShareAlt /> Share
          </button>
          <button 
            className="export-btn schedule"
            onClick={() => setShowScheduleModal(true)}
            disabled={exporting}
          >
            <FaClock /> Schedule
          </button>
          <button 
            className="export-btn refresh"
            onClick={fetchReportData}
            disabled={loading}
          >
            <FaSync className={loading ? 'spinner' : ''} /> Refresh
          </button>
        </div>
      </div>

      {/* Report Type Selector */}
      <div className="report-types">
        {reportTypes.map(type => (
          <button
            key={type.id}
            className={`report-type-btn ${reportType === type.id ? 'active' : ''}`}
            onClick={() => setReportType(type.id)}
            style={{ 
              background: reportType === type.id ? type.gradient : 'white',
              borderColor: type.color 
            }}
          >
            <span className="type-icon" style={{ color: reportType === type.id ? 'white' : type.color }}>
              {type.icon}
            </span>
            <span className="type-label" style={{ color: reportType === type.id ? 'white' : '#1e293b' }}>
              {type.label}
            </span>
          </button>
        ))}
      </div>

      {/* Period Selector */}
      <div className="period-selector">
        {periods.map(period => (
          <button
            key={period.id}
            className={`period-btn ${selectedPeriod === period.id ? 'active' : ''}`}
            onClick={() => handlePeriodChange(period.id)}
          >
            {period.label}
          </button>
        ))}
      </div>

      {/* Date Range Filter */}
      <div className="date-filter">
        <div className="date-inputs">
          <div className="date-group">
            <FaCalendarAlt className="date-icon" />
            <input
              type="date"
              value={dateRange.startDate}
              onChange={(e) => {
                setDateRange({ ...dateRange, startDate: e.target.value });
                setSelectedPeriod('custom');
              }}
              className="date-input"
              disabled={selectedPeriod !== 'custom'}
            />
          </div>
          <span className="date-separator">to</span>
          <div className="date-group">
            <FaCalendarAlt className="date-icon" />
            <input
              type="date"
              value={dateRange.endDate}
              onChange={(e) => {
                setDateRange({ ...dateRange, endDate: e.target.value });
                setSelectedPeriod('custom');
              }}
              className="date-input"
              disabled={selectedPeriod !== 'custom'}
            />
          </div>
        </div>
        <button className="apply-filter-btn" onClick={fetchReportData}>
          <FaFilter /> Apply Filter
        </button>
        <button 
          className="advanced-filter-toggle"
          onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
        >
          <FaFilter /> Advanced {showAdvancedFilters ? <FaChevronUp /> : <FaChevronDown />}
        </button>
      </div>

      {/* Advanced Filters */}
      <AnimatePresence>
        {showAdvancedFilters && (
          <motion.div 
            className="advanced-filters"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
          >
            <div className="advanced-filters-grid">
              <div className="filter-group">
                <label>Chart Type</label>
                <div className="chart-type-buttons">
                  <button 
                    className={`chart-type-btn ${chartType === 'line' ? 'active' : ''}`}
                    onClick={() => setChartType('line')}
                  >
                    <FaChartLine /> Line
                  </button>
                  <button 
                    className={`chart-type-btn ${chartType === 'bar' ? 'active' : ''}`}
                    onClick={() => setChartType('bar')}
                  >
                    <FaChartBar /> Bar
                  </button>
                  <button 
                    className={`chart-type-btn ${chartType === 'pie' ? 'active' : ''}`}
                    onClick={() => setChartType('pie')}
                  >
                    <FaChartPie /> Pie
                  </button>
                  <button 
                    className={`chart-type-btn ${chartType === 'area' ? 'active' : ''}`}
                    onClick={() => setChartType('area')}
                  >
                    <FaChartArea /> Area
                  </button>
                </div>
              </div>

              <div className="filter-group">
                <label>Visibility</label>
                <div className="visibility-toggles">
                  <button 
                    className={`visibility-btn ${showSummaryCards ? 'active' : ''}`}
                    onClick={() => setShowSummaryCards(!showSummaryCards)}
                  >
                    {showSummaryCards ? <FaEye /> : <FaEyeSlash />} Summary
                  </button>
                  <button 
                    className={`visibility-btn ${showCharts ? 'active' : ''}`}
                    onClick={() => setShowCharts(!showCharts)}
                  >
                    {showCharts ? <FaEye /> : <FaEyeSlash />} Charts
                  </button>
                  <button 
                    className={`visibility-btn ${showTables ? 'active' : ''}`}
                    onClick={() => setShowTables(!showTables)}
                  >
                    {showTables ? <FaEye /> : <FaEyeSlash />} Tables
                  </button>
                </div>
              </div>

              <div className="filter-group">
                <label>Search in Tables</label>
                <div className="search-input">
                  <FaSearch />
                  <input
                    type="text"
                    placeholder="Type to search..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                  {searchTerm && (
                    <button onClick={() => setSearchTerm('')}>
                      <FaTimes />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* API Status Warning */}
      {!apiAvailable && (
        <div className="api-warning">
          <FaExclamationTriangle />
          <span>Backend API not available. Showing demo data.</span>
        </div>
      )}

      {/* Error Message */}
      {fetchError && (
        <div className="error-message">
          <FaExclamationTriangle />
          <span>{fetchError}</span>
          <button onClick={fetchReportData} className="retry-btn">
            Retry
          </button>
        </div>
      )}

      {/* Summary Cards */}
      {showSummaryCards && reportData?.summary && (
        <div className="summary-cards">
          {Object.entries(reportData.summary).map(([key, value]) => {
            const previousValue = comparisonData?.summary?.[key];
            const comparison = getComparisonPercentage(value, previousValue);
            const isRevenueField = key.includes('revenue') || key.includes('budget') || key.includes('amount');
            
            return (
              <div key={key} className="summary-card">
                <div className="card-header">
                  <div className="card-label">
                    {key.replace(/_/g, ' ').toUpperCase()}
                  </div>
                  {isRevenueField && <FaRupeeSign className="card-currency" />}
                </div>
                <div className={`card-value ${isRevenueField ? 'revenue-value' : ''}`}>
                  {formatValue(key, value)}
                </div>
                {comparison && (
                  <div className={`card-comparison ${comparison.direction}`}>
                    {comparison.direction === 'up' && <FaArrowUp />}
                    {comparison.direction === 'down' && <FaArrowDown />}
                    <span>{comparison.value}% vs previous period</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Charts Grid */}
      {showCharts && (
        <div className="charts-grid">
          {/* Daily Trend Chart */}
          {getChartData() && (chartType === 'line' || chartType === 'area' || chartType === 'bar') && (
            <div className="chart-card main-chart">
              <div className="chart-header">
                <h3><FaChartLine /> Daily Trend</h3>
                <div className="chart-legend">
                  <span className="legend-item current">
                    <span className="legend-color" style={{ backgroundColor: reportTypes.find(r => r.id === reportType)?.color || '#2563eb' }}></span>
                    Current Period
                  </span>
                  {comparisonData && (
                    <span className="legend-item previous">
                      <span className="legend-color" style={{ backgroundColor: '#94a3b8' }}></span>
                      Previous Period
                    </span>
                  )}
                </div>
              </div>
              <div className="chart-container">
                {chartType === 'line' && (
                  <Line 
                    ref={chartRef}
                    data={getChartData()} 
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: { display: false },
                        tooltip: {
                          backgroundColor: '#1e293b',
                          titleColor: '#fff',
                          bodyColor: '#94a3b8',
                          borderColor: '#334155',
                          borderWidth: 1
                        }
                      },
                      scales: {
                        y: {
                          grid: { color: '#e2e8f0' },
                          ticks: { callback: (value) => formatValue('', value) }
                        }
                      }
                    }} 
                  />
                )}
                {chartType === 'area' && (
                  <Line 
                    ref={chartRef}
                    data={{
                      ...getChartData(),
                      datasets: getChartData().datasets.map(ds => ({
                        ...ds,
                        fill: true,
                        backgroundColor: ds.borderColor.replace(')', ', 0.2)').replace('rgb', 'rgba')
                      }))
                    }} 
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: { legend: { display: false } }
                    }} 
                  />
                )}
                {chartType === 'bar' && getBarChartData() && (
                  <Bar 
                    ref={chartRef}
                    data={getBarChartData()} 
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: { legend: { display: false } }
                    }} 
                  />
                )}
                {chartType === 'bar' && !getBarChartData() && (
                  <Line 
                    ref={chartRef}
                    data={getChartData()} 
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: { legend: { display: false } }
                    }} 
                  />
                )}
              </div>
            </div>
          )}

          {/* Distribution Chart */}
          {chartType === 'pie' && getPieChartData() && (
            <div className="chart-card">
              <div className="chart-header">
                <h3><FaChartPie /> Distribution</h3>
              </div>
              <div className="pie-chart-container">
                <Pie 
                  data={getPieChartData()} 
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: { position: 'bottom' },
                      tooltip: {
                        backgroundColor: '#1e293b',
                        callbacks: {
                          label: (context) => {
                            const label = context.label || '';
                            const value = context.raw || 0;
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = ((value / total) * 100).toFixed(1);
                            return `${label}: ${value} (${percentage}%)`;
                          }
                        }
                      }
                    }
                  }} 
                />
              </div>
            </div>
          )}

          {/* Doughnut Chart for specific reports */}
          {chartType === 'doughnut' && getPieChartData() && (
            <div className="chart-card">
              <div className="chart-header">
                <h3><FaChartPie /> Distribution</h3>
              </div>
              <div className="pie-chart-container">
                <Doughnut 
                  data={getPieChartData()} 
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: { position: 'bottom' }
                    },
                    cutout: '60%'
                  }} 
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Detailed Tables */}
      {showTables && (
        <div className="tables-section">
          {/* Status Breakdown Table */}
          {reportData?.byStatus && reportType === 'bookings' && (
            <div className="details-table">
              <div className="table-header">
                <h3><FaChartBar /> Status Breakdown</h3>
                <div className="table-actions">
                  <button className="table-action" onClick={() => handleExport('csv')}>
                    <FaDownload /> Export
                  </button>
                </div>
              </div>
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th onClick={() => handleSort('status')}>
                        Status {sortConfig.key === 'status' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                      </th>
                      <th onClick={() => handleSort('count')}>
                        Count {sortConfig.key === 'count' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
                      </th>
                      <th>Percentage</th>
                      <th>Trend</th>
                    </tr>
                  </thead>
                  <tbody>
                    {getSortedData(Object.entries(reportData.byStatus).map(([status, count]) => ({
                      status,
                      count
                    }))).map(({ status, count }) => {
                      const total = Object.values(reportData.byStatus).reduce((a, b) => a + b, 0);
                      const percentage = total ? ((count / total) * 100).toFixed(1) : 0;
                      const previousCount = comparisonData?.byStatus?.[status] || 0;
                      const trend = getComparisonPercentage(count, previousCount);
                      
                      return (
                        <tr key={status}>
                          <td>
                            <span className={`status-badge ${status}`}>
                              {status === 'new' && <FaExclamationCircle />}
                              {status === 'contacted' && <FaClock />}
                              {status === 'quoted' && <FaCheckCircle />}
                              {status === 'confirmed' && <FaCheckCircle />}
                              {status === 'in-progress' && <FaPlay />}
                              {status === 'completed' && <FaCheckCircle />}
                              {status === 'cancelled' && <FaBan />}
                              {status.charAt(0).toUpperCase() + status.slice(1)}
                            </span>
                          </td>
                          <td className="count">{count.toLocaleString()}</td>
                          <td>
                            <div className="percentage-bar">
                              <span>{percentage}%</span>
                              <div className="progress-bar">
                                <div 
                                  className="progress-fill" 
                                  style={{ width: `${percentage}%` }}
                                ></div>
                              </div>
                            </div>
                          </td>
                          <td>
                            {trend && (
                              <span className={`trend ${trend.direction}`}>
                                {trend.direction === 'up' && <FaArrowUp />}
                                {trend.direction === 'down' && <FaArrowDown />}
                                {trend.value}%
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Campaign Status Breakdown */}
          {reportType === 'campaigns' && reportData?.byStatus && (
            <div className="details-table">
              <div className="table-header">
                <h3><FaChartBar /> Campaign Status</h3>
                <div className="table-actions">
                  <button className="table-action" onClick={() => handleExport('csv')}>
                    <FaDownload /> Export
                  </button>
                </div>
              </div>
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Status</th>
                      <th>Count</th>
                      <th>Percentage</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(reportData.byStatus).map(([status, count]) => {
                      const total = Object.values(reportData.byStatus).reduce((a, b) => a + b, 0);
                      const percentage = total ? ((count / total) * 100).toFixed(1) : 0;
                      return (
                        <tr key={status}>
                          <td>
                            <span className={`campaign-status-badge ${status}`}>
                              {status === 'draft' && <FaClock />}
                              {status === 'scheduled' && <FaCalendarCheck />}
                              {status === 'active' && <FaPlay />}
                              {status === 'paused' && <FaPause />}
                              {status === 'completed' && <FaCheckCircle />}
                              {status === 'cancelled' && <FaStop />}
                              {status.charAt(0).toUpperCase() + status.slice(1)}
                            </span>
                          </td>
                          <td>{count}</td>
                          <td>{percentage}%</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Campaign Types */}
          {reportType === 'campaigns' && reportData?.byType && (
            <div className="details-table">
              <div className="table-header">
                <h3><FaChartBar /> Campaign Types</h3>
                <div className="table-actions">
                  <button className="table-action" onClick={() => handleExport('csv')}>
                    <FaDownload /> Export
                  </button>
                </div>
              </div>
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Type</th>
                      <th>Count</th>
                      <th>Percentage</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(reportData.byType).map(([type, count]) => {
                      const total = Object.values(reportData.byType).reduce((a, b) => a + b, 0);
                      const percentage = total ? ((count / total) * 100).toFixed(1) : 0;
                      return (
                        <tr key={type}>
                          <td>{type}</td>
                          <td>{count}</td>
                          <td>{percentage}%</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Service Distribution */}
          {reportData?.byService && (
            <div className="details-table">
              <div className="table-header">
                <h3><FaTag /> Service Distribution</h3>
                <div className="table-actions">
                  <button className="table-action" onClick={() => handleExport('csv')}>
                    <FaDownload /> Export
                  </button>
                </div>
              </div>
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Service</th>
                      <th>{reportType === 'revenue' ? 'Revenue (₹)' : 'Count'}</th>
                      <th>Percentage</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(reportData.byService)
                      .filter(([service]) => 
                        service.toLowerCase().includes(searchTerm.toLowerCase())
                      )
                      .sort((a, b) => b[1] - a[1])
                      .map(([service, value]) => {
                        const total = Object.values(reportData.byService).reduce((a, b) => a + b, 0);
                        const percentage = total ? ((value / total) * 100).toFixed(1) : 0;
                        
                        return (
                          <tr key={service}>
                            <td>
                              <div className="service-info">
                                {value === Math.max(...Object.values(reportData.byService)) && (
                                  <FaCrown className="top-rank" style={{ color: '#fbbf24' }} />
                                )}
                                {service}
                              </div>
                            </td>
                            <td className="value">
                              {reportType === 'revenue' ? `₹${value.toLocaleString('en-IN')}` : value.toLocaleString()}
                            </td>
                            <td>
                              <div className="percentage-bar">
                                <span>{percentage}%</span>
                                <div className="progress-bar">
                                  <div 
                                    className="progress-fill" 
                                    style={{ width: `${percentage}%` }}
                                  ></div>
                                </div>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* User Types Distribution */}
          {reportType === 'users' && reportData?.byUserType && (
            <div className="details-table">
              <div className="table-header">
                <h3><FaUsers /> User Types</h3>
                <div className="table-actions">
                  <button className="table-action" onClick={() => handleExport('csv')}>
                    <FaDownload /> Export
                  </button>
                </div>
              </div>
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>User Type</th>
                      <th>Count</th>
                      <th>Percentage</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(reportData.byUserType).map(([type, count]) => {
                      const total = Object.values(reportData.byUserType).reduce((a, b) => a + b, 0);
                      const percentage = total ? ((count / total) * 100).toFixed(1) : 0;
                      return (
                        <tr key={type}>
                          <td>
                            <div className="user-type">
                              {type === 'admin' && <FaUserTie />}
                              {type === 'manager' && <FaUserTie />}
                              {type === 'customer' && <FaUser />}
                              {type === 'advertiser' && <FaBuilding />}
                              {type === 'staff' && <FaUser />}
                              {type === 'sales' && <FaUser />}
                              {type === 'support' && <FaUser />}
                              {type === 'partner' && <FaBuilding />}
                              {type === 'vendor' && <FaBuilding />}
                              {type.charAt(0).toUpperCase() + type.slice(1)}
                            </div>
                          </td>
                          <td>{count}</td>
                          <td>{percentage}%</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* User Verification Status */}
          {reportType === 'users' && reportData?.byVerification && (
            <div className="details-table">
              <div className="table-header">
                <h3><FaCheckCircle /> Verification Status</h3>
                <div className="table-actions">
                  <button className="table-action" onClick={() => handleExport('csv')}>
                    <FaDownload /> Export
                  </button>
                </div>
              </div>
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Status</th>
                      <th>Count</th>
                      <th>Percentage</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(reportData.byVerification).map(([status, count]) => {
                      const total = Object.values(reportData.byVerification).reduce((a, b) => a + b, 0);
                      const percentage = total ? ((count / total) * 100).toFixed(1) : 0;
                      return (
                        <tr key={status}>
                          <td>
                            <span className={`verification-badge ${status}`}>
                              {status === 'verified' ? <FaCheckCircle /> : <FaClock />}
                              {status.charAt(0).toUpperCase() + status.slice(1)}
                            </span>
                          </td>
                          <td>{count}</td>
                          <td>{percentage}%</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Top Users */}
          {reportType === 'users' && reportData?.topUsers && reportData.topUsers.length > 0 && (
            <div className="insight-card">
              <h4><FaAward /> Top Users by Bookings</h4>
              <div className="insight-list">
                {reportData.topUsers.map((user, index) => (
                  <div key={index} className="insight-item">
                    <span className="rank">
                      {index === 0 && <FaCrown style={{ color: '#fbbf24' }} />}
                      {index === 1 && <FaStar style={{ color: '#94a3b8' }} />}
                      {index === 2 && <FaStar style={{ color: '#b45309' }} />}
                      {index > 2 && index + 1}
                    </span>
                    <span className="name">{user.name}</span>
                    <span className="role">{user.role}</span>
                    <span className="value">{user.bookingCount} bookings</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recent Users */}
          {reportType === 'users' && reportData?.recentUsers && reportData.recentUsers.length > 0 && (
            <div className="insight-card">
              <h4><FaClock /> Recent Users</h4>
              <div className="insight-list">
                {reportData.recentUsers.map((user, index) => (
                  <div key={index} className="insight-item">
                    <span className="time">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </span>
                    <span className="name">{user.name}</span>
                    <span className="role">{user.role}</span>
                    <span className={`status ${user.status}`}>
                      {user.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Share Modal */}
      {showShareModal && (
        <div className="modal-overlay" onClick={() => setShowShareModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Share Report</h2>
              <button className="close-btn" onClick={() => setShowShareModal(false)}>
                <FaTimes />
              </button>
            </div>
            
            <div className="modal-body">
              <div className="form-group">
                <label>Email Address</label>
                <div className="email-input-group">
                  <FaEnvelope className="input-icon" />
                  <input
                    type="email"
                    placeholder="recipient@example.com"
                    value={emailRecipient}
                    onChange={(e) => setEmailRecipient(e.target.value)}
                  />
                </div>
              </div>
              
              <div className="form-group">
                <label>Export Format</label>
                <select value={exportFormat} onChange={(e) => setExportFormat(e.target.value)}>
                  <option value="pdf">PDF</option>
                  <option value="csv">CSV</option>
                  <option value="excel">Excel</option>
                </select>
              </div>
              
              <div className="form-group">
                <label>Message (Optional)</label>
                <textarea
                  rows="3"
                  placeholder="Add a message..."
                ></textarea>
              </div>
            </div>
            
            <div className="modal-actions">
              <button className="cancel-btn" onClick={() => setShowShareModal(false)}>
                Cancel
              </button>
              <button className="submit-btn" onClick={handleShareEmail}>
                <FaEnvelope /> Send
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Schedule Modal */}
      {showScheduleModal && (
        <div className="modal-overlay" onClick={() => setShowScheduleModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Schedule Report</h2>
              <button className="close-btn" onClick={() => setShowScheduleModal(false)}>
                <FaTimes />
              </button>
            </div>
            
            <div className="modal-body">
              <div className="form-group">
                <label>Frequency</label>
                <select 
                  value={scheduleData.frequency}
                  onChange={(e) => setScheduleData({...scheduleData, frequency: e.target.value})}
                >
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                  <option value="quarterly">Quarterly</option>
                </select>
              </div>
              
              {scheduleData.frequency === 'weekly' && (
                <div className="form-group">
                  <label>Day of Week</label>
                  <select 
                    value={scheduleData.dayOfWeek}
                    onChange={(e) => setScheduleData({...scheduleData, dayOfWeek: e.target.value})}
                  >
                    <option value="monday">Monday</option>
                    <option value="tuesday">Tuesday</option>
                    <option value="wednesday">Wednesday</option>
                    <option value="thursday">Thursday</option>
                    <option value="friday">Friday</option>
                    <option value="saturday">Saturday</option>
                    <option value="sunday">Sunday</option>
                  </select>
                </div>
              )}
              
              {scheduleData.frequency === 'monthly' && (
                <div className="form-group">
                  <label>Day of Month</label>
                  <input
                    type="number"
                    min="1"
                    max="28"
                    value={scheduleData.dayOfMonth}
                    onChange={(e) => setScheduleData({...scheduleData, dayOfMonth: parseInt(e.target.value)})}
                  />
                </div>
              )}
              
              <div className="form-group">
                <label>Time</label>
                <input
                  type="time"
                  value={scheduleData.time}
                  onChange={(e) => setScheduleData({...scheduleData, time: e.target.value})}
                />
              </div>
              
              <div className="form-group">
                <label>Format</label>
                <select value={exportFormat} onChange={(e) => setExportFormat(e.target.value)}>
                  <option value="pdf">PDF</option>
                  <option value="csv">CSV</option>
                  <option value="excel">Excel</option>
                </select>
              </div>
              
              <div className="form-group">
                <label>Recipients</label>
                {scheduleData.recipients.map((recipient, index) => (
                  <div key={index} className="recipient-input-group">
                    <input
                      type="email"
                      placeholder="recipient@example.com"
                      value={recipient}
                      onChange={(e) => {
                        const newRecipients = [...scheduleData.recipients];
                        newRecipients[index] = e.target.value;
                        setScheduleData({...scheduleData, recipients: newRecipients});
                      }}
                    />
                    {index === scheduleData.recipients.length - 1 ? (
                      <button 
                        className="add-recipient-btn"
                        onClick={() => setScheduleData({
                          ...scheduleData, 
                          recipients: [...scheduleData.recipients, '']
                        })}
                      >
                        <FaPlus />
                      </button>
                    ) : (
                      <button 
                        className="remove-recipient-btn"
                        onClick={() => {
                          const newRecipients = scheduleData.recipients.filter((_, i) => i !== index);
                          setScheduleData({...scheduleData, recipients: newRecipients});
                        }}
                      >
                        <FaTimes />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
            
            <div className="modal-actions">
              <button className="cancel-btn" onClick={() => setShowScheduleModal(false)}>
                Cancel
              </button>
              <button className="submit-btn" onClick={handleScheduleReport}>
                <FaClock /> Schedule
              </button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default Reports;