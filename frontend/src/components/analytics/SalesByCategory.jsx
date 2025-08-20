import React, { useEffect, useState } from "react";
import {
  Spinner,
  Alert,
  Button,
  Table,
  Card,
  Row,
  Col,
  Badge,
  OverlayTrigger,
  Tooltip,
} from "react-bootstrap";
import useApi from "../../hooks/useApi";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip as ChartTooltip,
  Legend,
} from "chart.js";
import { Pie } from "react-chartjs-2";

ChartJS.register(ArcElement, ChartTooltip, Legend);

const SalesByCategory = ({ dateParams }) => {
  const [viewMode, setViewMode] = useState("chart"); // 'chart' or 'table'
  const apiUrl = `/analytics/sales-by-category?${dateParams}`;

  const {
    data: salesData,
    loading,
    error,
    refetch,
  } = useApi(apiUrl, {
    dependencies: [dateParams],
  });

  useEffect(() => {
    const handleRefresh = () => refetch();
    window.addEventListener("refreshAnalytics", handleRefresh);
    return () => window.removeEventListener("refreshAnalytics", handleRefresh);
  }, [refetch]);

  const colors = [
    "#3B82F6", // Blue
    "#10B981", // Emerald
    "#F59E0B", // Amber
    "#EF4444", // Red
    "#8B5CF6", // Violet
    "#EC4899", // Pink
    "#14B8A6", // Teal
    "#FB923C", // Orange
    "#6366F1", // Indigo
    "#84CC16", // Lime
  ];

  if (loading) {
    return (
      <div
        className="d-flex flex-column align-items-center justify-content-center"
        style={{ minHeight: "300px" }}
      >
        <Spinner animation="border" variant="primary" className="mb-3" />
        <p className="text-muted mb-0">Loading category data...</p>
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

  if (!salesData || salesData.length === 0) {
    return (
      <div
        className="d-flex flex-column align-items-center justify-content-center text-muted"
        style={{ minHeight: "300px" }}
      >
        <i className="bi bi-pie-chart display-4 mb-3 opacity-25"></i>
        <h6 className="text-muted mb-2">No Data Available</h6>
        <p className="mb-0 text-center small">
          No category data found for the selected period
        </p>
      </div>
    );
  }

  const chartData = {
    labels: salesData.map((item) => item._id),
    datasets: [
      {
        label: "Revenue by Category",
        data: salesData.map((item) => item.totalRevenue),
        backgroundColor: colors
          .slice(0, salesData.length)
          .map((color) => color + "20"),
        borderColor: colors.slice(0, salesData.length),
        borderWidth: 2,
        hoverBackgroundColor: colors
          .slice(0, salesData.length)
          .map((color) => color + "40"),
        hoverBorderWidth: 3,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          padding: 15,
          usePointStyle: true,
          font: {
            size: 12,
          },
          generateLabels: function (chart) {
            const data = chart.data;
            if (data.labels.length && data.datasets.length) {
              return data.labels.map((label, i) => {
                const item = salesData[i];
                return {
                  text: `${label} (${item.percentage}%)`,
                  fillStyle: colors[i],
                  strokeStyle: colors[i],
                  pointStyle: "circle",
                  hidden: false,
                  index: i,
                };
              });
            }
            return [];
          },
        },
      },
      tooltip: {
        backgroundColor: "rgba(0, 0, 0, 0.9)",
        titleColor: "#fff",
        bodyColor: "#fff",
        borderColor: "#ddd",
        borderWidth: 1,
        callbacks: {
          label: function (context) {
            const item = salesData[context.dataIndex];
            return [
              `Revenue: $${item.totalRevenue.toLocaleString("en-US", {
                minimumFractionDigits: 2,
              })}`,
              `Share: ${item.percentage}%`,
              `Units Sold: ${item.unitsSold.toLocaleString()}`,
              `Orders: ${item.orderCount}`,
            ];
          },
        },
      },
    },
  };

  const getTotalRevenue = () => {
    return salesData.reduce((sum, item) => sum + item.totalRevenue, 0);
  };

  const getTotalUnits = () => {
    return salesData.reduce((sum, item) => sum + item.unitsSold, 0);
  };

  return (
    <div>
      {/* Header with View Toggle */}
      <div className="d-flex align-items-center justify-content-between mb-3">
        <div className="d-flex align-items-center">
          <h6 className="mb-0 me-2">Sales by Category</h6>
          <Badge bg="secondary" className="small">
            {salesData.length} categories
          </Badge>
        </div>
        <div className="d-flex align-items-center">
          <div className="btn-group btn-group-sm me-2" role="group">
            <Button
              variant={viewMode === "chart" ? "primary" : "outline-primary"}
              onClick={() => setViewMode("chart")}
              size="sm"
            >
              <i className="bi bi-pie-chart me-1"></i>
              Chart
            </Button>
            <Button
              variant={viewMode === "table" ? "primary" : "outline-primary"}
              onClick={() => setViewMode("table")}
              size="sm"
            >
              <i className="bi bi-table me-1"></i>
              Table
            </Button>
          </div>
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

      {/* Summary Stats */}
      <Row className="g-2 mb-3">
        <Col xs={4}>
          <Card className="bg-light border-0">
            <Card.Body className="p-2 text-center">
              <div className="small text-muted">Total Revenue</div>
              <div className="fw-bold text-primary">
                $
                {getTotalRevenue().toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                })}
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col xs={4}>
          <Card className="bg-light border-0">
            <Card.Body className="p-2 text-center">
              <div className="small text-muted">Total Units</div>
              <div className="fw-bold text-success">
                {getTotalUnits().toLocaleString()}
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col xs={4}>
          <Card className="bg-light border-0">
            <Card.Body className="p-2 text-center">
              <div className="small text-muted">Categories</div>
              <div className="fw-bold text-info">{salesData.length}</div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Chart or Table View */}
      {viewMode === "chart" ? (
        <div style={{ height: "300px", position: "relative" }}>
          <Pie data={chartData} options={chartOptions} />
        </div>
      ) : (
        <div style={{ maxHeight: "350px", overflowY: "auto" }}>
          <Table responsive size="sm" className="mb-0">
            <thead className="table-light sticky-top">
              <tr>
                <th className="border-0">Category</th>
                <th className="border-0 text-end">Revenue</th>
                <th className="border-0 text-center">Share</th>
                <th className="border-0 text-end">Units</th>
                <th className="border-0 text-end">Orders</th>
              </tr>
            </thead>
            <tbody>
              {salesData.map((item, index) => (
                <tr key={index} className="align-middle">
                  <td>
                    <div className="d-flex align-items-center">
                      <div
                        className="rounded-circle me-2"
                        style={{
                          width: "12px",
                          height: "12px",
                          backgroundColor: colors[index % colors.length],
                        }}
                      ></div>
                      <span className="fw-medium">{item._id}</span>
                    </div>
                  </td>
                  <td className="text-end font-monospace">
                    $
                    {item.totalRevenue.toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                    })}
                  </td>
                  <td className="text-center">
                    <Badge
                      bg={
                        item.percentage > 20
                          ? "success"
                          : item.percentage > 10
                          ? "warning"
                          : "secondary"
                      }
                      className="small"
                    >
                      {item.percentage}%
                    </Badge>
                  </td>
                  <td className="text-end font-monospace">
                    {item.unitsSold.toLocaleString()}
                  </td>
                  <td className="text-end font-monospace">
                    {item.orderCount.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      )}
    </div>
  );
};

export default SalesByCategory;
