import React, { useState } from "react";
import useApi from "../../hooks/useApi";
import useDebounce from "../../hooks/useDebounce";
import api from "../../services/api";
import {
  Form,
  Button,
  InputGroup,
  Spinner,
  Alert,
  Table,
  Card,
  Row,
  Col,
  Modal,
  Badge,
} from "react-bootstrap";

const OrderForm = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [shippingAddress, setShippingAddress] = useState({
    street: "",
    city: "",
    state: "",
    zipCode: "",
    country: "",
  });
  const [paymentMethod, setPaymentMethod] = useState("credit_card");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  const {    data: searchResults,    loading: searchLoading,    error: searchError,  } = useApi(`/products/search?q=${debouncedSearchTerm}&limit=8`, {    dependencies: [debouncedSearchTerm],    skip: !debouncedSearchTerm || debouncedSearchTerm.length < 2,  });

  const addProduct = (product) => {
    const existingIndex = selectedProducts.findIndex(
      (p) => p._id === product._id
    );
    if (existingIndex >= 0) {
      const updated = [...selectedProducts];
      updated[existingIndex].quantity += 1;
      setSelectedProducts(updated);
    } else {
      setSelectedProducts([...selectedProducts, { ...product, quantity: 1 }]);
    }
    setSearchTerm("");
  };

  const updateQuantity = React.useCallback((productId, quantity) => {    if (quantity <= 0) {      setSelectedProducts(prev => prev.filter((p) => p._id !== productId));    } else {      setSelectedProducts(prev =>        prev.map((p) =>          p._id === productId            ? { ...p, quantity: Math.min(quantity, p.stock) }            : p        )      );    }  }, []);

  const removeProduct = React.useCallback((productId) => {    setSelectedProducts(prev => prev.filter((p) => p._id !== productId));  }, []);  const calculateTotal = React.useCallback(() => {    return selectedProducts.reduce(      (total, product) => total + product.price * product.quantity,      0    );  }, [selectedProducts]);

  const handleAddressChange = React.useCallback((field, value) => {    setShippingAddress((prev) => ({      ...prev,      [field]: value,    }));  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Validate required fields
    if (selectedProducts.length === 0) {
      alert('Please add at least one product to the order');
      setIsSubmitting(false);
      return;
    }
    
    if (!shippingAddress.street || !shippingAddress.city || !shippingAddress.state || !shippingAddress.zipCode || !shippingAddress.country) {
      alert('Please fill in all shipping address fields');
      setIsSubmitting(false);
      return;
    }
    
    if (!paymentMethod) {
      alert('Please select a payment method');
      setIsSubmitting(false);
      return;
    }
    
    try {
      const orderData = {
        items: selectedProducts.map((p) => ({
          product: p._id,
          quantity: p.quantity,
        })),
        shippingAddress,
        paymentMethod,
        notes: notes.trim(),
      };
      console.log('Order data being sent:', orderData);
      await api.post("/orders", orderData);
      setSelectedProducts([]);
      setShippingAddress({
        street: "",
        city: "",
        state: "",
        zipCode: "",
        country: "",
      });
      setNotes("");
      setShowForm(false);
      alert("✅ Order created successfully!");
    } catch (error) {
      console.error('Order creation error:', error);
      const errorMessage = error.response?.data?.error || error.message;
      const errorDetails = error.response?.data?.details;
      
      let fullErrorMessage = `❌ Order failed: ${errorMessage}`;
      if (errorDetails && Array.isArray(errorDetails)) {
        fullErrorMessage += '\n\nDetails:\n' + errorDetails.join('\n');
      }
      
      alert(fullErrorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setSelectedProducts([]);
    setSearchTerm("");
    setShippingAddress({
      street: "",
      city: "",
      state: "",
      zipCode: "",
      country: "",
    });
    setPaymentMethod("credit_card");
    setNotes("");
    setShowForm(false);
  };

  if (!showForm) {
    return (
      <Card className="shadow-sm">
        <Card.Body className="text-center">
          <h5 className="mb-3">🛍️ Create New Order</h5>
          <p className="text-muted">
            Add products and create orders for customers.
          </p>
          <Button variant="primary" size="lg" onClick={() => setShowForm(true)}>
            <i className="bi bi-plus-lg me-2"></i>
            Start New Order
          </Button>
        </Card.Body>
      </Card>
    );
  }

  return (
    <Card className="shadow-sm">
      <Card.Body>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5 className="mb-0">🛍️ Create New Order</h5>
          <Button
            variant="outline-danger"
            onClick={resetForm}
            disabled={isSubmitting}
          >
            <i className="bi bi-x-lg me-2"></i> Cancel
          </Button>
        </div>
        <Form onSubmit={handleSubmit}>
          {/* Product Search */}
          <Form.Group className="mb-4">
            <Form.Label>🔍 Add Products</Form.Label>
            <InputGroup>
              <Form.Control
                type="text"
                placeholder="Search product by name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                disabled={searchLoading}
              />
              {searchLoading && (
                <InputGroup.Text>
                  <Spinner animation="border" size="sm" />
                </InputGroup.Text>
              )}
            </InputGroup>
            {searchResults?.products && searchResults.products.length > 0 && (              <div className="border rounded mt-2 p-2 bg-light">                <div className="mb-1 text-muted small">                  Found {searchResults.products.length} products                </div>                <Row xs={1} md={2} className="g-2">                  {searchResults.products.map((product) => (
                    <Col key={product._id}>
                      <Card className="h-100">
                        <Card.Body className="p-2 d-flex flex-column">
                          <div className="fw-bold">{product.title}</div>
                          <div className="small text-secondary mb-1">
                            {product.category}
                          </div>
                          <div className="text-muted mb-2">
                            ${product.price} | Stock: {product.stock}
                          </div>
                          <Button
                            size="sm"
                            variant={
                              product.stock === 0
                                ? "outline-secondary"
                                : "success"
                            }
                            className="mt-auto"
                            disabled={product.stock === 0}
                            onClick={() => addProduct(product)}
                          >
                            {product.stock === 0 ? "Out of Stock" : "Add"}
                          </Button>
                        </Card.Body>
                      </Card>
                    </Col>
                  ))}
                </Row>
              </div>
            )}
          </Form.Group>

          {/* Selected Products */}
          {selectedProducts.length > 0 && (
            <Form.Group className="mb-4">
              <Form.Label>🛒 Cart ({selectedProducts.length} items)</Form.Label>
              <Table striped bordered size="sm" responsive>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th className="text-end">Price</th>
                    <th className="text-center">Qty</th>
                    <th className="text-end">Total</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {selectedProducts.map((product) => (
                    <tr key={product._id}>
                      <td>{product.title}</td>
                      <td>{product.category}</td>
                      <td className="text-end">${product.price.toFixed(2)}</td>
                      <td className="text-center">
                        <Button
                          size="sm"
                          variant="outline-secondary"
                          onClick={() =>
                            updateQuantity(product._id, product.quantity - 1)
                          }
                          disabled={isSubmitting || product.quantity <= 1}
                          className="me-1"
                        >
                          −
                        </Button>
                        <Form.Control                          type="number"                          size="sm"                          style={{ width: "60px", display: "inline-block" }}                          min="1"                          max={product.stock}                          value={product.quantity}                          onChange={(e) => {                            const value = parseInt(e.target.value) || 1;                            const clampedValue = Math.min(Math.max(1, value), product.stock);                            updateQuantity(product._id, clampedValue);                          }}                          onBlur={(e) => {                            const value = parseInt(e.target.value) || 1;                            const clampedValue = Math.min(Math.max(1, value), product.stock);                            if (clampedValue !== product.quantity) {                              updateQuantity(product._id, clampedValue);                            }                          }}                        />
                        <Button
                          size="sm"
                          variant="outline-secondary"
                          onClick={() =>
                            updateQuantity(product._id, product.quantity + 1)
                          }
                          disabled={
                            isSubmitting || product.quantity >= product.stock
                          }
                          className="ms-1"
                        >
                          +
                        </Button>
                      </td>
                      <td className="text-end">                        ${(product.price * product.quantity).toFixed(2)}                      </td>
                      <td className="text-center">
                        <Button
                          size="sm"
                          variant="outline-danger"
                          onClick={() => removeProduct(product._id)}
                          title="Remove from cart"
                        >
                          <i className="bi bi-trash"></i>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <th colSpan={4} className="text-end">
                      Total
                    </th>
                    <th className="text-end">${calculateTotal().toFixed(2)}</th>
                    <th></th>
                  </tr>
                </tfoot>
              </Table>
            </Form.Group>
          )}

          {/* Shipping Address */}
          <Form.Group className="mb-4">
            <Form.Label>📍 Shipping Address</Form.Label>
            <Row>
              <Col md={6}>
                <Form.Control
                  type="text"
                  placeholder="Street Address"
                  value={shippingAddress.street}
                  onChange={(e) =>
                    handleAddressChange("street", e.target.value)
                  }
                  required
                  className="mb-2"
                />
              </Col>
              <Col md={6}>
                <Form.Control
                  type="text"
                  placeholder="City"
                  value={shippingAddress.city}
                  onChange={(e) => handleAddressChange("city", e.target.value)}
                  required
                  className="mb-2"
                />
              </Col>
            </Row>
            <Row>
              <Col md={6}>
                <Form.Control
                  type="text"
                  placeholder="State"
                  value={shippingAddress.state}
                  onChange={(e) => handleAddressChange("state", e.target.value)}
                  required
                  className="mb-2"
                />
              </Col>
              <Col md={3}>
                <Form.Control
                  type="text"
                  placeholder="ZIP Code"
                  value={shippingAddress.zipCode}
                  onChange={(e) =>
                    handleAddressChange("zipCode", e.target.value)
                  }
                  required
                  className="mb-2"
                />
              </Col>
              <Col md={3}>
                <Form.Control
                  type="text"
                  placeholder="Country"
                  value={shippingAddress.country}
                  onChange={(e) =>
                    handleAddressChange("country", e.target.value)
                  }
                  required
                  className="mb-2"
                />
              </Col>
            </Row>
          </Form.Group>

          {/* Payment Method */}
          <Form.Group className="mb-4">
            <Form.Label>💳 Payment Method</Form.Label>
            <Form.Select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              required
            >
              <option value="credit_card">Credit Card</option>
              <option value="debit_card">Debit Card</option>
              <option value="paypal">PayPal</option>
              <option value="cash_on_delivery">Cash on Delivery</option>
            </Form.Select>
          </Form.Group>

          {/* Notes */}
          <Form.Group className="mb-4">
            <Form.Label>
              📝 Order Notes <span className="text-muted">(Optional)</span>
            </Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              maxLength={500}
              placeholder="Special instructions, delivery notes, etc..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
            <div className="text-end text-muted small">
              {notes.length}/500 characters
            </div>
          </Form.Group>

          {/* Actions */}
          <div className="d-flex justify-content-end gap-2">
            <Button
              variant="outline-secondary"
              onClick={resetForm}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={selectedProducts.length === 0 || isSubmitting}
              variant="success"
            >
              {isSubmitting ? (
                <>
                  <Spinner animation="border" size="sm" className="me-2" />
                  Creating Order...
                </>
              ) : (
                `Create Order – $${calculateTotal().toFixed(2)}`
              )}
            </Button>
          </div>
        </Form>
      </Card.Body>
    </Card>
  );
};

export default OrderForm;
