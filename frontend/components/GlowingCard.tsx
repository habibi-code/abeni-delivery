import { motion } from 'framer-motion';
import { ReactNode } from 'react';

interface GlowingCardProps {
  children: ReactNode;
  className?: string;
  glowColor?: string;
  delay?: number;
}

export default function GlowingCard({
  children,
  className = '',
  glowColor = 'cyan',
  delay = 0
}: GlowingCardProps) {
  const glowColors = {
    cyan: 'hover:shadow-[0_0_30px_rgba(0,255,255,0.3)]',
    violet: 'hover:shadow-[0_0_30px_rgba(168,85,247,0.3)]',
    blue: 'hover:shadow-[0_0_30px_rgba(96,165,250,0.3)]',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.5 }}
      whileHover={{ y: -5 }}
      className={`bg-gradient-to-br from-[#0a0a1a]/90 to-[#1a1a2e]/90 backdrop-blur-lg border border-cyan-500/20 rounded-2xl p-6 transition-all duration-300 ${glowColors[glowColor as keyof typeof glowColors]} ${className}`}
    >
      {children}
    </motion.div>
  );
}
