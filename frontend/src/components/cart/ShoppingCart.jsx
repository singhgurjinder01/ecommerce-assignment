import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Container,
  Row,
  Col,
  Card,
  Button,
  Badge,
  Alert,
  Image,
  ButtonGroup,
  Form,
} from "react-bootstrap";
import { useCart } from "../../hooks/useCart";
import { useAuth } from "../../hooks/useAuth";
import { toast } from "react-toastify";

const ShoppingCart = () => {
  const {
    items,
    totalPrice,
    totalItems,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [isUpdating, setIsUpdating] = useState({});

  const handleQuantityChange = async (productId, newQuantity) => {
    if (newQuantity < 0) return;

    setIsUpdating((prev) => ({ ...prev, [productId]: true }));

    try {
      if (newQuantity === 0) {
        removeFromCart(productId);
        toast.success("Item removed from cart");
      } else {
        updateQuantity(productId, newQuantity);
        toast.success("Quantity updated");
      }
    } catch (error) {
      console.error("Failed to update quantity:", error);
      toast.error("Failed to update quantity");
    } finally {
      setIsUpdating((prev) => ({ ...prev, [productId]: false }));
    }
  };

  const handleRemoveItem = (productId, productName) => {
    removeFromCart(productId);
    toast.success(`${productName} removed from cart`);
  };

  const handleClearCart = () => {
    if (window.confirm("Are you sure you want to clear your cart?")) {
      clearCart();
      toast.success("Cart cleared");
    }
  };

  const handleProceedToCheckout = () => {
    navigate("/checkout");
  };

  if (!isAuthenticated) {
    return (
      <Container className="py-5">
        <Row className="justify-content-center">
          <Col md={8} lg={6}>
            <Alert variant="info" className="text-center">
              <Alert.Heading>
                <i className="bi bi-cart-x display-4 mb-3"></i>
                <br />
                Please Sign In
              </Alert.Heading>
              <p className="mb-4">
                You need to be signed in to view your shopping cart.
              </p>
              <div className="d-flex gap-2 justify-content-center">
                <Button as={Link} to="/login" variant="primary">
                  <i className="bi bi-box-arrow-in-right me-2"></i>
                  Sign In
                </Button>
                <Button as={Link} to="/register" variant="outline-primary">
                  <i className="bi bi-person-plus me-2"></i>
                  Create Account
                </Button>
              </div>
            </Alert>
          </Col>
        </Row>
      </Container>
    );
  }

  return (
    <Container className="py-4">
      {/* Cart Header */}
      <Row className="mb-4">
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h1 className="display-5 fw-bold mb-2">
                <i className="bi bi-cart3 me-3"></i>
                Shopping Cart
              </h1>
              {/* <p className="text-muted mb-0">
                {totalItems > 0 ? (
                  <>
                    <i className="bi bi-bag-check me-2"></i>
                    {totalItems} {totalItems === 1 ? 'item' : 'items'} in your cart
                  </>
                ) : (
                  <>
                    <i className="bi bi-cart-x me-2"></i>
                    Your cart is empty
                  </>
                )}
              </p> */}
            </div>
            {items.length > 0 && (
              <Button variant="outline-danger" onClick={handleClearCart}>
                <i className="bi bi-trash3 me-2"></i>
                Clear Cart
              </Button>
            )}
          </div>
        </Col>
      </Row>

      {items.length === 0 ? (
        <Row className="justify-content-center">
          <Col md={8} lg={6}>
            <Card className="text-center py-5">
              <Card.Body>
                <i className="bi bi-cart-x display-1 text-muted mb-4"></i>
                <h3>Your cart is empty</h3>
                <p className="text-muted mb-4">
                  Add some products to get started shopping!
                </p>
                <Button as={Link} to="/products" variant="primary" size="lg">
                  <i className="bi bi-shop me-2"></i>
                  Browse Products
                </Button>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      ) : (
        <Row>
          <Col lg={8}>
            {/* Cart Items */}
            <div className="mb-4">
              {items.map((item) => (
                <Card key={item.product._id} className="mb-3 shadow-sm">
                  <Card.Body>
                    <Row className="align-items-center">
                      <Col md={3}>
                        <Link to={`/product/${item.product._id}`}>
                          {item.product.images &&
                          item.product.images.length > 0 ? (
                            <Image
                              src={item.product.images[0]}
                              alt={item.product.title}
                              fluid
                              rounded
                              style={{
                                height: "120px",
                                objectFit: "cover",
                                width: "100%",
                              }}
                              loading="lazy"
                            />
                          ) : (
                            <div
                              className="d-flex align-items-center justify-content-center bg-light rounded"
                              style={{ height: "120px" }}
                            >
                              <i className="bi bi-image display-4 text-muted"></i>
                            </div>
                          )}
                        </Link>
                      </Col>

                      <Col md={5}>
                        <Link
                          to={`/product/${item.product._id}`}
                          className="text-decoration-none text-dark"
                        >
                          <h5 className="mb-2">{item.product.title}</h5>
                        </Link>

                        <p className="text-muted small mb-2">
                          {item.product.description.length > 100
                            ? `${item.product.description.substring(0, 100)}...`
                            : item.product.description}
                        </p>

                        <div className="d-flex align-items-center gap-2 mb-2">
                          <Badge bg="secondary">{item.product.category}</Badge>
                          {item.product.stock <= 10 && (
                            <Badge bg="warning" text="dark">
                              <i className="bi bi-exclamation-triangle me-1"></i>
                              Only {item.product.stock} left
                            </Badge>
                          )}
                        </div>

                        <div className="text-muted small">
                          <strong>${item.product.price.toFixed(2)}</strong> each
                        </div>
                      </Col>

                      <Col md={4}>
                        <div className="text-end">
                          <div className="mb-3">
                            <h5 className="text-primary mb-1">
                              ${(item.product.price * item.quantity).toFixed(2)}
                            </h5>
                            <div className="text-muted small">
                              Qty: {item.quantity}
                            </div>
                          </div>

                          {/* Quantity Controls */}
                          <ButtonGroup className="mb-2" size="sm">
                            <Button
                              variant="outline-secondary"
                              onClick={() =>
                                handleQuantityChange(
                                  item.product._id,
                                  item.quantity - 1
                                )
                              }
                              disabled={
                                isUpdating[item.product._id] ||
                                item.quantity <= 1
                              }
                            >
                              <i className="bi bi-dash"></i>
                            </Button>

                            <Form.Control
                              type="number"
                              min="1"
                              max={item.product.stock}
                              value={item.quantity}
                              onChange={(e) => {
                                const newQuantity =
                                  parseInt(e.target.value) || 1;
                                if (newQuantity <= item.product.stock) {
                                  handleQuantityChange(
                                    item.product._id,
                                    newQuantity
                                  );
                                }
                              }}
                              disabled={isUpdating[item.product._id]}
                              style={{ maxWidth: "70px", textAlign: "center" }}
                              size="sm"
                            />

                            <Button
                              variant="outline-secondary"
                              onClick={() =>
                                handleQuantityChange(
                                  item.product._id,
                                  item.quantity + 1
                                )
                              }
                              disabled={
                                isUpdating[item.product._id] ||
                                item.quantity >= item.product.stock
                              }
                            >
                              <i className="bi bi-plus"></i>
                            </Button>
                          </ButtonGroup>

                          <div>
                            <Button
                              variant="outline-danger"
                              size="sm"
                              onClick={() =>
                                handleRemoveItem(
                                  item.product._id,
                                  item.product.title
                                )
                              }
                              disabled={isUpdating[item.product._id]}
                            >
                              <i className="bi bi-trash3 me-1"></i>
                              Remove
                            </Button>
                          </div>
                        </div>
                      </Col>
                    </Row>
                  </Card.Body>
                </Card>
              ))}
            </div>
          </Col>

          <Col lg={4}>
            {/* Order Summary */}
            <Card className="shadow-sm sticky-top" style={{ top: "20px" }}>
              <Card.Header>
                <h5 className="mb-0">
                  <i className="bi bi-receipt me-2"></i>
                  Order Summary
                </h5>
              </Card.Header>
              <Card.Body>
                <div className="d-flex justify-content-between mb-2">
                  <span>Subtotal ({totalItems} items)</span>
                  <span className="fw-semibold">${totalPrice.toFixed(2)}</span>
                </div>

                <div className="d-flex justify-content-between mb-2">
                  <span>Shipping</span>
                  <span className="text-muted">Calculated at checkout</span>
                </div>

                <div className="d-flex justify-content-between mb-3">
                  <span>Tax</span>
                  <span className="text-muted">Calculated at checkout</span>
                </div>

                <hr />

                <div className="d-flex justify-content-between mb-4">
                  <span className="h5 mb-0">Total</span>
                  <span className="h5 mb-0 text-primary">
                    ${totalPrice.toFixed(2)}
                  </span>
                </div>

                <Button
                  variant="primary"
                  size="lg"
                  className="w-100 mb-3"
                  onClick={handleProceedToCheckout}
                >
                  <i className="bi bi-credit-card me-2"></i>
                  Proceed to Checkout
                </Button>

                <div className="text-center text-muted small">
                  <i className="bi bi-shield-lock me-1"></i>
                  Secure checkout with 256-bit SSL encryption
                </div>
              </Card.Body>
            </Card>

            {/* Continue Shopping */}
            <div className="mt-3">
              <Button
                as={Link}
                to="/products"
                variant="outline-primary"
                className="w-100"
              >
                <i className="bi bi-arrow-left me-2"></i>
                Continue Shopping
              </Button>
            </div>
          </Col>
        </Row>
      )}
    </Container>
  );
};

export default ShoppingCart;
