import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import AnimatedLogo from './components/AnimatedLogo';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Shops from './pages/Shops';
import Products from './pages/Products';
import Cart from './pages/Cart';
import Orders from './pages/Orders';
import AdminDashboard from './pages/Dashboard';
import ShopDashboard from './pages/ShopDashboard';
import StudentDashboard from './pages/StudentDashboard';
import DriverDashboard from './pages/DriverDashboard';
import DashboardRedirect from './pages/DashboardRedirect';
import Auth from './pages/Auth';

function App() {
  const [showLogo, setShowLogo] = useState(true);

  useEffect(() => {
    document.body.style.overflow = showLogo ? 'hidden' : 'auto';
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [showLogo]);

  return (
    <Router>
      {showLogo && <AnimatedLogo onAnimationComplete={() => setShowLogo(false)} />}
      {!showLogo && (
        <>
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/shops" element={<Shops />} />
            <Route path="/products/:shopId" element={<Products />} />
            <Route path="/cart" element={<ProtectedRoute><Cart /></ProtectedRoute>} />
            <Route path="/orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute allowedRoles={['student', 'shop_owner', 'admin']}>
                  <DashboardRedirect />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/admin"
              element={
                <ProtectedRoute requiredRole="admin">
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/shop"
              element={
                <ProtectedRoute requiredRole="shop_owner">
                  <ShopDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/student"
              element={
                <ProtectedRoute requiredRole="student">
                  <StudentDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/driver"
              element={
                <ProtectedRoute requiredRole="delivery_driver">
                  <DriverDashboard />
                </ProtectedRoute>
              }
            />
            <Route path="/auth" element={<Auth />} />
          </Routes>
        </>
      )}
    </Router>
  );
}

export default App;
