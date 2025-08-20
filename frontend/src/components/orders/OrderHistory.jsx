import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import Layout from "../common/Layout";
import Loading from "../common/Loading";
import api from "../../services/api";
import "../../styles/orders.css";

const OrderHistory = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { user } = useAuth();
  const location = useLocation();

  // Get success message from navigation state
  const successMessage = location.state?.message;

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        setError("");
        const response = await api.get("/orders/my-orders");
        console.log('Orders API response:', response.data);
        setOrders(response.data.orders || []);
      } catch (err) {
        setError(err.response?.data?.error || "Failed to fetch orders");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "pending":
        return "status-pending";
      case "processing":
        return "status-processing";
      case "shipped":
        return "status-shipped";
      case "delivered":
        return "status-delivered";
      case "cancelled":
        return "status-cancelled";
      default:
        return "status-pending";
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <Layout>
        <Loading message="Loading your orders..." />
      </Layout>
    );
  }

  return (
    // <Layout>
    <div className="orders-page">
      <div className="container">
        <div className="orders-header">
          <h1>My Orders</h1>
          <p>Track and manage your order history</p>
        </div>

        {successMessage && (
          <div className="success-message">
            <span className="success-icon">✅</span>
            {successMessage}
          </div>
        )}

        {error && (
          <div className="error-message">
            <span className="error-icon">⚠️</span>
            {error}
          </div>
        )}

        {!loading && !error && orders.length === 0 ? (
          <div className="no-orders">
            <div className="no-orders-content">
              <span className="no-orders-icon">📦</span>
              <h3>No orders yet</h3>
              <p>
                You haven't placed any orders yet. Start shopping to see your
                orders here!
              </p>
              <button
                onClick={() => (window.location.href = "/products")}
                className="btn btn-primary"
              >
                Browse Products
              </button>
            </div>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map((order) => (
              <div key={order._id} className="order-card">
                <div className="order-header">
                  <div className="order-info">
                    <h3>Order #{order._id.slice(-8).toUpperCase()}</h3>
                    <p className="order-date">
                      Placed on {formatDate(order.createdAt)}
                    </p>
                  </div>
                  <div className="order-status">
                    <span
                      className={`status-badge ${getStatusColor(order.status)}`}
                    >
                      {order.status?.charAt(0).toUpperCase() +
                        order.status?.slice(1)}
                    </span>
                  </div>
                </div>

                <div className="order-items">
                  {order.items?.map((item, index) => (
                    <div key={index} className="order-item">
                      <div className="item-image">
                        {item.product?.images &&
                        item.product.images.length > 0 ? (
                          <img
                            src={item.product.images[0]}
                            alt={item.product?.title || "Product"}
                          />
                        ) : (
                          <div className="placeholder-image">📦</div>
                        )}
                      </div>

                      <div className="item-details">
                        <h4>{item.product?.title || "Product"}</h4>
                        <p>Quantity: {item.quantity}</p>
                        <p className="item-price">
                          ${((item.unitPrice || 0) * item.quantity).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="order-summary">
                  <div className="shipping-info">
                    <h4>Shipping Address</h4>
                    <p>
                      {order.shippingAddress?.street}
                      <br />
                      {order.shippingAddress?.city},{" "}
                      {order.shippingAddress?.state}{" "}
                      {order.shippingAddress?.zipCode}
                      <br />
                      {order.shippingAddress?.country}
                    </p>
                  </div>

                  <div className="order-total">
                    <h4>Order Total</h4>
                    <p className="total-amount">
                      ${(order.totalAmount || 0).toFixed(2)}
                    </p>
                  </div>
                </div>

                <div className="order-actions">
                  {order.status === "pending" && (
                    <button className="btn btn-secondary btn-small">
                      Cancel Order
                    </button>
                  )}
                  <button className="btn btn-primary btn-small">
                    View Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
    // </Layout>
  );
};

export default OrderHistory;
