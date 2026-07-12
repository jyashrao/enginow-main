import React from 'react';
import { motion } from 'framer-motion';

const PillButton = ({ children, variant = 'primary', className = '', ...props }) => {
  const baseStyle = "px-6 py-3 rounded-full font-semibold transition-all duration-300 flex items-center gap-2 relative overflow-hidden group cursor-pointer focus:outline-none focus:ring-2 focus:ring-accent-blue/50";
  
  const variants = {
    primary: "bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-600 dark:from-emerald-600 dark:via-emerald-500 dark:to-teal-600 text-white shadow-[0_4px_20px_rgba(99,102,241,0.3)] dark:shadow-[0_4px_20px_rgba(16,185,129,0.3)] hover:shadow-[0_6px_25px_rgba(99,102,241,0.5)] dark:hover:shadow-[0_6px_25px_rgba(16,185,129,0.5)] border border-indigo-400/20 dark:border-emerald-500/20",
    accent: "bg-white dark:bg-zinc-900 text-indigo-950 dark:text-emerald-50 hover:text-indigo-600 dark:hover:text-emerald-400 shadow-[0_4px_15px_rgba(0,0,0,0.05)] border border-indigo-50/50 dark:border-zinc-800",
    outline: "bg-white/30 dark:bg-zinc-900/30 backdrop-blur-md text-indigo-950 dark:text-slate-200 border border-indigo-150/40 dark:border-zinc-800/80 hover:bg-white/50 dark:hover:bg-zinc-800/40 shadow-sm",
    heavenly: "bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 dark:from-emerald-500 dark:via-teal-500 dark:to-emerald-400 text-white shadow-[0_0_20px_rgba(168,85,247,0.4)] hover:shadow-[0_0_30px_rgba(168,85,247,0.6)] border border-purple-300/30"
  };

  return (
    <motion.button
      whileHover={{ scale: 1.03, y: -2 }}
      whileTap={{ scale: 0.97 }}
      className={`${baseStyle} ${variants[variant]} ${className}`}
      {...props}
    >
      {/* Light sweep effect */}
      <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite] pointer-events-none" />
      {children}
    </motion.button>
  );
};

export default PillButton;