import React from "react";
import { useAuth } from "../../hooks/useAuth";
import Layout from "../common/Layout";
import { Link } from "react-router-dom";
import "../../styles/admin.css";

const AdminPanel = () => {
  const { user } = useAuth();

  // Check if user is admin
  if (!user || user.role !== "admin") {
    return (
      <Layout>
        <div className="access-denied">
          <div className="access-denied-content">
            <h2>🔒 Access Restricted</h2>
            <p>This admin panel is only available to administrators.</p>
            <p>Please contact your system administrator for access.</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <div className="admin-panel">
      <div className="container">
        <div className="admin-header">
          <h1>Admin Panel</h1>
          <p>Manage your e-commerce platform</p>
        </div>

        <div className="admin-grid">
          <div className="admin-card">
            <div className="card-icon">📊</div>
            <h3>Analytics Dashboard</h3>
            <p>View detailed analytics and reports</p>
            <Link to="/dashboard" className="btn btn-primary">
              View Dashboard
            </Link>
          </div>

          <div className="admin-card">
            <div className="card-icon">📦</div>
            <h3>Product Management</h3>
            <p>Add, edit, and manage products</p>
            <button className="btn btn-primary" disabled>
              Coming Soon
            </button>
          </div>

          <div className="admin-card">
            <div className="card-icon">🛒</div>
            <h3>Order Management</h3>
            <p>View and manage customer orders</p>
            <button className="btn btn-primary" disabled>
              Coming Soon
            </button>
          </div>

          <div className="admin-card">
            <div className="card-icon">👥</div>
            <h3>User Management</h3>
            <p>Manage customer accounts and permissions</p>
            <button className="btn btn-primary" disabled>
              Coming Soon
            </button>
          </div>

          <div className="admin-card">
            <div className="card-icon">⭐</div>
            <h3>Reviews & Ratings</h3>
            <p>Moderate customer reviews and ratings</p>
            <button className="btn btn-primary" disabled>
              Coming Soon
            </button>
          </div>

          <div className="admin-card">
            <div className="card-icon">⚙️</div>
            <h3>System Settings</h3>
            <p>Configure platform settings and preferences</p>
            <button className="btn btn-primary" disabled>
              Coming Soon
            </button>
          </div>
        </div>

        <div className="admin-info">
          <div className="info-card">
            <h3>API Documentation</h3>
            <p>Access the complete API documentation with Swagger UI</p>
            <a
              href="http://localhost:3001/api-docs"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary"
            >
              View API Docs
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
