# Abeni Delivery - Backend Server

Express.js backend server for the Abeni Delivery application.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create a `.env` file in the server directory:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/abeni-delivery
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   NODE_ENV=development
   ```

3. Make sure MongoDB is running locally, or use MongoDB Atlas connection string.

4. Start the server:
   ```bash
   npm run dev
   ```

## API Endpoints

See main README.md for complete API documentation.

## Database Models

- **User**: Authentication and user management
- **Shop**: Shop information and ownership
- **Product**: Product catalog
- **Order**: Order management and tracking

## Authentication

All protected routes require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

