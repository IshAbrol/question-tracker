import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { adminAPI } from '../api';
import './AdminPage.css';

function AdminPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    role: 'user'
  });
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  useEffect(() => {
    // Check if user is admin
    if (!user || user.role !== 'admin') {
      navigate('/');
    } else {
      fetchUsers();
    }
  }, [user, navigate]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await adminAPI.getAllUsers();
      setUsers(response.data);
    } catch (err) {
      setError('Failed to load users. ' + (err.response?.data?.detail || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    if (!formData.username || !formData.password) {
      setFormError('Username and password are required');
      return;
    }

    if (formData.password.length < 6) {
      setFormError('Password must be at least 6 characters');
      return;
    }

    try {
      await adminAPI.createUser(formData.username, formData.password, formData.role);
      setFormSuccess(`User "${formData.username}" created successfully!`);
      setFormData({ username: '', password: '', role: 'user' });
      setShowCreateForm(false);
      fetchUsers();
    } catch (err) {
      setFormError(err.response?.data?.detail || 'Failed to create user');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleViewProgress = (user) => {
    setSelectedUser(user);
  };

  const handleDeleteUser = async (userId, username) => {
    if (window.confirm(`Are you sure you want to delete user "${username}"? This cannot be undone.`)) {
      try {
        await adminAPI.deleteUser(userId);
        setFormSuccess(`User "${username}" deleted successfully!`);
        fetchUsers();
      } catch (err) {
        setError(err.response?.data?.detail || 'Failed to delete user');
      }
    }
  };

  return (
    <div className={`admin-page ${isDark ? 'dark' : 'light'}`}>
      {/* Header */}
      <div className="admin-header">
        <div className="admin-header-left">
          <div className="logo-mini-admin">C</div>
          <div>
            <h1>Admin Dashboard</h1>
            <p className="admin-subtitle">Question Tracker</p>
          </div>
        </div>
        <div className="admin-header-right">
          <button className="theme-toggle-btn" onClick={toggleTheme} title="Toggle theme">
            {isDark ? '☀️' : '🌙'}
          </button>
          <button className="logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>

      <div className="admin-container">
        {/* Sidebar */}
        <div className="admin-sidebar">
          <div className="admin-user-info">
            <div className="admin-user-avatar">{user?.username?.charAt(0).toUpperCase()}</div>
            <div className="admin-user-details">
              <p className="admin-user-name">{user?.username}</p>
              <p className="admin-user-role">Admin</p>
            </div>
          </div>

          <div className="admin-menu">
            <button className="admin-menu-btn active">
              👥 Users Management
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="admin-content">
          {/* Error Message */}
          {error && (
            <div className="alert alert-error">
              <span>❌ {error}</span>
              <button onClick={() => setError('')} className="close-btn">×</button>
            </div>
          )}

          {/* Success Message */}
          {formSuccess && (
            <div className="alert alert-success">
              <span>✅ {formSuccess}</span>
              <button onClick={() => setFormSuccess('')} className="close-btn">×</button>
            </div>
          )}

          {/* User Selection View */}
          {selectedUser ? (
            <div className="user-detail-view">
              <button className="back-btn" onClick={() => setSelectedUser(null)}>
                ← Back to Users
              </button>

              <div className="user-detail-card">
                <div className="user-detail-header">
                  <div className="user-detail-avatar">{selectedUser.username.charAt(0).toUpperCase()}</div>
                  <div className="user-detail-info">
                    <h2>{selectedUser.username}</h2>
                    <p className="detail-role">Role: {selectedUser.role}</p>
                    <p className="detail-created">Joined: {new Date(selectedUser.created_at).toLocaleDateString()}</p>
                  </div>
                </div>

                <div className="user-progress-section">
                  <h3>Progress by Category</h3>
                  <div className="progress-list">
                    <div className="progress-item">
                      <div className="progress-label">
                        <span className="progress-name">Overall Progress</span>
                        <span className="progress-percentage">
                          {Math.round((selectedUser.total_checked / selectedUser.total_questions) * 100 || 0)}%
                        </span>
                      </div>
                      <div className="progress-bar">
                        <div
                          className="progress-fill"
                          style={{
                            width: `${(selectedUser.total_checked / selectedUser.total_questions) * 100 || 0}%`
                          }}
                        />
                      </div>
                      <span className="progress-count">
                        {selectedUser.total_checked} / {selectedUser.total_questions} questions
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* Create User Form */}
              <div className="create-user-section">
                <div className="section-header">
                  <h2>User Management</h2>
                  <button
                    className="btn btn-primary"
                    onClick={() => setShowCreateForm(!showCreateForm)}
                  >
                    {showCreateForm ? '✕ Cancel' : '+ Create User'}
                  </button>
                </div>

                {showCreateForm && (
                  <form className="create-user-form" onSubmit={handleCreateUser}>
                    {formError && (
                      <div className="form-error">
                        <span>⚠️ {formError}</span>
                      </div>
                    )}

                    <div className="form-group">
                      <label htmlFor="username">Username</label>
                      <input
                        type="text"
                        id="username"
                        placeholder="Enter username"
                        value={formData.username}
                        onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="password">Password</label>
                      <input
                        type="password"
                        id="password"
                        placeholder="Enter password (min 6 characters)"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="role">Role</label>
                      <select
                        id="role"
                        value={formData.role}
                        onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                      >
                        <option value="user">Regular User</option>
                        <option value="admin">Admin</option>
                      </select>
                    </div>

                    <button type="submit" className="btn btn-primary btn-submit">
                      Create User
                    </button>
                  </form>
                )}
              </div>

              {/* Users List */}
              <div className="users-section">
                <h3>All Users ({users.length})</h3>

                {loading ? (
                  <div className="loading">
                    <div className="spinner"></div>
                    Loading users...
                  </div>
                ) : users.length === 0 ? (
                  <div className="empty-state">
                    <p>No users found</p>
                  </div>
                ) : (
                  <div className="users-grid">
                    {users.map((u) => (
                      <div key={u.id} className="user-card">
                        <div className="user-card-header">
                          <div className="user-card-avatar">{u.username.charAt(0).toUpperCase()}</div>
                          <div className="user-card-title">
                            <h4>{u.username}</h4>
                            <span className={`user-role-badge ${u.role}`}>{u.role}</span>
                          </div>
                        </div>

                        <div className="user-card-stats">
                          <div className="stat">
                            <span className="stat-label">Progress</span>
                            <span className="stat-value">{u.completion_percentage}%</span>
                          </div>
                          <div className="stat">
                            <span className="stat-label">Completed</span>
                            <span className="stat-value">{u.total_checked}/{u.total_questions}</span>
                          </div>
                          <div className="stat">
                            <span className="stat-label">Joined</span>
                            <span className="stat-value">{new Date(u.created_at).toLocaleDateString()}</span>
                          </div>
                        </div>

                        <div className="user-card-progress">
                          <div className="progress-bar">
                            <div
                              className="progress-fill"
                              style={{ width: `${u.completion_percentage}%` }}
                            />
                          </div>
                        </div>

                        <div className="user-card-actions">
                          <button
                            className="btn btn-secondary"
                            onClick={() => handleViewProgress(u)}
                          >
                            View Details
                          </button>
                          <button
                            className="btn btn-danger"
                            onClick={() => handleDeleteUser(u.id, u.username)}
                            title="Delete user"
                          >
                            🗑️ Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="admin-footer">
        <p>Proprietary and Confidential © 2026 Crestwin. All rights reserved.</p>
      </div>
    </div>
  );
}

export default AdminPage;
