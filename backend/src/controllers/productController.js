const Product = require("../models/Product");
const Review = require("../models/Review");

const getProducts = async (req, res) => {
  try {
    const { page, limit, skip } = req.pagination;
    const {
      category,
      minPrice,
      maxPrice,
      sortBy = "createdAt",
      sortOrder = "desc",
    } = req.query;

    // Build filter object
    let filter = { isActive: true };

    if (category) {
      filter.category = new RegExp(category, "i");
    }

    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = parseFloat(minPrice);
      if (maxPrice) filter.price.$lte = parseFloat(maxPrice);
    }

    // Build sort object
    const sortObj = {};
    sortObj[sortBy] = sortOrder === "desc" ? -1 : 1;

    // Execute queries in parallel
    const [products, totalCount] = await Promise.all([
      Product.find(filter).sort(sortObj).skip(skip).limit(limit).lean(),
      Product.countDocuments(filter),
    ]);

    // Calculate pagination metadata
    const totalPages = Math.ceil(totalCount / limit);

    res.json({
      products,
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

const getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await Product.findById(id);
    if (!product || !product.isActive) {
      return res.status(404).json({ error: "Product not found" });
    }

    // Get reviews and average rating
    const [reviews, ratingData] = await Promise.all([
      Review.find({ product: id })
        .populate("user", "firstName lastName")
        .sort({ createdAt: -1 })
        .limit(10),
      Review.getAverageRating(id),
    ]);

    const productWithReviews = {
      ...product.toObject(),
      reviews,
      averageRating: ratingData.avgRating,
      reviewCount: ratingData.count,
    };

    res.json(productWithReviews);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const searchProducts = async (req, res) => {
  try {
    const { page, limit, skip } = req.pagination;
    const { q: searchTerm } = req.query;

    if (!searchTerm) {
      return res.status(400).json({ error: "Search term is required" });
    }

    // Enhanced search query - combines text search with regex for better partial matching
    const textSearchQuery = {
      $text: { $search: searchTerm },
      isActive: true,
    };
    
    const regexSearchQuery = {
      $or: [
        { title: { $regex: searchTerm, $options: 'i' } },
        { description: { $regex: searchTerm, $options: 'i' } },
        { category: { $regex: searchTerm, $options: 'i' } }
      ],
      isActive: true,
    };

    // Try text search first, fallback to regex search if no results
    let products, totalCount;
    
    try {
      [products, totalCount] = await Promise.all([
        Product.find(textSearchQuery, { score: { $meta: "textScore" } })
          .sort({ score: { $meta: "textScore" } })
          .skip(skip)
          .limit(limit),
        Product.countDocuments(textSearchQuery),
      ]);
      
      // If text search returns no results, try regex search
      if (products.length === 0) {
        [products, totalCount] = await Promise.all([
          Product.find(regexSearchQuery)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit),
          Product.countDocuments(regexSearchQuery),
        ]);
      }
    } catch (textSearchError) {
      // Fallback to regex search if text search fails
      [products, totalCount] = await Promise.all([
        Product.find(regexSearchQuery)
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(limit),
        Product.countDocuments(regexSearchQuery),
      ]);
    }

    const totalPages = Math.ceil(totalCount / limit);

    res.json({
      products,
      pagination: {
        currentPage: page,
        totalPages,
        totalCount,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
        limit,
      },
      searchTerm,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const createProduct = async (req, res) => {
  try {
    const productData = req.body;

    const product = new Product(productData);
    await product.save();

    res.status(201).json({
      message: "Product created successfully",
      product,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const product = await Product.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    res.json({
      message: "Product updated successfully",
      product,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    // Soft delete by setting isActive to false
    const product = await Product.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true }
    );

    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    res.json({
      message: "Product deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  searchProducts,
};
