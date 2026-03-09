// Format currency
export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);
};

// Format date
export const formatDate = (date) => {
  if (!date) return 'N/A';
  return new Date(date).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
};

// Format datetime
export const formatDateTime = (date) => {
  if (!date) return 'N/A';
  return new Date(date).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

// Generate random ID
export const generateId = (prefix = '') => {
  const timestamp = Date.now().toString().slice(-6);
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `${prefix}${timestamp}${random}`;
};

// Truncate text
export const truncateText = (text, length = 50) => {
  if (!text) return '';
  if (text.length <= length) return text;
  return text.substring(0, length) + '...';
};

// Get status color
export const getStatusColor = (status) => {
  const colors = {
    new: '#ef4444',
    contacted: '#f59e0b',
    quoted: '#8b5cf6',
    confirmed: '#10b981',
    'in-progress': '#2563eb',
    completed: '#10b981',
    cancelled: '#6b7280',
    scheduled: '#8b5cf6',
    active: '#10b981',
    paused: '#f59e0b',
    available: '#10b981',
    booked: '#2563eb',
    maintenance: '#f59e0b'
  };
  return colors[status] || '#6b7280';
};

// Get status icon
export const getStatusIcon = (status) => {
  const icons = {
    new: '🆕',
    contacted: '📞',
    quoted: '💰',
    confirmed: '✅',
    'in-progress': '⚙️',
    completed: '🎉',
    cancelled: '❌',
    scheduled: '📅',
    active: '▶️',
    paused: '⏸️',
    available: '✅',
    booked: '📅',
    maintenance: '🔧'
  };
  return icons[status] || '📌';
};

// Download CSV
export const downloadCSV = (data, filename) => {
  const csv = data.map(row => row.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  window.URL.revokeObjectURL(url);
};

// Debounce function
export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

// Validate email
export const isValidEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

// Validate phone
export const isValidPhone = (phone) => {
  const re = /^[0-9]{10}$/;
  return re.test(phone);
};