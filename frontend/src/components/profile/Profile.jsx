import React, { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import Layout from '../common/Layout';
import '../../styles/profile.css';

const Profile = () => {
  const { user, logout } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || ''
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // TODO: Implement profile update API call
    console.log('Profile update:', formData);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setFormData({
      name: user?.name || '',
      email: user?.email || ''
    });
    setIsEditing(false);
  };

  return (
    <Layout>
      <div className="profile-page">
        <div className="container">
          <div className="profile-header">
            <h1>My Profile</h1>
            <p>Manage your account settings and preferences</p>
          </div>

          <div className="profile-content">
            <div className="profile-card">
              <div className="profile-avatar">
                <div className="avatar-circle">
                  <span className="avatar-text">
                    {user?.name?.charAt(0).toUpperCase() || 'U'}
                  </span>
                </div>
              </div>

              <div className="profile-info">
                {isEditing ? (
                  <form onSubmit={handleSubmit} className="profile-form">
                    <div className="form-group">
                      <label htmlFor="name">Full Name</label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="email">Email Address</label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                      />
                    </div>

                    <div className="form-actions">
                      <button type="button" onClick={handleCancel} className="btn btn-secondary">
                        Cancel
                      </button>
                      <button type="submit" className="btn btn-primary">
                        Save Changes
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="profile-display">
                    <div className="profile-field">
                      <label>Full Name</label>
                      <p>{user?.name}</p>
                    </div>

                    <div className="profile-field">
                      <label>Email Address</label>
                      <p>{user?.email}</p>
                    </div>

                    <div className="profile-field">
                      <label>Account Type</label>
                      <p>
                        <span className={`role-badge role-${user?.role}`}>
                          {user?.role?.charAt(0).toUpperCase() + user?.role?.slice(1)}
                        </span>
                      </p>
                    </div>

                    <div className="profile-field">
                      <label>Member Since</label>
                      <p>
                        {user?.createdAt ? 
                          new Date(user.createdAt).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          }) 
                          : 'N/A'
                        }
                      </p>
                    </div>

                    <div className="profile-actions">
                      <button onClick={() => setIsEditing(true)} className="btn btn-primary">
                        Edit Profile
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="profile-sections">
              <div className="section-card">
                <h3>Account Security</h3>
                <p>Manage your password and security settings</p>
                <button className="btn btn-secondary">
                  Change Password
                </button>
              </div>

              <div className="section-card">
                <h3>Order History</h3>
                <p>View your past orders and track shipments</p>
                <button 
                  onClick={() => window.location.href = '/orders'}
                  className="btn btn-secondary"
                >
                  View Orders
                </button>
              </div>

              {user?.role === 'admin' && (
                <div className="section-card">
                  <h3>Admin Dashboard</h3>
                  <p>Access admin tools and analytics</p>
                  <button 
                    onClick={() => window.location.href = '/dashboard'}
                    className="btn btn-secondary"
                  >
                    Go to Dashboard
                  </button>
                </div>
              )}

              <div className="section-card danger">
                <h3>Account Actions</h3>
                <p>Logout or permanently delete your account</p>
                <div className="danger-actions">
                  <button onClick={logout} className="btn btn-danger">
                    Logout
                  </button>
                  <button className="btn btn-danger outline">
                    Delete Account
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Profile;
