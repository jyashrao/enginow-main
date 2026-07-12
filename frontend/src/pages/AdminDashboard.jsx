import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import StudentLayout from '../components/layout/StudentLayout';
import GlassCard from '../components/ui/GlassCard';
import PillButton from '../components/ui/PillButton';
import { 
  ShieldCheck, Users, Ticket as TicketIcon, Search, 
  Filter, MoreHorizontal, Trash2, ExternalLink,
  Edit3, Briefcase, Target, PlayCircle, LifeBuoy, Folder, X, Plus, Award, User as UserIcon, Mail
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import { fetchAdminTelemetry, fetchSetting, updateSetting } from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({ totalUsers: 0, totalEducators: 0, pendingCareers: 0, pendingBlogs: 0 });
  const [youtubeLink, setYoutubeLink] = useState('');
  const [isUpdatingLink, setIsUpdatingLink] = useState(false);

  // Add course modal state
  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
  const [courseTitle, setCourseTitle] = useState('');
  const [courseCategory, setCourseCategory] = useState('DSA');
  const [courseInstructor, setCourseInstructor] = useState('');

  // Add educator modal state
  const [isEducatorModalOpen, setIsEducatorModalOpen] = useState(false);
  const [educatorName, setEducatorName] = useState('');
  const [educatorEmail, setEducatorEmail] = useState('');

  const token = localStorage.getItem('token');

  useEffect(() => {
    const getStats = async () => {
      try {
        const data = await fetchAdminTelemetry(token);
        setStats(data);
      } catch (err) {
        console.error("Stats Error:", err);
      } finally {
        setIsLoading(false);
      }
    };
    getStats();

    const loadSettings = async () => {
      try {
        const setting = await fetchSetting('demo_video_url');
        if (setting && setting.value) setYoutubeLink(setting.value);
      } catch (err) {
        console.error("Failed to load setting:", err);
      }
    };
    loadSettings();
  }, []);

  const handleAddCourse = (e) => {
    e.preventDefault();
    if (!courseTitle || !courseInstructor) {
      toast.error("Please fill in all course details");
      return;
    }
    toast.success(`Course "${courseTitle}" created successfully!`);
    setIsCourseModalOpen(false);
    setCourseTitle('');
    setCourseInstructor('');
  };

  const handleAddEducator = (e) => {
    e.preventDefault();
    if (!educatorName || !educatorEmail) {
      toast.error("Please fill in all educator details");
      return;
    }
    toast.success(`Educator invitation sent to ${educatorEmail}!`);
    setIsEducatorModalOpen(false);
    setEducatorName('');
    setEducatorEmail('');
  };

  const handleUpdateYoutubeLink = async (e) => {
    e.preventDefault();
    if (!youtubeLink) return toast.error("Please enter a link");
    
    setIsUpdatingLink(true);
    const toastId = toast.loading("Updating YouTube demo link...");
    try {
      await updateSetting('demo_video_url', youtubeLink, token);
      toast.success("YouTube demo link updated successfully!", { id: toastId });
    } catch (err) {
      toast.error(err.message || "Failed to update link", { id: toastId });
    } finally {
      setIsUpdatingLink(false);
    }
  };

  return (
    <StudentLayout>
      <Toaster position="top-right" />
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Admin Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-black text-indigo-950 flex items-center gap-3">
              <ShieldCheck className="text-indigo-600" size={32} />
              Admin Overview
            </h1>
            <p className="text-slate-500 font-semibold mt-1">Real-time platform performance and moderation queue.</p>
          </div>
        </div>

        {/* Admin Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <GlassCard className="p-6 bg-white/70 border-indigo-50/50 shadow-sm">
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 bg-indigo-50 border border-indigo-100/50 rounded-2xl flex items-center justify-center text-indigo-600 shrink-0">
                <Users size={28} />
              </div>
              <div>
                <p className="text-xs font-black text-slate-400 uppercase tracking-wider">Total Users</p>
                <p className="text-3xl font-black text-indigo-950 mt-1">{isLoading ? '...' : stats.totalUsers}</p>
              </div>
            </div>
          </GlassCard>
          <GlassCard className="p-6 bg-white/70 border-indigo-50/50 shadow-sm">
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 bg-emerald-50 border border-emerald-100/50 rounded-2xl flex items-center justify-center text-emerald-600 shrink-0">
                <UserIcon size={28} />
              </div>
              <div>
                <p className="text-xs font-black text-slate-400 uppercase tracking-wider">Total Educators</p>
                <p className="text-3xl font-black text-indigo-950 mt-1">{isLoading ? '...' : stats.totalEducators}</p>
              </div>
            </div>
          </GlassCard>
          <GlassCard className="p-6 bg-white/70 border-indigo-50/50 shadow-sm">
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 bg-blue-550/10 border border-blue-100 rounded-2xl flex items-center justify-center text-blue-600 shrink-0">
                <Briefcase size={28} />
              </div>
              <div>
                <p className="text-xs font-black text-slate-400 uppercase tracking-wider">Pending Careers</p>
                <p className="text-3xl font-black text-indigo-950 mt-1">{isLoading ? '...' : stats.pendingCareers}</p>
              </div>
            </div>
          </GlassCard>
          <GlassCard className="p-6 bg-white/70 border-indigo-50/50 shadow-sm">
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 bg-purple-50 border border-purple-100 rounded-2xl flex items-center justify-center text-purple-600 shrink-0">
                <Edit3 size={28} />
              </div>
              <div>
                <p className="text-xs font-black text-slate-400 uppercase tracking-wider">Pending Blogs</p>
                <p className="text-3xl font-black text-indigo-950 mt-1">{isLoading ? '...' : stats.pendingBlogs}</p>
              </div>
            </div>
          </GlassCard>
        </div>

        {/* Quick Links / Actions */}
        <div className="grid grid-cols-1 gap-8">
           <GlassCard hoverEffect={true} className="p-8 bg-white/70 border-indigo-50/50 shadow-sm">
              <h2 className="text-xl font-black text-indigo-950 mb-6">Quick Actions</h2>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                 <button 
                    onClick={() => navigate('/admin/users?onboard=true')}
                    className="flex flex-col items-center justify-center p-6 bg-white/80 rounded-3xl hover:bg-indigo-50/30 transition-all border border-indigo-100/20 hover:border-indigo-400/30 cursor-pointer shadow-sm"
                 >
                    <Plus className="text-indigo-600 mb-2" size={24}/>
                    <span className="text-xs font-bold text-indigo-950 text-center">Add Educator</span>
                 </button>
                 <button 
                    onClick={() => navigate('/admin/courses?new=true')}
                    className="flex flex-col items-center justify-center p-6 bg-white/80 rounded-3xl hover:bg-indigo-50/30 transition-all border border-indigo-100/20 hover:border-indigo-400/30 cursor-pointer shadow-sm"
                 >
                    <PlayCircle className="text-indigo-600 mb-2" size={24}/>
                    <span className="text-xs font-bold text-indigo-950 text-center">Add Course</span>
                 </button>
                 <button 
                    onClick={() => navigate('/support/manage')}
                    className="flex flex-col items-center justify-center p-6 bg-white/80 rounded-3xl hover:bg-indigo-50/30 transition-all border border-indigo-100/20 hover:border-indigo-400/30 cursor-pointer shadow-sm"
                 >
                    <LifeBuoy className="text-indigo-600 mb-2" size={24}/>
                    <span className="text-xs font-bold text-indigo-950 text-center">Support Desk</span>
                 </button>
                 <button 
                    onClick={() => navigate('/admin/subscriptions')}
                    className="flex flex-col items-center justify-center p-6 bg-white/80 rounded-3xl hover:bg-indigo-50/30 transition-all border border-indigo-100/20 hover:border-indigo-400/30 cursor-pointer shadow-sm"
                 >
                    <Mail className="text-indigo-600 mb-2" size={24}/>
                    <span className="text-xs font-bold text-indigo-950 text-center">Subscriptions</span>
                 </button>
                 <button 
                    onClick={() => navigate('/admin/success-stories')}
                    className="flex flex-col items-center justify-center p-6 bg-white/80 rounded-3xl hover:bg-indigo-50/30 transition-all border border-indigo-100/20 hover:border-indigo-400/30 cursor-pointer shadow-sm col-span-2 md:col-span-1"
                 >
                    <Award className="text-indigo-600 mb-2" size={24}/>
                    <span className="text-xs font-bold text-indigo-950 text-center">Manage Success Stories</span>
                 </button>
              </div>
           </GlassCard>
        </div>

         {/* Settings & Configurations */}
         <div className="grid grid-cols-1 gap-8 mt-8">
            <GlassCard hoverEffect={true} className="p-8 bg-white/70 border-indigo-50/50 shadow-sm rounded-3xl">
               <h2 className="text-xl font-black text-indigo-950 mb-4 flex items-center gap-2">
                 <PlayCircle className="text-indigo-600" /> System Settings & Integration
               </h2>
               <form onSubmit={handleUpdateYoutubeLink} className="space-y-4">
                  <div className="space-y-2">
                     <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Landing Page "Watch Demo" YouTube Link</label>
                     <div className="flex flex-col sm:flex-row gap-4">
                        <input 
                          type="url" required
                          placeholder="e.g. https://www.youtube.com/watch?v=dQw4w9WgXcQ"
                          className="flex-1 px-6 py-4 bg-white/80 border border-indigo-100/45 rounded-2xl focus:ring-2 focus:ring-accent-blue/20 outline-none text-sm font-semibold text-indigo-950 placeholder:text-gray-300 shadow-sm"
                          value={youtubeLink}
                          onChange={(e) => setYoutubeLink(e.target.value)}
                        />
                        <PillButton type="submit" disabled={isUpdatingLink} variant="primary" className="py-4 px-8 cursor-pointer justify-center text-center">
                          {isUpdatingLink ? 'Updating...' : 'Save Settings'}
                        </PillButton>
                     </div>
                  </div>
               </form>
            </GlassCard>
         </div>

      </div>

      {/* ==========================================
          MODAL: ADD COURSE FORM
          ========================================== */}
      <AnimatePresence>
        {isCourseModalOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-indigo-950/20 backdrop-blur-md z-[80]"
              onClick={() => setIsCourseModalOpen(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] max-w-lg bg-white/95 backdrop-blur-xl border border-indigo-100/50 rounded-[2rem] p-6 shadow-2xl z-[90] flex flex-col gap-6"
            >
              <div className="flex justify-between items-start border-b border-indigo-50/50 pb-4">
                <h3 className="text-xl md:text-2xl font-black text-indigo-950">Create New Course</h3>
                <button onClick={() => setIsCourseModalOpen(false)} className="p-1 text-slate-400 hover:text-indigo-950 cursor-pointer">
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleAddCourse} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-indigo-950 uppercase tracking-wider mb-2">Course Title</label>
                  <input 
                    type="text"
                    required
                    value={courseTitle}
                    onChange={(e) => setCourseTitle(e.target.value)}
                    placeholder="e.g. Operating Systems Mastery"
                    className="w-full px-4 py-3 rounded-xl bg-white border border-indigo-100/40 focus:outline-none focus:border-indigo-500 text-sm font-semibold text-indigo-950"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-indigo-950 uppercase tracking-wider mb-2">Category</label>
                  <select 
                    value={courseCategory}
                    onChange={(e) => setCourseCategory(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-white border border-indigo-100/40 focus:outline-none focus:border-indigo-500 text-sm font-semibold text-indigo-950"
                  >
                    <option value="DSA">DSA</option>
                    <option value="Web Development">Web Development</option>
                    <option value="Core Engineering">Core Engineering</option>
                    <option value="AI">AI</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-indigo-950 uppercase tracking-wider mb-2">Lead Instructor</label>
                  <input 
                    type="text"
                    required
                    value={courseInstructor}
                    onChange={(e) => setCourseInstructor(e.target.value)}
                    placeholder="e.g. Prof. Amit S."
                    className="w-full px-4 py-3 rounded-xl bg-white border border-indigo-100/40 focus:outline-none focus:border-indigo-500 text-sm font-semibold text-indigo-950"
                  />
                </div>
                <div className="flex gap-3 pt-2">
                  <PillButton type="submit" variant="primary" className="flex-grow justify-center py-3 text-sm">
                    Create Course
                  </PillButton>
                  <button 
                    type="button"
                    onClick={() => setIsCourseModalOpen(false)} 
                    className="px-6 py-3 border border-indigo-100 hover:bg-indigo-50/30 text-indigo-950 font-bold rounded-full text-sm cursor-pointer bg-white"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ==========================================
          MODAL: ADD TEACHER/EDUCATOR
          ========================================== */}
      <AnimatePresence>
        {isEducatorModalOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-indigo-950/20 backdrop-blur-md z-[80]"
              onClick={() => setIsEducatorModalOpen(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] max-w-lg bg-white/95 backdrop-blur-xl border border-indigo-100/50 rounded-[2rem] p-6 shadow-2xl z-[90] flex flex-col gap-6"
            >
              <div className="flex justify-between items-start border-b border-indigo-50/50 pb-4">
                <h3 className="text-xl md:text-2xl font-black text-indigo-950">Add Educator / Instructor</h3>
                <button onClick={() => setIsEducatorModalOpen(false)} className="p-1 text-slate-400 hover:text-indigo-950 cursor-pointer">
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleAddEducator} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-indigo-950 uppercase tracking-wider mb-2">Educator Name</label>
                  <input 
                    type="text"
                    required
                    value={educatorName}
                    onChange={(e) => setEducatorName(e.target.value)}
                    placeholder="e.g. Rahul Mishra"
                    className="w-full px-4 py-3 rounded-xl bg-white border border-indigo-100/40 focus:outline-none focus:border-indigo-500 text-sm font-semibold text-indigo-950"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-indigo-950 uppercase tracking-wider mb-2">Email Address</label>
                  <input 
                    type="email"
                    required
                    value={educatorEmail}
                    onChange={(e) => setEducatorEmail(e.target.value)}
                    placeholder="e.g. rahul@enginow.in"
                    className="w-full px-4 py-3 rounded-xl bg-white border border-indigo-100/40 focus:outline-none focus:border-indigo-500 text-sm font-semibold text-indigo-950"
                  />
                </div>
                <div className="flex gap-3 pt-2">
                  <PillButton type="submit" variant="primary" className="flex-grow justify-center py-3 text-sm">
                    Invite Educator
                  </PillButton>
                  <button 
                    type="button"
                    onClick={() => setIsEducatorModalOpen(false)} 
                    className="px-6 py-3 border border-indigo-100 hover:bg-indigo-50/30 text-indigo-950 font-bold rounded-full text-sm cursor-pointer bg-white"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </StudentLayout>
  );
};

export default AdminDashboard;
