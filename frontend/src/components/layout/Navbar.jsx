import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import PillButton from '../ui/PillButton';
import { Settings, Sun, Moon, Monitor } from 'lucide-react'; 
import { motion } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';

const ThemeToggle = () => {
  const { themeMode, setThemeMode } = useTheme();

  const options = [
    { mode: 'light', icon: Sun, label: 'Light' },
    { mode: 'system', icon: Monitor, label: 'System' },
    { mode: 'dark', icon: Moon, label: 'Dark' }
  ];

  return (
    <div className="flex items-center bg-slate-100/90 dark:bg-emerald-950/20 border border-slate-200/50 dark:border-emerald-900/30 rounded-full p-0.5 relative shadow-sm">
      {options.map((opt) => {
        const Icon = opt.icon;
        const isActive = themeMode === opt.mode;
        return (
          <button
            key={opt.mode}
            onClick={() => setThemeMode(opt.mode)}
            className={`relative p-1.5 rounded-full transition-colors duration-300 cursor-pointer z-10 ${
              isActive 
                ? 'text-indigo-600 dark:text-emerald-400' 
                : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-350'
            }`}
            title={`${opt.label} Mode`}
          >
            {isActive && (
              <motion.span
                layoutId="activeThemeBg"
                className="absolute inset-0 bg-white dark:bg-zinc-900 rounded-full -z-10 shadow-sm border border-slate-200/20 dark:border-emerald-800/30"
                transition={{ type: "spring", stiffness: 300, damping: 22 }}
              />
            )}
            <Icon size={14} className="stroke-[2.5]" />
          </button>
        );
      })}
    </div>
  );
};

const Navbar = () => {
  const location = useLocation();
  const activePath = location.pathname;

  const menuItems = [
    { name: 'Courses', path: '/courses' },
    { name: 'Careers', path: '/careers' },
    { name: 'Blog', path: '/blogs' },
    { name: 'Success Stories', path: '/success-stories' },
  ];

  return (
    <nav className="fixed top-4 left-1/2 -translate-x-1/2 w-[94%] max-w-7xl z-50">
      <div className="bg-white/70 dark:bg-zinc-950/70 backdrop-blur-xl rounded-xl shadow-[0_8px_32px_rgba(31,38,135,0.05)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.3)] px-6 md:px-8 py-3 flex items-center justify-between border border-white/50 dark:border-zinc-800/50 transition-all duration-300 hover:bg-white/80 dark:hover:bg-zinc-950/85">
        
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 font-black text-xl tracking-tight text-indigo-950 dark:text-emerald-50 cursor-pointer group">
          <motion.div
            whileHover={{ rotate: 10, scale: 1.05 }}
            transition={{ type: "spring", stiffness: 200, damping: 10 }}
          >
            <img src="/eng_shape.png" alt="Enginow Logo" className="w-7 h-7 object-contain" />
          </motion.div>
          <span className="bg-gradient-to-r from-indigo-950 via-indigo-900 to-purple-950 dark:from-emerald-400 dark:via-teal-400 dark:to-emerald-350 bg-clip-text text-transparent">Enginow</span>
        </Link>
        
        {/* Nav Links */}
        <div className="hidden md:flex items-center gap-6 font-semibold text-slate-600 dark:text-slate-350 relative">
          {menuItems.map((item) => {
            const isActive = activePath === item.path;
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`relative px-3 py-1.5 hover:text-indigo-600 dark:hover:text-emerald-400 transition-colors duration-200 text-sm ${isActive ? 'text-indigo-600 dark:text-emerald-400' : 'text-slate-600 dark:text-slate-350'}`}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeNavIndicator"
                    className="absolute inset-0 bg-indigo-50/70 dark:bg-emerald-950/30 rounded-full -z-10 border border-indigo-100/30 dark:border-emerald-800/20"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                {item.name}
              </Link>
            );
          })}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-4">
          <ThemeToggle />

          {localStorage.getItem('token') ? (
            <Link to={
              JSON.parse(localStorage.getItem('userInfo'))?.role === 'Admin' ? '/admin/dashboard' :
              JSON.parse(localStorage.getItem('userInfo'))?.role === 'Educator' ? '/educator/dashboard' :
              '/dashboard'
            }>
              <motion.div 
                whileHover={{ scale: 1.05 }}
                className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-violet-600 dark:from-emerald-500 dark:to-teal-600 text-white flex items-center justify-center font-bold text-sm cursor-pointer shadow-md hover:shadow-lg transition-all"
              >
                {JSON.parse(localStorage.getItem('userInfo'))?.name?.charAt(0) || 'S'}
              </motion.div>
            </Link>
          ) : (
            <>
              <Link to="/login">
                <button className="font-bold text-sm text-indigo-950 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-emerald-400 transition-colors px-3 py-2 cursor-pointer">
                  Sign In
                </button>
              </Link>

              <Link to="/register">
                <PillButton variant="primary" className="py-2.5 px-5 text-sm dark:bg-emerald-600 dark:hover:bg-emerald-700 dark:text-white dark:border-transparent">Sign Up</PillButton>
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;