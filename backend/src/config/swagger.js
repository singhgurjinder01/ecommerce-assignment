const swaggerJSDoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'E-commerce Analytics API',
      version: '1.0.0',
      description: 'A comprehensive e-commerce analytics API with user authentication, product management, order processing, reviews, and analytics capabilities.',
      contact: {
        name: 'API Support',
        email: 'support@example.com',
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT',
      },
    },
    servers: [
      {
        url: 'http://localhost:3001',
        description: 'Development server',
      },
      {
        url: 'https://api.yourdomain.com',
        description: 'Production server',
      },
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
        CookieAuth: {
          type: 'apiKey',
          in: 'cookie',
          name: 'token',
        },
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            _id: {
              type: 'string',
              description: 'User ID',
              example: '64b5f1c2a3b4c5d6e7f8g9h0',
            },
            name: {
              type: 'string',
              description: 'User full name',
              example: 'John Doe',
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'User email address',
              example: 'john@example.com',
            },
            role: {
              type: 'string',
              enum: ['user', 'admin'],
              description: 'User role',
              example: 'user',
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'User creation timestamp',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: 'User last update timestamp',
            },
          },
        },
        Product: {
          type: 'object',
          properties: {
            _id: {
              type: 'string',
              description: 'Product ID',
              example: '64b5f1c2a3b4c5d6e7f8g9h1',
            },
            name: {
              type: 'string',
              description: 'Product name',
              example: 'Wireless Bluetooth Headphones',
            },
            description: {
              type: 'string',
              description: 'Product description',
              example: 'High-quality wireless headphones with noise cancellation',
            },
            price: {
              type: 'number',
              format: 'float',
              description: 'Product price',
              example: 99.99,
            },
            category: {
              type: 'string',
              description: 'Product category',
              example: 'Electronics',
            },
            stock: {
              type: 'integer',
              description: 'Available stock quantity',
              example: 50,
            },
            images: {
              type: 'array',
              items: {
                type: 'string',
                format: 'uri',
              },
              description: 'Product image URLs',
              example: ['https://example.com/image1.jpg'],
            },
            rating: {
              type: 'object',
              properties: {
                average: {
                  type: 'number',
                  format: 'float',
                  example: 4.5,
                },
                count: {
                  type: 'integer',
                  example: 25,
                },
              },
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
            },
          },
        },
        Order: {
          type: 'object',
          properties: {
            _id: {
              type: 'string',
              description: 'Order ID',
              example: '64b5f1c2a3b4c5d6e7f8g9h2',
            },
            user: {
              type: 'string',
              description: 'User ID who placed the order',
              example: '64b5f1c2a3b4c5d6e7f8g9h0',
            },
            items: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  product: {
                    type: 'string',
                    description: 'Product ID',
                    example: '64b5f1c2a3b4c5d6e7f8g9h1',
                  },
                  quantity: {
                    type: 'integer',
                    example: 2,
                  },
                  price: {
                    type: 'number',
                    format: 'float',
                    example: 99.99,
                  },
                },
              },
            },
            totalAmount: {
              type: 'number',
              format: 'float',
              description: 'Total order amount',
              example: 199.98,
            },
            status: {
              type: 'string',
              enum: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'],
              description: 'Order status',
              example: 'pending',
            },
            shippingAddress: {
              type: 'object',
              properties: {
                street: { type: 'string', example: '123 Main St' },
                city: { type: 'string', example: 'New York' },
                state: { type: 'string', example: 'NY' },
                zipCode: { type: 'string', example: '10001' },
                country: { type: 'string', example: 'USA' },
              },
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
            },
          },
        },
        Review: {
          type: 'object',
          properties: {
            _id: {
              type: 'string',
              description: 'Review ID',
              example: '64b5f1c2a3b4c5d6e7f8g9h3',
            },
            user: {
              type: 'string',
              description: 'User ID who wrote the review',
              example: '64b5f1c2a3b4c5d6e7f8g9h0',
            },
            product: {
              type: 'string',
              description: 'Product ID being reviewed',
              example: '64b5f1c2a3b4c5d6e7f8g9h1',
            },
            rating: {
              type: 'integer',
              minimum: 1,
              maximum: 5,
              description: 'Review rating (1-5 stars)',
              example: 4,
            },
            comment: {
              type: 'string',
              description: 'Review comment',
              example: 'Great product, highly recommended!',
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
            },
          },
        },
        Error: {
          type: 'object',
          properties: {
            error: {
              type: 'string',
              description: 'Error message',
              example: 'Resource not found',
            },
            statusCode: {
              type: 'integer',
              description: 'HTTP status code',
              example: 404,
            },
          },
        },
        PaginationResponse: {
          type: 'object',
          properties: {
            data: {
              type: 'array',
              items: {},
              description: 'Array of data items',
            },
            pagination: {
              type: 'object',
              properties: {
                page: {
                  type: 'integer',
                  description: 'Current page number',
                  example: 1,
                },
                limit: {
                  type: 'integer',
                  description: 'Items per page',
                  example: 10,
                },
                totalPages: {
                  type: 'integer',
                  description: 'Total number of pages',
                  example: 5,
                },
                totalItems: {
                  type: 'integer',
                  description: 'Total number of items',
                  example: 50,
                },
                hasNextPage: {
                  type: 'boolean',
                  description: 'Whether there is a next page',
                  example: true,
                },
                hasPrevPage: {
                  type: 'boolean',
                  description: 'Whether there is a previous page',
                  example: false,
                },
              },
            },
          },
        },
      },
    },
    security: [
      {
        BearerAuth: [],
      },
      {
        CookieAuth: [],
      },
    ],
  },
  apis: [
    './src/routes/*.js',
    './src/models/*.js',
  ],
};

const swaggerSpec = swaggerJSDoc(options);

module.exports = {
  swaggerUi,
  swaggerSpec,
};
