import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import GlowingCard from '../components/GlowingCard';
import Footer from '../components/Footer';
import { shopsAPI } from '../services/api';

interface Shop {
  _id: string;
  name: string;
  location: string;
  category: string;
  image: string;
  description?: string;
}

export default function Shops() {
  const [searchTerm, setSearchTerm] = useState('');
  const [shops, setShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchShops = async () => {
      try {
        const response = await shopsAPI.getAll();
        setShops(response.data);
      } catch (error) {
        console.error('Error fetching shops:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchShops();
  }, []);

  const filteredShops = shops.filter(
    (shop) =>
      shop.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (shop.category && shop.category.toLowerCase().includes(searchTerm.toLowerCase())) ||
      shop.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#05060f] pt-24 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Explore Shops
          </h1>
          <p className="text-gray-400 text-lg">
            Discover amazing shops across all Hawassa University campuses
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-12"
        >
          <div className="relative max-w-2xl mx-auto">
            <input
              type="text"
              placeholder="Search shops or category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-6 py-4 pl-14 bg-[#0a0a1a]/80 backdrop-blur-lg border-2 border-cyan-500/30 rounded-full text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 focus:shadow-[0_0_20px_rgba(0,255,255,0.3)] transition-all"
            />
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-cyan-400" size={20} />
          </div>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredShops.map((shop, index) => (
            <GlowingCard key={shop._id} glowColor="cyan" delay={index * 0.1}>
              <div className="group cursor-pointer">
                <div className="relative overflow-hidden rounded-xl mb-4 h-48">
                  <img
                    src={shop.image}
                    alt={shop.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#05060f] via-transparent to-transparent opacity-60" />
                  {shop.category && (
                    <div className="absolute top-3 right-3 px-3 py-1 bg-cyan-500/80 backdrop-blur-sm rounded-full text-xs font-medium text-white">
                      {shop.category}
                    </div>
                  )}
                </div>

                <h3 className="text-xl font-semibold text-white mb-2 group-hover:text-cyan-400 transition-colors">
                  {shop.name}
                </h3>

                <div className="flex items-center text-gray-400 mb-4">
                  <MapPin size={16} className="mr-1 text-cyan-400" />
                  <span className="text-sm">{shop.location}</span>
                </div>

                <Link to={`/products/${shop._id}`}>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full px-4 py-2 bg-gradient-to-r from-cyan-500/20 to-violet-500/20 border border-cyan-400/30 text-cyan-400 font-medium rounded-lg hover:from-cyan-500/30 hover:to-violet-500/30 hover:shadow-[0_0_20px_rgba(0,255,255,0.3)] transition-all"
                  >
                    View Products
                  </motion.button>
                </Link>
              </div>
            </GlowingCard>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-20">
            <p className="text-cyan-400 text-lg">Loading shops...</p>
          </div>
        ) : filteredShops.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <p className="text-gray-400 text-lg">No shops found matching your search.</p>
          </motion.div>
        ) : null}
      </div>

      <Footer />
    </div>
  );
}
