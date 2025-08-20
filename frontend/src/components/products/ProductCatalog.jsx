import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  Container,
  Row,
  Col,
  Card,
  Form,
  Button,
  InputGroup,
  Badge,
  Alert,
  Spinner,
  Pagination,
} from "react-bootstrap";
import { useAuth } from "../../hooks/useAuth";
import { useCart } from "../../hooks/useCart";
import useDebounce from "../../hooks/useDebounce";
import { toast } from "react-toastify";
import api from "../../services/api";

const ProductCatalog = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [sortBy, setSortBy] = useState("title");
  const [priceRange, setPriceRange] = useState({ min: "", max: "" });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    totalPages: 1,
    totalItems: 0,
  });

  const { isAuthenticated } = useAuth();
  const { addToCart, isInCart, getItemQuantity } = useCart();
  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  const fetchProducts = useCallback(
    async (resetPage = false) => {
      try {
        setLoading(true);
        setError("");

        const params = new URLSearchParams();
        params.append("page", resetPage ? "1" : pagination.page.toString());
        params.append("limit", pagination.limit.toString());

        if (debouncedSearchTerm) {
          params.append("q", debouncedSearchTerm);
        }

        if (selectedCategory) {
          params.append("category", selectedCategory);
        }

        if (priceRange.min) {
          params.append("minPrice", priceRange.min);
        }

        if (priceRange.max) {
          params.append("maxPrice", priceRange.max);
        }

        if (sortBy) {
          params.append("sortBy", sortBy);
        }

        const endpoint = debouncedSearchTerm
          ? `/products/search?${params.toString()}`
          : `/products?${params.toString()}`;

        const response = await api.get(endpoint);

        setProducts(response.data.products || []);
        setPagination((prev) => ({
          ...prev,
          page: resetPage
            ? 1
            : response.data.pagination?.currentPage || prev.page,
          totalPages: response.data.pagination?.totalPages || 1,
          totalCount: response.data.pagination?.totalCount || 0,
          hasNextPage: response.data.pagination?.hasNextPage || false,
          hasPrevPage: response.data.pagination?.hasPrevPage || false,
        }));
      } catch (err) {
        const errorMsg =
          err.response?.data?.error || "Failed to fetch products";
        setError(errorMsg);
        toast.error(errorMsg);
      } finally {
        setLoading(false);
      }
    },
    [
      debouncedSearchTerm,
      selectedCategory,
      sortBy,
      priceRange.min,
      priceRange.max,
      pagination.page,
      pagination.limit,
    ]
  );

  useEffect(() => {
    fetchProducts(true);
  }, [fetchProducts, debouncedSearchTerm, selectedCategory, sortBy, priceRange]);

  useEffect(() => {
    if (pagination.page > 1) {
      fetchProducts(false);
    }
  }, [fetchProducts, pagination.page]);

  const handleAddToCart = async (product) => {
    if (!isAuthenticated) {
      toast.info("Please login to add items to cart");
      return;
    }

    try {
      addToCart(product, 1);
      toast.success(`${product.title} added to cart!`);
    } catch (err) {
      console.error("Failed to add to cart:", err);
      toast.error("Failed to add item to cart");
    }
  };

  const handleSearchChange = useCallback((e) => {
    setSearchTerm(e.target.value);
  }, []);

  const handleCategoryChange = useCallback((e) => {
    setSelectedCategory(e.target.value);
  }, []);

  const handleMinPriceChange = useCallback((e) => {
    setPriceRange((prev) => ({ ...prev, min: e.target.value }));
  }, []);

  const handleMaxPriceChange = useCallback((e) => {
    setPriceRange((prev) => ({ ...prev, max: e.target.value }));
  }, []);

  const handleSortChange = useCallback((e) => {
    setSortBy(e.target.value);
  }, []);

  const handlePageChange = useCallback((newPage) => {
    setPagination((prev) => ({ ...prev, page: newPage }));
  }, []);

  const clearFilters = useCallback(() => {
    setSearchTerm("");
    setSelectedCategory("");
    setSortBy("title");
    setPriceRange({ min: "", max: "" });
    setPagination((prev) => ({ ...prev, page: 1 }));
    toast.info("Filters cleared");
  }, []);

  if (loading && products.length === 0) {
    return (
      <Container className="py-5 text-center">
        <Spinner animation="border" role="status" className="mb-3">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
        <p className="text-muted">Loading products...</p>
      </Container>
    );
  }

  return (
    <Container fluid className="py-4">
      {/* Header */}
      <div className="bg-primary text-white py-5 mb-4">
        <Container>
          <Row>
            <Col>
              <h1 className="display-4 fw-bold mb-2">
                <i className="bi bi-shop me-3"></i>
                Product Catalog
              </h1>
              <p className="lead mb-0">
                Discover our amazing collection of products
              </p>
            </Col>
          </Row>
        </Container>
      </div>

      <Container>
        {/* Filters Section */}
        <Card className="mb-4 shadow-sm">
          <Card.Header>
            <h5 className="mb-0">
              <i className="bi bi-funnel me-2"></i>
              Search & Filter Products
            </h5>
          </Card.Header>
          <Card.Body>
            <Row className="g-3 align-items-end">
              <Col md={6} lg={3}>
                <Form.Group>
                  <Form.Label>Search Products</Form.Label>
                  <InputGroup>
                    <InputGroup.Text>
                      <i className="bi bi-search"></i>
                    </InputGroup.Text>
                    <Form.Control
                      type="text"
                      placeholder="Search products..."
                      value={searchTerm}
                      onChange={handleSearchChange}
                    />
                  </InputGroup>
                </Form.Group>
              </Col>

              <Col md={6} lg={2}>
                <Form.Group>
                  <Form.Label>Category</Form.Label>
                  <Form.Select
                    value={selectedCategory}
                    onChange={handleCategoryChange}
                  >
                    <option value="">All Categories</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Clothing">Clothing</option>
                    <option value="Books">Books</option>
                    <option value="Home & Garden">Home & Garden</option>
                    <option value="Sports & Fitness">Sports & Fitness</option>
                    <option value="Beauty & Personal Care">
                      Beauty & Personal Care
                    </option>
                  </Form.Select>
                </Form.Group>
              </Col>

              <Col md={6} lg={2}>
                <Form.Group>
                  <Form.Label>Min Price</Form.Label>
                  <InputGroup>
                    <InputGroup.Text>$</InputGroup.Text>
                    <Form.Control
                      type="number"
                      placeholder="Min"
                      value={priceRange.min}
                      onChange={handleMinPriceChange}
                    />
                  </InputGroup>
                </Form.Group>
              </Col>

              <Col md={6} lg={2}>
                <Form.Group>
                  <Form.Label>Max Price</Form.Label>
                  <InputGroup>
                    <InputGroup.Text>$</InputGroup.Text>
                    <Form.Control
                      type="number"
                      placeholder="Max"
                      value={priceRange.max}
                      onChange={handleMaxPriceChange}
                    />
                  </InputGroup>
                </Form.Group>
              </Col>

              <Col md={6} lg={2}>
                <Form.Group>
                  <Form.Label>Sort By</Form.Label>
                  <Form.Select value={sortBy} onChange={handleSortChange}>
                    <option value="title">Name A-Z</option>
                    <option value="-title">Name Z-A</option>
                    <option value="price">Price Low to High</option>
                    <option value="-price">Price High to Low</option>
                    <option value="-rating.average">Highest Rated</option>
                    <option value="-createdAt">Newest</option>
                  </Form.Select>
                </Form.Group>
              </Col>

              <Col md={6} lg={1}>
                <Button
                  variant="outline-secondary"
                  onClick={clearFilters}
                  className="w-100"
                  title="Clear all filters"
                >
                  <i className="bi bi-x-lg"></i>
                </Button>
              </Col>
            </Row>

            {/* Results Info */}
            <Row className="mt-3">
              <Col>
                <div className="text-muted">
                  {loading ? (
                    <>
                      <Spinner size="sm" className="me-2" />
                      Loading...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-info-circle me-2"></i>
                      {pagination.totalCount} products found
                      {debouncedSearchTerm && ` for "${debouncedSearchTerm}"`}
                    </>
                  )}
                </div>
              </Col>
            </Row>
          </Card.Body>
        </Card>

        {/* Error Message */}
        {error && (
          <Alert variant="danger" className="mb-4">
            <Alert.Heading>
              <i className="bi bi-exclamation-triangle me-2"></i>
              Error Loading Products
            </Alert.Heading>
            <p className="mb-3">{error}</p>
            <Button variant="outline-danger" onClick={() => fetchProducts()}>
              <i className="bi bi-arrow-clockwise me-2"></i>
              Try Again
            </Button>
          </Alert>
        )}

        {/* Products Grid */}
        {!loading && !error && products.length === 0 ? (
          <Card className="text-center py-5">
            <Card.Body>
              <i className="bi bi-box-seam display-1 text-muted mb-4"></i>
              <h3>No products found</h3>
              <p className="text-muted mb-4">
                Try adjusting your search criteria or filters.
              </p>
              <Button variant="primary" onClick={clearFilters}>
                <i className="bi bi-funnel me-2"></i>
                Clear Filters
              </Button>
            </Card.Body>
          </Card>
        ) : (
          <>
            {/* Products Grid */}
            <Row className="g-4 mb-4">
              {products.map((product) => (
                <Col key={product._id} sm={6} md={4} lg={3}>
                  <Card className="h-100 shadow-sm product-card">
                    <div className="position-relative">
                      <Link to={`/product/${product._id}`}>
                        {product.imageUrl ? (
                          <img
                            className="card-img-top"
                            src={product.imageUrl}
                            alt={product.title}
                            style={{ height: "200px", objectFit: "cover" }}
                            loading="lazy"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src =
                                "https://via.placeholder.com/200x200.png?text=No+Image";
                            }}
                          />
                        ) : (
                          <div
                            className="d-flex align-items-center justify-content-center bg-light"
                            style={{ height: "200px" }}
                          >
                            <i className="bi bi-image display-1 text-muted"></i>
                          </div>
                        )}
                      </Link>

                      {/* Stock badges */}
                      {product.stock <= 10 && product.stock > 0 && (
                        <Badge
                          bg="warning"
                          className="position-absolute top-0 end-0 m-2"
                        >
                          Low Stock
                        </Badge>
                      )}
                      {product.stock === 0 && (
                        <Badge
                          bg="danger"
                          className="position-absolute top-0 end-0 m-2"
                        >
                          Out of Stock
                        </Badge>
                      )}
                    </div>

                    <Card.Body className="d-flex flex-column">
                      <div className="flex-grow-1">
                        <Link
                          to={`/product/${product._id}`}
                          className="text-decoration-none text-dark"
                        >
                          <Card.Title className="h6 mb-2">
                            {product.title}
                          </Card.Title>
                        </Link>

                        <Card.Text className="small text-muted mb-2">
                          {product.description.length > 80
                            ? `${product.description.substring(0, 80)}...`
                            : product.description}
                        </Card.Text>

                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <Badge bg="secondary" className="mb-1">
                            {product.category}
                          </Badge>
                          {product.rating && product.rating.count > 0 && (
                            <div className="small text-warning">
                              {"★".repeat(Math.floor(product.rating.average))}
                              {"☆".repeat(
                                5 - Math.floor(product.rating.average)
                              )}
                              <span className="text-muted ms-1">
                                {product.rating.average.toFixed(1)} (
                                {product.rating.count})
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="mt-auto">
                        <div className="d-flex justify-content-between align-items-center">
                          <h5 className="text-primary mb-0">
                            ${product.price.toFixed(2)}
                          </h5>

                          {isAuthenticated && (
                            <>
                              {isInCart(product._id) ? (
                                <Badge bg="success" className="px-3 py-2">
                                  <i className="bi bi-check-circle me-1"></i>
                                  In Cart: {getItemQuantity(product._id)}
                                </Badge>
                              ) : (
                                <Button
                                  size="sm"
                                  variant={
                                    product.stock === 0
                                      ? "outline-secondary"
                                      : "primary"
                                  }
                                  onClick={() => handleAddToCart(product)}
                                  disabled={product.stock === 0}
                                >
                                  <i className="bi bi-cart-plus me-1"></i>
                                  {product.stock === 0
                                    ? "Out of Stock"
                                    : "Add to Cart"}
                                </Button>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>

            {/* Bootstrap Pagination */}
            {pagination.totalPages > 1 && (
              <div className="d-flex justify-content-center">
                <Pagination>
                  <Pagination.Prev
                    disabled={pagination.page === 1 || loading}
                    onClick={() => handlePageChange(pagination.page - 1)}
                  />

                  {Array.from(
                    { length: Math.min(5, pagination.totalPages) },
                    (_, i) => {
                      const pageNum =
                        Math.max(
                          1,
                          Math.min(
                            pagination.totalPages - 4,
                            pagination.page - 2
                          )
                        ) + i;

                      if (pageNum <= pagination.totalPages) {
                        return (
                          <Pagination.Item
                            key={pageNum}
                            active={pageNum === pagination.page}
                            disabled={loading}
                            onClick={() => handlePageChange(pageNum)}
                          >
                            {pageNum}
                          </Pagination.Item>
                        );
                      }
                      return null;
                    }
                  )}

                  <Pagination.Next
                    disabled={
                      pagination.page === pagination.totalPages || loading
                    }
                    onClick={() => handlePageChange(pagination.page + 1)}
                  />
                </Pagination>
              </div>
            )}
          </>
        )}
      </Container>
    </Container>
  );
};

export default ProductCatalog;
