import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { Package, CheckCircle2, Truck, Clock, MapPin, Phone, FileText } from 'lucide-react';
import GlowingCard from '../components/GlowingCard';
import Footer from '../components/Footer';
import { ordersAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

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

const orderStatuses = [
  { label: 'Pending', value: 'pending', icon: Clock, color: 'text-gray-400' },
  { label: 'Accepted', value: 'accepted', icon: CheckCircle2, color: 'text-cyan-400' },
  { label: 'On the Way', value: 'on-the-way', icon: Truck, color: 'text-violet-400' },
  { label: 'Delivered', value: 'delivered', icon: Package, color: 'text-blue-400' },
];

export default function Orders() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [showOrderForm, setShowOrderForm] = useState(false);
  const [formData, setFormData] = useState({
    location: '',
    phone: '',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (location.state?.fromCart) {
      setShowOrderForm(true);
    }
    loadOrders();
  }, [location]);

  const loadOrders = async () => {
    try {
      const response = await ordersAPI.getMyOrders();
      setOrders(response.data);
    } catch (error) {
      console.error('Error loading orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
  e.preventDefault();
  setSubmitting(true);

  try {
    // 1️⃣ Get cart from localStorage
    const cartData = localStorage.getItem('cart');
    if (!cartData) {
      alert('Your cart is empty');
      return;
    }

    let productIds: string[] = [];
    try {
      productIds = JSON.parse(cartData).map((id: any) => id.toString());
    } catch (err) {
      console.error('Failed to parse cart data:', cartData);
      alert('Your cart is corrupted. Please try again.');
      return;
    }

    if (productIds.length === 0) {
      alert('Your cart is empty');
      return;
    }

    console.log('Cart IDs:', productIds);

    // 2️⃣ Retrieve product info from localStorage
    const items = [];
    for (const productId of productIds) {
      const productRaw = localStorage.getItem(`product_${productId}`);
      if (!productRaw) {
        console.error('Missing product info for ID:', productId);
        alert('Product information not found');
        return;
      }

      let productInfo;
      try {
        productInfo = JSON.parse(productRaw);
      } catch (err) {
        console.error('Failed to parse product info:', productRaw);
        alert('Product information corrupted');
        return;
      }

      // Ensure product has shopId
      if (!productInfo.shopId) {
        console.error('Product missing shopId:', productInfo);
        alert('Product information missing shop info');
        return;
      }

      items.push({
        productId: productInfo._id,
        quantity: productIds.filter(id => id === productInfo._id).length,
      });
    }

    // 3️⃣ Determine shopId from first product
    const firstProductInfo = JSON.parse(localStorage.getItem(`product_${productIds[0]}`)!);
    const shopId = firstProductInfo.shopId;
    if (!shopId) {
      alert('Shop information not found. Please add items from a shop.');
      navigate('/shops');
      return;
    }

    // 4️⃣ Submit order to API
    await ordersAPI.create({
      shopId,
      items,
      location: formData.location,
      phone: formData.phone,
      notes: formData.notes,
    });

    // 5️⃣ Clear cart & product info
    localStorage.removeItem('cart');
    productIds.forEach(id => localStorage.removeItem(`product_${id}`));
    localStorage.removeItem('currentShopId');

    // Reset form & reload orders
    setShowOrderForm(false);
    setFormData({ location: '', phone: '', notes: '' });
    await loadOrders();

    console.log('Order placed successfully!');
  } catch (error: any) {
    console.error('Error creating order:', error);
    alert(error.response?.data?.message || 'Error creating order');
  } finally {
    setSubmitting(false);
  }
};


  const getStatusIndex = (status: string) => {
    return orderStatuses.findIndex(s => s.value === status);
  };

  if (showOrderForm) {
    return (
      <div className="min-h-screen bg-[#05060f] pt-24 pb-12">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Place Your Order
            </h1>
            <p className="text-gray-400">
              Fill in your delivery details
            </p>
          </motion.div>

          <GlowingCard glowColor="cyan" delay={0.1}>
            <form onSubmit={handleSubmitOrder} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Delivery Location
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-cyan-400/60" size={20} />
                  <input
                    type="text"
                    required
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="e.g., Main Campus, Block A, Room 204"
                    className="w-full pl-10 pr-4 py-3 bg-[#05060f]/50 border border-cyan-500/20 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 focus:shadow-[0_0_15px_rgba(0,255,255,0.3)] transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-cyan-400/60" size={20} />
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+251 9XX XXX XXX"
                    className="w-full pl-10 pr-4 py-3 bg-[#05060f]/50 border border-cyan-500/20 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 focus:shadow-[0_0_15px_rgba(0,255,255,0.3)] transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Delivery Notes (Optional)
                </label>
                <div className="relative">
                  <FileText className="absolute left-3 top-3 text-cyan-400/60" size={20} />
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="Any special instructions for delivery..."
                    rows={4}
                    className="w-full pl-10 pr-4 py-3 bg-[#05060f]/50 border border-cyan-500/20 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 focus:shadow-[0_0_15px_rgba(0,255,255,0.3)] transition-all resize-none"
                  />
                </div>
              </div>

              <div className="flex gap-4">
                <motion.button
                  type="button"
                  onClick={() => setShowOrderForm(false)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex-1 px-6 py-3 bg-[#0a0a1a]/80 border border-cyan-500/20 text-cyan-400 font-medium rounded-lg hover:border-cyan-400/40 transition-all"
                >
                  Cancel
                </motion.button>
                <motion.button
                  type="submit"
                  disabled={submitting}
                  whileHover={{ scale: submitting ? 1 : 1.02 }}
                  whileTap={{ scale: submitting ? 1 : 0.98 }}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-cyan-500 to-violet-500 text-white font-semibold rounded-lg shadow-[0_0_20px_rgba(0,255,255,0.4)] hover:shadow-[0_0_30px_rgba(0,255,255,0.6)] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitting ? 'Placing Order...' : 'Place Order'}
                </motion.button>
              </div>
            </form>
          </GlowingCard>
        </div>

        <Footer />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#05060f] pt-24 pb-12 flex items-center justify-center">
        <p className="text-cyan-400 text-lg">Loading orders...</p>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="min-h-screen bg-[#05060f] pt-24 pb-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Your Orders
            </h1>
            <p className="text-gray-400">
              You haven't placed any orders yet
            </p>
          </motion.div>

          <GlowingCard glowColor="cyan" delay={0.1}>
            <div className="text-center py-12">
              <Package className="mx-auto text-gray-600 mb-4" size={64} />
              <p className="text-gray-400 text-lg mb-6">No orders found</p>
              <motion.button
                onClick={() => navigate('/shops')}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-violet-500 text-white font-medium rounded-full"
              >
                Browse Shops
              </motion.button>
            </div>
          </GlowingCard>
        </div>

        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#05060f] pt-24 pb-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Your Orders
          </h1>
          <p className="text-gray-400">
            Track your delivery status
          </p>
        </motion.div>

        <div className="space-y-6">
          {orders.map((order, orderIndex) => {
            const currentStep = getStatusIndex(order.status);
            return (
              <GlowingCard key={order._id} glowColor="cyan" delay={orderIndex * 0.1}>
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-4">
                    <span className="px-3 py-1 bg-cyan-500/20 border border-cyan-400/30 rounded-full text-cyan-400 text-xs font-medium">
                      {order.orderNumber}
                    </span>
                    <span className="text-gray-400 text-sm">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="relative mb-8">
                    <div className="flex justify-between">
                      {orderStatuses.map((status, index) => {
                        const Icon = status.icon;
                        const isActive = index <= currentStep;
                        const isCurrent = index === currentStep;

                        return (
                          <div key={status.value} className="flex flex-col items-center flex-1">
                            <motion.div
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              transition={{ delay: index * 0.1 }}
                              className={`w-12 h-12 rounded-xl flex items-center justify-center mb-2 border-2 transition-all ${
                                isActive
                                  ? 'bg-gradient-to-br from-cyan-500/20 to-violet-500/20 border-cyan-400/50 shadow-[0_0_15px_rgba(0,255,255,0.3)]'
                                  : 'bg-[#0a0a1a]/50 border-gray-700'
                              }`}
                            >
                              <Icon
                                className={isActive ? status.color : 'text-gray-600'}
                                size={20}
                              />
                            </motion.div>
                            <p className={`text-xs text-center ${isActive ? 'text-white' : 'text-gray-600'}`}>
                              {status.label}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                    <div className="absolute top-6 left-0 right-0 h-0.5 bg-gray-700 -z-10" />
                    <motion.div
                      initial={{ width: '0%' }}
                      animate={{ width: `${(currentStep / (orderStatuses.length - 1)) * 100}%` }}
                      className="absolute top-6 left-0 h-0.5 bg-gradient-to-r from-cyan-400 to-violet-500 -z-10"
                    />
                  </div>

                  <div className="p-4 bg-[#0a0a1a]/50 rounded-xl border border-cyan-500/20 mb-4">
                    <h3 className="text-lg font-semibold text-white mb-3">Order Details</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-400">Shop</span>
                        <span className="text-white">{order.shopId.name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Items</span>
                        <span className="text-white">
                          {order.items.map(item => `${item.quantity}x ${item.productId.name}`).join(', ')}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Location</span>
                        <span className="text-white">{order.location}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-400">Total</span>
                        <span className="text-cyan-400 font-bold">{order.totalPrice} Br</span>
                      </div>
                    </div>
                  </div>
                </div>
              </GlowingCard>
            );
          })}
        </div>
      </div>

      <Footer />
    </div>
  );
}
