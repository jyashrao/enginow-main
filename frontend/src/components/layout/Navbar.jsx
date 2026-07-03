import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import PillButton from '../ui/PillButton';
import { Settings } from 'lucide-react'; 
import { motion } from 'framer-motion';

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
      <div className="bg-white/70 backdrop-blur-xl rounded-full shadow-[0_8px_32px_rgba(31,38,135,0.05)] px-6 md:px-8 py-3 flex items-center justify-between border border-white/50 transition-all duration-300 hover:bg-white/80">
        
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 font-black text-xl tracking-tight text-indigo-950 cursor-pointer group">
          <motion.div
            whileHover={{ rotate: 180 }}
            transition={{ type: "spring", stiffness: 200, damping: 10 }}
          >
            <Settings className="text-indigo-600 group-hover:text-purple-600 transition-colors" size={26} />
          </motion.div>
          <span className="bg-gradient-to-r from-indigo-950 via-indigo-900 to-purple-950 bg-clip-text text-transparent">Enginow</span>
        </Link>
        
        {/* Nav Links */}
        <div className="hidden md:flex items-center gap-6 font-semibold text-slate-600 relative">
          {menuItems.map((item) => {
            const isActive = activePath === item.path;
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`relative px-3 py-1.5 hover:text-indigo-600 transition-colors duration-200 text-sm ${isActive ? 'text-indigo-600' : 'text-slate-600'}`}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeNavIndicator"
                    className="absolute inset-0 bg-indigo-50/70 rounded-full -z-10 border border-indigo-100/30"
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
          {localStorage.getItem('token') ? (
            <Link to={
              JSON.parse(localStorage.getItem('userInfo'))?.role === 'Admin' ? '/admin/dashboard' :
              JSON.parse(localStorage.getItem('userInfo'))?.role === 'Educator' ? '/educator/dashboard' :
              '/dashboard'
            }>
              <motion.div 
                whileHover={{ scale: 1.05 }}
                className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-violet-600 text-white flex items-center justify-center font-bold text-sm cursor-pointer shadow-md hover:shadow-lg transition-all"
              >
                {JSON.parse(localStorage.getItem('userInfo'))?.name?.charAt(0) || 'S'}
              </motion.div>
            </Link>
          ) : (
            <>
              <Link to="/login">
                <button className="font-bold text-sm text-indigo-950 hover:text-indigo-600 transition-colors px-3 py-2 cursor-pointer">
                  Sign In
                </button>
              </Link>

              <Link to="/register">
                <PillButton variant="primary" className="py-2.5 px-5 text-sm">Sign Up</PillButton>
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;