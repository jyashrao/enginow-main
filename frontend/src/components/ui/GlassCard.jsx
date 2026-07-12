import React from 'react';
import { motion } from 'framer-motion';

const GlassCard = ({ children, className = '', hoverEffect = true, ...props }) => {
  const cardContent = (
    <div 
      className={`bg-white/75 dark:bg-[#111612]/75 backdrop-blur-xl rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.02)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.3)] border border-indigo-50/60 dark:border-emerald-900/20 p-6 md:p-8 relative overflow-hidden group ${className}`}
      {...props}
    >
      {/* Light glow inside the card top-left */}
      <div className="absolute -top-10 -left-10 w-24 h-24 bg-indigo-200/10 dark:bg-emerald-500/5 rounded-full blur-2xl pointer-events-none group-hover:bg-indigo-300/20 dark:group-hover:bg-emerald-500/15 transition-all duration-500" />
      {children}
    </div>
  );

  if (!hoverEffect) {
    return cardContent;
  }

  return (
    <motion.div
      whileHover={{ y: -6, scale: 1.01 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
    >
      {cardContent}
    </motion.div>
  );
};

export default GlassCard;