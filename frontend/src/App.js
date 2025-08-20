import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { ErrorBoundary } from "react-error-boundary";

// Components
import Login from "./components/auth/Login";
import Register from "./components/auth/Register";
import Dashboard from "./components/Dashboard";
import ProductCatalog from "./components/products/ProductCatalog";
import ProductDetails from "./components/products/ProductDetails";
import ShoppingCart from "./components/cart/ShoppingCart";
import Checkout from "./components/checkout/Checkout";
import OrderHistory from "./components/orders/OrderHistory";
import Profile from "./components/profile/Profile";
import AdminPanel from "./components/admin/AdminPanel";
import PrivateRoute from "./components/auth/PrivateRoute";
import ErrorFallback from "./components/common/ErrorFallback";

// Hooks and Context
import { AuthProvider } from "./hooks/useAuth";
import { CartProvider } from "./hooks/useCart";

// Styles
import "bootstrap/dist/css/bootstrap.min.css";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./App.css";
import Layout from "./components/common/Layout";

function App() {
  return (
    <ErrorBoundary FallbackComponent={ErrorFallback}>
      <Router>
        <AuthProvider>
          <CartProvider>
            <div className="App d-flex flex-column min-vh-100">
              <Layout>
                <Routes>
                  {/* Public Routes */}
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="/" element={<ProductCatalog />} />
                  <Route path="/products" element={<ProductCatalog />} />
                  <Route path="/product/:id" element={<ProductDetails />} />

                  {/* Protected Routes */}
                  <Route
                    path="/cart"
                    element={
                      <PrivateRoute>
                        <ShoppingCart />
                      </PrivateRoute>
                    }
                  />

                  <Route
                    path="/checkout"
                    element={
                      <PrivateRoute>
                        <Checkout />
                      </PrivateRoute>
                    }
                  />

                  <Route
                    path="/orders"
                    element={
                      <PrivateRoute>
                        <OrderHistory />
                      </PrivateRoute>
                    }
                  />

                  <Route
                    path="/profile"
                    element={
                      <PrivateRoute>
                        <Profile />
                      </PrivateRoute>
                    }
                  />

                  {/* Admin Routes */}
                  <Route
                    path="/dashboard"
                    element={
                      <PrivateRoute requiredRole="admin">
                        <Dashboard />
                      </PrivateRoute>
                    }
                  />

                  <Route
                    path="/admin"
                    element={
                      <PrivateRoute requiredRole="admin">
                        <AdminPanel />
                      </PrivateRoute>
                    }
                  />

                  {/* Fallback Route */}
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Layout>
              <ToastContainer
                position="top-right"
                autoClose={3000}
                hideProgressBar={false}
                newestOnTop
                closeOnClick
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
                toastStyle={{ color: "white" }}
              />
            </div>
          </CartProvider>
        </AuthProvider>
      </Router>
    </ErrorBoundary>
  );
}

export default App;
