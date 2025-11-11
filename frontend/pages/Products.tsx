import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ChevronRight, ShoppingCart, Plus } from 'lucide-react';
import GlowingCard from '../components/GlowingCard';
import Footer from '../components/Footer';
import { productsAPI, shopsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

interface Product {
  _id: string;
  name: string;
  description?: string;
  price: number;
  image: string;
  stock: number;
}

interface Shop {
  _id: string;
  name: string;
}

export default function Products() {
  const { shopId } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [cart, setCart] = useState<string[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [shop, setShop] = useState<Shop | null>(null);
  const [loading, setLoading] = useState(true);
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const fetchData = async () => {
      if (!shopId) return;
      try {
        localStorage.setItem('currentShopId', shopId);
        const [productsRes, shopRes] = await Promise.all([
          productsAPI.getByShop(shopId),
          shopsAPI.getById(shopId),
        ]);
        setProducts(productsRes.data);
        setShop(shopRes.data);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [shopId]);

  const addToCart = (product: Product) => {
    if (!isAuthenticated) {
      navigate('/auth');
      return;
    }

    const cartData = localStorage.getItem('cart');
    const cart: string[] = cartData ? JSON.parse(cartData) : [];

    cart.push(product._id.toString());
    localStorage.setItem('cart', JSON.stringify(cart));

    localStorage.setItem(
      `product_${product._id}`,
      JSON.stringify({
        _id: product._id,
        name: product.name,
        price: product.price,
        image: product.image,
        shopId: shopId || '',
      })
    );

    localStorage.setItem('currentShopId', shopId || '');
    setCart([...cart]);
    console.log('Cart after adding:', cart);
  };

  const toggleDescription = (id: string) => {
    setExpandedCards((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <div className="min-h-screen bg-[#05060f] pt-24 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center text-sm text-gray-400 mb-6">
            <Link to="/" className="hover:text-cyan-400 transition-colors">
              Home
            </Link>
            <ChevronRight size={16} className="mx-2" />
            <Link to="/shops" className="hover:text-cyan-400 transition-colors">
              Shops
            </Link>
            <ChevronRight size={16} className="mx-2" />
            <span className="text-white">{shop?.name || 'Loading...'}</span>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">
                {shop?.name || 'Loading...'}
              </h1>
              <p className="text-gray-400">
                Browse our selection of quality products
              </p>
            </div>

            <Link to="/cart">
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="relative p-4 bg-gradient-to-br from-cyan-500/20 to-violet-500/20 border border-cyan-400/30 rounded-2xl cursor-pointer hover:shadow-[0_0_20px_rgba(0,255,255,0.3)] transition-all"
              >
                <ShoppingCart className="text-cyan-400" size={24} />
                {cart.length > 0 && (
                  <span className="absolute -top-2 -right-2 w-6 h-6 bg-violet-500 text-white text-xs font-bold rounded-full flex items-center justify-center shadow-[0_0_10px_rgba(168,85,247,0.8)]">
                    {cart.length}
                  </span>
                )}
              </motion.div>
            </Link>
          </div>
        </motion.div>

        {loading ? (
          <div className="text-center py-20">
            <p className="text-cyan-400 text-lg">Loading products...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product, index) => {
              const isExpanded = expandedCards[product._id] || false;
              return (
                <GlowingCard key={product._id} glowColor="cyan" delay={index * 0.1}>
                  <div className="group flex flex-col justify-between h-full">
                    <div>
                      <div className="relative overflow-hidden rounded-xl mb-4 h-48">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#05060f] via-transparent to-transparent opacity-60" />
                        {product.stock === 0 && (
                          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                            <span className="text-white font-bold">
                              Out of Stock
                            </span>
                          </div>
                        )}
                      </div>

                      <h3 className="text-lg font-semibold text-white mb-2 line-clamp-1">
                        {product.name}
                      </h3>

                      <p
                        className={`text-gray-400 text-sm mb-2 transition-all duration-300 ${
                          isExpanded ? 'h-auto' : 'line-clamp-2'
                        }`}
                      >
                        {product.description || 'No description available.'}
                      </p>

                      {product.description && product.description.length > 60 && (
                        <button
                          onClick={() => toggleDescription(product._id)}
                          className="text-cyan-400 text-sm hover:underline focus:outline-none"
                        >
                          {isExpanded ? 'Show Less' : 'Show More'}
                        </button>
                      )}
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      <span className="text-2xl font-bold text-cyan-400">
                        {product.price} Br
                      </span>

                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => addToCart(product)}
                        disabled={product.stock === 0}
                        className="p-2 bg-gradient-to-r from-cyan-500 to-violet-500 text-white rounded-lg hover:shadow-[0_0_20px_rgba(0,255,255,0.4)] transition-shadow disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Plus size={20} />
                      </motion.button>
                    </div>
                  </div>
                </GlowingCard>
              );
            })}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
