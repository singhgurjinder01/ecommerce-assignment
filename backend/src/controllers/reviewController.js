const Review = require("../models/Review");
const Order = require("../models/Order");
const Product = require("../models/Product");

const createReview = async (req, res) => {
  try {
    const { product, rating, comment } = req.body;
    const userId = req.user._id;

    // Check if product exists
    const productExists = await Product.findById(product);
    if (!productExists || !productExists.isActive) {
      return res.status(404).json({ error: "Product not found" });
    }

    // Check if user has purchased this product
    const hasOrdered = await Order.findOne({
      user: userId,
      "items.product": product,
      status: { $in: ["delivered", "shipped"] },
    });

    if (!hasOrdered) {
      return res.status(400).json({
        error: "You can only review products you have purchased",
      });
    }

    // Check if user has already reviewed this product
    const existingReview = await Review.findOne({
      user: userId,
      product,
    });

    if (existingReview) {
      return res.status(400).json({
        error: "You have already reviewed this product",
      });
    }

    // Create review
    const review = new Review({
      product,
      user: userId,
      rating,
      comment,
      isVerified: true, // Since we verified purchase above
    });

    await review.save();
    await review.populate("user", "firstName lastName");

    res.status(201).json({
      message: "Review created successfully",
      review,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getProductReviews = async (req, res) => {
  try {
    const { productId } = req.params;
    const { page, limit, skip } = req.pagination;
    const { rating, sortBy = "createdAt", sortOrder = "desc" } = req.query;

    // Build filter
    let filter = { product: productId };
    if (rating) {
      filter.rating = parseInt(rating);
    }

    // Build sort object
    const sortObj = {};
    sortObj[sortBy] = sortOrder === "desc" ? -1 : 1;

    const [reviews, totalCount, ratingData] = await Promise.all([
      Review.find(filter)
        .populate("user", "firstName lastName")
        .sort(sortObj)
        .skip(skip)
        .limit(limit),
      Review.countDocuments(filter),
      Review.getAverageRating(productId),
    ]);

    const totalPages = Math.ceil(totalCount / limit);

    res.json({
      reviews,
      pagination: {
        currentPage: page,
        totalPages,
        totalCount,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
        limit,
      },
      averageRating: ratingData.avgRating,
      totalReviews: ratingData.count,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getUserReviews = async (req, res) => {
  try {
    const { page, limit, skip } = req.pagination;
    const userId = req.user._id;

    const [reviews, totalCount] = await Promise.all([
      Review.find({ user: userId })
        .populate("product", "title category price imageUrl")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Review.countDocuments({ user: userId }),
    ]);

    const totalPages = Math.ceil(totalCount / limit);

    res.json({
      reviews,
      pagination: {
        currentPage: page,
        totalPages,
        totalCount,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
        limit,
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const updateReview = async (req, res) => {
  try {
    const { id } = req.params;
    const { rating, comment } = req.body;
    const userId = req.user._id;

    const review = await Review.findOne({ _id: id, user: userId });

    if (!review) {
      return res.status(404).json({ error: "Review not found" });
    }

    review.rating = rating;
    review.comment = comment;
    await review.save();

    await review.populate("user", "firstName lastName");
    await review.populate("product", "title category");

    res.json({
      message: "Review updated successfully",
      review,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const deleteReview = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const review = await Review.findOneAndDelete({ _id: id, user: userId });

    if (!review) {
      return res.status(404).json({ error: "Review not found" });
    }

    res.json({
      message: "Review deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  createReview,
  getProductReviews,
  updateReview,
  deleteReview,
  getUserReviews,
};
