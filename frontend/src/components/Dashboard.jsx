import React, { useState, useMemo, useCallback, useEffect } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Button,
  Form,
  Spinner,
  Alert,
  Badge,
  Dropdown,
  ButtonGroup,
  Modal,
  Tab,
  Tabs,
  OverlayTrigger,
  Tooltip,
  ProgressBar,
} from "react-bootstrap";
import { useAuth } from "../hooks/useAuth";
import { toast } from "react-toastify";
import useApi from "../hooks/useApi";
import TopProducts from "./analytics/TopProducts";
import SalesByCategory from "./analytics/SalesByCategory";
import MonthlyAOV from "./analytics/MonthlyAOV";
import ProductRatings from "./analytics/ProductRatings";
import OrderForm from "./orders/OrderForm";

const Dashboard = () => {
  const { user, logout } = useAuth();
  const [dateFilter, setDateFilter] = useState({
    startDate: "",
    endDate: "",
  });
  const [refreshing, setRefreshing] = useState(false);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [quickFilter, setQuickFilter] = useState("all");

  // Dashboard stats
  const {
    data: dashboardStats,
    loading: statsLoading,
    error: statsError,
    refetch: refetchStats,
  } = useApi("/analytics/dashboard-stats");

  // Quick date filters
  const quickFilters = {
    all: { label: "All Time", startDate: "", endDate: "" },
    today: {
      label: "Today",
      startDate: new Date().toISOString().split("T")[0],
      endDate: new Date().toISOString().split("T"),
    },
    week: {
      label: "7 Days",
      startDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        .toISOString()
        .split("T")[0],
      endDate: new Date().toISOString().split("T"),
    },
    month: {
      label: "30 Days",
      startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
        .toISOString()
        .split("T")[0],
      endDate: new Date().toISOString().split("T"),
    },
  };

  // Memoized date filter for API calls
  const dateParams = useMemo(() => {
    const params = new URLSearchParams();
    if (dateFilter.startDate) params.append("startDate", dateFilter.startDate);
    if (dateFilter.endDate) params.append("endDate", dateFilter.endDate);
    return params.toString();
  }, [dateFilter]);

  const handleDateFilterChange = useCallback((e) => {
    setDateFilter((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
    setQuickFilter("custom");
  }, []);

  const handleQuickFilter = useCallback(
    (filterKey) => {
      const filter = quickFilters[filterKey];
      setDateFilter({
        startDate: filter.startDate,
        endDate: filter.endDate,
      });
      setQuickFilter(filterKey);
    },
    [quickFilters]
  );

  const clearDateFilter = useCallback(() => {
    setDateFilter({ startDate: "", endDate: "" });
    setQuickFilter("all");
  }, []);

  const refreshAllData = useCallback(async () => {
    setRefreshing(true);
    try {
      await refetchStats();
      window.dispatchEvent(new CustomEvent("refreshAnalytics"));
      toast.success("Dashboard refreshed!", {
        position: "top-right",
        autoClose: 2000,
      });
    } catch (error) {
      toast.error("Failed to refresh data", {
        position: "top-right",
        autoClose: 3000,
      });
    } finally {
      setRefreshing(false);
    }
  }, [refetchStats]);

  const exportData = useCallback((format) => {
    toast.info(`Exporting ${format.toUpperCase()}...`, {
      position: "top-right",
      autoClose: 2000,
    });
  }, []);

  // Statistics cards configuration
  const statsCards = [
    {
      title: "Users",
      value: dashboardStats?.totalUsers || 0,
      icon: "bi-people",
      color: "info",
      trend: dashboardStats?.usersTrend || 0,
    },
    {
      title: "Products",
      value: dashboardStats?.totalProducts || 0,
      icon: "bi-box",
      color: "success",
      trend: dashboardStats?.productsTrend || 0,
    },
    {
      title: "Orders",
      value: dashboardStats?.totalOrders || 0,
      icon: "bi-cart3",
      color: "warning",
      trend: dashboardStats?.ordersTrend || 0,
    },
    {
      title: "Revenue",
      value: dashboardStats?.totalRevenue || 0,
      icon: "bi-currency-dollar",
      color: "danger",
      trend: dashboardStats?.revenueTrend || 0,
      prefix: "$",
    },
  ];

  if (!user || user.role !== "admin") {
    return (
      <Container className="py-5">
        <Row className="justify-content-center">
          <Col md={6}>
            <Card className="shadow border-0">
              <Card.Body className="text-center py-4">
                <i className="bi bi-shield-x display-4 text-danger mb-3"></i>
                <h4 className="text-danger mb-3">Access Restricted</h4>
                <p className="text-muted mb-3">
                  Administrator access required for this dashboard.
                </p>
                <Button
                  variant="outline-primary"
                  onClick={() => window.history.back()}
                >
                  <i className="bi bi-arrow-left me-2"></i>
                  Go Back
                </Button>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    );
  }

  return (
    <Container fluid className="py-3">
      {/* Compact Header */}
      <Row className="mb-3">
        <Col>
          <Card className="bg-primary text-white border-0 shadow-sm">
            <Card.Body className="py-3">
              <Row className="align-items-center">
                <Col>
                  <h4 className="mb-1">
                    <i className="bi bi-graph-up me-2"></i>
                    Analytics Dashboard
                  </h4>
                  <div className="d-flex align-items-center">
                    <small className="opacity-75 me-3">
                      Welcome, <strong>{user.firstName}</strong>
                    </small>
                    <Badge bg="light" text="dark" size="sm">
                      Admin
                    </Badge>
                  </div>
                </Col>
                <Col xs="auto">
                  <ButtonGroup size="sm">
                    <Button
                      variant="light"
                      onClick={refreshAllData}
                      disabled={refreshing}
                    >
                      {refreshing ? (
                        <Spinner
                          animation="border"
                          size="sm"
                          className="me-1"
                        />
                      ) : (
                        <i className="bi bi-arrow-clockwise me-1"></i>
                      )}
                      Refresh
                    </Button>

                    <Dropdown>
                      <Dropdown.Toggle variant="outline-light" size="sm">
                        <i className="bi bi-download"></i>
                      </Dropdown.Toggle>
                      <Dropdown.Menu>
                        <Dropdown.Item onClick={() => exportData("csv")}>
                          <i className="bi bi-file-csv me-2"></i>CSV
                        </Dropdown.Item>
                        <Dropdown.Item onClick={() => exportData("pdf")}>
                          <i className="bi bi-file-pdf me-2"></i>PDF
                        </Dropdown.Item>
                      </Dropdown.Menu>
                    </Dropdown>
                  </ButtonGroup>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Compact Date Filter */}
      <Row className="mb-3">
        <Col>
          <Card className="border-0 shadow-sm">
            <Card.Body className="py-2">
              <Row className="align-items-center">
                <Col md={6}>
                  <div className="d-flex align-items-center">
                    <small className="text-muted me-2">Quick Filter:</small>
                    <ButtonGroup size="sm">
                      {Object.entries(quickFilters).map(([key, filter]) => (
                        <Button
                          key={key}
                          variant={
                            quickFilter === key
                              ? "primary"
                              : "outline-secondary"
                          }
                          onClick={() => handleQuickFilter(key)}
                        >
                          {filter.label}
                        </Button>
                      ))}
                    </ButtonGroup>
                  </div>
                </Col>
                <Col md={6}>
                  <Row className="g-2">
                    <Col>
                      <Form.Control
                        type="date"
                        name="startDate"
                        value={dateFilter.startDate}
                        onChange={handleDateFilterChange}
                        size="sm"
                        placeholder="From"
                      />
                    </Col>
                    <Col>
                      <Form.Control
                        type="date"
                        name="endDate"
                        value={dateFilter.endDate}
                        onChange={handleDateFilterChange}
                        min={dateFilter.startDate}
                        size="sm"
                        placeholder="To"
                      />
                    </Col>
                    <Col xs="auto">
                      <Button
                        variant="outline-secondary"
                        onClick={clearDateFilter}
                        disabled={!dateFilter.startDate && !dateFilter.endDate}
                        size="sm"
                      >
                        <i className="bi bi-x"></i>
                      </Button>
                    </Col>
                  </Row>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Statistics Cards - More Compact */}
      {statsLoading ? (
        <Row className="mb-3">
          <Col>
            <Card className="border-0 shadow-sm">
              <Card.Body className="text-center py-4">
                <Spinner animation="border" className="mb-2" />
                <p className="text-muted mb-0">Loading statistics...</p>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      ) : (
        <Row className="g-3 mb-3">
          {statsCards.map((stat, index) => (
            <Col md={6} lg={3} key={index}>
              <Card
                className={`border-0 shadow-sm bg-${stat.color} text-white`}
              >
                <Card.Body className="py-3">
                  <div className="d-flex align-items-center">
                    <div className="me-3">
                      <i className={`bi ${stat.icon} fs-2`}></i>
                    </div>
                    <div className="flex-grow-1">
                      <h6 className="text-white-50 mb-1 small">{stat.title}</h6>
                      <h4 className="mb-0">
                        {stat.prefix}
                        {stat.value.toLocaleString()}
                      </h4>
                      {stat.trend !== undefined && (
                        <small className="d-flex align-items-center opacity-75">
                          <i
                            className={`bi bi-arrow-${
                              stat.trend >= 0 ? "up" : "down"
                            } me-1`}
                          ></i>
                          {Math.abs(stat.trend)}%
                        </small>
                      )}
                    </div>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}

      {/* Compact Tabs */}
      <Tabs
        activeKey={activeTab}
        onSelect={(tab) => setActiveTab(tab)}
        className="mb-3"
        variant="pills"
      >
        <Tab eventKey="analytics" title="Analytics Charts">
          <Row className="g-3">
            <Col lg={6}>
              <Card className="border-0 shadow-sm">
                <Card.Header className="bg-white border-0 py-2">
                  <h6 className="mb-0 text-primary">
                    <i className="bi bi-trophy me-2"></i>Top Products
                  </h6>
                </Card.Header>
                <Card.Body className="py-3">
                  <TopProducts dateParams={dateParams} />
                </Card.Body>
              </Card>
            </Col>

            <Col lg={6}>
              <Card className="border-0 shadow-sm">
                <Card.Header className="bg-white border-0 py-2">
                  <h6 className="mb-0 text-success">
                    <i className="bi bi-pie-chart me-2"></i>Sales by Category
                  </h6>
                </Card.Header>
                <Card.Body className="py-3">
                  <SalesByCategory dateParams={dateParams} />
                </Card.Body>
              </Card>
            </Col>

            <Col lg={6}>
              <Card className="border-0 shadow-sm">
                <Card.Header className="bg-white border-0 py-2">
                  <h6 className="mb-0 text-info">
                    <i className="bi bi-graph-up me-2"></i>Monthly AOV
                  </h6>
                </Card.Header>
                <Card.Body className="py-3">
                  <MonthlyAOV />
                </Card.Body>
              </Card>
            </Col>

            <Col lg={6}>
              <Card className="border-0 shadow-sm">
                <Card.Header className="bg-white border-0 py-2">
                  <h6 className="mb-0 text-warning">
                    <i className="bi bi-star me-2"></i>Product Ratings
                  </h6>
                </Card.Header>
                <Card.Body className="py-3">
                  <ProductRatings />
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Tab>

        <Tab eventKey="orders" title="Order Management">
          <Card className="border-0 shadow-sm">
            <Card.Header className="bg-white border-0 py-2">
              <div className="d-flex align-items-center justify-content-between">
                <h6 className="mb-0 text-primary">
                  <i className="bi bi-bag-plus me-2"></i>Create New Order
                </h6>
                <Button
                  variant="primary"
                  onClick={() => setShowOrderModal(true)}
                  size="sm"
                >
                  <i className="bi bi-plus-lg me-1"></i>Quick Order
                </Button>
              </div>
            </Card.Header>
            <Card.Body className="py-3">
              <OrderForm />
            </Card.Body>
          </Card>
        </Tab>
      </Tabs>

      {/* Compact Order Modal */}
      <Modal
        show={showOrderModal}
        onHide={() => setShowOrderModal(false)}
        size="lg"
        centered
      >
        <Modal.Header closeButton className="py-2">
          <Modal.Title className="h6">
            <i className="bi bi-bag-plus me-2"></i>Quick Order
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="py-3">
          <OrderForm onSuccess={() => setShowOrderModal(false)} />
        </Modal.Body>
      </Modal>
    </Container>
  );
};

export default Dashboard;
