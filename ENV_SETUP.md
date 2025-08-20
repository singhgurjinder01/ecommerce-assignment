# Environment Setup

Simple environment configuration for the E-Commerce Analytics project.

## Files Created

### Backend (.env)

```env
NODE_ENV=development
PORT=3001
MONGODB_URI=mongodb+srv://sensationsolutionsin:97G1KH7aAEgiZ1Xe@cluster0.xnsitaj.mongodb.net/ecommerce
JWT_SECRET=biubghbefhbijnfhubhubewhfbhuber
REFRESH_SECRET=jjfqewiubqeububrubegrebfuhebqubu
FRONTEND_URL=http://localhost:3000
```

### Frontend (.env)

```env
REACT_APP_API_URL=http://localhost:3001/api
```

## Quick Setup

1. **The .env files are already created with working defaults**
2. **For production: Change the JWT_SECRET and REFRESH_SECRET to secure random strings**
3. **That's it! You can now run the application**

## Generate Secure Secrets (for production)

```bash
# Generate random secret
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

## Usage

Both backend and frontend will automatically load these environment variables when you start the servers:

```bash
# Backend
cd backend
npm start

# Frontend
cd frontend
npm start
```
