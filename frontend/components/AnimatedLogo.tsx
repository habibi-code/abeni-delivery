import { motion } from 'framer-motion';
import { Package } from 'lucide-react';

interface AnimatedLogoProps {
  onAnimationComplete: () => void;
}

export default function AnimatedLogo({ onAnimationComplete }: AnimatedLogoProps) {
  return (
    <motion.div
      className="fixed inset-0 z-50 bg-[#05060f] flex items-center justify-center"
      initial={{ opacity: 1 }}
      animate={{ opacity: 0 }}
      transition={{ delay: 2.8, duration: 0.5 }}
      onAnimationComplete={onAnimationComplete}
    >
      <div className="relative">
        <motion.div
          className="absolute inset-0 rounded-full bg-cyan-500/20 blur-3xl"
          initial={{ scale: 0 }}
          animate={{ scale: [0, 1.5, 1.2] }}
          transition={{ duration: 1.5, times: [0, 0.6, 1] }}
        />

        <motion.div
          className="relative z-10 flex flex-col items-center"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, duration: 0.8 }}
        >
          <motion.div
            className="relative"
            animate={{
              filter: [
                'drop-shadow(0 0 20px rgba(0, 255, 255, 0.8))',
                'drop-shadow(0 0 40px rgba(0, 255, 255, 1))',
                'drop-shadow(0 0 20px rgba(0, 255, 255, 0.8))',
              ]
            }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Package size={80} className="text-cyan-400" strokeWidth={1.5} />
          </motion.div>

          <motion.h1
            className="mt-6 text-4xl font-bold text-white"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1, duration: 0.8 }}
            style={{
              textShadow: '0 0 20px rgba(0, 255, 255, 0.5)',
            }}
          >
            Abeni Delivery
          </motion.h1>
        </motion.div>
      </div>
    </motion.div>
  );
}
