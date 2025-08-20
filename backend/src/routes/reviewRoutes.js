const express = require("express");
const {
  createReview,
  getProductReviews,
  updateReview,
  deleteReview,
  getUserReviews,
} = require("../controllers/reviewController");
const { validateRequest, schemas } = require("../middleware/validation");
const { verifyToken } = require("../middleware/auth");
const { paginate } = require("../middleware/pagination");

const router = express.Router();

// Public routes
router.get("/product/:productId", paginate, getProductReviews);

// Protected routes
router.post("/", verifyToken, validateRequest(schemas.review), createReview);
router.get("/my-reviews", verifyToken, paginate, getUserReviews);
router.put("/:id", verifyToken, validateRequest(schemas.review), updateReview);
router.delete("/:id", verifyToken, deleteReview);

module.exports = router;
