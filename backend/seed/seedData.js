const mongoose = require("mongoose");
const Product = require("../src/models/Product");
const User = require("../src/models/User");
require("dotenv").config();

const connectDB = async () => {
  try {
    await mongoose.connect(
      process.env.MONGODB_URI ||
        "mongodb+srv://sensationsolutionsin:97G1KH7aAEgiZ1Xe@cluster0.xnsitaj.mongodb.net/ecommerce",
      {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      }
    );
    console.log("MongoDB connected successfully");
  } catch (error) {
    console.error("MongoDB connection error:", error);
    process.exit(1);
  }
};

// Sample product data with diverse categories
const sampleProducts = [
  // Electronics
  {
    title: "Wireless Bluetooth Headphones",
    description: "High-quality wireless headphones with noise cancellation, 30-hour battery life, and premium sound quality. Perfect for music lovers and professionals.",
    category: "Electronics",
    price: 99.99,
    stock: 50,
    imageUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500"
  },
  {
    title: "Smartphone - Latest Model",
    description: "Latest generation smartphone with advanced camera system, 5G connectivity, and all-day battery life. 128GB storage and premium build quality.",
    category: "Electronics",
    price: 799.99,
    stock: 30,
    imageUrl: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500"
  },
  {
    title: "4K Ultra HD Smart TV",
    description: "55-inch 4K Ultra HD Smart TV with HDR, built-in streaming apps, and voice control. Perfect for home entertainment.",
    category: "Electronics",
    price: 649.99,
    stock: 15,
    imageUrl: "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=500"
  },
  {
    title: "Gaming Laptop",
    description: "High-performance gaming laptop with RTX graphics, 16GB RAM, and fast SSD storage. Perfect for gaming and creative work.",
    category: "Electronics",
    price: 1299.99,
    stock: 12,
    imageUrl: "https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?w=500"
  },
  {
    title: "Wireless Charging Pad",
    description: "Fast wireless charging pad compatible with all Qi-enabled devices. Sleek design with LED indicator.",
    category: "Electronics",
    price: 29.99,
    stock: 100,
    imageUrl: "https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?w=500"
  },

  // Clothing
  {
    title: "Classic Cotton T-Shirt",
    description: "Premium quality cotton t-shirt in various colors. Comfortable fit and durable fabric. Perfect for everyday wear.",
    category: "Clothing",
    price: 19.99,
    stock: 200,
    imageUrl: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500"
  },
  {
    title: "Denim Jeans - Slim Fit",
    description: "Classic slim-fit denim jeans made from premium denim. Comfortable and stylish for any occasion.",
    category: "Clothing",
    price: 79.99,
    stock: 75,
    imageUrl: "https://images.unsplash.com/photo-1542272604-787c3835535d?w=500"
  },
  {
    title: "Winter Jacket",
    description: "Warm and stylish winter jacket with water-resistant coating and insulated lining. Perfect for cold weather.",
    category: "Clothing",
    price: 149.99,
    stock: 40,
    imageUrl: "https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=500"
  },
  {
    title: "Sneakers - Athletic Style",
    description: "Comfortable athletic sneakers with breathable material and cushioned sole. Great for sports and casual wear.",
    category: "Clothing",
    price: 89.99,
    stock: 80,
    imageUrl: "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=500"
  },
  {
    title: "Formal Dress Shirt",
    description: "Professional dress shirt made from high-quality cotton. Perfect for business meetings and formal occasions.",
    category: "Clothing",
    price: 59.99,
    stock: 60,
    imageUrl: "https://images.unsplash.com/photo-1564859228273-274232fdb516?w=500"
  },

  // Home & Garden
  {
    title: "Indoor Plant - Monstera",
    description: "Beautiful Monstera deliciosa plant perfect for indoor decoration. Low maintenance and air-purifying qualities.",
    category: "Home & Garden",
    price: 34.99,
    stock: 25,
    imageUrl: "https://images.unsplash.com/photo-1545239705-1564e58b9e8c?w=500"
  },
  {
    title: "Coffee Maker Machine",
    description: "Premium coffee maker with programmable features, thermal carafe, and automatic shut-off. Makes perfect coffee every time.",
    category: "Home & Garden",
    price: 129.99,
    stock: 35,
    imageUrl: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=500"
  },
  {
    title: "Decorative Throw Pillow",
    description: "Soft and comfortable decorative throw pillow with modern design. Adds style to any living space.",
    category: "Home & Garden",
    price: 24.99,
    stock: 90,
    imageUrl: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=500"
  },
  {
    title: "LED Desk Lamp",
    description: "Modern LED desk lamp with adjustable brightness and color temperature. Perfect for reading and working.",
    category: "Home & Garden",
    price: 49.99,
    stock: 55,
    imageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=500"
  },
  {
    title: "Kitchen Knife Set",
    description: "Professional kitchen knife set with sharp stainless steel blades and ergonomic handles. Includes cutting board.",
    category: "Home & Garden",
    price: 89.99,
    stock: 42,
    imageUrl: "https://images.unsplash.com/photo-1593618998160-e34014e67541?w=500"
  },

  // Books
  {
    title: "The Art of Programming",
    description: "Comprehensive guide to modern programming techniques and best practices. Perfect for developers of all levels.",
    category: "Books",
    price: 39.99,
    stock: 120,
    imageUrl: "https://images.unsplash.com/photo-1516979187457-637abb4f9353?w=500"
  },
  {
    title: "Mindfulness and Meditation",
    description: "Practical guide to mindfulness and meditation techniques for stress reduction and mental clarity.",
    category: "Books",
    price: 24.99,
    stock: 85,
    imageUrl: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=500"
  },
  {
    title: "Business Strategy Handbook",
    description: "Essential business strategy book covering modern entrepreneurship, leadership, and market analysis.",
    category: "Books",
    price: 34.99,
    stock: 70,
    imageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=500"
  },
  {
    title: "Cooking Masterclass",
    description: "Professional cooking techniques and recipes from world-renowned chefs. Includes beautiful photography.",
    category: "Books",
    price: 44.99,
    stock: 95,
    imageUrl: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500"
  },
  {
    title: "Photography Fundamentals",
    description: "Complete guide to photography covering composition, lighting, and digital editing techniques.",
    category: "Books",
    price: 29.99,
    stock: 110,
    imageUrl: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=500"
  },

  // Sports & Fitness
  {
    title: "Yoga Mat - Premium Quality",
    description: "High-quality yoga mat with excellent grip and cushioning. Perfect for yoga, pilates, and general fitness.",
    category: "Sports & Fitness",
    price: 39.99,
    stock: 65,
    imageUrl: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=500"
  },
  {
    title: "Adjustable Dumbbells Set",
    description: "Space-saving adjustable dumbbells with multiple weight options. Perfect for home gym workouts.",
    category: "Sports & Fitness",
    price: 199.99,
    stock: 28,
    imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=500"
  },
  {
    title: "Running Shoes - Performance",
    description: "High-performance running shoes with advanced cushioning and breathable upper. Perfect for long-distance running.",
    category: "Sports & Fitness",
    price: 119.99,
    stock: 45,
    imageUrl: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500"
  },
  {
    title: "Fitness Tracker Watch",
    description: "Advanced fitness tracker with heart rate monitoring, GPS, and smartphone connectivity. Track all your activities.",
    category: "Sports & Fitness",
    price: 159.99,
    stock: 38,
    imageUrl: "https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=500"
  },
  {
    title: "Resistance Bands Set",
    description: "Complete resistance bands set with various resistance levels. Perfect for strength training and rehabilitation.",
    category: "Sports & Fitness",
    price: 24.99,
    stock: 88,
    imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=500"
  },

  // Beauty & Personal Care
  {
    title: "Organic Face Moisturizer",
    description: "Premium organic face moisturizer with natural ingredients. Suitable for all skin types and provides deep hydration.",
    category: "Beauty & Personal Care",
    price: 32.99,
    stock: 75,
    imageUrl: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=500"
  },
  {
    title: "Electric Toothbrush",
    description: "Advanced electric toothbrush with multiple cleaning modes and smart timer. Promotes better oral health.",
    category: "Beauty & Personal Care",
    price: 79.99,
    stock: 52,
    imageUrl: "https://images.unsplash.com/photo-1607613009820-a29f7bb81c04?w=500"
  },
  {
    title: "Hair Styling Kit",
    description: "Professional hair styling kit with multiple attachments for different hair types and styling needs.",
    category: "Beauty & Personal Care",
    price: 89.99,
    stock: 33,
    imageUrl: "https://images.unsplash.com/photo-1522338140262-f46f5913618a?w=500"
  },
  {
    title: "Vitamin C Serum",
    description: "Potent vitamin C serum for brightening skin and reducing signs of aging. Dermatologist recommended formula.",
    category: "Beauty & Personal Care",
    price: 28.99,
    stock: 95,
    imageUrl: "https://images.unsplash.com/photo-1570194065650-d99fb4beaa7a?w=500"
  },
  {
    title: "Men's Grooming Kit",
    description: "Complete men's grooming kit with beard trimmer, razor, and skincare products. Perfect for daily grooming routine.",
    category: "Beauty & Personal Care",
    price: 69.99,
    stock: 44,
    imageUrl: "https://images.unsplash.com/photo-1503602642458-232111445657?w=500"
  }
];

