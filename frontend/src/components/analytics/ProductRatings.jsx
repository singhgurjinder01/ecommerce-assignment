import React, { useEffect } from "react";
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
  ProgressBar,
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

const ProductRatings = () => {
  const {
    data: ratingsData,
    loading,
    error,
    refetch,
  } = useApi("/analytics/product-ratings-histogram");

  useEffect(() => {
    const handleRefresh = () => refetch();
    window.addEventListener("refreshAnalytics", handleRefresh);
    return () => window.removeEventListener("refreshAnalytics", handleRefresh);
  }, [refetch]);

  const getRatingColor = (rating) => {
    const colors = {
      1: "#ef4444", // Red
      2: "#f59e0b", // Orange
      3: "#eab308", // Yellow
      4: "#22c55e", // Green
      5: "#10b981", // Emerald
    };
    return colors[rating] || "#6b7280";
  };

  const chartData = {
    labels:
      ratingsData?.histogram?.map(
        (item) => `${item.rating} Star${item.rating !== 1 ? "s" : ""}`
      ) || [],
    datasets: [
      {
        label: "Number of Reviews",
        data: ratingsData?.histogram?.map((item) => item.count) || [],
        backgroundColor:
          ratingsData?.histogram?.map((item) => getRatingColor(item.rating)) ||
          [],
        borderColor:
          ratingsData?.histogram?.map((item) => getRatingColor(item.rating)) ||
          [],
        borderWidth: 2,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: "Number of Reviews",
        },
        ticks: { stepSize: 1 },
        grid: { color: "#f3f4f6" },
      },
      x: {
        title: {
          display: true,
          text: "Rating",
        },
        grid: { display: false },
      },
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: function (context) {
            const total = ratingsData?.totalReviews || 0;
            const percentage =
              total > 0 ? ((context.raw / total) * 100).toFixed(1) : 0;
            return [
              `Reviews: ${context.raw.toLocaleString()}`,
              `Percentage: ${percentage}%`,
            ];
          },
        },
      },
    },
  };

  const renderStars = (rating) => (
    <span>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={i <= rating ? "text-warning" : "text-muted"}>
          <i className="bi bi-star-fill" />
        </span>
      ))}
    </span>
  );

  if (loading) {
    return (
      <div
        className="d-flex flex-column align-items-center justify-content-center"
        style={{ minHeight: "220px" }}
      >
        <Spinner animation="border" variant="primary" className="mb-3" />
        <p className="text-muted mb-0">Loading ratings data...</p>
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
      {/* Header & Controls */}
      <div className="d-flex align-items-center justify-content-between mb-3">
        <div className="d-flex align-items-center">
          <h6 className="mb-0 me-2">Product Ratings Distribution</h6>
          <Badge bg="secondary" className="small">
            {ratingsData?.totalReviews
              ? `${ratingsData.totalReviews.toLocaleString()} reviews`
              : "0 reviews"}
          </Badge>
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

      {/* Summary Stats */}
      {ratingsData && ratingsData.totalReviews > 0 && (
        <Row className="g-2 mb-3">
          <Col xs={6} md={4}>
            <Card className="bg-light border-0">
              <Card.Body className="p-2 text-center">
                <small className="text-muted">Average Rating</small>
                <div className="d-flex align-items-center justify-content-center">
                  <span className="me-2">
                    {renderStars(Math.round(ratingsData.averageRating))}
                  </span>
                  <span className="fw-bold text-info font-monospace">
                    {ratingsData.averageRating.toFixed(1)} / 5
                  </span>
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col xs={6} md={4}>
            <Card className="bg-light border-0">
              <Card.Body className="p-2 text-center">
                <small className="text-muted">Total Reviews</small>
                <div className="fw-bold text-success font-monospace">
                  {ratingsData.totalReviews.toLocaleString()}
                </div>
              </Card.Body>
            </Card>
          </Col>
          <Col xs={12} md={4}>
            <Card className="bg-light border-0">
              <Card.Body className="p-2 text-center">
                <small className="text-muted">5-Star Share</small>
                <div className="fw-bold text-warning font-monospace">
                  {ratingsData.histogram[4]?.count && ratingsData.totalReviews
                    ? (
                        (ratingsData.histogram.count /
                          ratingsData.totalReviews) *
                        100
                      ).toFixed(1)
                    : 0}
                  %
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}

      {/* Chart View */}
      {ratingsData && ratingsData.totalReviews > 0 ? (
        <>
          <div style={{ height: "220px", position: "relative" }}>
            <Bar data={chartData} options={chartOptions} />
          </div>

          {/* Table View */}
          <div
            style={{ maxHeight: "220px", overflowY: "auto", marginTop: "8px" }}
          >
            <Table responsive size="sm" className="mb-0">
              <thead className="table-light sticky-top">
                <tr>
                  <th className="border-0 text-center">Rating</th>
                  <th className="border-0 text-end">Count</th>
                  <th className="border-0 text-end">Percentage</th>
                  <th className="border-0">Share</th>
                </tr>
              </thead>
              <tbody>
                {ratingsData.histogram.map((item, index) => {
                  const percentage =
                    ratingsData.totalReviews > 0
                      ? ((item.count / ratingsData.totalReviews) * 100).toFixed(
                          1
                        )
                      : 0;
                  return (
                    <tr key={index}>
                      <td className="text-center">
                        {renderStars(item.rating)}
                      </td>
                      <td className="text-end font-monospace">
                        {item.count.toLocaleString()}
                      </td>
                      <td className="text-end font-monospace">{percentage}%</td>
                      <td>
                        <ProgressBar
                          now={percentage}
                          label={percentage >= 7 ? `${percentage}%` : ""}
                          style={{
                            backgroundColor: "#e5e7eb",
                            height: "17px",
                            borderRadius: "10px",
                          }}
                          variant=""
                          striped
                          animated
                          className="border"
                        >
                          <div
                            style={{
                              width: `${percentage}%`,
                              backgroundColor: getRatingColor(item.rating),
                              height: "100%",
                              borderRadius: "8px",
                            }}
                          />
                        </ProgressBar>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </Table>
          </div>
        </>
      ) : (
        <div
          className="d-flex flex-column align-items-center justify-content-center text-muted"
          style={{ minHeight: "220px" }}
        >
          <i className="bi bi-star display-4 mb-3 opacity-25"></i>
          <h6 className="text-muted mb-1">No rating data available</h6>
          <p className="mb-0 small">
            Reviews will appear when customers rate products.
          </p>
        </div>
      )}
    </div>
  );
};

export default ProductRatings;
