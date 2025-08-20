# Swagger UI Documentation Setup

## Overview

This document describes the Swagger UI implementation for the E-commerce Analytics API. The API documentation provides a comprehensive interface to explore and test all available endpoints.

## Access Points

Once the server is running, you can access the API documentation at:

- **Swagger UI Interface**: `http://localhost:3001/api-docs`
- **JSON Schema**: `http://localhost:3001/api-docs.json`

## Features Implemented

### 1. Interactive API Documentation
- Complete documentation for all API endpoints
- Interactive testing interface
- Request/response examples
- Authentication support (Bearer Token and Cookie-based)

### 2. Documented Routes

#### Authentication (`/api/auth`)
- `POST /register` - User registration
- `POST /login` - User login
- `POST /refresh` - Token refresh
- `POST /logout` - User logout
- `GET /profile` - Get user profile (authenticated)

#### Products (`/api/products`)
- `GET /` - Get all products with pagination and filtering
- `GET /search` - Search products by name/description
- `GET /:id` - Get product by ID
- `POST /` - Create product (Admin only)
- `PUT /:id` - Update product (Admin only)
- `DELETE /:id` - Delete product (Admin only)

#### Orders (`/api/orders`)
- `POST /` - Create new order (authenticated)
- `GET /my-orders` - Get user's orders (authenticated)
- `GET /:id` - Get order by ID (authenticated)
- `GET /` - Get all orders (Admin only)
- `PATCH /:id/status` - Update order status (Admin only)

### 3. Security Schemes
The API supports two authentication methods:
- **Bearer Token**: Include `Authorization: Bearer <token>` header
- **Cookie Authentication**: Uses HTTP-only cookies (set automatically on login)

### 4. Data Models
Comprehensive schema definitions for:
- User
- Product
- Order
- Review
- Error responses
- Pagination responses

## Configuration

The Swagger configuration is located in `src/config/swagger.js` and includes:
- API metadata (title, version, description)
- Server configurations (development and production)
- Security schemes
- Reusable component schemas
- Custom styling options

## File Structure

```
src/
├── config/
│   └── swagger.js          # Swagger configuration
├── routes/
│   ├── authRoutes.js       # Authentication endpoints (documented)
│   ├── productRoutes.js    # Product endpoints (documented)
│   ├── orderRoutes.js      # Order endpoints (documented)
│   ├── reviewRoutes.js     # Review endpoints
│   └── analyticsRoutes.js  # Analytics endpoints
└── app.js                  # Main application with Swagger middleware
```

## Testing the API

1. Start the server:
   ```bash
   npm start
   ```

2. Open your browser and navigate to:
   ```
   http://localhost:3001/api-docs
   ```

3. For authenticated endpoints:
   - First register/login through the `/api/auth/login` endpoint
   - Copy the returned token
   - Click the "Authorize" button in Swagger UI
   - Enter `Bearer <your-token>` in the Bearer Authentication field

## Adding New Documentation

To document new endpoints, add JSDoc comments above your route handlers:

```javascript
/**
 * @swagger
 * /api/your-endpoint:
 *   get:
 *     summary: Your endpoint description
 *     tags: [YourTag]
 *     parameters:
 *       - in: query
 *         name: param
 *         schema:
 *           type: string
 *         description: Parameter description
 *     responses:
 *       200:
 *         description: Success response
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/YourSchema'
 */
router.get('/your-endpoint', yourController);
```

## Next Steps

The following routes could benefit from additional documentation:
- Review routes (`/api/reviews`)
- Analytics routes (`/api/analytics`)
- Additional order management endpoints

## Dependencies Added

- `swagger-ui-express`: Serves the Swagger UI interface
- `swagger-jsdoc`: Generates OpenAPI specification from JSDoc comments

These packages have been added to your `package.json` and are ready to use.
