const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      required: true,
      trim: true,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes
reviewSchema.index({ product: 1, user: 1 }, { unique: true });
reviewSchema.index({ product: 1, rating: -1 });
reviewSchema.index({ createdAt: -1 });

// Virtual for rating text
reviewSchema.virtual("ratingText").get(function () {
  const ratings = {
    1: "Poor",
    2: "Fair",
    3: "Good",
    4: "Very Good",
    5: "Excellent",
  };
  return ratings[this.rating];
});

// Instance method - Mark as verified
reviewSchema.methods.markAsVerified = function () {
  this.isVerified = true;
  return this.save();
};

// Static method - Find by product
reviewSchema.statics.findByProduct = function (productId) {
  return this.find({ product: productId }).populate(
    "user",
    "firstName lastName"
  );
};

// Static method - Get average rating for product
reviewSchema.statics.getAverageRating = async function (productId) {
  const result = await this.aggregate([
    { $match: { product: new mongoose.Types.ObjectId(productId) } },
    {
      $group: { _id: null, avgRating: { $avg: "$rating" }, count: { $sum: 1 } },
    },
  ]);
  return result[0] || { avgRating: 0, count: 0 };
};

// Static method - Get rating distribution
reviewSchema.statics.getRatingDistribution = async function (productId) {
  return this.aggregate([
    { $match: { product: new mongoose.Types.ObjectId(productId) } },
    { $group: { _id: "$rating", count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
  ]);
};

module.exports = mongoose.model("Review", reviewSchema);
