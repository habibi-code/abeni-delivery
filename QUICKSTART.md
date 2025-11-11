# Quick Start Guide - Abeni Delivery

## 🚀 Quick Setup (5 minutes)

### Step 1: Install Dependencies

```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd server
npm install
cd ..
```

### Step 2: Set Up MongoDB

**Option A: Local MongoDB**
- Install MongoDB locally
- Start MongoDB: `mongod`
- Connection string: `mongodb://localhost:27017/abeni-delivery`

**Option B: MongoDB Atlas (Cloud)**
- Create account at https://www.mongodb.com/cloud/atlas
- Create a cluster and get connection string
- Use that connection string in `.env`

### Step 3: Configure Environment

Create `server/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/abeni-delivery
JWT_SECRET=abeni-delivery-secret-key-2025
NODE_ENV=development
```

### Step 4: Start the Application

**Terminal 1 - Backend:**
```bash
cd server
npm run dev
```
✅ Backend running on http://localhost:5000

**Terminal 2 - Frontend:**
```bash
npm run dev
```
✅ Frontend running on http://localhost:5173

### Step 5: Create Your First Admin Account

1. Open http://localhost:5173
2. Click "Login / Sign Up"
3. Switch to "Sign Up" tab
4. Fill in:
   - Name: Abeni
   - Email: admin@abeni.com
   - Phone: +251 9XX XXX XXX
   - Role: Admin (Abeni)
   - Password: (your password)
5. Click "Sign Up"

### Step 6: Create Test Data (Optional)

You can use the API or create shops/products through the UI once logged in as a shop owner.

## 🎯 Testing the App

1. **As Student:**
   - Sign up as "Student"
   - Browse shops
   - Add products to cart
   - Place an order

2. **As Shop Owner:**
   - Sign up as "Shop Owner"
   - Create a shop
   - Add products

3. **As Admin:**
   - Sign up as "Admin (Abeni)"
   - Access Dashboard
   - View all orders
   - Update order status

## 📝 Notes

- All passwords are hashed with bcrypt
- JWT tokens expire after 30 days
- Orders automatically get order numbers (ABN-YYYY-XXXX)
- Delivery fee is automatically added (20 Br)

## 🐛 Troubleshooting

**MongoDB Connection Error:**
- Make sure MongoDB is running
- Check your MONGODB_URI in `.env`

**Port Already in Use:**
- Change PORT in `server/.env`
- Update VITE_API_URL in frontend if needed

**CORS Errors:**
- Backend CORS is configured for localhost
- Make sure frontend runs on port 5173 (Vite default)

## 🎉 You're Ready!

Open http://localhost:5173 and start using Abeni Delivery!