// Create a default admin user if it doesn't exist
const createAdminUser = async () => {
  try {
    const existingAdmin = await User.findOne({ email: "admin@ecommerce.com" });
    
    if (!existingAdmin) {
      const admin = new User({
        email: "admin@ecommerce.com",
        password: "admin123456", // Will be hashed automatically by the pre-save middleware
        firstName: "Admin",
        lastName: "User",
        role: "admin"
      });
      
      await admin.save();
      console.log("✅ Admin user created successfully");
      console.log("📧 Email: admin@ecommerce.com");
      console.log("🔐 Password: admin123456");
    } else {
      console.log("ℹ️ Admin user already exists");
    }
  } catch (error) {
    console.error("❌ Error creating admin user:", error.message);
  }
};

// Create sample customer users
const createSampleUsers = async () => {
  try {
    const sampleUsers = [
      {
        email: "customer1@example.com",
        password: "password123",
        firstName: "John",
        lastName: "Doe",
        role: "customer"
      },
      {
        email: "customer2@example.com",
        password: "password123",
        firstName: "Jane",
        lastName: "Smith",
        role: "customer"
      },
      {
        email: "customer3@example.com",
        password: "password123",
        firstName: "Mike",
        lastName: "Johnson",
        role: "customer"
      }
    ];

    for (const userData of sampleUsers) {
      const existingUser = await User.findOne({ email: userData.email });
      if (!existingUser) {
        const user = new User(userData);
        await user.save();
        console.log(`✅ Created customer: ${userData.email}`);
      }
    }
  } catch (error) {
    console.error("❌ Error creating sample users:", error.message);
  }
};

