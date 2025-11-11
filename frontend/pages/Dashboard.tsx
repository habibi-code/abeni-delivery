import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Package, DollarSign, TrendingUp, MapPin, Clock, CheckCircle, Truck } from 'lucide-react';
import GlowingCard from '../components/GlowingCard';
import Footer from '../components/Footer';
import { ordersAPI } from '../services/api';

interface OrderItem {
  productId: {
    _id: string;
    name: string;
    price: number;
    image: string;
  };
  quantity: number;
  price: number;
}

interface Order {
  _id: string;
  orderNumber: string;
  userId: {
    _id: string;
    name: string;
    email: string;
    phone: string;
  };
  shopId: {
    _id: string;
    name: string;
    location: string;
  };
  items: OrderItem[];
  totalPrice: number;
  status: 'pending' | 'accepted' | 'on-the-way' | 'delivered' | 'cancelled';
  location: string;
  phone: string;
  notes?: string;
  createdAt: string;
}

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<'driver' | 'admin'>('admin');
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      const response = await ordersAPI.getAll();
      setOrders(response.data);
    } catch (error) {
      console.error('Error loading orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId: string, status: string) => {
    setUpdating(orderId);
    try {
      await ordersAPI.updateStatus(orderId, status);
      await loadOrders();
    } catch (error) {
      console.error('Error updating order:', error);
      alert('Failed to update order status');
    } finally {
      setUpdating(null);
    }
  };

  const pendingOrders = orders.filter(o => o.status === 'pending');
  const totalOrders = orders.length;
  const totalRevenue = orders.reduce((sum, o) => sum + o.totalPrice, 0);
  const deliveredOrders = orders.filter(o => o.status === 'delivered').length;
  const avgDeliveryTime = '18 min'; // This would be calculated from actual delivery times

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-500/20 text-yellow-400 border-yellow-400/30';
      case 'accepted':
        return 'bg-blue-500/20 text-blue-400 border-blue-400/30';
      case 'on-the-way':
        return 'bg-violet-500/20 text-violet-400 border-violet-400/30';
      case 'delivered':
        return 'bg-green-500/20 text-green-400 border-green-400/30';
      case 'cancelled':
        return 'bg-red-500/20 text-red-400 border-red-400/30';
      default:
        return 'bg-gray-500/20 text-gray-400 border-gray-400/30';
    }
  };

  const getNextStatus = (currentStatus: string) => {
    switch (currentStatus) {
      case 'pending':
        return 'accepted';
      case 'accepted':
        return 'on-the-way';
      case 'on-the-way':
        return 'delivered';
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#05060f] pt-24 pb-12 flex items-center justify-center">
        <p className="text-cyan-400 text-lg">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#05060f] pt-24 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-6 text-center">
            Abeni Dashboard
          </h1>
          <p className="text-gray-400 text-center mb-6">
            Manage all orders and deliveries
          </p>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <GlowingCard glowColor="cyan" delay={0.1}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm mb-1">Total Orders</p>
                <p className="text-3xl font-bold text-white">{totalOrders}</p>
              </div>
              <div className="w-12 h-12 bg-cyan-500/20 rounded-xl flex items-center justify-center">
                <Package className="text-cyan-400" size={24} />
              </div>
            </div>
          </GlowingCard>

          <GlowingCard glowColor="violet" delay={0.2}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm mb-1">Total Revenue</p>
                <p className="text-3xl font-bold text-white">{totalRevenue.toLocaleString()} Br</p>
              </div>
              <div className="w-12 h-12 bg-violet-500/20 rounded-xl flex items-center justify-center">
                <DollarSign className="text-violet-400" size={24} />
              </div>
            </div>
          </GlowingCard>

          <GlowingCard glowColor="blue" delay={0.3}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm mb-1">Delivered</p>
                <p className="text-3xl font-bold text-white">{deliveredOrders}</p>
              </div>
              <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
                <CheckCircle className="text-blue-400" size={24} />
              </div>
            </div>
          </GlowingCard>

          <GlowingCard glowColor="cyan" delay={0.4}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm mb-1">Pending</p>
                <p className="text-3xl font-bold text-white">{pendingOrders.length}</p>
              </div>
              <div className="w-12 h-12 bg-cyan-500/20 rounded-xl flex items-center justify-center">
                <Clock className="text-cyan-400" size={24} />
              </div>
            </div>
          </GlowingCard>
        </div>

        {/* Orders List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <h2 className="text-2xl font-bold text-white mb-6">
            All Orders
          </h2>

          <div className="space-y-4">
            {orders.length === 0 ? (
              <GlowingCard glowColor="cyan" delay={0.1}>
                <div className="text-center py-12">
                  <Package className="mx-auto text-gray-600 mb-4" size={64} />
                  <p className="text-gray-400 text-lg">No orders yet</p>
                </div>
              </GlowingCard>
            ) : (
              orders.map((order, index) => {
                const nextStatus = getNextStatus(order.status);
                return (
                  <GlowingCard key={order._id} glowColor="cyan" delay={0.6 + index * 0.1}>
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-3">
                          <span className="px-3 py-1 bg-cyan-500/20 border border-cyan-400/30 rounded-full text-cyan-400 text-xs font-medium">
                            {order.orderNumber}
                          </span>
                          <span className={`px-3 py-1 border rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                            {order.status.charAt(0).toUpperCase() + order.status.slice(1).replace('-', ' ')}
                          </span>
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-start gap-2">
                            <MapPin className="text-cyan-400 flex-shrink-0 mt-1" size={16} />
                            <div>
                              <p className="text-white font-medium">Shop: {order.shopId.name}</p>
                              <p className="text-gray-400 text-sm">{order.shopId.location}</p>
                            </div>
                          </div>

                          <div className="flex items-start gap-2">
                            <MapPin className="text-violet-400 flex-shrink-0 mt-1" size={16} />
                            <div>
                              <p className="text-white font-medium">Delivery To</p>
                              <p className="text-gray-400 text-sm">{order.location}</p>
                              <p className="text-gray-400 text-xs">{order.userId.name} - {order.phone}</p>
                            </div>
                          </div>

                          <div className="flex items-start gap-2">
                            <Package className="text-blue-400 flex-shrink-0 mt-1" size={16} />
                            <div>
                              <p className="text-white font-medium">Items</p>
                              <p className="text-gray-400 text-sm">
                                {order.items.map(item => `${item.quantity}x ${item.productId.name}`).join(', ')}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-4">
                        <div className="text-right">
                          <p className="text-gray-400 text-sm mb-1">Total</p>
                          <p className="text-2xl font-bold text-cyan-400">
                            {order.totalPrice} Br
                          </p>
                        </div>

                        {nextStatus && (
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => updateOrderStatus(order._id, nextStatus)}
                            disabled={updating === order._id}
                            className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-violet-500 text-white font-medium rounded-lg hover:shadow-[0_0_20px_rgba(0,255,255,0.4)] transition-shadow disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {updating === order._id ? 'Updating...' : `Mark as ${nextStatus.charAt(0).toUpperCase() + nextStatus.slice(1).replace('-', ' ')}`}
                          </motion.button>
                        )}

                        {order.status === 'delivered' && (
                          <span className="px-4 py-2 bg-green-500/20 border border-green-400/30 rounded-lg text-green-400 text-sm font-medium">
                            Delivered
                          </span>
                        )}
                      </div>
                    </div>
                  </GlowingCard>
                );
              })
            )}
          </div>
        </motion.div>
      </div>

      <Footer />
    </div>
  );
}
