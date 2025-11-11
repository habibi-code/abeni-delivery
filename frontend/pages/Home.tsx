import { motion } from 'framer-motion';
import { Package, ShoppingBag, Truck, Zap, Shield, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import GlowingCard from '../components/GlowingCard';
import Footer from '../components/Footer';

export default function Home() {
  return (
    <div className="min-h-screen bg-[#05060f]">
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
        <div className="absolute inset-0 overflow-hidden">
          <motion.div
            className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl"
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.3, 0.5, 0.3],
            }}
            transition={{ duration: 4, repeat: Infinity }}
          />
          <motion.div
            className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl"
            animate={{
              scale: [1.2, 1, 1.2],
              opacity: [0.5, 0.3, 0.5],
            }}
            transition={{ duration: 4, repeat: Infinity }}
          />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-6">
              <span className="bg-gradient-to-r from-cyan-400 to-violet-500 bg-clip-text text-transparent">
                Abeni Delivery
              </span>
            </h1>
            <p className="text-2xl md:text-3xl text-gray-300 mb-4">
              Hawassa University
            </p>
            <p className="text-xl text-gray-400 mb-12 max-w-2xl mx-auto">
              From Shop to Dorm - Fast, Reliable, and <br /> <span className="text-cyan-400">Affordable</span> Campus Delivery.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/shops">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-8 py-4 bg-gradient-to-r from-cyan-500 to-violet-500 text-white font-semibold rounded-full shadow-[0_0_30px_rgba(0,255,255,0.4)] hover:shadow-[0_0_40px_rgba(0,255,255,0.6)] transition-shadow"
                >
                  Order Now
                </motion.button>
              </Link>
              <Link to="/dashboard">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-8 py-4 bg-transparent border-2 border-cyan-400 text-cyan-400 font-semibold rounded-full hover:bg-cyan-400/10 hover:shadow-[0_0_30px_rgba(0,255,255,0.3)] transition-all"
                >
                  Join as Driver
                </motion.button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold text-white mb-4">
              How It Works
            </h2>
            <div className="w-20 h-1 bg-gradient-to-r from-cyan-400 to-violet-500 mx-auto rounded-full" />
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <GlowingCard glowColor="cyan" delay={0.1}>
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-cyan-500/20 to-cyan-600/20 rounded-2xl flex items-center justify-center mb-4 border border-cyan-400/30">
                  <ShoppingBag className="text-cyan-400" size={32} />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">1. Order</h3>
                <p className="text-gray-400">
                  Browse shops and select your favorite items from across campus
                </p>
              </div>
            </GlowingCard>

            <GlowingCard glowColor="violet" delay={0.2}>
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-violet-500/20 to-violet-600/20 rounded-2xl flex items-center justify-center mb-4 border border-violet-400/30">
                  <Package className="text-violet-400" size={32} />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">2. Pickup</h3>
                <p className="text-gray-400">
                  Your order is confirmed and prepared by the shop owner
                </p>
              </div>
            </GlowingCard>

            <GlowingCard glowColor="blue" delay={0.3}>
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500/20 to-blue-600/20 rounded-2xl flex items-center justify-center mb-4 border border-blue-400/30">
                  <Truck className="text-blue-400" size={32} />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">3. Deliver</h3>
                <p className="text-gray-400">
                  Fast delivery to your location on campus by trusted drivers
                </p>
              </div>
            </GlowingCard>
          </div>
        </div>
      </section>

      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-transparent to-[#0a0a1a]/50">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold text-white mb-4">
              Why Choose Abeni
            </h2>
            <div className="w-20 h-1 bg-gradient-to-r from-cyan-400 to-violet-500 mx-auto rounded-full" />
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <GlowingCard glowColor="cyan" delay={0.1}>
              <div className="flex flex-col items-center text-center">
                <Zap className="text-cyan-400 mb-4" size={40} />
                <h3 className="text-xl font-semibold text-white mb-2">Lightning Fast</h3>
                <p className="text-gray-400">
                  Average delivery time of 15-20 minutes across all campuses
                </p>
              </div>
            </GlowingCard>

            <GlowingCard glowColor="violet" delay={0.2}>
              <div className="flex flex-col items-center text-center">
                <Shield className="text-violet-400 mb-4" size={40} />
                <h3 className="text-xl font-semibold text-white mb-2">100% Reliable</h3>
                <p className="text-gray-400">
                  Trusted by thousands of students with verified drivers
                </p>
              </div>
            </GlowingCard>

            <GlowingCard glowColor="blue" delay={0.3}>
              <div className="flex flex-col items-center text-center">
                <MapPin className="text-blue-400 mb-4" size={40} />
                <h3 className="text-xl font-semibold text-white mb-2">Full Coverage</h3>
                <p className="text-gray-400">
                  Serving Main, Techno, and Wondo campuses
                </p>
              </div>
            </GlowingCard>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
