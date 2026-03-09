import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';
import {
  FaPlus,
  FaSearch,
  FaFilter,
  FaEdit,
  FaTrash,
  FaEye,
  FaDownload,
  FaUser,
  FaUserShield,
  FaUserTie,
  FaUserClock,
  FaCheckCircle,
  FaExclamationCircle,
  FaTimes,
  FaSave,
  FaKey,
  FaLock,
  FaEnvelope,
  FaPhone,
  FaIdCard,
  FaCalendarAlt,
  FaToggleOn,
  FaToggleOff,
  FaUserCog
} from 'react-icons/fa';
import api from '../../services/api';
import '../admincss/Users.css';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showPermissionsModal, setShowPermissionsModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'staff',
    phone: '',
    isActive: true,
    permissions: []
  });

  const availablePermissions = [
    { id: 'manage_bookings', label: 'Manage Bookings', description: 'Create, edit, delete bookings' },
    { id: 'manage_users', label: 'Manage Users', description: 'Add, edit, delete users' },
    { id: 'manage_services', label: 'Manage Services', description: 'Update service offerings' },
    { id: 'manage_vehicles', label: 'Manage Vehicles', description: 'Add, edit, delete vehicles' },
    { id: 'manage_routes', label: 'Manage Routes', description: 'Create and modify routes' },
    { id: 'view_reports', label: 'View Reports', description: 'Access analytics and reports' },
    { id: 'manage_campaigns', label: 'Manage Campaigns', description: 'Oversee advertising campaigns' },
    { id: 'manage_payments', label: 'Manage Payments', description: 'Handle transactions and refunds' }
  ];

  // Fetch users on component mount
  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await api.get('/users');
      setUsers(response.data.users || []);
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error('Failed to fetch users');
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handlePermissionChange = (permissionId) => {
    setFormData(prev => {
      const newPermissions = prev.permissions.includes(permissionId)
        ? prev.permissions.filter(p => p !== permissionId)
        : [...prev.permissions, permissionId];
      return { ...prev, permissions: newPermissions };
    });
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      role: 'staff',
      phone: '',
      isActive: true,
      permissions: []
    });
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    
    // Validation
    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    
    if (formData.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    
    try {
      const response = await api.post('/users', formData);
      toast.success('User added successfully');
      setShowAddModal(false);
      resetForm();
      fetchUsers();
    } catch (error) {
      console.error('Error adding user:', error);
      toast.error(error.response?.data?.message || 'Failed to add user');
    }
  };

 const handleEditUser = async (e) => {
  e.preventDefault();
  
  try {
    // Check if password is being changed
    if (formData.password && formData.password.trim() !== '') {
      // Validate password match
      if (formData.password !== formData.confirmPassword) {
        toast.error('Passwords do not match');
        return;
      }
      
      if (formData.password.length < 6) {
        toast.error('Password must be at least 6 characters');
        return;
      }
      
      // If password is provided, use the password endpoint
      await api.patch(`/users/${selectedUser._id}/password`, {
        password: formData.password
      });
    }
    
    // Remove password fields from the main update data
    const { password, confirmPassword, ...userData } = formData;
    
    // Update other user data
    const response = await api.put(`/users/${selectedUser._id}`, userData);
    
    toast.success('User updated successfully');
    setShowEditModal(false);
    setSelectedUser(null);
    resetForm();
    fetchUsers();
  } catch (error) {
    console.error('Error updating user:', error);
    toast.error(error.response?.data?.message || 'Failed to update user');
  }
};

  const handleDeleteUser = async () => {
    try {
      await api.delete(`/users/${selectedUser._id}`);
      toast.success('User deleted successfully');
      setShowDeleteModal(false);
      setSelectedUser(null);
      fetchUsers();
    } catch (error) {
      console.error('Error deleting user:', error);
      toast.error(error.response?.data?.message || 'Failed to delete user');
    }
  };

  const handleToggleStatus = async (user) => {
    try {
      await api.patch(`/users/${user._id}/toggle-status`);
      toast.success(`User ${user.isActive ? 'deactivated' : 'activated'} successfully`);
      fetchUsers();
    } catch (error) {
      console.error('Error toggling user status:', error);
      toast.error('Failed to update user status');
    }
  };

  const handleUpdatePermissions = async () => {
    try {
      await api.patch(`/users/${selectedUser._id}/permissions`, {
        permissions: formData.permissions
      });
      toast.success('Permissions updated successfully');
      setShowPermissionsModal(false);
      setSelectedUser(null);
      fetchUsers();
    } catch (error) {
      console.error('Error updating permissions:', error);
      toast.error('Failed to update permissions');
    }
  };

  const openEditModal = (user) => {
    setSelectedUser(user);
    setFormData({
      name: user.name || '',
      email: user.email || '',
      password: '',
      confirmPassword: '',
      role: user.role || 'staff',
      phone: user.phone || '',
      isActive: user.isActive !== undefined ? user.isActive : true,
      permissions: user.permissions || []
    });
    setShowEditModal(true);
  };

  const openPermissionsModal = (user) => {
    setSelectedUser(user);
    setFormData({
      ...formData,
      permissions: user.permissions || []
    });
    setShowPermissionsModal(true);
  };

  const openDeleteModal = (user) => {
    setSelectedUser(user);
    setShowDeleteModal(true);
  };

  const getRoleIcon = (role) => {
    switch(role) {
      case 'admin': return <FaUserShield />;
      case 'manager': return <FaUserTie />;
      case 'staff': return <FaUser />;
      default: return <FaUser />;
    }
  };

  const getRoleBadge = (role) => {
    const roleConfig = {
      admin: { class: 'admin', label: 'Admin' },
      manager: { class: 'manager', label: 'Manager' },
      staff: { class: 'staff', label: 'Staff' }
    };
    const config = roleConfig[role] || roleConfig.staff;
    return (
      <span className={`role-badge ${config.class}`}>
        {getRoleIcon(role)} {config.label}
      </span>
    );
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = 
      (user.name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
      (user.email?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
      (user.phone?.toLowerCase() || '').includes(searchTerm.toLowerCase());
    
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    const matchesStatus = statusFilter === 'all' || 
      (statusFilter === 'active' && user.isActive) ||
      (statusFilter === 'inactive' && !user.isActive);
    
    return matchesSearch && matchesRole && matchesStatus;
  });

  const exportToCSV = () => {
    const headers = ['Name', 'Email', 'Role', 'Phone', 'Status', 'Last Login', 'Permissions'];
    const csvData = filteredUsers.map(u => [
      u.name,
      u.email,
      u.role,
      u.phone || '',
      u.isActive ? 'Active' : 'Inactive',
      u.lastLogin ? new Date(u.lastLogin).toLocaleDateString() : 'Never',
      (u.permissions || []).join('; ')
    ]);

    const csv = [headers, ...csvData].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `users_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  return (
    <motion.div 
      className="admin-page users-page"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div className="page-header">
        <div>
          <h1>Users Management</h1>
          <p>Manage system users and permissions</p>
        </div>
        <div className="header-actions">
          <button className="export-btn" onClick={exportToCSV}>
            <FaDownload /> Export CSV
          </button>
          <button className="add-btn" onClick={() => {
            resetForm();
            setShowAddModal(true);
          }}>
            <FaPlus /> Add User
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e6f0ff', color: '#2563eb' }}>
            <FaUser />
          </div>
          <div className="stat-content">
            <h3>Total Users</h3>
            <div className="stat-value">{users.length}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e6f7e6', color: '#10b981' }}>
            <FaUserShield />
          </div>
          <div className="stat-content">
            <h3>Admins</h3>
            <div className="stat-value">{users.filter(u => u.role === 'admin').length}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fff3cd', color: '#f59e0b' }}>
            <FaUserTie />
          </div>
          <div className="stat-content">
            <h3>Managers</h3>
            <div className="stat-value">{users.filter(u => u.role === 'manager').length}</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e6e6ff', color: '#8b5cf6' }}>
            <FaUserClock />
          </div>
          <div className="stat-content">
            <h3>Active Today</h3>
            <div className="stat-value">{users.filter(u => u.isActive).length}</div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-section">
        <div className="search-box">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search by name, email or phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="filter-group">
          <FaFilter className="filter-icon" />
          <select 
            value={roleFilter} 
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="all">All Roles</option>
            <option value="admin">Admin</option>
            <option value="manager">Manager</option>
            <option value="staff">Staff</option>
          </select>
        </div>

        <div className="filter-group">
          <FaFilter className="filter-icon" />
          <select 
            value={statusFilter} 
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading users...</p>
        </div>
      )}

      {/* Users Table */}
      {!loading && (
        <div className="users-table-container">
          {filteredUsers.length > 0 ? (
            <table className="users-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Contact</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Last Login</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user._id}>
                    <td>
                      <div className="user-info">
                        <div className="user-avatar">
                          {user.name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="user-name">{user.name}</div>
                          <div className="user-email">{user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="user-contact">
                        <div><FaPhone /> {user.phone || 'N/A'}</div>
                      </div>
                    </td>
                    <td>{getRoleBadge(user.role)}</td>
                    <td>
                      <span className={`status-badge ${user.isActive ? 'success' : 'secondary'}`}>
                        {user.isActive ? <FaCheckCircle /> : <FaExclamationCircle />}
                        {user.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <span className="last-login">
                        {user.lastLogin ? new Date(user.lastLogin).toLocaleDateString() : 'Never'}
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button 
                          className="action-btn permissions"
                          onClick={() => openPermissionsModal(user)}
                          title="Manage Permissions"
                        >
                          <FaUserCog />
                        </button>
                        <button 
                          className="action-btn edit"
                          onClick={() => openEditModal(user)}
                        >
                          <FaEdit />
                        </button>
                        <button 
                          className="action-btn toggle"
                          onClick={() => handleToggleStatus(user)}
                          title={user.isActive ? 'Deactivate' : 'Activate'}
                        >
                          {user.isActive ? <FaToggleOn /> : <FaToggleOff />}
                        </button>
                        <button 
                          className="action-btn delete"
                          onClick={() => openDeleteModal(user)}
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="no-results">
              <FaUser className="no-results-icon" />
              <h3>No users found</h3>
              <p>Try adjusting your search or add a new user</p>
            </div>
          )}
        </div>
      )}

      {/* Add User Modal */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-content large" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add New User</h2>
              <button className="close-btn" onClick={() => setShowAddModal(false)}>
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleAddUser} className="modal-form">
              <div className="form-section">
                <h3>Basic Information</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label>Full Name *</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="e.g., John Doe"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Email Address *</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="e.g., john@example.com"
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Phone Number</label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      placeholder="e.g., 9876543210"
                    />
                  </div>
                  <div className="form-group">
                    <label>Role *</label>
                    <select name="role" value={formData.role} onChange={handleInputChange} required>
                      <option value="staff">Staff</option>
                      <option value="manager">Manager</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3>Password</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label>Password *</label>
                    <input
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      placeholder="••••••••"
                      minLength="6"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Confirm Password *</label>
                    <input
                      type="password"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleInputChange}
                      placeholder="••••••••"
                      minLength="6"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="form-section">
                <h3>Permissions</h3>
                <div className="permissions-grid">
                  {availablePermissions.map(perm => (
                    <label key={perm.id} className="permission-checkbox">
                      <input
                        type="checkbox"
                        checked={formData.permissions.includes(perm.id)}
                        onChange={() => handlePermissionChange(perm.id)}
                      />
                      <div className="permission-info">
                        <span className="permission-label">{perm.label}</span>
                        <span className="permission-description">{perm.description}</span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div className="modal-actions">
                <button type="button" className="cancel-btn" onClick={() => setShowAddModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="submit-btn">
                  <FaSave /> Add User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {showEditModal && (
        <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
          <div className="modal-content large" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Edit User</h2>
              <button className="close-btn" onClick={() => setShowEditModal(false)}>
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleEditUser} className="modal-form">
              <div className="form-section">
                <h3>Basic Information</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label>Full Name *</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="e.g., John Doe"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Email Address *</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="e.g., john@example.com"
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Phone Number</label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      placeholder="e.g., 9876543210"
                    />
                  </div>
                  <div className="form-group">
                    <label>Role *</label>
                    <select name="role" value={formData.role} onChange={handleInputChange} required>
                      <option value="staff">Staff</option>
                      <option value="manager">Manager</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                </div>

                <div className="form-group checkbox-group">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      name="isActive"
                      checked={formData.isActive}
                      onChange={handleInputChange}
                    />
                    <span>Account Active</span>
                  </label>
                </div>
              </div>

              <div className="form-section">
                <h3>Change Password (Leave blank to keep current)</h3>
                <div className="form-row">
                  <div className="form-group">
                    <label>New Password</label>
                    <input
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      placeholder="Leave blank to keep current"
                      minLength="6"
                    />
                  </div>
                  <div className="form-group">
                    <label>Confirm New Password</label>
                    <input
                      type="password"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleInputChange}
                      placeholder="Leave blank to keep current"
                      minLength="6"
                    />
                  </div>
                </div>
              </div>

              <div className="modal-actions">
                <button type="button" className="cancel-btn" onClick={() => setShowEditModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="submit-btn">
                  <FaSave /> Update User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Permissions Modal */}
      {showPermissionsModal && (
        <div className="modal-overlay" onClick={() => setShowPermissionsModal(false)}>
          <div className="modal-content large" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Manage Permissions - {selectedUser?.name}</h2>
              <button className="close-btn" onClick={() => setShowPermissionsModal(false)}>
                <FaTimes />
              </button>
            </div>

            <div className="modal-form">
              <div className="form-section">
                <h3>Available Permissions</h3>
                <div className="permissions-grid">
                  {availablePermissions.map(perm => (
                    <label key={perm.id} className="permission-checkbox">
                      <input
                        type="checkbox"
                        checked={formData.permissions.includes(perm.id)}
                        onChange={() => handlePermissionChange(perm.id)}
                      />
                      <div className="permission-info">
                        <span className="permission-label">{perm.label}</span>
                        <span className="permission-description">{perm.description}</span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div className="modal-actions">
                <button type="button" className="cancel-btn" onClick={() => setShowPermissionsModal(false)}>
                  Cancel
                </button>
                <button type="button" className="submit-btn" onClick={handleUpdatePermissions}>
                  <FaSave /> Update Permissions
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="modal-overlay" onClick={() => setShowDeleteModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h2>Delete User</h2>
            <p>Are you sure you want to delete user <strong>{selectedUser?.name}</strong>?</p>
            <p className="warning-text">This action cannot be undone. All data associated with this user will be permanently removed.</p>
            
            <div className="modal-actions">
              <button className="cancel-btn" onClick={() => setShowDeleteModal(false)}>
                Cancel
              </button>
              <button className="delete-btn" onClick={handleDeleteUser}>
                Delete User
              </button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default AdminUsers;