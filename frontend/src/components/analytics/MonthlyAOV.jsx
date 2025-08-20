import React, { useState, useEffect } from "react";
import useApi from "../../hooks/useApi";
import {
  Spinner,
  Alert,
  Button,
  Table,
  Card,
  Row,
  Col,
  Badge,
  Form,
  OverlayTrigger,
  Tooltip,
  ButtonGroup,
} from "react-bootstrap";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title as ChartTitle,
  Tooltip as ChartTooltip,
  Legend,
} from "chart.js";
import { Line } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ChartTitle,
  ChartTooltip,
  Legend
);

const MonthlyAOV = () => {
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [viewMode, setViewMode] = useState("chart");

  const {
    data: aovData,
    loading,
    error,
    refetch,
  } = useApi(`/analytics/monthly-aov?year=${selectedYear}`, {
    dependencies: [selectedYear],
  });

  useEffect(() => {
    const handleRefresh = () => refetch();
    window.addEventListener("refreshAnalytics", handleRefresh);
    return () => window.removeEventListener("refreshAnalytics", handleRefresh);
  }, [refetch]);

  const monthNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  const generateYearOptions = () => {
    const currentYear = new Date().getFullYear();
    const years = [];
    for (let year = currentYear - 4; year <= currentYear; year++) {
      years.push(year);
    }
    return years;
  };

  // Create complete 12-month dataset
  const completeMonthlyData = monthNames.map((month, index) => {
    const monthData = aovData?.find((item) => item.month === index + 1);
    return {
      month: month,
      averageOrderValue: monthData?.averageOrderValue || 0,
      orderCount: monthData?.orderCount || 0,
      totalRevenue: monthData?.totalRevenue || 0,
    };
  });

  // Chart styling
  const primaryColor = "#3b82f6";
  const chartData = {
    labels: monthNames,
    datasets: [
      {
        label: "Average Order Value",
        data: completeMonthlyData.map((item) => item.averageOrderValue),
        borderColor: primaryColor,
        backgroundColor: primaryColor + "20",
        borderWidth: 3,
        fill: true,
        tension: 0.4,
        pointBackgroundColor: primaryColor,
        pointBorderColor: "#fff",
        pointBorderWidth: 3,
        pointRadius: 5,
        pointHoverRadius: 8,
        pointHoverBackgroundColor: primaryColor,
        pointHoverBorderColor: "#fff",
        pointHoverBorderWidth: 3,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { intersect: false, mode: "index" },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: "#f1f5f9" },
        title: {
          display: true,
          text: "Average Order Value ($)",
          font: { weight: "bold" },
          color: "#64748b",
        },
        ticks: {
          callback: function (value) {
            return "$" + value.toFixed(0);
          },
          color: "#64748b",
        },
      },
      x: {
        grid: { display: false },
        title: {
          display: true,
          text: "Month",
          font: { weight: "bold" },
          color: "#64748b",
        },
        ticks: { color: "#64748b" },
      },
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: "rgba(0, 0, 0, 0.9)",
        titleColor: "#fff",
        bodyColor: "#fff",
        borderColor: "#e2e8f0",
        borderWidth: 1,
        callbacks: {
          label: function (context) {
            const data = completeMonthlyData[context.dataIndex];
            return [
              `AOV: $${data.averageOrderValue.toFixed(2)}`,
              `Orders: ${data.orderCount.toLocaleString()}`,
              `Revenue: $${data.totalRevenue.toLocaleString("en-US", {
                minimumFractionDigits: 2,
              })}`,
            ];
          },
        },
      },
    },
  };

  // Calculate summary stats
  const activeMonths = aovData?.filter((item) => item.orderCount > 0) || [];
  const avgAOV =
    activeMonths.length > 0
      ? activeMonths.reduce((sum, item) => sum + item.averageOrderValue, 0) /
        activeMonths.length
      : 0;
  const totalOrders =
    aovData?.reduce((sum, item) => sum + item.orderCount, 0) || 0;
  const totalRevenue =
    aovData?.reduce((sum, item) => sum + item.totalRevenue, 0) || 0;
  const highestAOV = Math.max(
    ...completeMonthlyData.map((item) => item.averageOrderValue)
  );

  if (loading) {
    return (
      <div
        className="d-flex flex-column align-items-center justify-content-center"
        style={{ minHeight: "280px" }}
      >
        <Spinner animation="border" variant="primary" className="mb-3" />
        <p className="text-muted mb-0">Loading AOV data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <Alert
        variant="danger"
        className="d-flex align-items-center justify-content-between"
      >
        <div>
          <i className="bi bi-exclamation-triangle me-2"></i>
          <strong>Error:</strong> {error}
        </div>
        <Button variant="outline-danger" size="sm" onClick={refetch}>
          <i className="bi bi-arrow-clockwise me-1"></i>
          Retry
        </Button>
      </Alert>
    );
  }

  return (
    <div>
      {/* Header with Controls */}
      <div className="d-flex align-items-center justify-content-between mb-3">
        <div className="d-flex align-items-center">
          <h6 className="mb-0 me-2">Monthly AOV</h6>
          <Badge bg="secondary" className="small">
            {selectedYear}
          </Badge>
        </div>
        <div className="d-flex align-items-center">
          <Form.Select
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
            size="sm"
            className="me-2"
            style={{ width: "85px" }}
          >
            {generateYearOptions().map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </Form.Select>

          <ButtonGroup size="sm" className="me-2">
            <Button
              variant={viewMode === "chart" ? "primary" : "outline-primary"}
              onClick={() => setViewMode("chart")}
            >
              <i className="bi bi-graph-up me-1"></i>Chart
            </Button>
            <Button
              variant={viewMode === "table" ? "primary" : "outline-primary"}
              onClick={() => setViewMode("table")}
            >
              <i className="bi bi-table me-1"></i>Table
            </Button>
          </ButtonGroup>

          <OverlayTrigger
            placement="top"
            overlay={<Tooltip>Refresh data</Tooltip>}
          >
            <Button variant="outline-secondary" size="sm" onClick={refetch}>
              <i className="bi bi-arrow-clockwise"></i>
            </Button>
          </OverlayTrigger>
        </div>
      </div>

      {!aovData || aovData.length === 0 ? (
        <div
          className="d-flex flex-column align-items-center justify-content-center text-muted"
          style={{ minHeight: "280px" }}
        >
          <i className="bi bi-calendar-x display-4 mb-3 opacity-25"></i>
          <h6 className="text-muted mb-2">No Data Available</h6>
          <p className="small mb-0">No AOV data for {selectedYear}</p>
        </div>
      ) : (
        <>
          {/* Summary Stats */}
          <Row className="g-2 mb-3">
            <Col xs={6} md={3}>
              <Card className="bg-light border-0">
                <Card.Body className="p-2 text-center">
                  <small className="text-muted">Avg AOV</small>
                  <div className="fw-bold text-primary font-monospace">
                    ${avgAOV.toFixed(2)}
                  </div>
                </Card.Body>
              </Card>
            </Col>
            <Col xs={6} md={3}>
              <Card className="bg-light border-0">
                <Card.Body className="p-2 text-center">
                  <small className="text-muted">Total Orders</small>
                  <div className="fw-bold text-success font-monospace">
                    {totalOrders.toLocaleString()}
                  </div>
                </Card.Body>
              </Card>
            </Col>
            <Col xs={6} md={3}>
              <Card className="bg-light border-0">
                <Card.Body className="p-2 text-center">
                  <small className="text-muted">Highest AOV</small>
                  <div className="fw-bold text-warning font-monospace">
                    ${highestAOV.toFixed(2)}
                  </div>
                </Card.Body>
              </Card>
            </Col>
            <Col xs={6} md={3}>
              <Card className="bg-light border-0">
                <Card.Body className="p-2 text-center">
                  <small className="text-muted">Total Revenue</small>
                  <div className="fw-bold text-info font-monospace">
                    $
                    {totalRevenue.toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                    })}
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Chart or Table View */}
          {viewMode === "chart" ? (
            <div style={{ height: "300px", position: "relative" }}>
              <Line data={chartData} options={chartOptions} />
            </div>
          ) : (
            <div style={{ maxHeight: "300px", overflowY: "auto" }}>
              <Table responsive size="sm" className="mb-0">
                <thead className="table-light sticky-top">
                  <tr>
                    <th className="border-0">Month</th>
                    <th className="border-0 text-end">AOV</th>
                    <th className="border-0 text-end">Orders</th>
                    <th className="border-0 text-end">Revenue</th>
                  </tr>
                </thead>
                <tbody>
                  {completeMonthlyData.map((item, index) => (
                    <tr
                      key={index}
                      className={item.orderCount === 0 ? "text-muted" : ""}
                    >
                      <td className="fw-medium">{item.month}</td>
                      <td className="text-end font-monospace">
                        {item.averageOrderValue > 0 ? (
                          `$${item.averageOrderValue.toFixed(2)}`
                        ) : (
                          <span className="text-muted">—</span>
                        )}
                      </td>
                      <td className="text-end font-monospace">
                        {item.orderCount > 0 ? (
                          item.orderCount.toLocaleString()
                        ) : (
                          <span className="text-muted">—</span>
                        )}
                      </td>
                      <td className="text-end font-monospace">
                        {item.totalRevenue > 0 ? (
                          `$${item.totalRevenue.toLocaleString("en-US", {
                            minimumFractionDigits: 2,
                          })}`
                        ) : (
                          <span className="text-muted">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default MonthlyAOV;
