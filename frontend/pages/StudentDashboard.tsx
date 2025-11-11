import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Package, MapPin, Clock, ShoppingBag, AlertCircle } from 'lucide-react';
import GlowingCard from '../components/GlowingCard';
import Footer from '../components/Footer';
import { ordersAPI, shopsAPI } from '../services/api';

interface OrderItem {
  productId: { _id: string; name: string; price: number; image: string };
  quantity: number;
  price: number;
}

interface Order {
  _id: string;
  orderNumber: string;
  status: 'pending' | 'accepted' | 'on-the-way' | 'delivered' | 'cancelled';
  totalPrice: number;
  createdAt: string;
  location: string;
  items: OrderItem[];
  shopId: { _id: string; name: string; location: string };
}

interface Shop {
  _id: string;
  name: string;
  location: string;
  category?: string;
  image?: string;
}

export default function StudentDashboard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [shops, setShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const [ordersRes, shopsRes] = await Promise.all([
          ordersAPI.getMyOrders(),
          shopsAPI.getAll(),
        ]);
        setOrders(ordersRes.data);
        setShops(shopsRes.data.slice(0, 6));
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const activeOrders = useMemo(
    () => orders.filter((o) => o.status !== 'delivered' && o.status !== 'cancelled'),
    [orders]
  );
  const avgEta = '15-20 min';

  if (loading) {
    return (
      <div className="min-h-screen bg-[#05060f] pt-24 pb-12 flex items-center justify-center">
        <div className="text-cyan-400">Loading your dashboard...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#05060f] pt-24 pb-12 flex items-center justify-center">
        <div className="max-w-md p-6 bg-[#0a0a1a]/80 border border-red-500/30 rounded-2xl text-center">
          <AlertCircle className="mx-auto text-red-400 mb-4" size={32} />
          <h2 className="text-white text-xl font-semibold mb-2">Unable to load</h2>
          <p className="text-gray-400">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#05060f] pt-24 pb-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12 text-center"
        >
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">Student Dashboard</h1>
          <p className="text-gray-400">Track your active orders and discover shops around campus</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <GlowingCard glowColor="cyan" delay={0.1}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm mb-1">Active Orders</p>
                <p className="text-3xl font-bold text-white">{activeOrders.length}</p>
              </div>
              <div className="w-12 h-12 bg-cyan-500/20 rounded-xl flex items-center justify-center">
                <Package className="text-cyan-400" size={24} />
              </div>
            </div>
          </GlowingCard>

          <GlowingCard glowColor="violet" delay={0.2}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm mb-1">All Orders</p>
                <p className="text-3xl font-bold text-white">{orders.length}</p>
              </div>
              <div className="w-12 h-12 bg-violet-500/20 rounded-xl flex items-center justify-center">
                <ShoppingBag className="text-violet-400" size={24} />
              </div>
            </div>
          </GlowingCard>

          <GlowingCard glowColor="blue" delay={0.3}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm mb-1">Avg. Delivery Time</p>
                <p className="text-3xl font-bold text-white">{avgEta}</p>
              </div>
              <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
                <Clock className="text-blue-400" size={24} />
              </div>
            </div>
          </GlowingCard>
        </div>

        <GlowingCard glowColor="cyan" delay={0.4}>
          <h2 className="text-2xl font-bold text-white mb-6">Active Orders</h2>
          {activeOrders.length === 0 ? (
            <p className="text-gray-400">You have no active orders.</p>
          ) : (
            <div className="space-y-4">
              {activeOrders.map((order) => (
                <div
                  key={order._id}
                  className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 bg-[#0a0a1a]/60 border border-cyan-500/10 rounded-xl"
                >
                  <div>
                    <p className="text-white font-semibold">{order.orderNumber}</p>
                    <p className="text-gray-400 text-sm">
                      {order.shopId.name} • {order.items.map((i) => `${i.quantity}x ${i.productId.name}`).join(', ')}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1 bg-cyan-500/20 border border-cyan-400/30 rounded-full text-xs text-cyan-400">
                      {order.status.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
                    </span>
                    <span className="text-gray-400 text-sm flex items-center gap-1">
                      <Clock size={16} className="text-cyan-400" />
                      ETA {avgEta}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </GlowingCard>

        <GlowingCard glowColor="violet" delay={0.5}>
          <h2 className="text-2xl font-bold text-white mb-6">Popular Spots Nearby</h2>
          {shops.length === 0 ? (
            <p className="text-gray-400">No shops available yet.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {shops.map((shop) => (
                <div key={shop._id} className="p-4 bg-[#0a0a1a]/60 border border-violet-500/10 rounded-xl flex items-center gap-4">
                  <MapPin className="text-violet-400" size={20} />
                  <div>
                    <p className="text-white font-semibold">{shop.name}</p>
                    <p className="text-gray-400 text-sm">{shop.location}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </GlowingCard>
      </div>

      <Footer />
    </div>
  );
}

