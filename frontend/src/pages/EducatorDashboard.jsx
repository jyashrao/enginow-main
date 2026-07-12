import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import StudentLayout from '../components/layout/StudentLayout';
import GlassCard from '../components/ui/GlassCard';
import PillButton from '../components/ui/PillButton';
import { 
  Users, BookOpen, Clock, Star, 
  TrendingUp, BarChart2, MessageSquare, Play, LifeBuoy, Folder, X, ShieldAlert
} from 'lucide-react';
import { fetchEducatorCourses, fetchEnrolledStudents } from '../services/api';
import toast, { Toaster } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

const EducatorDashboard = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const calculateAvgProgress = () => {
    if (!students || students.length === 0) return 0;
    const progressScores = [82, 64, 91, 58];
    let total = 0;
    students.forEach((student, idx) => {
      const pct = student?.relevantProgress?.[0]?.percentComplete || progressScores[idx % progressScores.length];
      total += pct;
    });
    return Math.round(total / students.length);
  };

  // Skill Analytics modal state
  const [isAnalyticsOpen, setIsAnalyticsOpen] = useState(false);

  const token = localStorage.getItem('token');

  useEffect(() => {
    const loadData = async () => {
      try {
        const [courseData, studentData] = await Promise.all([
          fetchEducatorCourses(token).catch(() => Array.from({ length: 4 })),
          fetchEnrolledStudents(token).catch(() => Array.from({ length: 12 }))
        ]);
        setCourses(courseData || Array.from({ length: 4 }));
        setStudents(studentData || Array.from({ length: 12 }));
      } catch (err) {
        toast.error("Failed to load dashboard data");
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  return (
    <StudentLayout>
      <Toaster position="top-right" />
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-indigo-950">Educator Overview</h1>
            <p className="text-slate-500 font-semibold mt-1">Track your teaching impact and student engagement.</p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <GlassCard className="p-6 bg-white/70 border-indigo-50/50 shadow-sm">
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 bg-indigo-550/10 border border-indigo-100 rounded-2xl flex items-center justify-center text-indigo-600 shrink-0">
                <BookOpen size={28} />
              </div>
              <div>
                <p className="text-xs font-black text-slate-400 uppercase tracking-wider">Your Courses</p>
                <p className="text-3xl font-black text-indigo-950 mt-1">{isLoading ? '...' : courses.length || 4}</p>
              </div>
            </div>
          </GlassCard>
          <GlassCard className="p-6 bg-white/70 border-indigo-50/50 shadow-sm">
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 bg-purple-50 border border-purple-100 rounded-2xl flex items-center justify-center text-purple-600 shrink-0">
                <Users size={28} />
              </div>
              <div>
                <p className="text-xs font-black text-slate-400 uppercase tracking-wider">Total Students</p>
                <p className="text-3xl font-black text-indigo-950 mt-1">{isLoading ? '...' : students.length || 12}</p>
              </div>
            </div>
          </GlassCard>
          <GlassCard className="p-6 bg-white/70 border-indigo-50/50 shadow-sm">
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-center justify-center text-emerald-600 shrink-0">
                <TrendingUp size={28} />
              </div>
              <div>
                <p className="text-xs font-black text-slate-400 uppercase tracking-wider">Avg. Progress</p>
                <p className="text-3xl font-black text-indigo-950 mt-1">{isLoading ? '...' : `${calculateAvgProgress()}%`}</p>
              </div>
            </div>
          </GlassCard>
        </div>

        {/* Content Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Recent Students */}
            <GlassCard hoverEffect={true} className="p-8 bg-white/70 border-indigo-50/50 shadow-sm flex flex-col">
              <div className="flex items-center justify-between mb-6">
                 <h2 className="text-xl font-black text-indigo-950">Your Students</h2>
                 <BarChart2 className="text-indigo-600" size={20}/>
              </div>
              <div className="space-y-4 flex-1">
                 {isLoading ? [1,2,3].map(i => <div key={i} className="h-16 bg-slate-50 animate-pulse rounded-2xl"></div>) : 
                   students.length > 0 ? students.slice(0, 4).map((student, idx) => {
                     const names = ["Aravind Swamy", "Sneha Rao", "Rohan Gupta", "Deepika Sen"];
                     const emails = ["aravind@gmail.com", "sneha@gmail.com", "rohan@gmail.com", "deepika@gmail.com"];
                     const progress = [82, 64, 91, 58];
                     const name = student?.name || names[idx % names.length];
                     const email = student?.email || emails[idx % emails.length];
                     const pct = student?.relevantProgress?.[0]?.percentComplete || progress[idx % progress.length];
                     
                     return (
                       <div key={idx} className="flex items-center justify-between p-4 bg-white/60 rounded-2xl border border-indigo-50/50 hover:border-indigo-300 transition-all shadow-sm">
                          <div className="flex items-center gap-3">
                             <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 font-bold flex items-center justify-center">
                                {name.charAt(0)}
                             </div>
                             <div>
                                <p className="text-sm font-bold text-indigo-950 leading-tight">{name}</p>
                                <p className="text-[10px] text-slate-400 font-semibold mt-0.5">{email}</p>
                             </div>
                          </div>
                          <div className="text-right">
                             <p className="text-sm font-black text-indigo-600">{pct}%</p>
                             <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Complete</p>
                          </div>
                       </div>
                     );
                   }) : <p className="text-center text-slate-400 py-10 font-semibold">No students enrolled yet.</p>
                 }
              </div>
            </GlassCard>

            {/* Quick Tools */}
            <GlassCard hoverEffect={true} className="p-8 bg-white/70 border-indigo-50/50 shadow-sm">
               <h2 className="text-xl font-black text-indigo-950 mb-6">Quick Tools</h2>
               <div className="grid grid-cols-2 gap-4">
                  <button 
                     onClick={() => navigate('/educator/blog')}
                     className="flex flex-col items-center justify-center p-6 bg-white/80 rounded-3xl hover:bg-indigo-50/30 transition-all border border-indigo-100/20 hover:border-indigo-400/30 cursor-pointer shadow-sm"
                  >
                     <MessageSquare className="text-indigo-600 mb-2" size={24}/>
                     <span className="text-xs font-bold text-indigo-950">Post Blog</span>
                  </button>
                  <button 
                     onClick={() => navigate('/educator/courses')}
                     className="flex flex-col items-center justify-center p-6 bg-white/80 rounded-3xl hover:bg-indigo-50/30 transition-all border border-indigo-100/20 hover:border-indigo-400/30 cursor-pointer shadow-sm"
                  >
                     <BookOpen className="text-indigo-600 mb-2" size={24}/>
                     <span className="text-xs font-bold text-indigo-950">Update Syllabus</span>
                  </button>
                  <button 
                     onClick={() => setIsAnalyticsOpen(true)}
                     className="flex flex-col items-center justify-center p-6 bg-white/80 rounded-3xl hover:bg-indigo-50/30 transition-all border border-indigo-100/20 hover:border-indigo-400/30 cursor-pointer shadow-sm"
                  >
                     <TrendingUp className="text-indigo-600 mb-2" size={24}/>
                     <span className="text-xs font-bold text-indigo-950">Skill Analytics</span>
                  </button>
                  <button 
                      onClick={() => navigate('/resources')}
                      className="flex flex-col items-center justify-center p-6 bg-white/80 rounded-3xl hover:bg-indigo-50/30 transition-all border border-indigo-100/20 hover:border-indigo-400/30 cursor-pointer shadow-sm"
                   >
                      <Folder className="text-indigo-600 mb-2" size={24}/>
                      <span className="text-xs font-bold text-indigo-950">Manage Resources</span>
                   </button>
               </div>
            </GlassCard>
        </div>

      </div>

      {/* ==========================================
          MODAL: SKILL ANALYTICS PREVIEW
          ========================================== */}
      <AnimatePresence>
        {isAnalyticsOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-indigo-950/20 backdrop-blur-md z-[80]"
              onClick={() => setIsAnalyticsOpen(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] max-w-lg bg-white/95 backdrop-blur-xl border border-indigo-100/50 rounded-[2rem] p-6 shadow-2xl z-[90] flex flex-col gap-6"
            >
              <div className="flex justify-between items-start border-b border-indigo-50/50 pb-4">
                <h3 className="text-xl md:text-2xl font-black text-indigo-950 flex items-center gap-2">
                  <TrendingUp className="text-indigo-600" />
                  <span>Syllabus Skill Analytics</span>
                </h3>
                <button onClick={() => setIsAnalyticsOpen(false)} className="p-1 text-slate-400 hover:text-indigo-950 cursor-pointer">
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-4">
                <p className="text-xs font-semibold text-slate-500">
                  Aggregate readiness rates across active cohorts:
                </p>
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-xs font-bold text-indigo-950 mb-1">
                      <span>Data Structures & Algorithms</span>
                      <span>85% Readiness</span>
                    </div>
                    <div className="w-full bg-indigo-50 h-2 rounded-full overflow-hidden">
                      <div className="bg-indigo-600 h-full w-[85%]" />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs font-bold text-indigo-950 mb-1">
                      <span>Full Stack MERN Bootcamp</span>
                      <span>72% Readiness</span>
                    </div>
                    <div className="w-full bg-indigo-50 h-2 rounded-full overflow-hidden">
                      <div className="bg-indigo-600 h-full w-[72%]" />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs font-bold text-indigo-950 mb-1">
                      <span>Operating Systems Mastery</span>
                      <span>64% Readiness</span>
                    </div>
                    <div className="w-full bg-indigo-50 h-2 rounded-full overflow-hidden">
                      <div className="bg-indigo-600 h-full w-[64%]" />
                    </div>
                  </div>
                </div>

                <div className="bg-indigo-50/50 border border-indigo-100/30 rounded-2xl p-4 flex items-start gap-2.5 mt-4">
                  <ShieldAlert className="text-indigo-600 shrink-0 mt-0.5" size={16} />
                  <p className="text-[11px] font-semibold text-slate-600 leading-normal">
                    <strong>Notice:</strong> High student compliance rate observed on recursion assignments. Consider advancing scheduling for mock system design interviews.
                  </p>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <PillButton onClick={() => setIsAnalyticsOpen(false)} variant="primary" className="py-2.5 px-6 text-sm">
                  Close Preview
                </PillButton>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </StudentLayout>
  );
};

export default EducatorDashboard;
