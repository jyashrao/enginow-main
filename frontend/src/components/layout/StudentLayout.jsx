import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  Search, Bell, LayoutDashboard, PlayCircle, 
  Briefcase, Edit3, Folder, LogOut, LifeBuoy, Menu, X,
  User, Award, Settings, HelpCircle, Send, MessageSquare, FileText, ArrowLeft, Mail, Target,
  Sun, Monitor, Moon
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { CelestialBackground } from '../ui/CelestialBackground';
import PillButton from '../ui/PillButton';
import toast from 'react-hot-toast';
import { createTicket, fetchNotifications, markAllNotificationsRead, markNotificationRead } from '../../services/api';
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
                layoutId="activeDashboardThemeBg"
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

const StudentLayout = ({ children }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isHelpDrawerOpen, setIsHelpDrawerOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketMessage, setTicketMessage] = useState('');

  const location = useLocation();
  const navigate = useNavigate();
  const isActive = (path) => location.pathname === path;
  
  let userInfo = {};
  try {
    userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
  } catch (e) {
    console.error("Failed to parse userInfo", e);
  }

  const [notifications, setNotifications] = useState([]);
  const [isNotifDropdownOpen, setIsNotifDropdownOpen] = useState(false);

  useEffect(() => {
    if (userInfo.role) {
      const loadNotifications = async () => {
        try {
          const token = localStorage.getItem('token');
          if (token) {
            let data = await fetchNotifications(token);
            if (userInfo.role === 'Educator') {
              // Bind strictly to educator-centric alerts (e.g. Course alerts)
              data = data.filter(n => n.type === 'Course');
            }
            setNotifications(data);
          }
        } catch (err) {
          console.error("Failed to load notifications:", err);
        }
      };
      loadNotifications();
      const interval = setInterval(loadNotifications, 10000);
      return () => clearInterval(interval);
    }
  }, [userInfo.role]);

  const handleMarkAllRead = async () => {
    try {
      const token = localStorage.getItem('token');
      await markAllNotificationsRead(token);
      setNotifications(notifications.map(n => ({ ...n, read: true })));
      toast.success("All notifications marked as read");
    } catch (err) {
      toast.error("Failed to mark notifications as read");
    }
  };

  const handleMarkRead = async (id) => {
    try {
      const token = localStorage.getItem('token');
      await markNotificationRead(id, token);
      setNotifications(notifications.map(n => n._id === id ? { ...n, read: true } : n));
    } catch (err) {
      console.error("Failed to mark notification as read:", err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userInfo');
    toast.success("Logged out successfully");
    navigate('/');
  };

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    if (!ticketSubject || !ticketMessage) {
      toast.error("Please fill in all fields");
      return;
    }
    
    const token = localStorage.getItem('token');
    const toastId = toast.loading("Submitting support request...");
    try {
      await createTicket({ subject: ticketSubject, message: ticketMessage }, token);
      toast.success("Support ticket created successfully!", { id: toastId });
      setTicketSubject('');
      setTicketMessage('');
      setIsHelpDrawerOpen(false);
    } catch (err) {
      toast.error(err.message || "Failed to create support ticket", { id: toastId });
    }
  };

  const handleScroll = (e) => {
    if (e.target.scrollTop > 12) {
      setIsScrolled(true);
    } else {
      setIsScrolled(false);
    }
  };

  // Sidebar Menu Items based on role
  const getMenuItems = () => {
    if (userInfo.role === 'Admin') {
      return [
        { name: 'Overview', path: '/admin/dashboard', icon: <LayoutDashboard size={20} /> },
        { name: 'User Management', path: '/admin/users', icon: <User size={20} /> },
        { name: 'Manage Courses', path: '/admin/courses', icon: <PlayCircle size={20} /> },
        { name: 'Manage Careers', path: '/admin/internships', icon: <Briefcase size={20} /> },
        { name: 'Manage Training', path: '/admin/training', icon: <Target size={20} /> },
        { name: 'Subscriptions', path: '/admin/subscriptions', icon: <Mail size={20} /> },
        { name: 'Blog Moderation', path: '/admin/blogs', icon: <Edit3 size={20} /> },
        { name: 'Success Stories', path: '/admin/success-stories', icon: <Award size={20} /> },
        { name: 'Support Requests', path: '/support/manage', icon: <LifeBuoy size={20} /> },
        { name: 'Resources', path: '/resources', icon: <Folder size={20} /> },
      ];
    } else if (userInfo.role === 'Educator') {
      return [
        { name: 'Overview', path: '/educator/dashboard', icon: <LayoutDashboard size={20} /> },
        { name: 'My Courses', path: '/educator/courses', icon: <PlayCircle size={20} /> },
        { name: 'Student Tracking', path: '/educator/students', icon: <User size={20} /> },
        { name: 'Post Blog', path: '/educator/blog', icon: <Edit3 size={20} /> },
        { name: 'Resources', path: '/resources', icon: <Folder size={20} /> },
      ];
    } else {
      return [
        { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={20} /> },
        { name: 'Courses', path: '/courses', icon: <PlayCircle size={20} /> },
        { name: 'Careers', path: '/careers', icon: <Briefcase size={20} /> },
        { name: 'Blogs', path: '/student/blogs', icon: <Edit3 size={20} /> },
        { name: 'Resources', path: '/resources', icon: <Folder size={20} /> },
        { name: 'Personal Profile', path: '/profile', icon: <Settings size={20} /> },
        { name: 'Diagnostic Quiz', path: '/student/quizzes', icon: <Award size={20} /> },
        { name: 'AI Adaptive Test', path: '/student/tests', icon: <FileText size={20} /> },
      ];
    }
  };

  const menuItems = getMenuItems();

  const NavContent = () => (
    <div className="flex flex-col h-full justify-between p-6">
      {/* Brand logo */}
      <div>
        <div className="flex items-center gap-2 font-black text-2xl tracking-tight text-indigo-950 dark:text-emerald-50 mb-8 px-2 select-none">
          <Settings className="text-indigo-600 dark:text-emerald-500 animate-[spin_20s_linear_infinite]" size={24} />
          <span>Enginow</span>
        </div>
        
        {/* Navigation list */}
        <nav className="space-y-1">
          <p className="px-3 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3">Workspace</p>
          {menuItems.map((item) => {
            const active = isActive(item.path);
            return (
              <Link
                key={item.name}
                to={item.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-sm transition-all duration-200 relative ${active ? 'text-indigo-600 dark:text-emerald-450' : 'text-slate-600 dark:text-slate-400 hover:text-indigo-950 dark:hover:text-emerald-50 hover:bg-indigo-50/30 dark:hover:bg-emerald-950/20'}`}
              >
                {active && (
                  <motion.span
                    layoutId="activeSideIndicator"
                    className="absolute inset-0 bg-indigo-50/70 dark:bg-emerald-950/40 border border-indigo-100/30 dark:border-emerald-900/20 rounded-2xl -z-10"
                    transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                  />
                )}
                {item.icon}
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer / Logout in sidebar */}
      <div className="space-y-4">
        {userInfo.role !== 'Admin' && (
          <button
            onClick={() => {
              setIsMobileMenuOpen(false);
              setIsHelpDrawerOpen(true);
            }}
            className="w-full flex items-center gap-3 px-4 py-3 text-slate-600 dark:text-slate-400 hover:bg-indigo-50/50 dark:hover:bg-emerald-950/20 rounded-2xl font-bold text-sm transition-all cursor-pointer"
          >
            <HelpCircle size={20} className="text-indigo-500 dark:text-emerald-500" />
            <span>Need Help?</span>
          </button>
        )}

        <Link 
          to="/"
          onClick={() => setIsMobileMenuOpen(false)}
          className="w-full flex items-center gap-3 px-4 py-3 text-slate-600 dark:text-slate-400 hover:bg-indigo-50/50 dark:hover:bg-emerald-950/20 rounded-2xl font-bold text-sm transition-all cursor-pointer"
        >
          <ArrowLeft size={20} className="text-indigo-500 dark:text-emerald-500" />
          <span>Back to Home</span>
        </Link>

        <button 
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 text-slate-500 dark:text-slate-400 hover:bg-rose-50 dark:hover:bg-rose-950/20 hover:text-rose-600 dark:hover:text-rose-400 rounded-2xl font-bold text-sm transition-all cursor-pointer border border-transparent hover:border-rose-100/40 dark:hover:border-rose-900/30"
        >
          <LogOut size={20} />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex relative overflow-hidden h-screen w-screen bg-slate-50 dark:bg-[#070a08]">
      
      {/* Dynamic Interactive Constellation Background */}
      <CelestialBackground />

      {/* ==========================================
          MOBILE SIDEBAR DRAWER
          ========================================== */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-indigo-950/20 backdrop-blur-md z-[60] lg:hidden"
              onClick={() => setIsMobileMenuOpen(false)}
            />
            <motion.aside 
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed left-0 top-0 bottom-0 w-[280px] bg-white/90 dark:bg-[#111612]/90 backdrop-blur-2xl z-[70] border-r border-indigo-50/50 dark:border-emerald-900/20 flex flex-col lg:hidden"
            >
              <NavContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* ==========================================
          DESKTOP SIDEBAR (Floating Glass Dock)
          ========================================== */}
      <aside className="hidden lg:flex fixed left-6 top-6 bottom-6 w-64 flex-col bg-white/70 dark:bg-[#111612]/70 backdrop-blur-xl border border-white/60 dark:border-emerald-900/20 rounded-[2.5rem] shadow-[0_8px_30px_rgba(99,102,241,0.03)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.4)] z-50 overflow-hidden">
        <NavContent />
      </aside>

      {/* ==========================================
          MAIN CONTENT SCROLL CONTAINER
          ========================================== */}
      <div 
        onScroll={handleScroll}
        className="flex-grow h-screen overflow-y-auto scroll-smooth relative z-10 w-full"
      >
        {/* Floating Fixed Top Header - Restricts scroll translation */}
        <header className={`fixed left-4 right-4 lg:left-[300px] lg:right-6 border transition-all duration-[180ms] ease-out z-40 flex items-center justify-between px-6 md:px-8 rounded-full ${isScrolled ? 'top-4 h-16 bg-white/85 dark:bg-[#111612]/85 border-indigo-100/50 dark:border-emerald-900/30 shadow-md dark:shadow-[0_8px_30px_rgba(0,0,0,0.4)] backdrop-blur-xl' : 'top-6 h-20 bg-white/40 dark:bg-[#111612]/40 border-indigo-50/20 dark:border-emerald-900/10 backdrop-blur-md'}`}>
          {isScrolled && (
            <motion.div 
              layoutId="scrollBorderGlow"
              className="absolute bottom-0 left-8 right-8 h-[1px] bg-gradient-to-r from-indigo-500/20 via-indigo-500/70 to-purple-500/20 dark:from-emerald-500/20 dark:via-emerald-500/70 dark:to-teal-500/20"
            />
          )}

          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsMobileMenuOpen(true)}
              className="p-2 text-slate-600 dark:text-slate-400 hover:text-indigo-950 dark:hover:text-emerald-450 lg:hidden cursor-pointer"
            >
              <Menu size={22} />
            </button>

            {/* Custom search bar */}
            <div className="relative w-36 sm:w-48 md:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={16} />
              <input 
                type="text" 
                placeholder="Search resources..." 
                className="w-full pl-10 pr-4 py-2 bg-white/60 dark:bg-[#111612]/60 border border-indigo-50/50 dark:border-emerald-900/10 focus:bg-white dark:focus:bg-[#111612] focus:border-indigo-500 dark:focus:border-emerald-500 rounded-full text-xs md:text-sm font-semibold text-indigo-950 dark:text-emerald-50 transition-all outline-none"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Quick community links */}
            <div className="hidden xl:flex gap-4 text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <Link to="/courses" className="hover:text-indigo-600 dark:hover:text-emerald-400 transition-colors">Courses</Link>
              <Link to="/blogs" className="hover:text-indigo-600 dark:hover:text-emerald-400 transition-colors">Community</Link>
            </div>

            <span className="h-5 w-px bg-indigo-50/60 dark:bg-emerald-900/30 hidden xl:block" />

            {/* Notifications */}
            {userInfo.role && (
              <div className="relative">
                <button 
                  onClick={() => setIsNotifDropdownOpen(!isNotifDropdownOpen)}
                  className="relative text-slate-500 hover:text-indigo-950 transition-colors p-1.5 bg-white/60 border border-indigo-50/50 rounded-full hover:bg-white cursor-pointer"
                >
                  <Bell size={18} />
                  {notifications.filter(n => !n.read).length > 0 && (
                    <span className="absolute top-1 right-1 w-2 h-2 bg-indigo-600 rounded-full border border-white" />
                  )}
                </button>

                <AnimatePresence>
                  {isNotifDropdownOpen && (
                    <>
                      {/* Click outside overlay */}
                      <div className="fixed inset-0 z-40" onClick={() => setIsNotifDropdownOpen(false)} />
                      
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 mt-3 w-80 sm:w-96 bg-white/95 backdrop-blur-xl border border-indigo-100/50 rounded-3xl shadow-xl z-50 p-4 font-sans"
                      >
                        <div className="flex items-center justify-between border-b border-indigo-50/50 pb-2 mb-2">
                          <h4 className="font-extrabold text-sm text-indigo-950 font-sans">
                            {userInfo.role === 'Educator' ? 'Educator Alerts' : 'Notifications'}
                          </h4>
                          {notifications.filter(n => !n.read).length > 0 && (
                            <button 
                              onClick={handleMarkAllRead} 
                              className="text-[10px] font-black text-indigo-600 hover:underline cursor-pointer bg-transparent border-none"
                            >
                              Mark all as read
                            </button>
                          )}
                        </div>

                        <div className="max-h-64 overflow-y-auto space-y-2 scrollbar-thin">
                          {notifications.length === 0 ? (
                            <p className="text-xs text-slate-400 italic text-center py-6 font-semibold font-sans">No notifications</p>
                          ) : (
                            notifications.map(notif => (
                              <div 
                                key={notif._id} 
                                onClick={() => {
                                  if (!notif.read) handleMarkRead(notif._id);
                                }}
                                className={`p-3 rounded-2xl border transition-all text-left cursor-pointer font-sans ${notif.read ? 'bg-slate-50/50 border-slate-100/20' : 'bg-indigo-50/20 border-indigo-100/30 hover:bg-indigo-50/40'}`}
                              >
                                <div className="flex items-center justify-between mb-1">
                                  <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md ${notif.type === 'Application' ? 'bg-blue-50 text-blue-600 border border-blue-100' : 'bg-emerald-50 text-emerald-600 border border-emerald-100'}`}>
                                    {notif.type}
                                  </span>
                                  <span className="text-[9px] text-slate-400 font-semibold font-sans">
                                    {new Date(notif.createdAt).toLocaleDateString()}
                                  </span>
                                </div>
                                <h5 className="text-xs font-bold text-indigo-950 font-sans">{notif.title}</h5>
                                <p className="text-[11px] text-slate-500 font-semibold mt-1 leading-normal font-sans">{notif.message}</p>
                              </div>
                            ))
                          )}
                        </div>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
            )}
            
            {/* Theme Toggle option */}
            <ThemeToggle />

            {/* User Profile Avatar */}
            <Link to="/profile" className="flex items-center gap-2 md:gap-3 bg-white/50 dark:bg-zinc-900/30 border border-indigo-50/50 dark:border-zinc-800/40 rounded-full pl-2 pr-4 py-1.5 hover:bg-white/80 dark:hover:bg-zinc-800/50 transition-colors shadow-sm">
              {userInfo.picture ? (
                <img src={userInfo.picture} alt="Profile" className="w-8 h-8 rounded-full object-cover border border-white" />
              ) : (
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 text-white flex items-center justify-center font-bold text-sm">
                  {userInfo.name?.charAt(0) || 'S'}
                </div>
              )}
              <span className="hidden sm:block text-xs font-bold text-indigo-950 truncate max-w-[80px]">
                {userInfo.name?.split(' ')[0] || 'User'}
              </span>
            </Link>
          </div>
        </header>

        {/* Dynamic page content container - Flows below the fixed floating header */}
        <main className="pt-32 pb-8 px-4 md:px-6 lg:pl-[300px] lg:pr-6">
          {children}
        </main>

        {/* UNIFIED DASHBOARD FOOTER */}
        <footer className="mt-8 mb-8 mx-4 md:mx-6 lg:ml-[300px] lg:mr-6 py-6 border-t border-indigo-50/40 flex flex-col md:flex-row items-center justify-between gap-4 text-xs font-semibold text-slate-500">
          <p>© 2026 Enginow Platform. Secure dashboard environment.</p>
          <div className="flex items-center gap-6">
            {userInfo.role !== 'Admin' && (
              <button onClick={() => setIsHelpDrawerOpen(true)} className="hover:text-indigo-600 transition-colors cursor-pointer bg-transparent border-none">Support Desk</button>
            )}
            <Link to="/resources" className="hover:text-indigo-600 transition-colors">Resources</Link>
            <button onClick={() => toast("Terms of service are active and secure.")} className="hover:text-indigo-600 transition-colors cursor-pointer bg-transparent border-none">Terms</button>
            <button onClick={() => toast("User data is strictly encrypted using RBAC protocols.")} className="hover:text-indigo-600 transition-colors cursor-pointer bg-transparent border-none">Privacy</button>
          </div>
        </footer>
      </div>

      {/* ==========================================
          HELP DESK / SUPPORT TICKET SLIDE-OVER DRAWER
          ========================================== */}
      <AnimatePresence>
        {isHelpDrawerOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-indigo-950/20 backdrop-blur-sm z-[80]"
              onClick={() => setIsHelpDrawerOpen(false)}
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 220 }}
              className="fixed right-0 top-0 bottom-0 w-[360px] md:w-[420px] bg-white/95 backdrop-blur-2xl border-l border-indigo-50/50 shadow-2xl z-[90] p-6 md:p-8 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-8 border-b border-indigo-50/50 pb-4">
                  <div className="flex items-center gap-2 text-indigo-950 font-black text-xl">
                    <LifeBuoy className="text-indigo-600" size={24} />
                    <span>Enginow Help Desk</span>
                  </div>
                  <button onClick={() => setIsHelpDrawerOpen(false)} className="p-1 text-slate-400 hover:text-indigo-950 cursor-pointer">
                    <X size={20} />
                  </button>
                </div>

                <div className="space-y-6">
                  <div className="bg-indigo-50/50 border border-indigo-100/40 rounded-2xl p-4 text-xs font-semibold text-slate-600 leading-relaxed">
                    🙋‍♂️ <strong>Active Support Agent Available:</strong> Have a question about courses, stipend payments, or certificate codes? Send us a ticket and we will reply directly!
                  </div>

                  <form onSubmit={handleCreateTicket} className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-indigo-950 uppercase tracking-wider mb-2">Subject / Topic</label>
                      <input 
                        type="text" 
                        value={ticketSubject}
                        onChange={(e) => setTicketSubject(e.target.value)}
                        placeholder="e.g. Course certificate code not loading"
                        className="w-full px-4 py-3 rounded-xl bg-white border border-indigo-100/40 focus:outline-none focus:border-indigo-500 text-sm font-semibold text-indigo-950"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-indigo-950 uppercase tracking-wider mb-2">Detailed Message</label>
                      <textarea 
                        rows="4"
                        value={ticketMessage}
                        onChange={(e) => setTicketMessage(e.target.value)}
                        placeholder="Describe your issue with course title or certificate code..."
                        className="w-full px-4 py-3 rounded-xl bg-white border border-indigo-100/40 focus:outline-none focus:border-indigo-500 text-sm font-semibold text-indigo-950 resize-none"
                      />
                    </div>
                    <PillButton type="submit" variant="primary" className="w-full justify-center py-3 text-sm">
                      Submit Ticket <Send size={16} />
                    </PillButton>
                  </form>
                </div>
              </div>

              <div className="border-t border-indigo-50/50 pt-4 flex justify-between items-center text-xs font-bold text-slate-400">
                <span>Support ID: {userInfo.id?.slice(-8) || 'ANON-HELP'}</span>
                <span className="flex items-center gap-1.5 text-green-500">
                  <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                  Agent Live
                </span>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

    </div>
  );
};

export default StudentLayout;
