# Abeni Delivery - Hawassa University

A full-stack MERN web application for campus delivery services connecting students, shop owners, and delivery drivers at Hawassa University.

## 🎯 Features

- **Student Features:**
  - Browse shops across all campuses (Main, Techno, Wondo)
  - View products and add to cart
  - Place orders with delivery details
  - Track order status in real-time

- **Shop Owner Features:**
  - Create and manage shops
  - Add products with pricing and stock
  - View sales and orders

- **Admin (Abeni) Features:**
  - Manage all orders
  - Update delivery status (Pending → Accepted → On the Way → Delivered)
  - View delivery statistics and revenue

## 🛠️ Tech Stack

### Frontend
- React 18 + TypeScript
- Vite
- Tailwind CSS
- Framer Motion (animations)
- React Router DOM
- Axios

### Backend
- Node.js + Express.js
- MongoDB + Mongoose
- JWT Authentication
- bcryptjs (password hashing)

## 📁 Project Structure

```
project/
├── client/                 # React frontend (current src folder)
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── services/      # API service layer
│   │   ├── context/       # React context (Auth)
│   │   └── ...
│   └── package.json
│
└── server/                 # Express backend
    ├── models/            # Mongoose models
    ├── routes/            # API routes
    ├── middleware/        # Auth middleware
    ├── utils/             # Helper functions
    └── server.js          # Entry point
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v16 or higher)
- MongoDB (local or MongoDB Atlas)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   cd project
   ```

2. **Install Frontend Dependencies**
   ```bash
   npm install
   ```

3. **Install Backend Dependencies**
   ```bash
   cd server
   npm install
   ```

4. **Set up Environment Variables**

   Create `server/.env` file:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/abeni-delivery
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   NODE_ENV=development
   ```

   Create `.env` in root for frontend (optional):
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

5. **Start MongoDB**
   ```bash
   # If using local MongoDB
   mongod
   ```

6. **Start Backend Server**
   ```bash
   cd server
   npm run dev
   ```
   Server will run on `http://localhost:5000`

7. **Start Frontend Development Server**
   ```bash
   # From project root
   npm run dev
   ```
   Frontend will run on `http://localhost:5173`

## 📡 API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)

### Shops
- `GET /api/shops` - Get all shops
- `GET /api/shops/:id` - Get single shop
- `POST /api/shops` - Create shop (shop owner/admin only)
- `PUT /api/shops/:id` - Update shop

### Products
- `GET /api/products/:shopId` - Get products by shop
- `POST /api/products` - Create product (shop owner/admin only)
- `PUT /api/products/:id` - Update product

### Orders
- `POST /api/orders` - Create order (student)
- `GET /api/orders` - Get all orders (admin only)
- `GET /api/orders/my-orders` - Get user's orders
- `GET /api/orders/:id` - Get single order
- `PUT /api/orders/:id/status` - Update order status (admin only)

## 🎨 UI Theme

- **Background:** `#05060f` (Dark blue-black)
- **Primary Glow:** `#00ffff` (Cyan)
- **Accent Glow:** `#a855f7` (Violet)
- **Typography:** Inter font family
- **Effects:** Glassmorphism with blur effects

## 👤 User Roles

1. **Student** - Browse, order, track deliveries
2. **Shop Owner** - Manage shop and products
3. **Admin (Abeni)** - Manage all orders and deliveries

## 🔐 Authentication

- JWT-based authentication
- Protected routes based on user roles
- Token stored in localStorage
- Auto-logout on token expiration

## 📝 Database Models

### User
- name, email, password, phone, role

### Shop
- name, ownerId, location, description, image, category

### Product
- shopId, name, price, image, stock, description

### Order
- userId, shopId, items[], totalPrice, status, location, phone, notes, orderNumber

## 🚧 Future Enhancements

- [ ] Payment gateway integration (Chapa/Flutterwave)
- [ ] Real-time order tracking with WebSockets
- [ ] Push notifications
- [ ] Email notifications
- [ ] OIDC/Google Login integration
- [ ] Mobile app (React Native)
- [ ] Delivery driver mobile app
- [ ] Analytics dashboard
- [ ] Review and rating system

## 📄 License

This project is for educational purposes.

## 👨‍💻 Development

### Running in Development Mode

```bash
# Terminal 1 - Backend
cd server
npm run dev

# Terminal 2 - Frontend
npm run dev
```

### Building for Production

```bash
# Frontend
npm run build

# Backend
cd server
npm start
```

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📧 Contact

For questions or support, please open an issue on GitHub.

---

**Built with ❤️ for Hawassa University students**

