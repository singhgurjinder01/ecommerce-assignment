import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { useCart } from "../../hooks/useCart";
import Layout from "../common/Layout";
import Loading from "../common/Loading";
import api from "../../services/api";

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [isAddingToCart, setIsAddingToCart] = useState(false);

  const { isAuthenticated } = useAuth();
  const { addToCart, isInCart, getItemQuantity } = useCart();

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError("");
        const response = await api.get(`/products/${id}`);
        setProduct(response.data);
      } catch (err) {
        setError(err.response?.data?.error || "Failed to fetch product");
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchProduct();
  }, [id]);

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    setIsAddingToCart(true);
    try {
      addToCart(product, quantity);
      setQuantity(1);
    } catch (err) {
      console.error("Failed to add to cart:", err);
    } finally {
      setIsAddingToCart(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <Loading message="Loading product details..." />
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div className="text-center my-5">
          <h2 className="text-danger">⚠ Product Not Found</h2>
          <p>{error}</p>
          <Link to="/products" className="btn btn-primary mt-3">
            Back to Products
          </Link>
        </div>
      </Layout>
    );
  }

  if (!product) {
    return (
      <Layout>
        <div className="text-center my-5">
          <h2 className="text-danger">⚠ Product Not Found</h2>
          <p>The product you're looking for doesn't exist.</p>
          <Link to="/products" className="btn btn-primary mt-3">
            Back to Products
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <div className="container py-4">
      {/* Breadcrumb */}
      <nav aria-label="breadcrumb">
        <ol className="breadcrumb">
          <li className="breadcrumb-item">
            <Link to="/">Home</Link>
          </li>
          <li className="breadcrumb-item">
            <Link to="/products">Products</Link>
          </li>
          <li className="breadcrumb-item active" aria-current="page">
            {product.title}
          </li>
        </ol>
      </nav>

      {/* Product Details */}
      <div className="row">
        {/* Left Column: Image */}
        <div className="col-md-6 text-center">
          <img
            src={
              product.imageUrl ||
              "https://via.placeholder.com/800x600?text=No+Image"
            }
            alt={product.title || "Product image"}
            className="img-fluid rounded shadow-sm bg-light"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src =
                "https://via.placeholder.com/800x600?text=No+Image";
            }}
          />
        </div>

        {/* Right Column: Info */}
        <div className="col-md-6">
          <h3 className="fw-bold">{product.title}</h3>
          <p className="text-muted">{product.category}</p>

          {/* Rating */}
          {product.rating && product.rating.count > 0 && (
            <div className="mb-2">
              <span className="text-warning me-2">
                {"★".repeat(Math.floor(product.rating.average))}
                {"☆".repeat(5 - Math.floor(product.rating.average))}
              </span>
              <span className="text-muted">
                {product.rating.average.toFixed(1)} ({product.rating.count}{" "}
                reviews)
              </span>
            </div>
          )}

          {/* Price */}
          <h4 className="text-primary fw-bold mb-3">
            ${product.price.toFixed(2)}
          </h4>

          {/* Stock */}
          <p>
            {product.stock > 0 ? (
              <span className="badge bg-success">{product.stock} in stock</span>
            ) : (
              <span className="badge bg-danger">Out of Stock</span>
            )}
          </p>

          {/* Description */}
          <p className="mt-3">{product.description}</p>

          {/* Actions */}
          {product.stock > 0 && (
            <div className="mt-4">
              {/* Quantity Selector */}
              <div className="input-group mb-3" style={{ maxWidth: "140px" }}>
                <label className="input-group-text" htmlFor="quantity">
                  Qty
                </label>
                <select
                  id="quantity"
                  className="form-select"
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                >
                  {[...Array(Math.min(10, product.stock))].map((_, i) => (
                    <option key={i + 1} value={i + 1}>
                      {i + 1}
                    </option>
                  ))}
                </select>
              </div>

              {/* Add to Cart / Cart Info */}
              {isAuthenticated ? (
                isInCart(product._id) ? (
                  <div>
                    <p className="text-success fw-semibold">
                      In Cart: {getItemQuantity(product._id)} item(s)
                    </p>
                    <Link to="/cart" className="btn btn-outline-primary">
                      View Cart
                    </Link>
                  </div>
                ) : (
                  <button
                    onClick={handleAddToCart}
                    disabled={isAddingToCart}
                    className="btn btn-primary"
                  >
                    {isAddingToCart ? (
                      <span className="spinner-border spinner-border-sm me-2"></span>
                    ) : (
                      <i className="bi bi-cart-plus me-2"></i>
                    )}
                    {isAddingToCart ? "Adding..." : "Add to Cart"}
                  </button>
                )
              ) : (
                <div className="alert alert-info mt-3">
                  Please <Link to="/login">sign in</Link> to add this product to
                  your cart.
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
