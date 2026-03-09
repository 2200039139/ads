// pages/admin/Settings.jsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';
import {
  FaSave,
  FaSpinner,
  FaBuilding,
  FaBell,
  FaGlobe,
  FaShieldAlt,
  FaPalette,
  FaMoneyBillWave,
  FaArchive,
  FaHistory,
  FaCloudUploadAlt,
  FaDownload,
  FaTrash,
  FaExclamationTriangle,
  FaFacebook,
  FaInstagram,
  FaTwitter,
  FaYoutube,
  FaLinkedin,
  FaWhatsapp,
  FaUser,
  FaUserCircle,
  FaCamera,
  FaKey,
  FaEnvelope,
  FaPhone,
  FaMapMarkerAlt,
  FaIdCard
} from 'react-icons/fa';
import { useAdmin } from '../../context/AdminContext';
import api from '../../services/api';
import '../admincss/Settings.css';

const AdminSettings = () => {
  const { user, updateProfile } = useAdmin();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);
  const [settings, setSettings] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [avatarFile, setAvatarFile] = useState(null);
  
  // Load settings on mount
  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    setLoading(true);
    try {
      const response = await api.get('/settings');
      setSettings(response.data.settings);
    } catch (error) {
      console.error('Error loading settings:', error);
      toast.error('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  // Profile Settings
  const [profileSettings, setProfileSettings] = useState({
    name: '',
    email: '',
    phone: '',
    role: '',
    department: '',
    bio: '',
    location: '',
    avatar: '',
    language: 'English',
    dateFormat: 'DD/MM/YYYY',
    timezone: 'Asia/Kolkata',
    emailNotifications: true,
    whatsappNotifications: true,
    smsNotifications: false
  });

  // Password Change
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  // General Settings
  const [generalSettings, setGeneralSettings] = useState({
    companyName: '',
    companyEmail: '',
    companyPhone: '',
    companyAddress: '',
    website: '',
    currency: 'INR',
    timezone: 'Asia/Kolkata',
    dateFormat: 'DD/MM/YYYY'
  });

  // Notification Settings
  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    whatsappNotifications: true,
    smsNotifications: false,
    newBookingAlert: true,
    campaignCompletionAlert: true,
    paymentReceivedAlert: true,
    dailySummary: true,
    weeklyReport: false,
    notifyAdmins: true,
    notifyManagers: true,
    emailDigest: 'daily',
    pushNotifications: true
  });

  // Social Media Settings
  const [socialSettings, setSocialSettings] = useState({
    facebook: '',
    instagram: '',
    twitter: '',
    linkedin: '',
    youtube: '',
    whatsapp: ''
  });

  // Security Settings
  const [securitySettings, setSecuritySettings] = useState({
    twoFactorAuth: false,
    sessionTimeout: 30,
    passwordExpiry: 90,
    loginAttempts: 5,
    ipWhitelist: [],
    allowMultipleSessions: true,
    loginAlerts: true
  });

  // Backup Settings
  const [backupSettings, setBackupSettings] = useState({
    autoBackup: true,
    backupFrequency: 'daily',
    backupTime: '02:00',
    keepBackups: 30,
    lastBackup: '',
    backupSize: '',
    backupLocation: 'local'
  });

  // Appearance Settings
  const [appearanceSettings, setAppearanceSettings] = useState({
    theme: 'light',
    primaryColor: '#2563eb',
    sidebarCollapsed: false,
    compactMode: false,
    animationsEnabled: true,
    fontSize: 'medium',
    denseMode: false
  });

  // Payment Settings
  const [paymentSettings, setPaymentSettings] = useState({
    currency: 'INR',
    taxRate: 18,
    paymentTerms: '30 days',
    depositRequired: 50,
    acceptedMethods: ['cash', 'bank_transfer', 'upi', 'card'],
    upiId: '',
    bankDetails: {
      accountName: '',
      accountNumber: '',
      bankName: '',
      ifscCode: '',
      branch: ''
    }
  });

  // Update local state when settings are loaded
  useEffect(() => {
    if (settings) {
      setGeneralSettings(settings.general || generalSettings);
      setNotificationSettings(settings.notifications || notificationSettings);
      setSocialSettings(settings.social || socialSettings);
      setSecuritySettings(settings.security || securitySettings);
      setBackupSettings(settings.backup || backupSettings);
      setAppearanceSettings(settings.appearance || appearanceSettings);
      setPaymentSettings(settings.payment || paymentSettings);
    }
  }, [settings]);

  // Update profile from user data
  useEffect(() => {
    if (user) {
      setProfileSettings({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        role: user.role || '',
        department: user.department || '',
        bio: user.bio || '',
        location: user.location || '',
        avatar: user.avatar || '',
        language: user.language || 'English',
        dateFormat: user.dateFormat || 'DD/MM/YYYY',
        timezone: user.timezone || 'Asia/Kolkata',
        emailNotifications: user.emailNotifications !== undefined ? user.emailNotifications : true,
        whatsappNotifications: user.whatsappNotifications !== undefined ? user.whatsappNotifications : true,
        smsNotifications: user.smsNotifications !== undefined ? user.smsNotifications : false
      });
    }
  }, [user]);

  const tabs = [
    { id: 'profile', label: 'My Profile', icon: <FaUser /> },
    { id: 'general', label: 'General', icon: <FaBuilding /> },
    { id: 'notifications', label: 'Notifications', icon: <FaBell /> },
    { id: 'social', label: 'Social Media', icon: <FaGlobe /> },
    { id: 'security', label: 'Security', icon: <FaShieldAlt /> },
    { id: 'appearance', label: 'Appearance', icon: <FaPalette /> },
    { id: 'payment', label: 'Payment', icon: <FaMoneyBillWave /> },
    { id: 'backup', label: 'Backup', icon: <FaArchive /> }
  ];

  // Profile handlers
  const handleProfileChange = (e) => {
    const { name, value, type, checked } = e.target;
    setProfileSettings(prev => ({ 
      ...prev, 
      [name]: type === 'checkbox' ? checked : value 
    }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({ ...prev, [name]: value }));
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Check file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error('File size must be less than 5MB');
        return;
      }
      
      // Check file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        toast.error('Only JPEG, PNG, GIF and WEBP images are allowed');
        return;
      }
      
      setAvatarFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpdateProfile = async () => {
    setSaving(true);
    try {
      let avatarUrl = profileSettings.avatar;
      
      // Upload avatar if changed
      if (avatarFile) {
        const formData = new FormData();
        formData.append('avatar', avatarFile);
        
        const uploadRes = await api.post('/users/upload-avatar', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        
        if (uploadRes.data.success) {
          avatarUrl = uploadRes.data.avatarUrl;
        }
      }

      // Prepare profile data for update
      const updatedProfile = {
        name: profileSettings.name,
        phone: profileSettings.phone,
        whatsapp: profileSettings.whatsapp,
        emailNotifications: profileSettings.emailNotifications,
        whatsappNotifications: profileSettings.whatsappNotifications,
        smsNotifications: profileSettings.smsNotifications,
        language: profileSettings.language,
        dateFormat: profileSettings.dateFormat,
        timezone: profileSettings.timezone,
        bio: profileSettings.bio,
        location: profileSettings.location,
        department: profileSettings.department
      };

      // Add avatar only if it was updated
      if (avatarUrl !== profileSettings.avatar) {
        updatedProfile.avatar = avatarUrl;
      }

      const response = await api.put('/users/profile', updatedProfile);
      
      if (response.data.success) {
        // Update user in context/localStorage
        const currentUser = JSON.parse(localStorage.getItem('adminUser') || '{}');
        const updatedUser = { ...currentUser, ...response.data.user };
        localStorage.setItem('adminUser', JSON.stringify(updatedUser));
        
        toast.success('Profile updated successfully');
        setAvatarFile(null);
        setAvatarPreview(null);
        
        // Reload user data in context if needed
        if (updateProfile) {
          updateProfile(response.data.user);
        }
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    // Validate passwords
    if (!passwordData.currentPassword) {
      toast.error('Please enter your current password');
      return;
    }
    
    if (!passwordData.newPassword) {
      toast.error('Please enter a new password');
      return;
    }
    
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    if (passwordData.newPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    setSaving(true);
    try {
      const response = await api.post('/users/change-password', {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      });

      if (response.data.success) {
        toast.success('Password changed successfully');
        setPasswordData({
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        });
      }
    } catch (error) {
      console.error('Error changing password:', error);
      toast.error(error.response?.data?.message || 'Failed to change password');
    } finally {
      setSaving(false);
    }
  };

  // General Settings handlers
  const handleGeneralChange = (e) => {
    const { name, value } = e.target;
    setGeneralSettings(prev => ({ ...prev, [name]: value }));
  };

  const handleNotificationChange = (e) => {
    const { name, checked, value } = e.target;
    if (name === 'emailDigest') {
      setNotificationSettings(prev => ({ ...prev, [name]: value }));
    } else {
      setNotificationSettings(prev => ({ ...prev, [name]: checked }));
    }
  };

  const handleSocialChange = (e) => {
    const { name, value } = e.target;
    setSocialSettings(prev => ({ ...prev, [name]: value }));
  };

  const handleSecurityChange = (e) => {
    const { name, value, type, checked } = e.target;
    setSecuritySettings(prev => ({ 
      ...prev, 
      [name]: type === 'checkbox' ? checked : value 
    }));
  };

  const handleAppearanceChange = (e) => {
    const { name, value, type, checked } = e.target;
    setAppearanceSettings(prev => ({ 
      ...prev, 
      [name]: type === 'checkbox' ? checked : value 
    }));
  };

  const handlePaymentChange = (e) => {
    const { name, value } = e.target;
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setPaymentSettings(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setPaymentSettings(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSaveSettings = async () => {
    setSaving(true);
    try {
      const settingsData = {
        general: generalSettings,
        notifications: notificationSettings,
        social: socialSettings,
        security: securitySettings,
        backup: backupSettings,
        appearance: appearanceSettings,
        payment: paymentSettings
      };
      
      const response = await api.put('/settings', settingsData);
      setSettings(response.data.settings);
      toast.success('Settings saved successfully');
    } catch (error) {
      console.error('Error saving settings:', error);
      toast.error(error.response?.data?.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

 const handleBackup = async (type) => {
  if (type === 'create') {
    setConfirmAction({
      title: 'Create Backup',
      message: 'Are you sure you want to create a new database backup? This may take a few moments.',
      action: async () => {
        setSaving(true);
        try {
          const response = await api.post('/backup/create');
          toast.success(response.data.message);
          
          // Update backup settings with new info
          if (response.data.backup) {
            setBackupSettings(prev => ({
              ...prev,
              lastBackup: new Date().toISOString(),
              backupSize: response.data.backup.size
            }));
            
            // Show success message with details
            toast.success(`Backup created: ${response.data.backup.size}`);
            if (response.data.backup.oldBackupsRemoved > 0) {
              toast.info(`Cleaned up ${response.data.backup.oldBackupsRemoved} old backup(s)`);
            }
          }
          
          // Refresh settings to get updated backup info
          loadSettings();
        } catch (error) {
          console.error('Error creating backup:', error);
          toast.error(error.response?.data?.message || 'Failed to create backup');
        } finally {
          setSaving(false);
          setShowConfirmModal(false);
        }
      }
    });
  } else if (type === 'restore') {
    // First, fetch list of available backups
    try {
      const response = await api.get('/backup/list');
      const backups = response.data.backups;
      
      if (backups.length === 0) {
        toast.error('No backups available to restore');
        return;
      }
      
      // Show backup selection modal (simplified - restores latest)
      setConfirmAction({
        title: 'Restore Backup',
        message: `Are you sure you want to restore from the latest backup?\n\nLatest backup: ${backups[0].name}\nCreated: ${new Date(backups[0].created).toLocaleString()}\nSize: ${backups[0].size}\n\nThis will overwrite ALL current data and cannot be undone!`,
        action: async () => {
          setSaving(true);
          try {
            const restoreResponse = await api.post('/backup/restore', {
              backupName: backups[0].name
            });
            
            toast.success(restoreResponse.data.message);
            
            // Refresh settings and other data
            loadSettings();
            
            // Show success message
            toast.success('Data restored successfully. Refreshing page...');
            
            // Reload the page after 2 seconds
            setTimeout(() => {
              window.location.reload();
            }, 2000);
            
          } catch (error) {
            console.error('Error restoring backup:', error);
            toast.error(error.response?.data?.message || 'Failed to restore backup');
          } finally {
            setSaving(false);
            setShowConfirmModal(false);
          }
        }
      });
    } catch (error) {
      console.error('Error fetching backups:', error);
      toast.error('Failed to fetch backup list');
      return;
    }
  }
  
  setShowConfirmModal(true);
};
// Add this function inside your component
// In Settings.jsx, update the loadBackupStatus function
const loadBackupStatus = async () => {
  try {
    const response = await api.get('/backup/status');
    if (response.data.success) {
      setBackupSettings(prev => ({
        ...prev,
        lastBackup: response.data.status.lastBackup,
        autoBackup: response.data.status.autoBackup,
        backupFrequency: response.data.status.backupFrequency,
        keepBackups: response.data.status.keepBackups,
        backupSize: response.data.status.totalSize
      }));
      
      // Optionally show latest backup info
      if (response.data.status.latestBackup) {
        console.log('Latest backup:', response.data.status.latestBackup);
      }
    }
  } catch (error) {
    console.error('Error loading backup status:', error);
    // Don't show toast error on initial load to avoid annoying the user
    // Only log to console
  }
};

// Add this to your existing useEffect
useEffect(() => {
  loadSettings();
  loadBackupStatus(); // Add this line
}, []);
  const handleClearCache = () => {
  setConfirmAction({
    title: 'Clear Cache',
    message: 'Are you sure you want to clear all cache? This may temporarily slow down the application but won\'t affect your data.',
    action: async () => {
      setSaving(true);
      try {
        const response = await api.post('/backup/clear-cache');
        toast.success(response.data.message);
      } catch (error) {
        console.error('Error clearing cache:', error);
        toast.error(error.response?.data?.message || 'Failed to clear cache');
      } finally {
        setSaving(false);
        setShowConfirmModal(false);
      }
    }
  });
  setShowConfirmModal(true);
};

  const handleResetSettings = () => {
    setConfirmAction({
      title: 'Reset Settings',
      message: 'Are you sure you want to reset all settings to default? This action cannot be undone.',
      action: async () => {
        try {
          const response = await api.post('/settings/reset');
          setSettings(response.data.settings);
          toast.success('Settings reset to default');
        } catch (error) {
          console.error('Error resetting settings:', error);
          toast.error('Failed to reset settings');
        }
        setShowConfirmModal(false);
      }
    });
    setShowConfirmModal(true);
  };

  // Helper function to get avatar URL
  // In Settings.jsx, update the getAvatarUrl function:

const getAvatarUrl = (avatarPath) => {
  if (!avatarPath) {
    // Return a default avatar or empty string
    return ''; // Let CSS handle the default avatar
  }
  
  // If it's already a full URL, return it
  if (avatarPath.startsWith('http')) {
    return avatarPath;
  }
  
  // If it's a data URL (base64), return it
  if (avatarPath.startsWith('data:')) {
    return avatarPath;
  }
  
  // Otherwise, construct the URL properly
  const cleanPath = avatarPath.startsWith('/') ? avatarPath.substring(1) : avatarPath;
  return `http://localhost:3000/${cleanPath}`;
};

  if (loading) {
    return (
      <div className="loading-container">
        <FaSpinner className="spinner" />
        <p>Loading settings...</p>
      </div>
    );
  }

  return (
    <motion.div 
      className="admin-page settings-page"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div className="page-header">
        <div>
          <h1>Settings</h1>
          <p>Configure your profile and system preferences</p>
        </div>
        <div className="header-actions">
          <button className="reset-btn" onClick={handleResetSettings}>
            <FaHistory /> Reset to Default
          </button>
          {activeTab !== 'profile' ? (
            <button className="save-btn" onClick={handleSaveSettings} disabled={saving}>
              {saving ? <FaSpinner className="spinner" /> : <FaSave />}
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          ) : (
            <button className="save-btn" onClick={handleUpdateProfile} disabled={saving}>
              {saving ? <FaSpinner className="spinner" /> : <FaSave />}
              {saving ? 'Updating...' : 'Update Profile'}
            </button>
          )}
        </div>
      </div>

      <div className="settings-container">
        <div className="settings-sidebar">
          {tabs.map(tab => (
            <button
              key={tab.id}
              className={`settings-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <span className="tab-icon">{tab.icon}</span>
              <span className="tab-label">{tab.label}</span>
            </button>
          ))}
        </div>

        <div className="settings-content">
          {/* Profile Settings */}
          {activeTab === 'profile' && (
            <motion.div
              key="profile"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="settings-form"
            >
              <h2>My Profile</h2>
              
              <div className="profile-avatar-section">
  <div className="avatar-container">
    {avatarPreview || profileSettings.avatar ? (
      <img 
        src={avatarPreview || getAvatarUrl(profileSettings.avatar)} 
        alt="Profile"
        className="profile-avatar"
        onError={(e) => {
          e.target.onerror = null;
          // Show initials instead of broken image
          e.target.style.display = 'none';
          e.target.parentElement.querySelector('.avatar-fallback').style.display = 'flex';
        }}
      />
    ) : null}
    <div className="avatar-fallback" style={{ display: avatarPreview || profileSettings.avatar ? 'none' : 'flex' }}>
      <FaUserCircle size={80} color="#9ca3af" />
    </div>
    <label htmlFor="avatar-upload" className="avatar-upload-btn">
      <FaCamera />
      <input
        id="avatar-upload"
        type="file"
        accept="image/*"
        onChange={handleAvatarChange}
        style={{ display: 'none' }}
      />
    </label>
  </div>
  <div className="avatar-info">
    <h3>{profileSettings.name || 'User'}</h3>
    <p>{profileSettings.role || 'User'}</p>
    <p className="avatar-hint">Click camera icon to change photo (max 5MB)</p>
  </div>
</div>

              <div className="form-row">
                <div className="form-group">
                  <label><FaUser /> Full Name</label>
                  <input
                    type="text"
                    name="name"
                    value={profileSettings.name}
                    onChange={handleProfileChange}
                    placeholder="Enter your full name"
                  />
                </div>
                <div className="form-group">
                  <label><FaEnvelope /> Email</label>
                  <input
                    type="email"
                    name="email"
                    value={profileSettings.email}
                    onChange={handleProfileChange}
                    placeholder="your@email.com"
                    disabled
                  />
                  <small className="field-note">Email cannot be changed</small>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label><FaPhone /> Phone</label>
                  <input
                    type="tel"
                    name="phone"
                    value={profileSettings.phone}
                    onChange={handleProfileChange}
                    placeholder="+91 9876543210"
                  />
                </div>
                <div className="form-group">
                  <label><FaWhatsapp /> WhatsApp</label>
                  <input
                    type="tel"
                    name="whatsapp"
                    value={profileSettings.whatsapp}
                    onChange={handleProfileChange}
                    placeholder="+91 9876543210"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label><FaIdCard /> Department/Role</label>
                  <input
                    type="text"
                    name="department"
                    value={profileSettings.department}
                    onChange={handleProfileChange}
                    placeholder="e.g., Sales, Marketing, Admin"
                  />
                </div>
                <div className="form-group">
                  <label><FaMapMarkerAlt /> Location</label>
                  <input
                    type="text"
                    name="location"
                    value={profileSettings.location}
                    onChange={handleProfileChange}
                    placeholder="City, Country"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Bio</label>
                <textarea
                  name="bio"
                  value={profileSettings.bio}
                  onChange={handleProfileChange}
                  rows="4"
                  placeholder="Tell us about yourself..."
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Language</label>
                  <select name="language" value={profileSettings.language} onChange={handleProfileChange}>
                    <option value="English">English</option>
                    <option value="Hindi">Hindi</option>
                    <option value="Tamil">Tamil</option>
                    <option value="Telugu">Telugu</option>
                    <option value="Kannada">Kannada</option>
                    <option value="Malayalam">Malayalam</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Date Format</label>
                  <select name="dateFormat" value={profileSettings.dateFormat} onChange={handleProfileChange}>
                    <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                    <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                    <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Timezone</label>
                <select name="timezone" value={profileSettings.timezone} onChange={handleProfileChange}>
                  <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                  <option value="Asia/Dubai">Asia/Dubai (GST)</option>
                  <option value="Asia/Karachi">Asia/Karachi (PKT)</option>
                  <option value="Asia/Dhaka">Asia/Dhaka (BST)</option>
                  <option value="Asia/Kathmandu">Asia/Kathmandu (NPT)</option>
                  <option value="Asia/Colombo">Asia/Colombo (SLST)</option>
                  <option value="UTC">UTC</option>
                </select>
              </div>

              <div className="settings-section">
                <h3>Notification Preferences</h3>
                <div className="checkbox-group">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      name="emailNotifications"
                      checked={profileSettings.emailNotifications}
                      onChange={handleProfileChange}
                    />
                    <span>Email Notifications</span>
                  </label>
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      name="whatsappNotifications"
                      checked={profileSettings.whatsappNotifications}
                      onChange={handleProfileChange}
                    />
                    <span>WhatsApp Notifications</span>
                  </label>
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      name="smsNotifications"
                      checked={profileSettings.smsNotifications}
                      onChange={handleProfileChange}
                    />
                    <span>SMS Notifications</span>
                  </label>
                </div>
              </div>

              <div className="settings-section">
                <h3>Change Password</h3>
                <div className="form-group">
                  <label><FaKey /> Current Password</label>
                  <input
                    type="password"
                    name="currentPassword"
                    value={passwordData.currentPassword}
                    onChange={handlePasswordChange}
                    placeholder="Enter current password"
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>New Password</label>
                    <input
                      type="password"
                      name="newPassword"
                      value={passwordData.newPassword}
                      onChange={handlePasswordChange}
                      placeholder="Enter new password"
                    />
                  </div>
                  <div className="form-group">
                    <label>Confirm Password</label>
                    <input
                      type="password"
                      name="confirmPassword"
                      value={passwordData.confirmPassword}
                      onChange={handlePasswordChange}
                      placeholder="Confirm new password"
                    />
                  </div>
                </div>
                <button 
                  className="change-password-btn" 
                  onClick={handleChangePassword}
                  disabled={saving}
                >
                  {saving ? <FaSpinner className="spinner" /> : <FaKey />}
                  Change Password
                </button>
              </div>
            </motion.div>
          )}

          {/* General Settings */}
          {activeTab === 'general' && (
            <motion.div
              key="general"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="settings-form"
            >
              <h2>General Settings</h2>
              
              <div className="form-group">
                <label>Company Name</label>
                <input
                  type="text"
                  name="companyName"
                  value={generalSettings.companyName}
                  onChange={handleGeneralChange}
                  placeholder="Enter company name"
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Company Email</label>
                  <input
                    type="email"
                    name="companyEmail"
                    value={generalSettings.companyEmail}
                    onChange={handleGeneralChange}
                    placeholder="info@company.com"
                  />
                </div>
                <div className="form-group">
                  <label>Company Phone</label>
                  <input
                    type="tel"
                    name="companyPhone"
                    value={generalSettings.companyPhone}
                    onChange={handleGeneralChange}
                    placeholder="+91 9876543210"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Company Address</label>
                <textarea
                  name="companyAddress"
                  value={generalSettings.companyAddress}
                  onChange={handleGeneralChange}
                  rows="3"
                  placeholder="Enter company address"
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Website</label>
                  <input
                    type="text"
                    name="website"
                    value={generalSettings.website}
                    onChange={handleGeneralChange}
                    placeholder="www.example.com"
                  />
                </div>
                <div className="form-group">
                  <label>Currency</label>
                  <select name="currency" value={generalSettings.currency} onChange={handleGeneralChange}>
                    <option value="INR">Indian Rupee (₹)</option>
                    <option value="USD">US Dollar ($)</option>
                    <option value="EUR">Euro (€)</option>
                    <option value="GBP">British Pound (£)</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Timezone</label>
                  <select name="timezone" value={generalSettings.timezone} onChange={handleGeneralChange}>
                    <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                    <option value="Asia/Dubai">Asia/Dubai (GST)</option>
                    <option value="UTC">UTC</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Date Format</label>
                  <select name="dateFormat" value={generalSettings.dateFormat} onChange={handleGeneralChange}>
                    <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                    <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                    <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                  </select>
                </div>
              </div>
            </motion.div>
          )}

          {/* Notification Settings */}
          {activeTab === 'notifications' && (
            <motion.div
              key="notifications"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="settings-form"
            >
              <h2>Notification Settings</h2>

              <div className="settings-section">
                <h3>Channels</h3>
                <div className="checkbox-group">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      name="emailNotifications"
                      checked={notificationSettings.emailNotifications}
                      onChange={handleNotificationChange}
                    />
                    <span>Email Notifications</span>
                  </label>
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      name="whatsappNotifications"
                      checked={notificationSettings.whatsappNotifications}
                      onChange={handleNotificationChange}
                    />
                    <span>WhatsApp Notifications</span>
                  </label>
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      name="smsNotifications"
                      checked={notificationSettings.smsNotifications}
                      onChange={handleNotificationChange}
                    />
                    <span>SMS Notifications</span>
                  </label>
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      name="pushNotifications"
                      checked={notificationSettings.pushNotifications}
                      onChange={handleNotificationChange}
                    />
                    <span>Push Notifications</span>
                  </label>
                </div>
              </div>

              <div className="settings-section">
                <h3>Alerts</h3>
                <div className="checkbox-group">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      name="newBookingAlert"
                      checked={notificationSettings.newBookingAlert}
                      onChange={handleNotificationChange}
                    />
                    <span>New Booking Alert</span>
                  </label>
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      name="campaignCompletionAlert"
                      checked={notificationSettings.campaignCompletionAlert}
                      onChange={handleNotificationChange}
                    />
                    <span>Campaign Completion Alert</span>
                  </label>
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      name="paymentReceivedAlert"
                      checked={notificationSettings.paymentReceivedAlert}
                      onChange={handleNotificationChange}
                    />
                    <span>Payment Received Alert</span>
                  </label>
                </div>
              </div>

              <div className="settings-section">
                <h3>Reports</h3>
                <div className="form-group">
                  <label>Email Digest</label>
                  <select 
                    name="emailDigest" 
                    value={notificationSettings.emailDigest}
                    onChange={handleNotificationChange}
                  >
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                    <option value="never">Never</option>
                  </select>
                </div>
                <div className="checkbox-group">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      name="dailySummary"
                      checked={notificationSettings.dailySummary}
                      onChange={handleNotificationChange}
                    />
                    <span>Daily Summary Report</span>
                  </label>
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      name="weeklyReport"
                      checked={notificationSettings.weeklyReport}
                      onChange={handleNotificationChange}
                    />
                    <span>Weekly Report</span>
                  </label>
                </div>
              </div>

              <div className="settings-section">
                <h3>Recipients</h3>
                <div className="checkbox-group">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      name="notifyAdmins"
                      checked={notificationSettings.notifyAdmins}
                      onChange={handleNotificationChange}
                    />
                    <span>Notify Administrators</span>
                  </label>
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      name="notifyManagers"
                      checked={notificationSettings.notifyManagers}
                      onChange={handleNotificationChange}
                    />
                    <span>Notify Managers</span>
                  </label>
                </div>
              </div>
            </motion.div>
          )}

          {/* Social Media Settings */}
          {activeTab === 'social' && (
            <motion.div
              key="social"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="settings-form"
            >
              <h2>Social Media Links</h2>

              <div className="form-group">
                <label><FaFacebook /> Facebook</label>
                <input
                  type="url"
                  name="facebook"
                  value={socialSettings.facebook}
                  onChange={handleSocialChange}
                  placeholder="https://facebook.com/yourpage"
                />
              </div>

              <div className="form-group">
                <label><FaInstagram /> Instagram</label>
                <input
                  type="url"
                  name="instagram"
                  value={socialSettings.instagram}
                  onChange={handleSocialChange}
                  placeholder="https://instagram.com/yourpage"
                />
              </div>

              <div className="form-group">
                <label><FaTwitter /> Twitter</label>
                <input
                  type="url"
                  name="twitter"
                  value={socialSettings.twitter}
                  onChange={handleSocialChange}
                  placeholder="https://twitter.com/yourpage"
                />
              </div>

              <div className="form-group">
                <label><FaLinkedin /> LinkedIn</label>
                <input
                  type="url"
                  name="linkedin"
                  value={socialSettings.linkedin}
                  onChange={handleSocialChange}
                  placeholder="https://linkedin.com/company/yourpage"
                />
              </div>

              <div className="form-group">
                <label><FaYoutube /> YouTube</label>
                <input
                  type="url"
                  name="youtube"
                  value={socialSettings.youtube}
                  onChange={handleSocialChange}
                  placeholder="https://youtube.com/@yourchannel"
                />
              </div>

              <div className="form-group">
                <label><FaWhatsapp /> WhatsApp Number</label>
                <input
                  type="text"
                  name="whatsapp"
                  value={socialSettings.whatsapp}
                  onChange={handleSocialChange}
                  placeholder="+919876543210"
                />
              </div>
            </motion.div>
          )}

          {/* Security Settings */}
          {activeTab === 'security' && (
            <motion.div
              key="security"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="settings-form"
            >
              <h2>Security Settings</h2>

              <div className="checkbox-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    name="twoFactorAuth"
                    checked={securitySettings.twoFactorAuth}
                    onChange={handleSecurityChange}
                  />
                  <span>Enable Two-Factor Authentication</span>
                </label>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    name="loginAlerts"
                    checked={securitySettings.loginAlerts}
                    onChange={handleSecurityChange}
                  />
                  <span>Login Alerts via Email</span>
                </label>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Session Timeout (minutes)</label>
                  <input
                    type="number"
                    name="sessionTimeout"
                    value={securitySettings.sessionTimeout}
                    onChange={handleSecurityChange}
                    min="5"
                    max="480"
                  />
                </div>
                <div className="form-group">
                  <label>Password Expiry (days)</label>
                  <input
                    type="number"
                    name="passwordExpiry"
                    value={securitySettings.passwordExpiry}
                    onChange={handleSecurityChange}
                    min="0"
                    max="365"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Max Login Attempts</label>
                  <input
                    type="number"
                    name="loginAttempts"
                    value={securitySettings.loginAttempts}
                    onChange={handleSecurityChange}
                    min="3"
                    max="10"
                  />
                </div>
                <div className="form-group">
                  <label>IP Whitelist (comma separated)</label>
                  <input
                    type="text"
                    value={securitySettings.ipWhitelist?.join(', ') || ''}
                    onChange={(e) => setSecuritySettings(prev => ({
                      ...prev,
                      ipWhitelist: e.target.value.split(',').map(ip => ip.trim()).filter(ip => ip)
                    }))}
                    placeholder="192.168.1.1, 10.0.0.1"
                  />
                </div>
              </div>

              <div className="checkbox-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    name="allowMultipleSessions"
                    checked={securitySettings.allowMultipleSessions}
                    onChange={handleSecurityChange}
                  />
                  <span>Allow Multiple Sessions</span>
                </label>
              </div>
            </motion.div>
          )}

          {/* Appearance Settings */}
          {activeTab === 'appearance' && (
            <motion.div
              key="appearance"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="settings-form"
            >
              <h2>Appearance Settings</h2>

              <div className="form-group">
                <label>Theme</label>
                <select name="theme" value={appearanceSettings.theme} onChange={handleAppearanceChange}>
                  <option value="light">Light</option>
                  <option value="dark">Dark</option>
                  <option value="auto">Auto (System)</option>
                </select>
              </div>

              <div className="form-group">
                <label>Font Size</label>
                <select name="fontSize" value={appearanceSettings.fontSize} onChange={handleAppearanceChange}>
                  <option value="small">Small</option>
                  <option value="medium">Medium</option>
                  <option value="large">Large</option>
                </select>
              </div>

              <div className="form-group">
                <label>Primary Color</label>
                <div className="color-picker">
                  <input
                    type="color"
                    name="primaryColor"
                    value={appearanceSettings.primaryColor}
                    onChange={handleAppearanceChange}
                  />
                  <span>{appearanceSettings.primaryColor}</span>
                </div>
              </div>

              <div className="checkbox-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    name="sidebarCollapsed"
                    checked={appearanceSettings.sidebarCollapsed}
                    onChange={handleAppearanceChange}
                  />
                  <span>Collapse Sidebar by Default</span>
                </label>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    name="compactMode"
                    checked={appearanceSettings.compactMode}
                    onChange={handleAppearanceChange}
                  />
                  <span>Compact Mode</span>
                </label>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    name="denseMode"
                    checked={appearanceSettings.denseMode}
                    onChange={handleAppearanceChange}
                  />
                  <span>Dense Mode (less padding)</span>
                </label>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    name="animationsEnabled"
                    checked={appearanceSettings.animationsEnabled}
                    onChange={handleAppearanceChange}
                  />
                  <span>Enable Animations</span>
                </label>
              </div>
            </motion.div>
          )}

          {/* Payment Settings */}
          {activeTab === 'payment' && (
            <motion.div
              key="payment"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="settings-form"
            >
              <h2>Payment Settings</h2>

              <div className="form-row">
                <div className="form-group">
                  <label>Currency</label>
                  <select name="currency" value={paymentSettings.currency} onChange={handlePaymentChange}>
                    <option value="INR">Indian Rupee (₹)</option>
                    <option value="USD">US Dollar ($)</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Tax Rate (%)</label>
                  <input
                    type="number"
                    name="taxRate"
                    value={paymentSettings.taxRate}
                    onChange={handlePaymentChange}
                    min="0"
                    max="100"
                    step="0.1"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Payment Terms</label>
                  <input
                    type="text"
                    name="paymentTerms"
                    value={paymentSettings.paymentTerms}
                    onChange={handlePaymentChange}
                    placeholder="30 days"
                  />
                </div>
                <div className="form-group">
                  <label>Deposit Required (%)</label>
                  <input
                    type="number"
                    name="depositRequired"
                    value={paymentSettings.depositRequired}
                    onChange={handlePaymentChange}
                    min="0"
                    max="100"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>UPI ID</label>
                <input
                  type="text"
                  name="upiId"
                  value={paymentSettings.upiId}
                  onChange={handlePaymentChange}
                  placeholder="business@okhdfcbank"
                />
              </div>

              <div className="settings-section">
                <h3>Bank Details</h3>
                <div className="form-group">
                  <label>Account Name</label>
                  <input
                    type="text"
                    name="bankDetails.accountName"
                    value={paymentSettings.bankDetails.accountName}
                    onChange={handlePaymentChange}
                  />
                </div>
                <div className="form-group">
                  <label>Account Number</label>
                  <input
                    type="text"
                    name="bankDetails.accountNumber"
                    value={paymentSettings.bankDetails.accountNumber}
                    onChange={handlePaymentChange}
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Bank Name</label>
                    <input
                      type="text"
                      name="bankDetails.bankName"
                      value={paymentSettings.bankDetails.bankName}
                      onChange={handlePaymentChange}
                    />
                  </div>
                  <div className="form-group">
                    <label>IFSC Code</label>
                    <input
                      type="text"
                      name="bankDetails.ifscCode"
                      value={paymentSettings.bankDetails.ifscCode}
                      onChange={handlePaymentChange}
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Backup Settings */}
          {activeTab === 'backup' && (
            <motion.div
              key="backup"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="settings-form"
            >
              <h2>Backup Settings</h2>

              <div className="backup-info">
                <div className="info-item">
                  <span className="label">Last Backup:</span>
                  <span className="value">
                    {backupSettings.lastBackup 
                      ? new Date(backupSettings.lastBackup).toLocaleString() 
                      : 'Never'}
                  </span>
                </div>
                <div className="info-item">
                  <span className="label">Backup Size:</span>
                  <span className="value">{backupSettings.backupSize || '0 MB'}</span>
                </div>
                <div className="info-item">
                  <span className="label">Backup Location:</span>
                  <span className="value">{backupSettings.backupLocation}</span>
                </div>
              </div>

              <div className="checkbox-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    name="autoBackup"
                    checked={backupSettings.autoBackup}
                    onChange={(e) => setBackupSettings(prev => ({ ...prev, autoBackup: e.target.checked }))}
                  />
                  <span>Enable Automatic Backup</span>
                </label>
              </div>

              {backupSettings.autoBackup && (
                <>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Backup Frequency</label>
                      <select 
                        name="backupFrequency" 
                        value={backupSettings.backupFrequency}
                        onChange={(e) => setBackupSettings(prev => ({ ...prev, backupFrequency: e.target.value }))}
                      >
                        <option value="hourly">Hourly</option>
                        <option value="daily">Daily</option>
                        <option value="weekly">Weekly</option>
                        <option value="monthly">Monthly</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Backup Time</label>
                      <input
                        type="time"
                        name="backupTime"
                        value={backupSettings.backupTime}
                        onChange={(e) => setBackupSettings(prev => ({ ...prev, backupTime: e.target.value }))}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Keep Backups (days)</label>
                    <input
                      type="number"
                      name="keepBackups"
                      value={backupSettings.keepBackups}
                      onChange={(e) => setBackupSettings(prev => ({ ...prev, keepBackups: parseInt(e.target.value) }))}
                      min="1"
                      max="365"
                    />
                  </div>

                  <div className="form-group">
                    <label>Backup Location</label>
                    <select 
                      name="backupLocation" 
                      value={backupSettings.backupLocation}
                      onChange={(e) => setBackupSettings(prev => ({ ...prev, backupLocation: e.target.value }))}
                    >
                      <option value="local">Local Server</option>
                      <option value="aws">AWS S3</option>
                      <option value="google">Google Cloud</option>
                      <option value="ftp">FTP Server</option>
                    </select>
                  </div>
                </>
              )}

              <div className="backup-actions">
                <button className="backup-btn" onClick={() => handleBackup('create')}>
                  <FaCloudUploadAlt /> Create Backup Now
                </button>
                <button className="restore-btn" onClick={() => handleBackup('restore')}>
                  <FaDownload /> Restore from Backup
                </button>
                <button className="clear-cache-btn" onClick={handleClearCache}>
                  <FaTrash /> Clear Cache
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="modal-overlay" onClick={() => setShowConfirmModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <FaExclamationTriangle className="warning-icon" />
              <h3>{confirmAction?.title}</h3>
            </div>
            <p>{confirmAction?.message}</p>
            <div className="modal-actions">
              <button className="cancel-btn" onClick={() => setShowConfirmModal(false)}>
                Cancel
              </button>
              <button className="confirm-btn" onClick={confirmAction?.action}>
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default AdminSettings;