import React from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Navbar,
  Nav,
  Container,
  NavDropdown,
  Badge,
  Row,
  Col,
} from "react-bootstrap";
import { useAuth } from "../../hooks/useAuth";
import { useCart } from "../../hooks/useCart";
import { toast } from "react-toastify";

const Layout = ({ children }) => {
  const { user, isAuthenticated, logout } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      toast.success("Logged out successfully!");
      navigate("/");
    } catch (error) {
      toast.error("Error logging out. Please try again.");
    }
  };

  return (
    <>
      {/* Enhanced Navbar with gradient and blur effect */}
      <Navbar
        expand="lg"
        sticky="top"
        className="custom-navbar shadow-lg py-3"
        style={{
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          backdropFilter: "blur(10px)",
          borderBottom: "1px solid rgba(255,255,255,0.1)",
        }}
      >
        <Container>
          <Navbar.Brand
            as={Link}
            to="/"
            className="fw-bold d-flex align-items-center gap-2 text-white"
            style={{ fontSize: "1.4rem" }}
          >
            <div
              className="brand-icon-wrapper p-2 rounded-3"
              style={{
                background: "rgba(255,255,255,0.15)",
                backdropFilter: "blur(10px)",
              }}
            >
              <i className="bi bi-shop fs-4"></i>
            </div>
            <span className="brand-text">E-Commerce Analytics</span>
          </Navbar.Brand>

          <Navbar.Toggle
            aria-controls="main-navbar"
            className="border-0"
            style={{ boxShadow: "none" }}
          >
            <span
              className="navbar-toggler-icon"
              style={{ filter: "invert(1)" }}
            ></span>
          </Navbar.Toggle>

          <Navbar.Collapse id="main-navbar">
            <Nav className="me-auto">
              <Nav.Link
                as={Link}
                to="/"
                className="nav-link-custom mx-1 px-3 py-2 rounded-3 text-white"
              >
                <i className="bi bi-house me-2"></i>Home
              </Nav.Link>
              <Nav.Link
                as={Link}
                to="/products"
                className="nav-link-custom mx-1 px-3 py-2 rounded-3 text-white"
              >
                <i className="bi bi-grid me-2"></i>Products
              </Nav.Link>
              {isAuthenticated && (
                <>
                  <Nav.Link
                    as={Link}
                    to="/orders"
                    className="nav-link-custom mx-1 px-3 py-2 rounded-3 text-white"
                  >
                    <i className="bi bi-receipt me-2"></i>Orders
                  </Nav.Link>
                  {user?.role === "admin" && (
                    <NavDropdown
                      title={
                        <span className="text-white">
                          <i className="bi bi-shield-lock me-2"></i>Admin
                        </span>
                      }
                      id="admin-dropdown"
                      className="mx-1"
                    >
                      <NavDropdown.Item
                        as={Link}
                        to="/dashboard"
                        className="dropdown-item-custom"
                      >
                        <i className="bi bi-graph-up me-2 text-primary"></i>
                        Dashboard
                      </NavDropdown.Item>
                      <NavDropdown.Item
                        as={Link}
                        to="/admin"
                        className="dropdown-item-custom"
                      >
                        <i className="bi bi-gear me-2 text-primary"></i>Admin
                        Panel
                      </NavDropdown.Item>
                    </NavDropdown>
                  )}
                </>
              )}
            </Nav>

            <Nav className="align-items-center">
              {isAuthenticated ? (
                <>
                  <Nav.Link
                    as={Link}
                    to="/cart"
                    className="position-relative me-3 cart-link"
                    style={{
                      background: "rgba(255,255,255,0.1)",
                      backdropFilter: "blur(10px)",
                      border: "1px solid rgba(255,255,255,0.2)",
                      borderRadius: "12px",
                      padding: "8px 16px",
                      color: "white",
                      textDecoration: "none",
                      transition: "all 0.3s ease",
                    }}
                  >
                    <i className="bi bi-cart3 me-2"></i>Cart
                    {totalItems > 0 && (
                      <Badge
                        bg="danger"
                        pill
                        className="position-absolute top-0 start-100 translate-middle animate__pulse"
                        style={{
                          fontSize: "0.75rem",
                          minWidth: "20px",
                          animation: "pulse 2s infinite",
                        }}
                      >
                        {totalItems}
                      </Badge>
                    )}
                  </Nav.Link>

                  <NavDropdown
                    title={
                      <span className="user-dropdown-title d-flex align-items-center">
                        <div className="user-avatar me-2">
                          <i className="bi bi-person-circle fs-5"></i>
                        </div>
                        {user?.firstName || user?.name || "User"}
                      </span>
                    }
                    id="user-dropdown"
                    align="end"
                    className="user-dropdown"
                  >
                    <NavDropdown.Item
                      as={Link}
                      to="/profile"
                      className="dropdown-item-custom"
                    >
                      <i className="bi bi-person me-2 text-primary"></i>Profile
                    </NavDropdown.Item>
                    <NavDropdown.Divider />
                    <NavDropdown.Item
                      onClick={handleLogout}
                      className="dropdown-item-custom text-danger"
                    >
                      <i className="bi bi-box-arrow-right me-2"></i>Logout
                    </NavDropdown.Item>
                  </NavDropdown>
                </>
              ) : (
                <div className="d-flex align-items-center gap-2">
                  <Nav.Link
                    as={Link}
                    to="/login"
                    className="btn btn-outline-light px-4 py-2 rounded-3 text-decoration-none"
                    style={{
                      border: "2px solid rgba(255,255,255,0.3)",
                      transition: "all 0.3s ease",
                    }}
                  >
                    <i className="bi bi-box-arrow-in-right me-2"></i>Login
                  </Nav.Link>
                  <Nav.Link
                    as={Link}
                    to="/register"
                    className="btn btn-light px-4 py-2 rounded-3 fw-semibold text-decoration-none"
                    style={{
                      color: "#667eea",
                      boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
                      transition: "all 0.3s ease",
                    }}
                  >
                    <i className="bi bi-person-plus me-2"></i>Sign Up
                  </Nav.Link>
                </div>
              )}
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      {/* Enhanced Main Content with improved spacing */}
      <main
        className="flex-grow-1 py-4"
        style={{
          background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)",
          minHeight: "calc(100vh - 300px)",
        }}
      >
        <Container fluid className="px-4">
          {children}
        </Container>
      </main>

      {/* Enhanced Footer with modern design */}
      <footer
        className="text-light py-5 mt-5"
        style={{
          background: "linear-gradient(135deg, #2c3e50 0%, #3498db 100%)",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "100%",
            background:
              'url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23ffffff" fill-opacity="0.03"%3E%3Ccircle cx="30" cy="30" r="2"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
            opacity: 0.3,
          }}
        ></div>

        <Container style={{ position: "relative", zIndex: 1 }}>
          <Row>
            <Col lg={4} className="mb-4">
              <div className="footer-brand mb-4">
                <h4 className="fw-bold mb-3 d-flex align-items-center">
                  <div
                    className="footer-icon-wrapper me-3 p-2 rounded-3"
                    style={{
                      background: "rgba(255,255,255,0.1)",
                      backdropFilter: "blur(10px)",
                    }}
                  >
                    <i className="bi bi-shop fs-4"></i>
                  </div>
                  E-Commerce Analytics
                </h4>
                <p className="text-light opacity-75 mb-3 lh-lg">
                  Transform your business with powerful analytics and seamless
                  commerce solutions. Built for modern entrepreneurs who demand
                  excellence.
                </p>
                <div className="d-flex gap-3">
                  <a href="#" className="social-link">
                    <i className="bi bi-facebook"></i>
                  </a>
                  <a href="#" className="social-link">
                    <i className="bi bi-twitter"></i>
                  </a>
                  <a href="#" className="social-link">
                    <i className="bi bi-instagram"></i>
                  </a>
                  <a href="#" className="social-link">
                    <i className="bi bi-linkedin"></i>
                  </a>
                </div>
              </div>
            </Col>

            <Col lg={2} md={6} className="mb-4">
              <h6 className="fw-bold mb-4 text-uppercase tracking-wider">
                Quick Links
              </h6>
              <ul className="list-unstyled footer-links">
                <li className="mb-3">
                  <Link to="/" className="footer-link">
                    <i className="bi bi-chevron-right me-2 small"></i>Home
                  </Link>
                </li>
                <li className="mb-3">
                  <Link to="/products" className="footer-link">
                    <i className="bi bi-chevron-right me-2 small"></i>Products
                  </Link>
                </li>
                {isAuthenticated && (
                  <li className="mb-3">
                    <Link to="/orders" className="footer-link">
                      <i className="bi bi-chevron-right me-2 small"></i>Orders
                    </Link>
                  </li>
                )}
              </ul>
            </Col>

            <Col lg={2} md={6} className="mb-4">
              <h6 className="fw-bold mb-4 text-uppercase tracking-wider">
                Account
              </h6>
              <ul className="list-unstyled footer-links">
                {isAuthenticated ? (
                  <>
                    <li className="mb-3">
                      <Link to="/profile" className="footer-link">
                        <i className="bi bi-chevron-right me-2 small"></i>
                        Profile
                      </Link>
                    </li>
                    <li className="mb-3">
                      <Link to="/cart" className="footer-link">
                        <i className="bi bi-chevron-right me-2 small"></i>Cart
                      </Link>
                    </li>
                  </>
                ) : (
                  <>
                    <li className="mb-3">
                      <Link to="/login" className="footer-link">
                        <i className="bi bi-chevron-right me-2 small"></i>Login
                      </Link>
                    </li>
                    <li className="mb-3">
                      <Link to="/register" className="footer-link">
                        <i className="bi bi-chevron-right me-2 small"></i>Sign
                        Up
                      </Link>
                    </li>
                  </>
                )}
              </ul>
            </Col>

            <Col lg={4} md={12} className="mb-4">
              <h6 className="fw-bold mb-4 text-uppercase tracking-wider">
                Get In Touch
              </h6>
              <div className="contact-info">
                <div className="contact-item mb-3 d-flex align-items-center">
                  <div className="contact-icon me-3">
                    <i className="bi bi-envelope"></i>
                  </div>
                  <a
                    href="mailto:support@ecommerce-analytics.com"
                    className="footer-link"
                  >
                    support@ecommerce-analytics.com
                  </a>
                </div>
                <div className="contact-item mb-3 d-flex align-items-center">
                  <div className="contact-icon me-3">
                    <i className="bi bi-telephone"></i>
                  </div>
                  <span className="text-light opacity-75">
                    +1 (555) 123-4567
                  </span>
                </div>
                <div className="contact-item mb-3 d-flex align-items-center">
                  <div className="contact-icon me-3">
                    <i className="bi bi-geo-alt"></i>
                  </div>
                  <span className="text-light opacity-75">
                    123 Business St, City, State 12345
                  </span>
                </div>
              </div>
            </Col>
          </Row>

          <hr className="my-4 opacity-25" />

          <Row className="align-items-center">
            <Col md={6} className="mb-2 mb-md-0">
              <span className="text-light opacity-75">
                &copy; 2024-2025 E-Commerce Analytics. All rights reserved.
              </span>
            </Col>
            <Col md={6} className="text-md-end">
              <span className="text-light opacity-75 small">
                Made with <i className="bi bi-heart-fill text-danger mx-1"></i>{" "}
                for amazing businesses
              </span>
            </Col>
          </Row>
        </Container>
      </footer>

      {/* Custom Styles */}
      <style jsx>{`
        .nav-link-custom:hover {
          background: rgba(255, 255, 255, 0.15) !important;
          transform: translateY(-2px);
          transition: all 0.3s ease;
        }

        .cart-link:hover {
          background: rgba(255, 255, 255, 0.2) !important;
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15) !important;
        }

        .dropdown-item-custom {
          border-radius: 8px;
          margin: 2px 8px;
          padding: 10px 15px;
          transition: all 0.3s ease;
        }

        .dropdown-item-custom:hover {
          background: linear-gradient(
            135deg,
            #667eea 0%,
            #764ba2 100%
          ) !important;
          color: white !important;
          transform: translateX(5px);
        }

        .user-dropdown-title {
          color: white !important;
        }

        .social-link {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          background: rgba(255, 255, 255, 0.1);
          border-radius: 50%;
          color: white;
          text-decoration: none;
          transition: all 0.3s ease;
          backdrop-filter: blur(10px);
        }

        .social-link:hover {
          background: rgba(255, 255, 255, 0.2);
          transform: translateY(-3px);
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
          color: white;
        }

        .footer-link {
          color: rgba(255, 255, 255, 0.75);
          text-decoration: none;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
        }

        .footer-link:hover {
          color: white;
          transform: translateX(5px);
        }

        .contact-icon {
          width: 35px;
          height: 35px;
          background: rgba(255, 255, 255, 0.1);
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #3498db;
          backdrop-filter: blur(10px);
        }

        .tracking-wider {
          letter-spacing: 1px;
        }

        .brand-text {
          background: linear-gradient(45deg, #fff, #e3f2fd);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        @keyframes pulse {
          0% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.1);
          }
          100% {
            transform: scale(1);
          }
        }

        .btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
        }

        @media (max-width: 768px) {
          .brand-text {
            font-size: 1.1rem;
          }

          .social-link {
            width: 35px;
            height: 35px;
          }
        }
      `}</style>
    </>
  );
};

export default Layout;
