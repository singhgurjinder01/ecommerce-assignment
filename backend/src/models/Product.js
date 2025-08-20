const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    stock: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    imageUrl: {
      type: String,
      default: "",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes
productSchema.index({ category: 1, price: 1 });
productSchema.index({ title: "text", description: "text" });
productSchema.index({ createdAt: -1 });

// Virtual for availability status
productSchema.virtual("availability").get(function () {
  return this.stock > 0 ? "In Stock" : "Out of Stock";
});

// Virtual to populate reviews
productSchema.virtual("reviews", {
  ref: "Review",
  localField: "_id",
  foreignField: "product",
});

// Instance method - Check if product is available
productSchema.methods.isAvailable = function (quantity = 1) {
  return this.stock >= quantity && this.isActive;
};

// ✅ Correct
productSchema.methods.updateStock = function (quantity) {
  this.stock = Math.max(0, this.stock + quantity);
  return this.save();
};

// Static method - Find by category
productSchema.statics.findByCategory = function (category) {
  return this.find({ category, isActive: true });
};

// Static method - Search products
productSchema.statics.searchProducts = function (searchTerm) {
  return this.find({
    $text: { $search: searchTerm },
    isActive: true,
  });
};

// Static method - Get featured products
productSchema.statics.getFeatured = function (limit = 10) {
  return this.find({ isActive: true }).sort({ createdAt: -1 }).limit(limit);
};

module.exports = mongoose.model("Product", productSchema);
