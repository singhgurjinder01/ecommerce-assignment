const express = require("express");
const {
  getTopProducts,
  getSalesByCategory,
  getMonthlyAOV,
  getRepeatCustomers,
  getProductRatingsHistogram,
  getDashboardStats,
} = require("../controllers/analyticsController");
const { verifyToken, requireAdmin } = require("../middleware/auth");

const router = express.Router();

// All analytics routes require admin access
router.use(verifyToken, requireAdmin);

router.get("/top-products", getTopProducts);
router.get("/sales-by-category", getSalesByCategory);
router.get("/monthly-aov", getMonthlyAOV);
router.get("/repeat-customers", getRepeatCustomers);
router.get("/product-ratings-histogram", getProductRatingsHistogram);
router.get("/dashboard-stats", getDashboardStats);

module.exports = router;
