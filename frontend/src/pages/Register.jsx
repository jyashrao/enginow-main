import React, { useState } from 'react';
import { GoogleLogin } from '@react-oauth/google';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import GlassCard from '../components/ui/GlassCard';
import PillButton from '../components/ui/PillButton';
import { register, googleLogin } from '../services/api';
import { UserPlus, Mail, Lock, User, ArrowRight, Loader2, ArrowLeft } from 'lucide-react';

const Register = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ 
    name: '', 
    email: '', 
    password: '', 
    confirmPassword: '' 
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      const data = await googleLogin(credentialResponse.credential);
      localStorage.setItem('userInfo', JSON.stringify(data));
      localStorage.setItem('token', data.token);
      
      if (data.role === 'Admin') {
        navigate('/admin/dashboard');
      } else if (data.role === 'Educator') {
        navigate('/educator/dashboard');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError('Google Sign Up failed. Please try again.');
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      return setError('Passwords do not match');
    }

    setLoading(true);
    try {
      const data = await register({
        name: formData.name,
        email: formData.email,
        password: formData.password
      });
      localStorage.setItem('userInfo', JSON.stringify(data));
      localStorage.setItem('token', data.token);
      
      if (data.role === 'Admin') {
        navigate('/admin/dashboard');
      } else if (data.role === 'Educator') {
        navigate('/educator/dashboard');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row bg-gradient-to-br from-[#f8fafc] via-[#f1f5f9] to-[#e8e6f4] dark:from-[#050705] dark:via-[#070a08] dark:to-[#0a0d0a] transition-colors duration-300 overflow-x-hidden relative">
      
      {/* Floating Back Button */}
      <motion.button
        onClick={() => navigate(-1)}
        whileHover={{ x: -4, scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="absolute top-6 left-6 lg:left-8 z-30 flex items-center gap-2 px-4 py-2 bg-white/40 dark:bg-emerald-950/20 border border-white/50 dark:border-emerald-900/30 backdrop-blur-md rounded-full text-sm font-semibold text-text-main dark:text-emerald-50 hover:bg-white/60 dark:hover:bg-emerald-955/40 transition-all cursor-pointer shadow-soft"
      >
        <ArrowLeft size={16} />
        <span>Back</span>
      </motion.button>

      {/* Unified Ambient Glow Blobs */}
      <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-accent-blue/10 rounded-full blur-[120px] -translate-x-1/4 -translate-y-1/4 pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-accent-blue/10 rounded-full blur-[120px] translate-x-1/4 translate-y-1/4 pointer-events-none" />
      <div className="absolute top-1/2 left-1/3 w-[300px] h-[300px] bg-[#818cf8]/5 rounded-full blur-[100px] -translate-y-1/2 pointer-events-none" />

      {/* Left Column: Animated Image (Hidden on mobile) */}
      <div className="hidden lg:flex lg:w-5/12 xl:w-1/2 relative justify-center items-center overflow-hidden p-12">
        {/* Floating Animation for the Illustration */}
        <motion.div
          animate={{
            y: [-12, 12, -12],
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="relative z-10 max-w-[85%] max-h-[85%] flex flex-col items-center justify-center"
        >
          <img 
            src="/signup-login-photo.png" 
            alt="Enginow Illustration" 
            className="w-full h-auto object-contain max-h-[550px] drop-shadow-[0_20px_50px_rgba(104,92,178,0.15)] rounded-3xl"
          />
        </motion.div>
      </div>

      {/* Right Column: Form (Takes full screen on mobile, right half on desktop) */}
      <div className="flex-1 min-h-screen flex items-center justify-center lg:justify-start lg:pl-16 xl:pl-24 p-4 md:p-8 lg:p-12 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="w-full max-w-md"
        >
          <GlassCard className="p-8 md:p-10 flex flex-col shadow-soft border border-white/40 dark:border-emerald-900/20 bg-white/35 dark:bg-[#111612]/35 backdrop-blur-3xl relative overflow-hidden">
            {/* Subtle top glow */}
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-accent-blue/20 dark:via-emerald-500/20 to-transparent" />

            <div className="flex flex-col items-center text-center mb-8">
              <motion.div 
                whileHover={{ rotate: -10, scale: 1.1 }}
                className="w-16 h-16 bg-accent-blue/15 dark:bg-emerald-500/10 border border-accent-blue/20 dark:border-emerald-900/20 rounded-2xl flex items-center justify-center text-accent-blue dark:text-emerald-450 mb-4 shadow-inner"
              >
                <UserPlus size={32} />
              </motion.div>
              <h1 className="text-3xl font-black text-text-main dark:text-emerald-50 mb-2 tracking-tight">Sign Up</h1>
              <p className="text-text-muted dark:text-slate-355 font-medium text-sm">Join Enginow to start your engineering journey.</p>
            </div>

            <AnimatePresence mode="wait">
              {error && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mb-6 p-3 bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/30 rounded-xl text-red-600 dark:text-red-400 text-xs font-bold text-center flex items-center justify-center gap-2"
                >
                  <div className="w-1 h-1 bg-red-600 rounded-full animate-ping" />
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={handleRegister} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-widest text-text-muted dark:text-slate-450 ml-1">Full Name</label>
                <div className="relative group">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted dark:text-slate-450 group-focus-within:text-accent-blue dark:group-focus-within:text-emerald-400 transition-colors" size={18} />
                  <input 
                    type="text" 
                    placeholder="John Doe"
                    required
                    className="w-full pl-12 pr-4 py-3 bg-white/40 dark:bg-zinc-900/30 border border-white/50 dark:border-zinc-800/40 rounded-2xl focus:outline-none focus:ring-2 focus:ring-accent-blue/20 dark:focus:ring-emerald-950/20 focus:bg-white/70 dark:focus:bg-zinc-900/60 focus:border-accent-blue/30 dark:focus:border-emerald-500/30 transition-all text-text-main dark:text-emerald-50 text-sm font-medium"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-widest text-text-muted dark:text-slate-450 ml-1">Email Address</label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted dark:text-slate-450 group-focus-within:text-accent-blue dark:group-focus-within:text-emerald-400 transition-colors" size={18} />
                  <input 
                    type="email" 
                    placeholder="name@company.com"
                    required
                    className="w-full pl-12 pr-4 py-3 bg-white/40 dark:bg-zinc-900/30 border border-white/50 dark:border-zinc-800/40 rounded-2xl focus:outline-none focus:ring-2 focus:ring-accent-blue/20 dark:focus:ring-emerald-950/20 focus:bg-white/70 dark:focus:bg-zinc-900/60 focus:border-accent-blue/30 dark:focus:border-emerald-500/30 transition-all text-text-main dark:text-emerald-50 text-sm font-medium"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-widest text-text-muted dark:text-slate-450 ml-1">Password</label>
                  <div className="relative group">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted dark:text-slate-450 group-focus-within:text-accent-blue dark:group-focus-within:text-emerald-400 transition-colors" size={16} />
                    <input 
                      type="password" 
                      placeholder="••••••••"
                      required
                      className="w-full pl-10 pr-4 py-3 bg-white/40 dark:bg-zinc-900/30 border border-white/50 dark:border-zinc-800/40 rounded-2xl focus:outline-none focus:ring-2 focus:ring-accent-blue/20 dark:focus:ring-emerald-950/20 focus:bg-white/70 dark:focus:bg-zinc-900/60 focus:border-accent-blue/30 dark:focus:border-emerald-500/30 transition-all text-text-main dark:text-emerald-50 text-sm font-medium"
                      value={formData.password}
                      onChange={(e) => setFormData({...formData, password: e.target.value})}
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-widest text-text-muted dark:text-slate-450 ml-1">Confirm</label>
                  <div className="relative group">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted dark:text-slate-450 group-focus-within:text-accent-blue dark:group-focus-within:text-emerald-400 transition-colors" size={16} />
                    <input 
                      type="password" 
                      placeholder="••••••••"
                      required
                      className="w-full pl-10 pr-4 py-3 bg-white/40 dark:bg-zinc-900/30 border border-white/50 dark:border-zinc-800/40 rounded-2xl focus:outline-none focus:ring-2 focus:ring-accent-blue/20 dark:focus:ring-emerald-950/20 focus:bg-white/70 dark:focus:bg-zinc-900/60 focus:border-accent-blue/30 dark:focus:border-emerald-500/30 transition-all text-text-main dark:text-emerald-50 text-sm font-medium"
                      value={formData.confirmPassword}
                      onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                    />
                  </div>
                </div>
              </div>
              
              <motion.div whileTap={{ scale: 0.98 }}>
                <PillButton type="submit" variant="primary" className="w-full justify-center py-4 shadow-glow mt-2" disabled={loading}>
                  {loading ? <Loader2 className="animate-spin" size={18} /> : 'Sign Up'} <ArrowRight size={18} />
                </PillButton>
              </motion.div>
            </form>

            <div className="my-6 flex items-center gap-4">
              <div className="flex-1 h-px bg-white/40 dark:bg-zinc-800/40"></div>
              <span className="text-[10px] font-black uppercase tracking-widest text-text-muted dark:text-slate-450 shrink-0">Or continue with</span>
              <div className="flex-1 h-px bg-white/40 dark:bg-zinc-800/40"></div>
            </div>

            <div className="w-full flex justify-center">
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={() => setError('Google Sign Up Failed')}
                  theme="filled_blue"
                  shape="pill"
                  text="signup_with"
                  width="350"
                />
              </motion.div>
            </div>

            <p className="mt-8 text-center text-sm text-text-muted font-medium">
              Already have an account? {' '}
              <Link to="/login" className="text-accent-blue font-black hover:underline transition-all">Sign In</Link>
            </p>
          </GlassCard>
        </motion.div>
      </div>
    </div>
  );
};

export default Register;
