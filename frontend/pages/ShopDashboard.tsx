import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Package,
  PlusCircle,
  Store,
  ClipboardList,
  Loader2,
  AlertCircle,
  CheckCircle2,
  PencilLine,
  LineChart,
} from 'lucide-react';
import GlowingCard from '../components/GlowingCard';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { ordersAPI, productsAPI, shopsAPI } from '../services/api';

interface Shop {
  _id: string;
  name: string;
  location: string;
  description?: string;
  image?: string;
}

interface Product {
  _id: string;
  name: string;
  price: number;
  image?: string;
  stock: number;
  description?: string;
}

interface OrderItem {
  productId: {
    _id: string;
    name: string;
    price: number;
    image?: string;
  };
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
  notes?: string;
  userId: {
    name: string;
    email: string;
    phone: string;
  };
  items: OrderItem[];
}

const campusOptions = ['Main Campus', 'Techno Campus', 'Wondo Campus'];

export default function ShopDashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [shop, setShop] = useState<Shop | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [savingShop, setSavingShop] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);

  const [shopForm, setShopForm] = useState({
    name: '',
    location: campusOptions[0],
    description: '',
    image: '',
  });

  const [productForm, setProductForm] = useState({
    name: '',
    price: '',
    stock: '',
    image: '',
    description: '',
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const { data: ownerShop } = await shopsAPI.getMyShop();
        setShop(ownerShop);
        setShopForm({
          name: ownerShop.name || '',
          location: ownerShop.location || campusOptions[0],
          description: ownerShop.description || '',
          image: ownerShop.image || '',
        });

        const [productsRes, ordersRes] = await Promise.all([
          productsAPI.getByShop(ownerShop._id),
          ordersAPI.getByShop(ownerShop._id),
        ]);

        setProducts(productsRes.data);
        setOrders(ordersRes.data);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to load shop data');
      } finally {
        setLoading(false);
      }
    };

    if (user?.role === 'shop_owner') {
      loadData();
    }
  }, [user]);

  const totalRevenue = useMemo(() => orders.reduce((sum, order) => sum + order.totalPrice, 0), [orders]);
  const pendingOrders = useMemo(() => orders.filter((order) => order.status === 'pending').length, [orders]);
  const deliveredOrders = useMemo(() => orders.filter((order) => order.status === 'delivered').length, [orders]);

  const handleShopChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setShopForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleProductChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setProductForm((prev) => ({ ...prev, [name]: value }));
  };

  const refreshProducts = async (shopId: string) => {
    const { data } = await productsAPI.getByShop(shopId);
    setProducts(data);
  };

  const refreshOrders = async (shopId: string) => {
    const { data } = await ordersAPI.getByShop(shopId);
    setOrders(data);
  };

  const handleShopSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  if (!shop) return;
  
  try {
    setSavingShop(true);
    
    console.log('🔄 Frontend: Sending shop update:', shopForm);
    
    const response = await shopsAPI.update(shop._id, shopForm);
    const updatedShop = response.data;
    
    console.log('✅ Frontend: Received updated shop:', updatedShop);
    
    // Update both shop state and form state with the response data
    setShop(updatedShop);
    setShopForm({
      name: updatedShop.name,
      location: updatedShop.location, // This should now be the updated campus
      description: updatedShop.description || '',
      image: updatedShop.image || '',
    });
    
    setMessage({ 
      type: 'success', 
      text: `Shop updated successfully! Campus: ${updatedShop.location}` 
    });
    
  } catch (err: any) {
    console.error('❌ Frontend: Update error:', err);
    setMessage({ 
      type: 'error', 
      text: err.response?.data?.message || 'Failed to update shop details.' 
    });
  } finally {
    setSavingShop(false);
  }
};

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shop) return;
    try {
      setSavingProduct(true);
      await productsAPI.create({
        shopId: shop._id,
        name: productForm.name,
        price: Number(productForm.price),
        stock: Number(productForm.stock),
        image: productForm.image,
        description: productForm.description,
      });
      setMessage({ type: 'success', text: 'Product added successfully.' });
      setProductForm({ name: '', price: '', stock: '', image: '', description: '' });
      await refreshProducts(shop._id);
    } catch (err: any) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to add product.' });
    } finally {
      setSavingProduct(false);
    }
  };

  const handleRefresh = async () => {
    if (!shop) return;
    setLoading(true);
    try {
      await Promise.all([refreshProducts(shop._id), refreshOrders(shop._id)]);
      setMessage({ type: 'success', text: 'Dashboard refreshed.' });
    } catch (err: any) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to refresh data.' });
    } finally {
      setLoading(false);
    }
  };

  if (loading && !shop) {
    return (
      <div className="min-h-screen bg-[#05060f] flex items-center justify-center">
        <Loader2 className="text-cyan-400 animate-spin" size={32} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#05060f] flex items-center justify-center">
        <div className="max-w-md p-6 bg-[#0a0a1a]/80 border border-red-500/30 rounded-2xl text-center">
          <AlertCircle className="mx-auto text-red-400 mb-4" size={32} />
          <h2 className="text-white text-xl font-semibold mb-2">Unable to load dashboard</h2>
          <p className="text-gray-400 mb-4">{error}</p>
        </div>
      </div>
    );
  }

  if (!shop) {
    return (
      <div className="min-h-screen bg-[#05060f] flex items-center justify-center">
        <div className="max-w-md p-6 bg-[#0a0a1a]/80 border border-cyan-500/30 rounded-2xl text-center">
          <Store className="mx-auto text-cyan-400 mb-4" size={32} />
          <h2 className="text-white text-xl font-semibold mb-2">No shop found</h2>
          <p className="text-gray-400">
            Please contact the administrator to set up your shop before managing the dashboard.
          </p>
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
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">Shop Owner Dashboard</h1>
          <p className="text-gray-400">
            Manage your shop, products, and incoming orders
          </p>
        </motion.div>

        {message && (
          <div
            className={`mb-6 flex items-center gap-3 rounded-xl border px-4 py-3 text-sm ${
              message.type === 'success'
                ? 'border-green-500/30 bg-green-500/10 text-green-300'
                : 'border-red-500/30 bg-red-500/10 text-red-300'
            }`}
          >
            {message.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
            <span>{message.text}</span>
            <button className="ml-auto text-xs text-white/70" onClick={() => setMessage(null)}>
              Dismiss
            </button>
          </div>
        )}

        <div className="flex justify-end mb-4">
          <button
            onClick={handleRefresh}
            className="flex items-center gap-2 rounded-full border border-cyan-500/30 px-4 py-2 text-sm text-cyan-300 hover:border-cyan-400/60 transition"
          >
            <Loader2 className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh data
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <GlowingCard glowColor="cyan" delay={0.1}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm mb-1">Total Orders</p>
                <p className="text-3xl font-bold text-white">{orders.length}</p>
              </div>
              <div className="w-12 h-12 bg-cyan-500/20 rounded-xl flex items-center justify-center">
                <Package className="text-cyan-400" size={24} />
              </div>
            </div>
          </GlowingCard>

          <GlowingCard glowColor="violet" delay={0.2}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm mb-1">Delivered</p>
                <p className="text-3xl font-bold text-white">{deliveredOrders}</p>
              </div>
              <div className="w-12 h-12 bg-violet-500/20 rounded-xl flex items-center justify-center">
                <LineChart className="text-violet-400" size={24} />
              </div>
            </div>
          </GlowingCard>

          <GlowingCard glowColor="blue" delay={0.3}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm mb-1">Pending</p>
                <p className="text-3xl font-bold text-white">{pendingOrders}</p>
              </div>
              <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
                <ClipboardList className="text-blue-400" size={24} />
              </div>
            </div>
          </GlowingCard>

          <GlowingCard glowColor="cyan" delay={0.4}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm mb-1">Total Revenue</p>
                <p className="text-3xl font-bold text-white">{totalRevenue.toLocaleString()} Br</p>
              </div>
              <div className="w-12 h-12 bg-cyan-500/20 rounded-xl flex items-center justify-center">
                <Store className="text-cyan-400" size={24} />
              </div>
            </div>
          </GlowingCard>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          <GlowingCard glowColor="violet" delay={0.5}>
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
              <PencilLine className="text-violet-400" size={24} />
              Shop Details
            </h2>
            <form className="space-y-4" onSubmit={handleShopSubmit}>
              <div>
                <label className="block text-sm text-gray-400 mb-2">Shop Name</label>
                <input
                  type="text"
                  name="name"
                  value={shopForm.name}
                  onChange={handleShopChange}
                  required
                  className="w-full rounded-lg border border-cyan-500/20 bg-[#05060f]/50 px-4 py-3 text-white placeholder-gray-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-2">Campus</label>
                <select
                  name="location"
                  value={shopForm.location}
                  onChange={handleShopChange}
                  className="w-full rounded-lg border border-cyan-500/20 bg-[#05060f]/50 px-4 py-3 text-white focus:border-cyan-400 focus:outline-none"
                >
                  {campusOptions.map((option) => (
                    <option key={option} value={option} className="bg-[#0a0a1a]">
                      {option}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-2">Image URL</label>
                <input
                  type="url"
                  name="image"
                  value={shopForm.image}
                  onChange={handleShopChange}
                  className="w-full rounded-lg border border-cyan-500/20 bg-[#05060f]/50 px-4 py-3 text-white placeholder-gray-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-2">Description</label>
                <textarea
                  name="description"
                  rows={4}
                  value={shopForm.description}
                  onChange={handleShopChange}
                  className="w-full rounded-lg border border-cyan-500/20 bg-[#05060f]/50 px-4 py-3 text-white placeholder-gray-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <motion.button
                whileHover={{ scale: savingShop ? 1 : 1.02 }}
                whileTap={{ scale: savingShop ? 1 : 0.98 }}
                disabled={savingShop}
                type="submit"
                className="w-full rounded-lg bg-gradient-to-r from-cyan-500 to-violet-500 px-6 py-3 text-white font-semibold shadow-[0_0_20px_rgba(0,255,255,0.4)] transition disabled:cursor-wait disabled:opacity-60"
              >
                {savingShop ? 'Saving...' : 'Save Changes'}
              </motion.button>
            </form>
          </GlowingCard>

          <GlowingCard glowColor="cyan" delay={0.6}>
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
              <PlusCircle className="text-cyan-400" size={24} />
              Add New Product
            </h2>
            <form className="space-y-4" onSubmit={handleProductSubmit}>
              <div>
                <label className="block text-sm text-gray-400 mb-2">Product Name</label>
                <input
                  type="text"
                  name="name"
                  value={productForm.name}
                  onChange={handleProductChange}
                  required
                  className="w-full rounded-lg border border-cyan-500/20 bg-[#05060f]/50 px-4 py-3 text-white placeholder-gray-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Price (Br)</label>
                  <input
                    type="number"
                    name="price"
                    value={productForm.price}
                    onChange={handleProductChange}
                    min="0"
                    step="0.01"
                    required
                    className="w-full rounded-lg border border-cyan-500/20 bg-[#05060f]/50 px-4 py-3 text-white placeholder-gray-500 focus:border-cyan-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Stock</label>
                  <input
                    type="number"
                    name="stock"
                    value={productForm.stock}
                    onChange={handleProductChange}
                    min="0"
                    required
                    className="w-full rounded-lg border border-cyan-500/20 bg-[#05060f]/50 px-4 py-3 text-white placeholder-gray-500 focus:border-cyan-400 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-2">Image URL</label>
                <input
                  type="url"
                  name="image"
                  value={productForm.image}
                  onChange={handleProductChange}
                  className="w-full rounded-lg border border-cyan-500/20 bg-[#05060f]/50 px-4 py-3 text-white placeholder-gray-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-2">Description</label>
                <textarea
                  name="description"
                  rows={3}
                  value={productForm.description}
                  onChange={handleProductChange}
                  className="w-full rounded-lg border border-cyan-500/20 bg-[#05060f]/50 px-4 py-3 text-white placeholder-gray-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <motion.button
                whileHover={{ scale: savingProduct ? 1 : 1.02 }}
                whileTap={{ scale: savingProduct ? 1 : 0.98 }}
                disabled={savingProduct}
                type="submit"
                className="w-full rounded-lg bg-gradient-to-r from-cyan-500 to-violet-500 px-6 py-3 text-white font-semibold shadow-[0_0_20px_rgba(0,255,255,0.4)] transition disabled:cursor-wait disabled:opacity-60"
              >
                {savingProduct ? 'Adding...' : 'Add Product'}
              </motion.button>
            </form>
          </GlowingCard>
        </div>

        <GlowingCard glowColor="cyan" delay={0.7}>
          <h2 className="text-2xl font-bold text-white mb-6">Current Products</h2>
          {products.length === 0 ? (
            <p className="text-gray-400">No products yet. Add your first product using the form above.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {products.map((product) => (
                <div key={product._id} className="flex gap-4 rounded-xl border border-cyan-500/10 bg-[#0a0a1a]/60 p-4">
                  <div className="h-20 w-20 overflow-hidden rounded-lg bg-[#05060f]">
                    {product.image ? (
                      <img src={product.image} alt={product.name} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-sm text-gray-500">No Image</div>
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h3 className="text-white text-lg font-semibold">{product.name}</h3>
                      <span className="text-cyan-400 font-semibold">{product.price} Br</span>
                    </div>
                    <p className="text-sm text-gray-400">
                      {product.description || 'No description provided'}
                    </p>
                    <div className="mt-2 text-xs text-gray-500">Stock: {product.stock}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </GlowingCard>

        <GlowingCard glowColor="violet" delay={0.8} className="mt-12">
          <h2 className="text-2xl font-bold text-white mb-6">Recent Orders</h2>
          {orders.length === 0 ? (
            <p className="text-gray-400">No orders have been placed yet.</p>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div key={order._id} className="rounded-xl border border-violet-500/10 bg-[#0a0a1a]/60 p-4">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-3">
                        <span className="rounded-full border border-cyan-400/30 bg-cyan-500/20 px-3 py-1 text-xs text-cyan-300">
                          {order.orderNumber}
                        </span>
                        <span className="text-gray-400 text-xs">
                          {new Date(order.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <p className="mt-3 text-white font-medium">{order.userId.name}</p>
                      <p className="text-sm text-gray-400">{order.userId.phone}</p>
                    </div>
                    <div className="flex items-start gap-4">
                      <div className="text-right">
                        <p className="text-gray-400 text-sm mb-1">Total</p>
                        <p className="text-xl font-bold text-violet-400">{order.totalPrice} Br</p>
                      </div>
                      <span
                        className="rounded-full border border-violet-400/30 bg-violet-500/20 px-3 py-1 text-xs text-violet-300"
                      >
                        {order.status.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
                      </span>
                    </div>
                  </div>
                  <div className="mt-4 grid gap-2 text-sm text-gray-400">
                    <div className="flex items-start gap-2">
                      <span className="text-cyan-300">Delivery:</span>
                      <span>{order.location}</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="text-cyan-300">Items:</span>
                      <span>
                        {order.items
                          .map((item) => `${item.quantity}x ${item.productId?.name || 'Item'}`)
                          .join(', ')}
                      </span>
                    </div>
                    {order.notes && (
                      <div className="flex items-start gap-2">
                        <span className="text-cyan-300">Notes:</span>
                        <span>{order.notes}</span>
                      </div>
                    )}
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

