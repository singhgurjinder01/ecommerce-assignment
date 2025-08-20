const express = require("express");
const {
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus,
  getUserOrders,
  cancelOrder,
} = require("../controllers/orderController");
const { validateRequest, schemas } = require("../middleware/validation");
const { verifyToken, requireAdmin } = require("../middleware/auth");
const { paginate } = require("../middleware/pagination");

const router = express.Router();

// Customer routes
router.post("/", verifyToken, validateRequest(schemas.order), createOrder);
router.get("/my-orders", verifyToken, paginate, getUserOrders);
router.get("/:id", verifyToken, getOrderById);
router.patch("/:id/cancel", verifyToken, cancelOrder);

// Admin routes
router.get("/", verifyToken, requireAdmin, paginate, getOrders);
router.patch("/:id/status", verifyToken, requireAdmin, updateOrderStatus);

module.exports = router;
