import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Package, LogOut, User } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { getDashboardPath } from '../utils/dashboardRoutes';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();

  const dashboardPath = user ? getDashboardPath(user.role) : '/dashboard';

  const navLinks = [
    { path: '/', label: 'Home' },
    { path: '/shops', label: 'Shops' },
    { path: '/orders', label: 'Orders' },
    { path: dashboardPath, label: 'Dashboard' },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="fixed top-0 left-0 right-0 z-40 bg-[#05060f]/80 backdrop-blur-lg border-b border-cyan-500/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center space-x-2 group">
            <Package className="text-cyan-400 group-hover:text-violet-400 transition-colors" size={28} />
            <span className="text-white font-bold text-xl">Abeni</span>
          </Link>

          <div className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`relative px-3 py-2 text-sm font-medium transition-colors ${
                  isActive(link.path)
                    ? 'text-cyan-400'
                    : 'text-gray-300 hover:text-white'
                }`}
              >
                {link.label}
                {isActive(link.path) && (
                  <motion.div
                    layoutId="navbar-indicator"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-cyan-400 shadow-[0_0_10px_rgba(0,255,255,0.8)]"
                  />
                )}
              </Link>
            ))}
          </div>

          {isAuthenticated ? (
            <div className="hidden md:flex items-center gap-4">
              <div className="flex items-center gap-2 text-cyan-400">
                <User size={20} />
                <span className="text-sm">{user?.name}</span>
              </div>
              <button
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                className="px-6 py-2 bg-[#0a0a1a]/80 border border-cyan-500/20 text-cyan-400 font-medium rounded-full hover:border-cyan-400/40 hover:shadow-[0_0_15px_rgba(0,255,255,0.3)] transition-all flex items-center gap-2"
              >
                <LogOut size={18} />
                Logout
              </button>
            </div>
          ) : (
            <Link to="/auth" className="hidden md:block">
              <button className="px-6 py-2 bg-gradient-to-r from-cyan-500 to-violet-500 text-white font-medium rounded-full hover:shadow-[0_0_20px_rgba(0,255,255,0.6)] transition-shadow">
                Login / Sign Up
              </button>
            </Link>
          )}

          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden text-cyan-400 hover:text-violet-400 transition-colors"
          >
            {isOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-[#0a0a1a]/95 backdrop-blur-lg border-t border-cyan-500/20"
          >
            <div className="px-4 py-4 space-y-3">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setIsOpen(false)}
                  className={`block px-4 py-2 rounded-lg transition-colors ${
                    isActive(link.path)
                      ? 'bg-cyan-500/20 text-cyan-400 shadow-[0_0_15px_rgba(0,255,255,0.3)]'
                      : 'text-gray-300 hover:bg-violet-500/10 hover:text-white'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              {isAuthenticated ? (
                <>
                  <div className="px-4 py-2 text-cyan-400 flex items-center gap-2">
                    <User size={18} />
                    <span>{user?.name}</span>
                  </div>
                  <button
                    onClick={() => {
                      logout();
                      setIsOpen(false);
                      navigate('/');
                    }}
                    className="w-full px-6 py-2 bg-[#0a0a1a]/80 border border-cyan-500/20 text-cyan-400 font-medium rounded-full hover:border-cyan-400/40 transition-all flex items-center justify-center gap-2"
                  >
                    <LogOut size={18} />
                    Logout
                  </button>
                </>
              ) : (
                <Link to="/auth" onClick={() => setIsOpen(false)}>
                  <button className="w-full px-6 py-2 bg-gradient-to-r from-cyan-500 to-violet-500 text-white font-medium rounded-full hover:shadow-[0_0_20px_rgba(0,255,255,0.6)] transition-shadow">
                    Login / Sign Up
                  </button>
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
