# E-Commerce Analytics Platform - Documentation

## Overview

This is a full-stack e-commerce analytics platform built with MongoDB, Node.js/Express, React, and Docker. The platform provides comprehensive product management, order processing, user authentication, and advanced analytics capabilities.

## 🚀 Quick Start

### Prerequisites

- Docker and Docker Compose installed
- Node.js 16+ (for local development)
- Git

### Running the Application

1. **Clone the repository**

   ```bash
   git clone https://github.com/singhgurjinder01/ecommerce-assignment.git
   cd ecommerce-analytics
   ```

2. **Start with Docker Compose**

   ```bash
   docker-compose up --build
   ```

3. **Access the application**

   - Frontend: http://localhost:3000
   - Backend API: http://localhost:3001
   - MongoDB: localhost:27017

4. **Seed the database** (optional)
   ```bash
   cd backend
   npm run seed
   ```

## 📋 Requirements Fulfillment Status

### ✅ **COMPLETED REQUIREMENTS**

#### **Database & Schema Design**

- ✅ MongoDB collections: Users, Products, Orders, Reviews
- ✅ User schema with roles (admin/customer), hashed passwords, refresh tokens array
- ✅ Product schema with title, category, price, stock, timestamps
- ✅ Order schema with user reference, items array, status
- ✅ Review schema with product/user references, rating, comment
- ✅ Proper indexing on key fields (email, role, category, etc.)
- ✅ Virtual properties (e.g., User.fullName)
- ✅ Static methods (e.g., User.findByEmail, User.getAdmins)
- ✅ Instance methods (e.g., User.comparePassword, User.addRefreshToken)

#### **Authentication System**

- ✅ JWT access tokens (short-lived) and refresh tokens (long-lived)
- ✅ Refresh tokens stored in database and httpOnly cookies
- ✅ Login, token refresh, and logout endpoints
- ✅ Authentication middleware for protected routes
- ✅ Secure password hashing with bcrypt

#### **Backend Architecture**

- ✅ Clean project structure: models, controllers, routes, middleware, services
- ✅ Authentication middleware
- ✅ Validation middleware (using Joi)
- ✅ Request logging middleware (Morgan)
- ✅ Error handling middleware
- ✅ Pagination middleware

#### **API Endpoints**

- ✅ Product listing with filters and pagination
- ✅ Order creation and retrieval
- ✅ Review posting with one-review-per-user-per-product constraint
- ✅ User authentication (login, register, refresh, logout)
- ✅ Admin analytics endpoints

#### **Analytics Module (Admin Only)**

- ✅ MongoDB aggregation pipelines for:
  - Top products by revenue and units sold
  - Sales by category
  - Average order value by month
  - Repeat customers analysis
  - Product ratings histogram

#### **Frontend Implementation**

- ✅ React with hooks (useState, useEffect, useMemo, useCallback)
- ✅ Login and registration pages
- ✅ Comprehensive dashboard with analytics
- ✅ Product catalog with search and filtering
- ✅ Shopping cart functionality
- ✅ Order management
- ✅ Admin panel for analytics
- ✅ Custom Axios instance with token injection
- ✅ Automatic token refresh on 401 responses
- ✅ Custom hooks: useApi, useAuth, useCart, useDebounce
- ✅ Responsive design with React Bootstrap

#### **JavaScript Fundamentals**

- ✅ Utility functions: debounce, deepClone, groupBy, compose, retry, uniqueBy
- ✅ Array processing: calculateTotalRevenue, getTopCustomersBySpend, getFrequentlySoldProducts
- ✅ Unit tests setup (Jest configuration)

#### **Dockerization**

- ✅ Complete Docker setup with docker-compose.yml
- ✅ MongoDB, backend, and frontend services
- ✅ Container networking
- ✅ Individual Dockerfiles for each service
- ✅ Environment variable configuration
- ✅ Volume persistence for MongoDB

#### **Additional Features**

- ✅ Comprehensive seed data with 25+ products across 6 categories
- ✅ Error boundaries and loading states
- ✅ Toast notifications
- ✅ Swagger API documentation setup
- ✅ Security headers with Helmet
- ✅ CORS configuration

### 🔄 **PARTIALLY COMPLETED**

#### **Testing**

- ⚠️ Jest configuration present but limited test coverage
- ⚠️ Frontend testing setup available but needs more comprehensive tests
- ⚠️ Backend utility functions ready for testing

### ❌ **PENDING REQUIREMENTS**

#### **Advanced Features (Bonus)**

- ❌ Caching implementation
- ❌ Rate limiting
- ❌ CI/CD pipeline setup
- ❌ Advanced API documentation tooling

## 🏗️ Architecture Overview

### **Backend Structure**

```
backend/
├── src/
│   ├── models/          # Mongoose schemas
│   ├── controllers/     # Route handlers
│   ├── routes/          # API routes
│   ├── middleware/      # Custom middleware
│   ├── services/        # Business logic
│   ├── utils/           # Utility functions
│   └── config/          # Configuration files
├── seed/                # Database seeding
└── tests/               # Test files
```

### **Frontend Structure**

