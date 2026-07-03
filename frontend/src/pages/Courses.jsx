import React, { useState, useEffect } from 'react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import GlassCard from '../components/ui/GlassCard';
import StudentLayout from '../components/layout/StudentLayout';
import { Link } from 'react-router-dom';
import { Clock, Star, Code, Terminal, GitFork, ArrowLeft, Search, Database, BookOpen, Award } from 'lucide-react';
import { fetchCourses } from '../services/api';
import { CelestialBackground } from '../components/ui/CelestialBackground';
import toast, { Toaster } from 'react-hot-toast';

const Courses = () => {
  const [courses, setCourses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const token = localStorage.getItem('token');

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    try {
      const data = await fetchCourses();
      setCourses(data);
    } catch (err) {
      toast.error("Failed to load courses");
    } finally {
      setIsLoading(false);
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

  // Filter courses by category and search query
  const filteredCourses = courses.filter(course => {
    const matchesCategory = selectedCategory === 'All' || course.category === selectedCategory;
    const matchesSearch = course.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (course.category && course.category.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const content = (
    <div className="max-w-7xl mx-auto space-y-10">
      {/* Back Button - Only for public visitors */}
      {!token && (
        <div className="flex justify-start">
          <Link 
            to="/" 
            className="flex items-center gap-2 px-4 py-2 bg-white/60 hover:bg-white border border-indigo-100 rounded-xl text-xs font-bold font-sans text-slate-600 hover:text-indigo-600 transition-all duration-300 shadow-sm"
          >
            <ArrowLeft size={14} /> Go Back to Home
          </Link>
        </div>
      )}

      {/* Header */}
      <div className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-50 border border-indigo-100/40 text-indigo-600 text-xs font-sans font-bold tracking-wider">
          <BookOpen size={14} className="animate-pulse" />
          <span>Explore Our Curriculum</span>
        </div>
        <h1 className="text-4xl md:text-6xl font-black text-indigo-950 tracking-tight leading-tight">
          Explore Our <span className="bg-gradient-to-r from-indigo-600 via-purple-650 to-indigo-500 bg-clip-text text-transparent">Courses</span>
        </h1>
        <p className="text-slate-600 text-lg max-w-2xl mx-auto font-medium">
          Master core Computer Science, IT, and core engineering concepts through structured syllabus courses.
        </p>
      </div>

      {/* Search Input Panel */}
      <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-4">
        <GlassCard hoverEffect={false} className="md:col-span-2 p-3 bg-white/80 border-indigo-50/50 shadow-md rounded-2xl">
          <div className="relative flex items-center">
            <Search className="text-indigo-600 ml-2 mr-2" size={16} />
            <input 
              type="text" 
              placeholder="Search courses by title or category..."
              className="w-full bg-transparent border-none text-indigo-950 text-sm font-sans focus:outline-none placeholder-slate-400"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </GlassCard>

        <GlassCard hoverEffect={false} className="p-3 bg-white/80 border-indigo-50/50 shadow-md rounded-2xl flex items-center justify-between text-xs font-sans text-slate-500">
          <span>Available:</span>
          <span className="text-indigo-600 font-bold">{filteredCourses.length} Courses Found</span>
        </GlassCard>
      </div>

      {/* Categories Filter */}
      <div className="flex flex-wrap items-center justify-center gap-3 py-4 max-w-4xl mx-auto">
        {categories.map((cat) => {
          const active = selectedCategory === cat.value;
          return (
            <button
              key={cat.value}
              onClick={() => setSelectedCategory(cat.value)}
              className={`px-5 py-2.5 rounded-full text-sm font-sans font-bold border transition-all flex items-center gap-2 cursor-pointer ${
                active 
                  ? 'bg-indigo-600 border-indigo-500 text-white shadow-md' 
                  : 'bg-white/60 border-indigo-100 text-slate-600 hover:text-indigo-600 hover:border-indigo-300'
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
            <div key={i} className="h-[360px] bg-white/50 border border-indigo-55/30 animate-pulse rounded-[2rem]"></div>
          ))}
        </div>
      ) : filteredCourses.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredCourses.map(course => (
            <GlassCard 
              key={course._id} 
              className="group flex flex-col h-full bg-white/75 border-indigo-50/60 text-slate-700 shadow-lg hover:shadow-xl hover:border-indigo-400/40 transition-all duration-500 p-0 overflow-hidden"
            >
              {/* Card top bar */}
              <div className="bg-indigo-50/20 px-4 py-2.5 border-b border-indigo-100/30 flex items-center justify-between font-sans text-xs text-slate-500 select-none">
                <span className="font-semibold text-indigo-600">Course Syllabus</span>
                <span className="bg-white border border-indigo-100/50 px-2 py-0.5 rounded-full text-indigo-700 font-bold text-[10px] uppercase">
                  {course.tag || 'Online'}
                </span>
              </div>

              <div className="p-6 flex flex-col flex-grow">
                {/* Category & Status */}
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[9px] font-sans font-bold text-indigo-600 uppercase tracking-widest bg-indigo-50 border border-indigo-100/35 px-2.5 py-0.5 rounded-full">
                    {course.category}
                  </span>
                  <div className="flex items-center gap-1.5 text-[10px] font-sans text-slate-500 font-semibold">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                    <span>Self-Paced</span>
                  </div>
                </div>

                {/* Title */}
                <h3 className="text-xl font-bold text-indigo-950 mb-2 line-clamp-2 leading-tight group-hover:text-indigo-650 transition-colors font-sans">
                  {course.title}
                </h3>

                {/* Instructor */}
                <p className="text-xs text-slate-500 mb-4 font-sans">
                  Instructor: <span className="text-slate-700 font-bold">{course.instructor?.name || 'Lead Instructor'}</span>
                </p>

                {/* Description / Summary */}
                <p className="text-xs text-slate-600 mb-6 leading-relaxed flex-grow font-sans">
                  Learn core concepts through step-by-step roadmaps, practical exercises, and secure your course certificate.
                </p>
                
                {/* Footer metrics */}
                <div className="mt-auto pt-4 border-t border-indigo-50/50 flex items-center justify-between text-[11px] font-sans font-bold text-slate-500">
                  <span className="flex items-center gap-1.5">
                    <Clock size={12} className="text-indigo-500" /> {course.duration}
                  </span>
                  <span className="flex items-center gap-1.5 text-yellow-600/90">
                    <Star size={12} fill="currentColor" className="text-amber-500" /> {course.rating} Rating
                  </span>
                  <span className="flex items-center gap-1 text-slate-500">
                    <Award size={12} className="text-indigo-500" /> Certificate
                  </span>
                </div>

                {/* Action Buttons */}
                <div className="mt-5 pt-3 border-t border-indigo-50/30 flex gap-2">
                  <Link 
                    to={token ? "/dashboard" : "/login"} 
                    className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-center text-xs font-bold font-sans uppercase tracking-wider transition-all shadow-md shadow-indigo-600/10 hover:shadow-indigo-600/30 flex items-center justify-center gap-1.5"
                  >
                    Start Learning
                  </Link>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      ) : (
        <div className="max-w-md mx-auto text-center py-16 px-6 bg-white border border-indigo-50/55 rounded-3xl shadow-soft flex flex-col items-center">
          <BookOpen className="text-indigo-500 mb-4 animate-bounce" size={48} />
          <h3 className="text-xl font-bold text-indigo-950 mb-2">🌸 No Courses Found</h3>
          <p className="text-slate-500 text-sm font-sans mb-6">
            No active courses found matching the selected category.
          </p>
        </div>
      )}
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
