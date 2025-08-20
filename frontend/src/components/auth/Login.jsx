import React, { useState, useEffect } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Form,
  Button,
  Alert,
  Spinner,
  ButtonGroup
} from "react-bootstrap";
import { useAuth } from "../../hooks/useAuth";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { toast } from "react-toastify";

const Login = () => {
  const [credentials, setCredentials] = useState({
    email: "",
    password: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login, loading, error, clearError, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || "/dashboard";

  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  useEffect(() => {
    return () => clearError();
  }, [clearError]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCredentials((prev) => ({
      ...prev,
      [name]: value,
    }));
    clearError();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const result = await login(credentials);

    if (result.success) {
      toast.success(`Welcome back, ${result.user?.firstName || result.user?.name || 'User'}!`);
      navigate(from, { replace: true });
    } else {
      toast.error(result.error || 'Login failed. Please try again.');
    }

    setIsSubmitting(false);
  };

  const fillDemoCredentials = (role) => {    const demoCredentials = {      admin: { email: "admin@ecommerce.com", password: "admin123456" },      customer: { email: "customer1@example.com", password: "password123" },    };    setCredentials(demoCredentials[role]);  };

  if (loading) {
    return (
      <Container className="py-5">
        <Row className="justify-content-center">
          <Col md={6} lg={4}>
            <div className="text-center py-5">
              <Spinner animation="border" role="status">
                <span className="visually-hidden">Loading...</span>
              </Spinner>
              <p className="mt-2">Loading...</p>
            </div>
          </Col>
        </Row>
      </Container>
    );
  }

  return (
    <Container className="py-5">
      <Row className="justify-content-center">
        <Col md={8} lg={6} xl={5}>
          <Card className="shadow-lg border-0">
            <Card.Body className="p-5">
              <div className="text-center mb-4">
                <i className="bi bi-shop display-4 text-primary mb-3"></i>
                <h2 className="fw-bold mb-2">Welcome Back</h2>
                <p className="text-muted">Sign in to your E-Commerce Analytics account</p>
              </div>

              {error && (
                <Alert variant="danger" className="mb-4">
                  <i className="bi bi-exclamation-triangle me-2"></i>
                  {error}
                </Alert>
              )}

              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                  <Form.Label>
                    <i className="bi bi-envelope me-2"></i>
                    Email Address
                  </Form.Label>
                  <Form.Control
                    type="email"
                    name="email"
                    value={credentials.email}
                    onChange={handleChange}
                    placeholder="Enter your email"
                    required
                    disabled={isSubmitting}
                    autoComplete="email"
                    size="lg"
                  />
                </Form.Group>

                <Form.Group className="mb-4">
                  <Form.Label>
                    <i className="bi bi-lock me-2"></i>
                    Password
                  </Form.Label>
                  <Form.Control
                    type="password"
                    name="password"
                    value={credentials.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    required
                    disabled={isSubmitting}
                    autoComplete="current-password"
                    size="lg"
                  />
                </Form.Group>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="w-100 mb-4"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Spinner
                        as="span"
                        animation="border"
                        size="sm"
                        role="status"
                        aria-hidden="true"
                        className="me-2"
                      />
                      Signing In...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-box-arrow-in-right me-2"></i>
                      Sign In
                    </>
                  )}
                </Button>
              </Form>

              <div className="text-center mb-4">
                <p className="mb-0">
                  Don't have an account?{' '}
                  <Link to="/register" className="text-decoration-none fw-semibold">
                    Sign up here
                  </Link>
                </p>
              </div>

              <hr className="my-4" />

              <div className="text-center">
                <h6 className="text-muted mb-3">
                  <i className="bi bi-gear me-2"></i>
                  Demo Accounts
                </h6>
                <ButtonGroup className="w-100 mb-3">
                  <Button
                    variant="outline-success"
                    onClick={() => fillDemoCredentials("admin")}
                    disabled={isSubmitting}
                    className="d-flex align-items-center justify-content-center"
                  >
                    <i className="bi bi-person-gear me-2"></i>
                    Admin Demo
                  </Button>
                  <Button
                    variant="outline-info"
                    onClick={() => fillDemoCredentials("customer")}
                    disabled={isSubmitting}
                    className="d-flex align-items-center justify-content-center"
                  >
                    <i className="bi bi-person me-2"></i>
                    Customer Demo
                  </Button>
                </ButtonGroup>
                <p className="small text-muted mb-0">
                  <i className="bi bi-info-circle me-1"></i>
                  Click to auto-fill credentials for testing
                </p>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Login;