const seedProducts = async () => {
  try {
    // Clear existing products
    await Product.deleteMany({});
    console.log("🗑️ Cleared existing products");

    // Insert sample products
    const insertedProducts = await Product.insertMany(sampleProducts);
    console.log(`✅ Successfully seeded ${insertedProducts.length} products`);

    // Display summary
    const categoryCount = {};
    insertedProducts.forEach(product => {
      categoryCount[product.category] = (categoryCount[product.category] || 0) + 1;
    });

    console.log("\n📊 Products by category:");
    Object.entries(categoryCount).forEach(([category, count]) => {
      console.log(`   ${category}: ${count} products`);
    });

    console.log(`\n💰 Price range: $${Math.min(...insertedProducts.map(p => p.price))} - $${Math.max(...insertedProducts.map(p => p.price))}`);
    console.log(`📦 Total stock: ${insertedProducts.reduce((sum, p) => sum + p.stock, 0)} items`);

  } catch (error) {
    console.error("❌ Error seeding products:", error.message);
  }
};

const seedDatabase = async () => {
  try {
    console.log("🚀 Starting database seeding...\n");
    
    await connectDB();
    await createAdminUser();
    await createSampleUsers();
    await seedProducts();
    
    console.log("\n🎉 Database seeding completed successfully!");
    console.log("\n📝 Next steps:");
    console.log("1. Start the server: npm start");
    console.log("2. Access Swagger docs: http://localhost:3001/api-docs");
    console.log("3. Login as admin to manage products");
    console.log("4. Use customer accounts to test the shopping experience");
    
    process.exit(0);
  } catch (error) {
    console.error("❌ Seeding failed:", error);
    process.exit(1);
  }
};

// Run the seeding process
seedDatabase();
