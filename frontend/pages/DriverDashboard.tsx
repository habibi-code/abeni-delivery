import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Truck, CheckCircle2, Clock, Package } from 'lucide-react';
import GlowingCard from '../components/GlowingCard';
import Footer from '../components/Footer';
import { ordersAPI } from '../services/api';

interface OrderItem {
  productId: { _id: string; name: string; price: number; image?: string };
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
  userId: { name: string; phone: string };
  shopId: { name: string; location: string };
  items: OrderItem[];
}

export default function DriverDashboard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const { data } = await ordersAPI.getAssigned();
      setOrders(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const nextStatus = (status: Order['status']) => {
    if (status === 'accepted') return 'on-the-way';
    if (status === 'on-the-way') return 'delivered';
    return null;
  };

  const advanceStatus = async (order: Order) => {
    const ns = nextStatus(order.status);
    if (!ns) return;
    setUpdatingId(order._id);
    try {
      await ordersAPI.updateDriverStatus(order._id, ns);
      await loadOrders();
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#05060f] pt-24 pb-12 flex items-center justify-center">
        <div className="text-cyan-400">Loading assigned deliveries...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#05060f] pt-24 pb-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-12 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">Driver Dashboard</h1>
          <p className="text-gray-400">View and update your assigned deliveries</p>
        </motion.div>

        <GlowingCard glowColor="cyan" delay={0.1}>
          {orders.length === 0 ? (
            <div className="text-center py-12 text-gray-400">No assigned deliveries.</div>
          ) : (
            <div className="space-y-4">
              {orders.map((o) => (
                <div key={o._id} className="rounded-xl border border-cyan-500/10 bg-[#0a0a1a]/60 p-4">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-3">
                        <span className="rounded-full border border-cyan-400/30 bg-cyan-500/20 px-3 py-1 text-xs text-cyan-300">
                          {o.orderNumber}
                        </span>
                        <span className="text-gray-400 text-xs">{new Date(o.createdAt).toLocaleString()}</span>
                      </div>
                      <p className="mt-2 text-white font-medium">{o.shopId.name} → {o.location}</p>
                      <p className="text-sm text-gray-400">{o.userId.name} • {o.userId.phone}</p>
                      <p className="text-sm text-gray-400 mt-1">Items: {o.items.map(i => `${i.quantity}x ${i.productId.name}`).join(', ')}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="rounded-full border border-cyan-400/30 bg-cyan-500/20 px-3 py-1 text-xs text-cyan-300">
                        {o.status.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
                      </span>
                      {nextStatus(o.status) && (
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          disabled={updatingId === o._id}
                          onClick={() => advanceStatus(o)}
                          className="px-4 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-violet-500 text-white text-sm"
                        >
                          {updatingId === o._id ? 'Updating...' : `Mark ${nextStatus(o.status)}`}
                        </motion.button>
                      )}
                    </div>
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

