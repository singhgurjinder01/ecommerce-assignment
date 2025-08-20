import React, { useEffect, useState } from "react";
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
  OverlayTrigger,
  Tooltip,
} from "react-bootstrap";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title as ChartTitle,
  Tooltip as ChartTooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ChartTitle,
  ChartTooltip,
  Legend
);

const TopProducts = ({ dateParams }) => {
  const [viewMode, setViewMode] = useState("chart");
  const apiUrl = `/analytics/top-products?${dateParams}&limit=10`;
  const {
    data: topProducts,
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

  // Colors for bars
  const revenueColor = "#3b82f6";
  const unitsColor = "#10b981";

  // Chart data and options
  const chartData = {
    labels:
      topProducts?.map((product) =>
        product.title.length > 18
          ? product.title.substring(0, 18) + "…"
          : product.title
      ) || [],
    datasets: [
      {
        label: "Revenue ($)",
        data: topProducts?.map((product) => product.totalRevenue) || [],
        backgroundColor: revenueColor + "99",
        borderColor: revenueColor,
        borderWidth: 2,
        yAxisID: "y",
        barPercentage: 0.6,
        categoryPercentage: 0.8,
      },
      {
        label: "Units Sold",
        data: topProducts?.map((product) => product.unitsSold) || [],
        backgroundColor: unitsColor + "99",
        borderColor: unitsColor,
        borderWidth: 2,
        yAxisID: "y1",
        barPercentage: 0.6,
        categoryPercentage: 0.8,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: "index", intersect: false },
    maxBarThickness: 28,
    scales: {
      y: {
        type: "linear",
        display: true,
        position: "left",
        grid: { color: "#f3f4f6" },
        title: {
          display: true,
          text: "Revenue ($)",
          color: revenueColor,
          font: { weight: "bold" },
        },
        ticks: {
          color: revenueColor,
        },
      },
      y1: {
        type: "linear",
        display: true,
        position: "right",
        grid: { drawOnChartArea: false },
        title: {
          display: true,
          text: "Units Sold",
          color: unitsColor,
          font: { weight: "bold" },
        },
        ticks: {
          color: unitsColor,
        },
      },
    },
    plugins: {
      legend: {
        position: "top",
        labels: { font: { size: 12 } },
      },
      tooltip: {
        callbacks: {
          afterLabel: function (context) {
            const product = topProducts[context.dataIndex];
            return [
              `Category: ${product.category}`,
              `Orders: ${product.orderCount}`,
            ];
          },
        },
      },
    },
  };

  if (loading) {
    return (
      <div
        className="d-flex flex-column align-items-center justify-content-center"
        style={{ minHeight: "280px" }}
      >
        <Spinner animation="border" variant="primary" className="mb-3" />
        <p className="text-muted">Loading top products...</p>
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
          <strong>Error:</strong> {error}
        </div>
        <Button variant="outline-danger" size="sm" onClick={refetch}>
          <i className="bi bi-arrow-clockwise me-1"></i>
          Retry
        </Button>
      </Alert>
    );
  }

  if (!topProducts || topProducts.length === 0) {
    return (
      <div
        className="d-flex flex-column align-items-center justify-content-center text-muted"
        style={{ minHeight: "280px" }}
      >
        <i className="bi bi-bar-chart display-4 mb-3 opacity-25"></i>
        <h6>No Data Available</h6>
        <p className="small mb-0">No product data for the selected period.</p>
      </div>
    );
  }

  // Summary stats
  const totalRevenue = topProducts.reduce((sum, p) => sum + p.totalRevenue, 0);
  const totalUnits = topProducts.reduce((sum, p) => sum + p.unitsSold, 0);

  return (
    <div>
      {/* Header Row */}
      <div className="d-flex align-items-center justify-content-between mb-3">
        <div className="d-flex align-items-center">
          <h6 className="mb-0 me-2">Top Products</h6>
          <Badge bg="secondary" className="small">
            {topProducts.length}
          </Badge>
        </div>
        <div className="d-flex align-items-center">
          <div className="btn-group btn-group-sm me-2">
            <Button
              variant={viewMode === "chart" ? "primary" : "outline-primary"}
              onClick={() => setViewMode("chart")}
              size="sm"
            >
              <i className="bi bi-bar-chart me-1"></i>Chart
            </Button>
            <Button
              variant={viewMode === "table" ? "primary" : "outline-primary"}
              onClick={() => setViewMode("table")}
              size="sm"
            >
              <i className="bi bi-table me-1"></i>Table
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

      {/* Summary Row */}
      <Row className="g-2 mb-2">
        <Col xs={6}>
          <Card className="bg-light border-0">
            <Card.Body className="p-2 text-center">
              <small className="text-muted">Total Revenue</small>
              <div className="fw-bold text-primary font-monospace">
                $
                {totalRevenue.toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                })}
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col xs={6}>
          <Card className="bg-light border-0">
            <Card.Body className="p-2 text-center">
              <small className="text-muted">Total Units</small>
              <div className="fw-bold text-success font-monospace">
                {totalUnits.toLocaleString()}
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Chart/Table Toggle View */}
      {viewMode === "chart" ? (
        <div style={{ height: "320px", position: "relative" }}>
          <Bar data={chartData} options={chartOptions} />
        </div>
      ) : (
        <div
          style={{ maxHeight: "320px", overflowY: "auto", marginTop: "4px" }}
        >
          <Table responsive size="sm" className="mb-0">
            <thead className="table-light sticky-top">
              <tr>
                <th className="border-0">Product</th>
                <th className="border-0">Category</th>
                <th className="border-0 text-end">Revenue</th>
                <th className="border-0 text-end">Units</th>
                <th className="border-0 text-end">Orders</th>
              </tr>
            </thead>
            <tbody>
              {topProducts.map((product, idx) => (
                <tr key={product.title + idx}>
                  <td title={product.title}>
                    {product.title.length > 28
                      ? product.title.substring(0, 28) + "…"
                      : product.title}
                  </td>
                  <td>{product.category}</td>
                  <td className="text-end font-monospace">
                    $
                    {product.totalRevenue.toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                    })}
                  </td>
                  <td className="text-end font-monospace">
                    {product.unitsSold.toLocaleString()}
                  </td>
                  <td className="text-end font-monospace">
                    {product.orderCount}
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

export default TopProducts;
