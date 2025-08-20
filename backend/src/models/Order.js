const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
  },
  unitPrice: {
    type: Number,
    required: true,
    min: 0,
  },
});

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    items: [orderItemSchema],
    status: {
      type: String,
      enum: ["pending", "processing", "shipped", "delivered", "cancelled"],
      default: "pending",
    },
    shippingAddress: {
      street: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      zipCode: { type: String, required: true },
      country: { type: String, required: true },
    },
    paymentMethod: {
      type: String,
      enum: ["credit_card", "debit_card", "paypal", "cash_on_delivery"],
      required: true,
    },
    notes: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes
orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ status: 1 });
orderSchema.index({ createdAt: -1 });

// Virtual for total amount
orderSchema.virtual("totalAmount").get(function () {
  return this.items.reduce((total, item) => {
    return total + item.quantity * item.unitPrice;
  }, 0);
});

// Virtual for item count
orderSchema.virtual("itemCount").get(function () {
  return this.items.reduce((count, item) => count + item.quantity, 0);
});

// Instance method - Update status
orderSchema.methods.updateStatus = function (newStatus) {
  this.status = newStatus;
  return this.save();
};

// Instance method - Add item
orderSchema.methods.addItem = function (productId, quantity, unitPrice) {
  this.items.push({ product: productId, quantity, unitPrice });
  return this.save();
};

// Static method - Find by user
orderSchema.statics.findByUser = function (userId) {
  return this.find({ user: userId }).populate("items.product");
};

// Static method - Get recent orders
orderSchema.statics.getRecent = function (limit = 10) {
  return this.find()
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate("user items.product");
};

// Static method - Get orders by status
orderSchema.statics.getByStatus = function (status) {
  return this.find({ status }).populate("user items.product");
};

module.exports = mongoose.model("Order", orderSchema);
