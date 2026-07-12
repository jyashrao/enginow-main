import React, { useState, useEffect } from 'react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import GlassCard from '../components/ui/GlassCard';
import StudentLayout from '../components/layout/StudentLayout';
import PillButton from '../components/ui/PillButton';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Clock, Star, ArrowLeft, Search, BookOpen, Award, Lock, Play, X, Eye } from 'lucide-react';
import { fetchCourses, enrollInCourse } from '../services/api';
import { CelestialBackground } from '../components/ui/CelestialBackground';
import { motion, AnimatePresence } from 'framer-motion';
import toast, { Toaster } from 'react-hot-toast';

const Courses = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [courses, setCourses] = useState([]);
  const [userProgress, setUserProgress] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [enrollFilter, setEnrollFilter] = useState('All'); // All | Enrolled | Unenrolled
  
  // Details Modal state
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [isEnrollLoading, setIsEnrollLoading] = useState(false);

  const token = localStorage.getItem('token');
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

  useEffect(() => {
    loadCourses();
    loadUserProgress();
  }, []);

  const loadCourses = async () => {
    try {
      const data = await fetchCourses();
      setCourses(data);
      
      const openCourseId = location.state?.openCourseId;
      if (openCourseId) {
        const found = data.find(c => c._id === openCourseId);
        if (found) {
          setSelectedCourse(found);
        }
      }
    } catch (err) {
      toast.error("Failed to load courses");
    } finally {
      setIsLoading(false);
    }
  };

  const loadUserProgress = async () => {
    if (!token) return;
    try {
      const response = await fetch(`${API_URL}/auth/me`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setUserProgress(data.progress || []);
      }
    } catch (err) {
      console.error("Failed to load user progress:", err);
    }
  };

  const categories = [
    { label: 'All Courses', value: 'All' },
    { label: 'DSA', value: 'DSA' },
    { label: 'Web Development', value: 'Web Development' },
    { label: 'Core Engineering', value: 'Core Engineering' },
    { label: 'AI', value: 'AI' },
    { label: 'Data Science', value: 'Data Science' }
  ];

  // Helper to determine enrollment
  const isEnrolled = (courseId) => {
    return userProgress.some(p => p.course === courseId || p.course?._id === courseId);
  };

  // Filter courses by category, search query and enrollment toggle
  const filteredCourses = courses.filter(course => {
    const matchesCategory = selectedCategory === 'All' || course.category === selectedCategory;
    const matchesSearch = course.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (course.category && course.category.toLowerCase().includes(searchQuery.toLowerCase()));
    
    // Enrollment Filter
    let matchesEnroll = true;
    if (token) {
      const enrolled = isEnrolled(course._id);
      if (enrollFilter === 'Enrolled') matchesEnroll = enrolled;
      if (enrollFilter === 'Unenrolled') matchesEnroll = !enrolled;
    }

    return matchesCategory && matchesSearch && matchesEnroll;
  });

  const getEmbedUrl = (url) => {
    if (!url) return '';
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    const videoId = (match && match[2].length === 11) ? match[2] : null;
    return videoId ? `https://www.youtube.com/embed/${videoId}` : url;
  };

  const handleEnroll = async (courseId) => {
    if (!token) {
      toast.error("Please login to enroll in courses");
      navigate('/login');
      return;
    }

    if (window.confirm("Are you sure you want to enroll in this course?")) {
      setIsEnrollLoading(true);
      const toastId = toast.loading("Enrolling in course...");
      try {
        await enrollInCourse(courseId, token);
        toast.success("Enrolled successfully! Course material is now unlocked.", { id: toastId });
        await loadUserProgress();
        // Keep modal open but update status to reflect unlocked player
        setIsEnrollLoading(false);
      } catch (err) {
        toast.error(err.message || "Enrollment failed", { id: toastId });
        setIsEnrollLoading(false);
      }
    }
  };

  const content = (
    <div className="max-w-7xl mx-auto space-y-10">
      {/* Back Button - Only for public visitors */}
      {!token && (
        <div className="flex justify-start">
          <Link 
            to="/" 
            className="flex items-center gap-2 px-4 py-2 bg-white/60 hover:bg-white dark:bg-zinc-950/60 dark:hover:bg-zinc-900 border border-indigo-100 dark:border-zinc-800 rounded-xl text-xs font-bold font-sans text-slate-600 hover:text-indigo-600 dark:text-slate-350 dark:hover:text-emerald-450 transition-all duration-300 shadow-sm"
          >
            <ArrowLeft size={14} /> Go Back to Home
          </Link>
        </div>
      )}

      {/* Header */}
      <div className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-50 dark:bg-emerald-950/40 border border-indigo-100/40 dark:border-emerald-900/30 text-indigo-600 dark:text-emerald-400 text-xs font-sans font-bold tracking-wider">
          <BookOpen size={14} className="animate-pulse" />
          <span>Explore Our Curriculum</span>
        </div>
        <h1 className="text-4xl md:text-6xl font-black text-indigo-950 dark:text-emerald-50 tracking-tight leading-tight">
          Explore Our <span className="bg-gradient-to-r from-indigo-600 via-purple-650 to-indigo-500 dark:from-emerald-400 dark:via-teal-400 dark:to-emerald-350 bg-clip-text text-transparent">Courses</span>
        </h1>
        <p className="text-slate-600 dark:text-slate-300 text-lg max-w-2xl mx-auto font-medium">
          Master core Computer Science, IT, and core engineering concepts through structured syllabus courses.
        </p>
      </div>

      {/* Search Input & Switcher Panel */}
      <div className="max-w-4xl mx-auto flex flex-col md:flex-row gap-4 items-stretch justify-center">
        <GlassCard hoverEffect={false} className="flex-1 p-3 bg-white/80 dark:bg-zinc-950/80 border-indigo-50/50 dark:border-zinc-900/50 shadow-md rounded-2xl flex items-center">
          <Search className="text-indigo-600 dark:text-emerald-400 ml-2 mr-2" size={16} />
          <input 
            type="text" 
            placeholder="Search courses by title or category..."
            className="w-full bg-transparent border-none text-indigo-950 dark:text-emerald-50 text-sm font-sans focus:outline-none placeholder:text-gray-300 dark:placeholder:text-slate-500"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </GlassCard>

        {token && (
          <div className="flex bg-slate-100/80 dark:bg-emerald-950/10 p-1.5 rounded-2xl border border-indigo-100/50 dark:border-emerald-900/20 shrink-0 font-sans shadow-inner">
            {[
              { label: 'All', value: 'All' },
              { label: 'Enrolled', value: 'Enrolled' },
              { label: 'Unenrolled', value: 'Unenrolled' }
            ].map(tab => (
              <button
                key={tab.value}
                onClick={() => setEnrollFilter(tab.value)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${enrollFilter === tab.value ? 'bg-indigo-600 dark:bg-emerald-600 text-white shadow-sm' : 'text-slate-505 dark:text-slate-400 hover:text-indigo-950 dark:hover:text-emerald-400'}`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Categories Filter */}
      <div className="flex flex-wrap items-center justify-center gap-2 py-2 max-w-4xl mx-auto">
        {categories.map((cat) => {
          const active = selectedCategory === cat.value;
          return (
            <button
              key={cat.value}
              onClick={() => setSelectedCategory(cat.value)}
              className={`px-5 py-2.5 rounded-full text-xs font-sans font-bold border transition-all flex items-center gap-2 cursor-pointer ${
                active 
                  ? 'bg-white dark:bg-zinc-950 border-indigo-500 dark:border-emerald-550 text-indigo-600 dark:text-emerald-400 shadow-sm' 
                  : 'bg-white/60 dark:bg-zinc-900/60 border-indigo-100 dark:border-zinc-800 text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-emerald-450 hover:border-indigo-300 dark:hover:border-emerald-800'
              }`}
            >
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Courses Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-[360px] bg-white/50 dark:bg-zinc-900/50 border border-indigo-55/30 dark:border-zinc-800/40 animate-pulse rounded-[2rem]"></div>
          ))}
        </div>
      ) : filteredCourses.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredCourses.map(course => {
            const enrolled = token && isEnrolled(course._id);
            return (
              <GlassCard 
                key={course._id} 
                className="group flex flex-col h-full bg-white/75 dark:bg-zinc-950/75 border border-indigo-50/60 dark:border-zinc-900/65 text-slate-700 dark:text-slate-350 shadow-lg hover:shadow-xl hover:border-indigo-400/40 dark:hover:border-emerald-500/35 transition-all duration-500 p-0 overflow-hidden rounded-[2rem]"
              >
                {/* Card top bar */}
                <div className="bg-indigo-50/20 dark:bg-emerald-950/5 px-4 py-2.5 border-b border-indigo-100/30 dark:border-zinc-900/50 flex items-center justify-between font-sans text-xs text-slate-500 select-none">
                  <span className="font-semibold text-indigo-700 dark:text-emerald-400 flex items-center gap-1">
                    <BookOpen size={12} /> Course Syllabus
                  </span>
                  {enrolled ? (
                    <span className="bg-emerald-500/10 text-emerald-600 border border-emerald-200/50 px-2 py-0.5 rounded-full text-[9px] font-bold">ENROLLED</span>
                  ) : (
                    <span className="bg-indigo-50 dark:bg-emerald-950/40 border border-indigo-100/50 dark:border-emerald-900/30 px-2 py-0.5 rounded-full text-indigo-700 dark:text-emerald-400 font-bold text-[9px] uppercase">
                      {course.tag || 'Online'}
                    </span>
                  )}
                </div>

                <div className="p-6 flex flex-col flex-grow justify-between">
                  <div>
                    {/* Category & Status */}
                    <div className="flex items-center justify-between mb-4 select-none">
                      <span className="text-[9px] font-sans font-bold text-indigo-650 dark:text-emerald-400 uppercase tracking-widest bg-indigo-50 dark:bg-emerald-950/40 border border-indigo-100/35 dark:border-emerald-900/30 px-2.5 py-0.5 rounded-full">
                        {course.category}
                      </span>
                      <div className="flex items-center gap-1.5 text-[10px] font-sans text-slate-500 dark:text-slate-400 font-semibold">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                        <span>Self-Paced</span>
                      </div>
                    </div>

                    {/* Title */}
                    <h3 className="text-lg font-bold text-indigo-950 dark:text-emerald-50 mb-2 line-clamp-2 leading-tight group-hover:text-indigo-650 dark:group-hover:text-emerald-400 transition-colors font-sans">
                      {course.title}
                    </h3>

                    {/* Instructor */}
                    <p className="text-xs text-slate-500 dark:text-slate-400 mb-3 font-sans">
                      Instructor: <span className="text-slate-700 dark:text-slate-200 font-bold">{course.instructor?.name || course.instructor || 'Lead Instructor'}</span>
                    </p>

                    {/* Description / Summary */}
                    <p className="text-xs text-slate-600 dark:text-slate-350 mb-6 leading-relaxed flex-grow font-sans line-clamp-3">
                      {course.description || 'Learn core concepts through step-by-step roadmaps, practical exercises, and secure your course certificate.'}
                    </p>
                  </div>
                  
                  <div>
                    {/* Footer metrics */}
                    <div className="pt-4 border-t border-indigo-50/50 dark:border-zinc-900/50 flex items-center justify-between text-[11px] font-sans font-bold text-slate-500 dark:text-slate-400 select-none">
                      <span className="flex items-center gap-1.5">
                        <Clock size={12} className="text-indigo-500 dark:text-emerald-500" /> {course.duration}
                      </span>
                      <span className="flex items-center gap-1.5 text-yellow-600/90 dark:text-amber-500/90">
                        <Star size={12} fill="currentColor" className="text-amber-500" /> {course.rating} Rating
                      </span>
                      <span className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
                        <Award size={12} className="text-indigo-500 dark:text-emerald-450" /> Certificate
                      </span>
                    </div>

                    {/* Action Buttons */}
                    <div className="mt-5 pt-3 border-t border-indigo-50/30 dark:border-zinc-900/30">
                      <button 
                        onClick={() => setSelectedCourse(course)}
                        className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 dark:bg-emerald-600 dark:hover:bg-emerald-700 text-white rounded-xl text-center text-xs font-bold font-sans uppercase tracking-wider transition-all shadow-md shadow-indigo-600/10 hover:shadow-indigo-600/30 flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Eye size={14} /> View Details
                      </button>
                    </div>
                  </div>
                </div>
              </GlassCard>
            );
          })}
        </div>
      ) : (
        <div className="max-w-md mx-auto text-center py-16 px-6 bg-white dark:bg-zinc-950 border border-indigo-50/55 dark:border-zinc-900 rounded-3xl shadow-soft flex flex-col items-center">
          <BookOpen className="text-indigo-500 dark:text-emerald-500 mb-4 animate-bounce" size={48} />
          <h3 className="text-xl font-bold text-indigo-950 dark:text-emerald-50 mb-2">No Courses Found</h3>
          <p className="text-slate-500 dark:text-slate-350 text-sm font-sans mb-6">
            No active courses found matching the filters.
          </p>
        </div>
      )}

      {/* Details & Playback Gate Modal */}
      <AnimatePresence>
        {selectedCourse && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-[#070a08]/40 dark:bg-[#070a08]/75 backdrop-blur-md z-[100]"
              onClick={() => setSelectedCourse(null)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[95%] max-w-4xl max-h-[90vh] bg-white dark:bg-zinc-950 border border-indigo-100/50 dark:border-zinc-900/60 rounded-[2.5rem] p-6 shadow-2xl z-[110] flex flex-col gap-6 overflow-y-auto text-slate-700 dark:text-slate-350 font-sans"
            >
              {/* Modal Header */}
              <div className="flex justify-between items-start border-b border-indigo-50/50 dark:border-zinc-900/50 pb-4">
                <div>
                  <span className="bg-indigo-50 dark:bg-emerald-950/40 border border-indigo-100/50 dark:border-emerald-900/30 text-indigo-700 dark:text-emerald-400 text-[10px] font-sans font-bold px-2.5 py-0.5 rounded-full uppercase select-none">
                    {selectedCourse.category}
                  </span>
                  <h3 className="text-xl md:text-3xl font-black text-indigo-950 dark:text-emerald-50 mt-2 leading-tight">{selectedCourse.title}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-semibold">Instructor: {selectedCourse.instructor?.name || selectedCourse.instructor || 'Lead Instructor'}</p>
                </div>
                <button onClick={() => setSelectedCourse(null)} className="p-1 text-slate-400 hover:text-indigo-950 dark:hover:text-emerald-400 cursor-pointer">
                  <X size={24} />
                </button>
              </div>

              {/* Modal Content Split Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                
                {/* Left Description Column */}
                <div className="lg:col-span-2 space-y-4">
                  <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 dark:text-slate-500">About the Course</h4>
                  <p className="text-sm text-slate-600 dark:text-slate-350 leading-relaxed font-medium">
                    {selectedCourse.description || "Master these CS & engineering modules. Build real-time systems, solve coding challenges, and unlock live mentorship pipelines."}
                  </p>
                  
                  <div className="grid grid-cols-2 gap-4 pt-4 border-t border-indigo-50/50 dark:border-zinc-900/50 text-xs font-bold text-slate-500 select-none">
                    <div className="flex items-center gap-2">
                      <Clock size={16} className="text-indigo-600 dark:text-emerald-500" />
                      <div>
                        <p className="text-[10px] text-slate-400 dark:text-slate-550 font-black uppercase">Duration</p>
                        <p className="text-indigo-950 dark:text-emerald-100">{selectedCourse.duration}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Star size={16} className="text-amber-500" fill="currentColor" />
                      <div>
                        <p className="text-[10px] text-slate-400 dark:text-slate-550 font-black uppercase">Rating</p>
                        <p className="text-indigo-950 dark:text-emerald-100">{selectedCourse.rating} Stars</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right YouTube Preview Video (Playback Gate) */}
                <div className="lg:col-span-3">
                  <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-4">Syllabus Video Walkthrough</h4>
                  {isEnrolled(selectedCourse._id) ? (
                    selectedCourse.youtubeUrl ? (
                      <div className="w-full aspect-video rounded-2xl overflow-hidden bg-black shadow-inner border border-indigo-50/20 dark:border-zinc-900/30">
                        <iframe
                          className="w-full h-full"
                          src={getEmbedUrl(selectedCourse.youtubeUrl)}
                          title="Course playback details"
                          frameBorder="0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      </div>
                    ) : (
                      <div className="w-full aspect-video rounded-2xl bg-indigo-50/40 dark:bg-emerald-950/10 flex items-center justify-center text-indigo-650 dark:text-emerald-450 font-bold border border-dashed border-indigo-100 dark:border-emerald-900/20 text-sm">
                        No walkthrough video uploaded yet.
                      </div>
                    )
                  ) : (
                    <div className="w-full aspect-video rounded-2xl bg-indigo-950/95 dark:bg-[#111612]/90 flex flex-col items-center justify-center p-6 text-center text-white border border-indigo-900/50 dark:border-emerald-900/20 shadow-inner relative overflow-hidden select-none">
                      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.1),transparent_70%)] pointer-events-none" />
                      <div className="w-14 h-14 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center mb-4 border border-white/20 dark:border-emerald-800/20">
                        <Lock size={24} className="text-white/80 dark:text-emerald-400 animate-pulse" />
                      </div>
                      <h5 className="font-extrabold text-sm text-white dark:text-emerald-50 mb-1.5">Syllabus Playback Locked</h5>
                      <p className="text-white/50 dark:text-slate-400 text-[11px] max-w-xs leading-normal">
                        Video playback is locked. Please enroll in the course to unlock the dynamic learning curriculum.
                      </p>
                    </div>
                  )}
                </div>

              </div>

              {/* Modal Footer Actions */}
              <div className="border-t border-indigo-50/50 dark:border-zinc-900/50 pt-4 flex gap-3 justify-end">
                <PillButton variant="outline" className="px-6 cursor-pointer dark:bg-zinc-900 dark:hover:bg-zinc-800 dark:text-slate-300 dark:border-zinc-800" onClick={() => setSelectedCourse(null)}>Close</PillButton>
                {isEnrolled(selectedCourse._id) ? (
                  <PillButton 
                    onClick={() => {
                      setSelectedCourse(null);
                      toast.success(`Resuming syllabus notes for "${selectedCourse.title}"...`);
                    }}
                    variant="primary" 
                    className="px-8 cursor-pointer dark:bg-emerald-600 dark:hover:bg-emerald-700 dark:text-white dark:border-transparent"
                  >
                    Start Learning
                  </PillButton>
                ) : (
                  <PillButton 
                    onClick={() => handleEnroll(selectedCourse._id)}
                    disabled={isEnrollLoading}
                    variant="primary" 
                    className="px-8 cursor-pointer flex items-center gap-1.5 dark:bg-emerald-600 dark:hover:bg-emerald-700 dark:text-white dark:border-transparent"
                  >
                    <Play size={12} fill="white" /> {isEnrollLoading ? 'Enrolling...' : 'Enroll Now'}
                  </PillButton>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );

  if (token) {
    return (
      <StudentLayout>
        <Toaster position="top-right" />
        {content}
      </StudentLayout>
    );
  }

  return (
    <div className="relative min-h-screen selection:bg-accent-blue selection:text-white">
      <CelestialBackground />

      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar />
        <main className="flex-grow pt-32 pb-20 px-6">
          <Toaster position="top-right" />
          {content}
        </main>
        <Footer />
      </div>
    </div>
  );
};

export default Courses;