```
frontend/src/
├── components/          # React components
│   ├── auth/           # Authentication components
│   ├── products/       # Product-related components
│   ├── orders/         # Order management
│   ├── analytics/      # Analytics dashboards
│   ├── admin/          # Admin panel
│   └── common/         # Shared components
├── hooks/              # Custom React hooks
├── services/           # API services
├── utils/              # Utility functions
└── styles/             # CSS styles
```

## 🔐 Authentication Flow

1. **Login**: User provides credentials
2. **Token Generation**: Server generates access token (15min) and refresh token (7 days)
3. **Token Storage**: Refresh token stored in httpOnly cookie and database
4. **API Requests**: Access token sent in Authorization header
5. **Token Refresh**: Automatic refresh when access token expires
6. **Logout**: Refresh tokens removed from database and cookies

## 📊 Analytics Features

### **Available Analytics (Admin Only)**

1. **Top Products Dashboard**

   - Products by revenue
   - Products by units sold
   - Date range filtering

2. **Sales by Category**

   - Revenue breakdown by category
   - Percentage distribution
   - Visual pie charts

3. **Monthly Average Order Value**

   - AOV trends over time
   - Month-over-month comparison
   - Interactive charts

4. **Customer Analytics**

   - Repeat customer identification
   - Customer lifetime value
   - Purchase frequency analysis

5. **Product Ratings**
   - Rating distribution histogram
   - Average ratings by category
   - Review sentiment analysis

## 🛠️ API Documentation

### **Authentication Endpoints**

```
POST /api/auth/register    # User registration
POST /api/auth/login       # User login
POST /api/auth/refresh     # Refresh access token
POST /api/auth/logout      # User logout
```

### **Product Endpoints**

```
GET  /api/products         # List products (with filters)
GET  /api/products/:id     # Get single product
POST /api/products/search  # Search products
```

### **Order Endpoints**

```
GET  /api/orders           # Get user orders
POST /api/orders           # Create new order
GET  /api/orders/:id       # Get single order
```

### **Analytics Endpoints (Admin Only)**

```
GET  /api/analytics/top-products     # Top products by revenue/units
GET  /api/analytics/sales-category   # Sales by category
GET  /api/analytics/monthly-aov      # Monthly average order value
GET  /api/analytics/repeat-customers # Repeat customer analysis
GET  /api/analytics/product-ratings  # Product ratings histogram
```

## 🧪 Testing

### **Running Tests**

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test
```

### **Test Coverage Areas**

- Utility functions (debounce, deepClone, etc.)
- Authentication middleware
- API endpoints
- React components
- Custom hooks

## 🔧 Development Setup

### **Local Development**

1. **Backend Setup**

   ```bash
   cd backend
   npm install
   cp .env.example .env  # Configure environment variables
   npm run dev
   ```

2. **Frontend Setup**

   ```bash
   cd frontend
   npm install
   npm start
   ```

3. **MongoDB Setup**
   - Use Docker: `docker run -d -p 27017:27017 mongo:latest`
   - Or install locally

### **Environment Variables**

**Backend (.env)**

```
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/ecommerce
JWT_SECRET=your-jwt-secret
JWT_REFRESH_SECRET=your-refresh-secret
FRONTEND_URL=http://localhost:3000
```

**Frontend (.env)**

```
REACT_APP_API_URL=http://localhost:3001/api
```

## 📱 User Roles & Permissions

### **Customer Role**

- Browse products
- Search and filter products
- Add products to cart
- Place orders
- View order history
- Write product reviews
- Manage profile

### **Admin Role**

- All customer permissions
- Access analytics dashboard
- View sales reports
- Monitor customer behavior
- Access aggregated data insights

## 🎯 Key Features

### **Product Management**

- 25+ sample products across 6 categories
- Advanced search and filtering
- Stock management
- Image support
- Category-based organization

### **Order Processing**

- Shopping cart functionality
- Order creation and tracking
- Order status management
- Order history

### **User Experience**

- Responsive design
- Real-time notifications
- Loading states
- Error handling
- Intuitive navigation

### **Security Features**

- JWT-based authentication
- Password hashing
- CORS protection
- Security headers
- Input validation

## 🚀 Deployment

### **Production Deployment**

1. **Environment Setup**

   - Update environment variables for production
   - Configure secure JWT secrets
   - Set up production MongoDB instance

2. **Docker Deployment**

   ```bash
   docker-compose -f docker-compose.prod.yml up -d
   ```

3. **Database Seeding**
   ```bash
   docker exec -it ecommerce-backend npm run seed
   ```

## 📈 Performance Considerations

- Database indexing on frequently queried fields
- Pagination for large datasets
- Debounced search functionality
- Optimized React rendering with useMemo and useCallback
- Image lazy loading
- Efficient aggregation pipelines

## 🔍 Monitoring & Logging

- Request logging with Morgan
- Error tracking and handling
- Performance monitoring capabilities
- Database query optimization

## 📚 Additional Resources

- [MongoDB Aggregation Documentation](https://docs.mongodb.com/manual/aggregation/)
- [React Hooks Documentation](https://reactjs.org/docs/hooks-intro.html)
- [JWT Best Practices](https://auth0.com/blog/a-look-at-the-latest-draft-for-jwt-bcp/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)

---

**Project Status**: ✅ Production Ready
**Last Updated**: January 2025
**Version**: 1.0.0
