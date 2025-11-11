import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import GlowingCard from '../components/GlowingCard';
import Footer from '../components/Footer';
import { productsAPI } from '../services/api';

interface CartItem {
  productId: string;
  quantity: number;
  product?: {
    _id: string;
    name: string;
    price: number;
    image: string;
  };
}

export default function Cart() {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadCart = async () => {
      const cartData = localStorage.getItem('cart');
      if (!cartData) {
        setLoading(false);
        return;
      }

      try {
        const productIds = JSON.parse(cartData);
        const productCounts: { [key: string]: number } = {};
        productIds.forEach((id: string) => {
          productCounts[id] = (productCounts[id] || 0) + 1;
        });

        const items: CartItem[] = await Promise.all(
          Object.entries(productCounts).map(async ([productId, quantity]) => {
            try {
              // Note: We need to get product by ID, but our API only has getByShop
              // For now, we'll store product info in localStorage when adding to cart
              const productInfo = localStorage.getItem(`product_${productId}`);
              return {
                productId,
                quantity: quantity as number,
                product: productInfo ? JSON.parse(productInfo) : undefined,
              };
            } catch (error) {
              return { productId, quantity: quantity as number };
            }
          })
        );

        setCartItems(items.filter(item => item.product));
      } catch (error) {
        console.error('Error loading cart:', error);
      } finally {
        setLoading(false);
      }
    };

    loadCart();
  }, []);

  const updateQuantity = (productId: string, delta: number) => {
    const cartData = localStorage.getItem('cart');
    if (!cartData) return;

    const productIds = JSON.parse(cartData);
    if (delta > 0) {
      productIds.push(productId);
    } else {
      const index = productIds.indexOf(productId);
      if (index > -1) productIds.splice(index, 1);
    }

    localStorage.setItem('cart', JSON.stringify(productIds));
    setCartItems(items =>
      items.map(item =>
        item.productId === productId
          ? { ...item, quantity: Math.max(1, item.quantity + delta) }
          : item
      )
    );
  };

  const removeItem = (productId: string) => {
    const cartData = localStorage.getItem('cart');
    if (!cartData) return;

    const productIds = JSON.parse(cartData).filter((id: string) => id !== productId);
    localStorage.setItem('cart', JSON.stringify(productIds));
    setCartItems(items => items.filter(item => item.productId !== productId));
  };

  const subtotal = cartItems.reduce(
    (sum, item) => sum + (item.product?.price || 0) * item.quantity,
    0
  );
  const deliveryFee = 20;
  const total = subtotal + deliveryFee;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#05060f] pt-24 pb-12 flex items-center justify-center">
        <p className="text-cyan-400 text-lg">Loading cart...</p>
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
            Your Cart
          </h1>
          <p className="text-gray-400">
            Review your items before checkout
          </p>
        </motion.div>

        {cartItems.length > 0 ? (
          <div className="space-y-6">
            {cartItems.map((item, index) => (
              <GlowingCard key={item.productId} glowColor="cyan" delay={index * 0.1}>
                <div className="flex items-center gap-4">
                  <div className="w-24 h-24 rounded-xl overflow-hidden flex-shrink-0">
                    <img
                      src={item.product?.image || 'https://via.placeholder.com/200'}
                      alt={item.product?.name || 'Product'}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-white mb-1">
                      {item.product?.name || 'Product'}
                    </h3>
                    <p className="text-cyan-400 font-bold">
                      {item.product?.price || 0} Br
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => updateQuantity(item.productId, -1)}
                      className="w-8 h-8 bg-cyan-500/20 border border-cyan-400/30 rounded-lg text-cyan-400 hover:bg-cyan-500/30 transition-colors"
                    >
                      <Minus size={16} className="mx-auto" />
                    </button>
                    <span className="text-white font-medium w-8 text-center">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.productId, 1)}
                      className="w-8 h-8 bg-cyan-500/20 border border-cyan-400/30 rounded-lg text-cyan-400 hover:bg-cyan-500/30 transition-colors"
                    >
                      <Plus size={16} className="mx-auto" />
                    </button>
                  </div>

                  <button
                    onClick={() => removeItem(item.productId)}
                    className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              </GlowingCard>
            ))}

            <GlowingCard glowColor="violet" delay={0.3}>
              <div className="space-y-3">
                <div className="flex justify-between text-gray-300">
                  <span>Subtotal</span>
                  <span>{subtotal} Br</span>
                </div>
                <div className="flex justify-between text-gray-300">
                  <span>Delivery Fee</span>
                  <span>{deliveryFee} Br</span>
                </div>
                <div className="h-px bg-cyan-500/20 my-3" />
                <div className="flex justify-between text-xl font-bold text-white">
                  <span>Total</span>
                  <span className="text-cyan-400">{total} Br</span>
                </div>
              </div>

              <motion.button
                onClick={() => navigate('/orders', { state: { fromCart: true } })}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full mt-6 px-6 py-4 bg-gradient-to-r from-cyan-500 to-violet-500 text-white font-semibold rounded-xl shadow-[0_0_30px_rgba(0,255,255,0.4)] hover:shadow-[0_0_40px_rgba(0,255,255,0.6)] transition-shadow"
              >
                Proceed to Checkout
              </motion.button>
            </GlowingCard>
          </div>
        ) : (
          <GlowingCard glowColor="cyan" delay={0.1}>
            <div className="text-center py-12">
              <ShoppingBag className="mx-auto text-gray-600 mb-4" size={64} />
              <p className="text-gray-400 text-lg mb-6">Your cart is empty</p>
              <Link to="/shops">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-violet-500 text-white font-medium rounded-full"
                >
                  Browse Shops
                </motion.button>
              </Link>
            </div>
          </GlowingCard>
        )}
      </div>

      <Footer />
    </div>
  );
}


