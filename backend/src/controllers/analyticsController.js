const Order = require("../models/Order");
const Product = require("../models/Product");
const Review = require("../models/Review");
const User = require("../models/User");
const mongoose = require("mongoose");

const getTopProducts = async (req, res) => {
  try {
    const { startDate, endDate, limit = 10 } = req.query;

    let matchCondition = {};
    if (startDate || endDate) {
      matchCondition.createdAt = {};
      if (startDate) matchCondition.createdAt.$gte = new Date(startDate);
      if (endDate) matchCondition.createdAt.$lte = new Date(endDate);
    }

    const topProducts = await Order.aggregate([
      { $match: matchCondition },
      { $unwind: "$items" },
      {
        $group: {
          _id: "$items.product",
          totalRevenue: {
            $sum: { $multiply: ["$items.quantity", "$items.unitPrice"] },
          },
          unitsSold: { $sum: "$items.quantity" },
          orderCount: { $sum: 1 },
        },
      },
      { $sort: { totalRevenue: -1 } },
      { $limit: parseInt(limit) },
      {
        $lookup: {
          from: "products",
          localField: "_id",
          foreignField: "_id",
          as: "product",
        },
      },
      { $unwind: "$product" },
      {
        $project: {
          _id: 1,
          title: "$product.title",
          category: "$product.category",
          totalRevenue: 1,
          unitsSold: 1,
          orderCount: 1,
        },
      },
    ]);

    res.json(topProducts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getSalesByCategory = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    let matchCondition = {};
    if (startDate || endDate) {
      matchCondition.createdAt = {};
      if (startDate) matchCondition.createdAt.$gte = new Date(startDate);
      if (endDate) matchCondition.createdAt.$lte = new Date(endDate);
    }

    const salesByCategory = await Order.aggregate([
      { $match: matchCondition },
      { $unwind: "$items" },
      {
        $lookup: {
          from: "products",
          localField: "items.product",
          foreignField: "_id",
          as: "product",
        },
      },
      { $unwind: "$product" },
      {
        $group: {
          _id: "$product.category",
          totalRevenue: {
            $sum: { $multiply: ["$items.quantity", "$items.unitPrice"] },
          },
          unitsSold: { $sum: "$items.quantity" },
          orderCount: { $sum: 1 },
        },
      },
      { $sort: { totalRevenue: -1 } },
    ]);

    const totalRevenue = salesByCategory.reduce(
      (sum, category) => sum + category.totalRevenue,
      0
    );

    const salesWithPercentage = salesByCategory.map((category) => ({
      ...category,
      percentage:
        totalRevenue > 0
          ? ((category.totalRevenue / totalRevenue) * 100).toFixed(2)
          : 0,
    }));

    res.json(salesWithPercentage);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getMonthlyAOV = async (req, res) => {
  try {
    const { year = new Date().getFullYear() } = req.query;

    const monthlyAOV = await Order.aggregate([
      {
        $match: {
          createdAt: {
            $gte: new Date(`${year}-01-01`),
            $lte: new Date(`${year}-12-31`),
          },
          status: { $ne: "cancelled" },
        },
      },
      { $unwind: "$items" },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
            orderId: "$_id",
          },
          orderTotal: {
            $sum: { $multiply: ["$items.quantity", "$items.unitPrice"] },
          },
        },
      },
      {
        $group: {
          _id: {
            year: "$_id.year",
            month: "$_id.month",
          },
          totalRevenue: { $sum: "$orderTotal" },
          orderCount: { $sum: 1 },
        },
      },
      {
        $project: {
          year: "$_id.year",
          month: "$_id.month",
          averageOrderValue: { $divide: ["$totalRevenue", "$orderCount"] },
          totalRevenue: 1,
          orderCount: 1,
        },
      },
      { $sort: { year: 1, month: 1 } },
    ]);

    res.json(monthlyAOV);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getRepeatCustomers = async (req, res) => {
  try {
    const repeatCustomers = await Order.aggregate([
      { $unwind: "$items" },
      {
        $group: {
          _id: { user: "$user", orderId: "$_id" },
          orderTotal: { $sum: { $multiply: ["$items.quantity", "$items.unitPrice"] } },
          createdAt: { $first: "$createdAt" },
        },
      },
      {
        $group: {
          _id: "$_id.user",
          orderCount: { $sum: 1 },
          totalSpent: { $sum: "$orderTotal" },
          firstOrder: { $min: "$createdAt" },
          lastOrder: { $max: "$createdAt" },
        },
      },
      { $match: { orderCount: { $gt: 1 } } },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "user",
        },
      },
      { $unwind: "$user" },
      {
        $project: {
          _id: 1,
          email: "$user.email",
          firstName: "$user.firstName",
          lastName: "$user.lastName",
          orderCount: 1,
          totalSpent: 1,
          firstOrder: 1,
          lastOrder: 1,
          averageOrderValue: { $divide: ["$totalSpent", "$orderCount"] },
        },
      },
      { $sort: { orderCount: -1, totalSpent: -1 } },
    ]);

    res.json(repeatCustomers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getProductRatingsHistogram = async (req, res) => {
  try {
    const { productId } = req.query;

    let matchCondition = {};
    if (productId) {
      matchCondition.product = new mongoose.Types.ObjectId(productId);
    }

    const ratingsHistogram = await Review.aggregate([
      { $match: matchCondition },
      {
        $group: {
          _id: "$rating",
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Ensure all ratings 1-5 are represented
    const fullHistogram = [1, 2, 3, 4, 5].map((rating) => {
      const found = ratingsHistogram.find((item) => item._id === rating);
      return {
        rating,
        count: found ? found.count : 0,
      };
    });

    const totalReviews = fullHistogram.reduce(
      (sum, item) => sum + item.count,
      0
    );
    const averageRating =
      totalReviews > 0
        ? fullHistogram.reduce(
            (sum, item) => sum + item.rating * item.count,
            0
          ) / totalReviews
        : 0;

    res.json({
      histogram: fullHistogram,
      totalReviews,
      averageRating: parseFloat(averageRating.toFixed(2)),
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalProducts = await Product.countDocuments();
    const totalOrders = await Order.countDocuments();
    const totalRevenue = await Order.aggregate([
      { $match: { status: { $ne: "cancelled" } } },
      { $unwind: "$items" },
      {
        $group: {
          _id: null,
          total: {
            $sum: { $multiply: ["$items.quantity", "$items.unitPrice"] },
          },
        },
      },
    ]);

    res.json({
      totalUsers,
      totalProducts,
      totalOrders,
      totalRevenue: totalRevenue[0]?.total || 0,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  getTopProducts,
  getSalesByCategory,
  getMonthlyAOV,
  getRepeatCustomers,
  getProductRatingsHistogram,
  getDashboardStats,
};
