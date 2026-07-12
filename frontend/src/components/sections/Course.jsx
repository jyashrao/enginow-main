import React, { useState, useEffect } from 'react';
import GlassCard from '../ui/GlassCard';
import PillButton from '../ui/PillButton';
import { Clock, Star, ChevronLeft, ChevronRight, ArrowRight, Laptop, Award, Brain, Terminal, Database, Code, GitFork, BookOpen } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { CourseCardSkeleton } from '../ui/Skeleton';

const fallbackCourses = [
  { id: 'dummy-1', title: 'Data Structures & Algorithms', instructor: 'Rahul M.', duration: '40 Hrs', rating: 4.8, tag: 'Bestseller', category: 'DSA', lang: 'C++' },
  { id: 'dummy-2', title: 'Full Stack MERN Bootcamp', instructor: 'Priya K.', duration: '60 Hrs', rating: 4.9, tag: 'New', category: 'Web Dev', lang: 'JavaScript' },
  { id: 'dummy-3', title: 'Operating Systems Mastery', instructor: 'Amit S.', duration: '25 Hrs', rating: 4.7, tag: null, category: 'Systems', lang: 'C' },
  { id: 'dummy-4', title: 'Gen AI & LLM Engineering', instructor: 'Amit S.', duration: '30 Hrs', rating: 4.8, tag: 'Bestseller', category: 'AI', lang: 'Python' },
  { id: 'dummy-5', title: 'MLOps Production Pipeline', instructor: 'Rahul M.', duration: '40 Hrs', rating: 4.7, tag: null, category: 'MLOps', lang: 'Python' },
  { id: 'dummy-6', title: 'System Design for Scale', instructor: 'Priya K.', duration: '35 Hrs', rating: 4.9, tag: 'New', category: 'Architecture', lang: 'NoSQL' },
];

const Course = ({ dbCourses, isLoading }) => {
  const courses = dbCourses && dbCourses.length > 0 ? dbCourses : fallbackCourses;
  const displayCourses = courses.slice(0, 6);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (isHovered || isLoading) return; 
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % displayCourses.length);
    }, 4500);   
    return () => clearInterval(timer);
  }, [displayCourses.length, isHovered, isLoading]); 

  const nextSlide = () => setActiveIndex((prev) => (prev + 1) % displayCourses.length);
  const prevSlide = () => setActiveIndex((prev) => (prev - 1 + displayCourses.length) % displayCourses.length);

  const getCardStyles = (index) => {
    const total = displayCourses.length;
    let diff = index - activeIndex;
    if (diff > Math.floor(total / 2)) diff -= total;
    if (diff < -Math.floor(total / 2)) diff += total;

    if (diff === 0) return { x: "0%", scale: 1.05, opacity: 1, zIndex: 30, rotateY: 0 };
    if (diff === 1) return { x: "105%", scale: 0.88, opacity: 0.6, zIndex: 20, rotateY: -12 };
    if (diff === -1) return { x: "-105%", scale: 0.88, opacity: 0.6, zIndex: 20, rotateY: 12 };
    return { x: diff > 0 ? "200%" : "-200%", scale: 0.6, opacity: 0, zIndex: 10, rotateY: 0 };
  };

  return (
    <section id="courses" className="py-24 max-w-[100vw] overflow-hidden relative">
      <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-96 h-96 bg-indigo-200/10 dark:bg-emerald-500/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 mb-16 text-center">
        <div className="inline-block bg-indigo-50 dark:bg-emerald-950/40 border border-indigo-100 dark:border-emerald-900/30 text-indigo-700 dark:text-emerald-400 font-bold px-4 py-1.5 rounded-full text-xs mb-4 uppercase tracking-widest">
          Syllabus Index
        </div>
        <h2 className="text-4xl md:text-5xl font-black mb-4 text-indigo-950 dark:text-emerald-50">Explore Our Courses</h2>
        <p className="text-slate-600 dark:text-slate-350 text-lg max-w-2xl mx-auto font-medium">Learn software engineering principles directly through codebases structured for production readiness.</p>
      </div>

      <div 
        className="relative w-full max-w-7xl mx-auto h-[460px] flex justify-center items-center perspective-[1000px]"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <button 
          onClick={prevSlide} 
          className="absolute left-4 md:left-12 z-50 w-12 h-12 flex items-center justify-center rounded-full bg-white/80 dark:bg-zinc-900/85 backdrop-blur-md border border-indigo-100/40 dark:border-emerald-900/30 shadow-md hover:bg-white dark:hover:bg-zinc-800 hover:scale-110 transition-all text-indigo-950 dark:text-emerald-50 cursor-pointer"
        >
          <ChevronLeft size={24} />
        </button>
 
        <button 
          onClick={nextSlide} 
          className="absolute right-4 md:right-12 z-50 w-12 h-12 flex items-center justify-center rounded-full bg-white/80 dark:bg-zinc-900/85 backdrop-blur-md border border-indigo-100/40 dark:border-emerald-900/30 shadow-md hover:bg-white dark:hover:bg-zinc-800 hover:scale-110 transition-all text-indigo-950 dark:text-emerald-50 cursor-pointer"
        >
          <ChevronRight size={24} />
        </button>

        {isLoading ? (
          <div className="flex gap-8 items-center justify-center w-full overflow-hidden">
             {[1, 2, 3].map(i => <CourseCardSkeleton key={i} />)}
          </div>
        ) : (
          displayCourses.map((course, index) => {
            const isCenter = index === activeIndex;
            return (
              <motion.div 
                key={course.id || course._id} 
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }} 
                animate={getCardStyles(index)} 
                className="absolute w-[85%] md:w-[355px] h-[380px]"
              >
                <GlassCard 
                  hoverEffect={false} 
                  className={`flex flex-col h-full p-6 w-full shadow-[0_15px_35px_rgba(0,0,0,0.02)] border transition-all duration-550 bg-white/80 dark:bg-zinc-950/80 ${isCenter ? 'border-indigo-200 dark:border-emerald-500/30 shadow-[0_20px_40px_rgba(99,102,241,0.06)] dark:shadow-[0_20px_40px_rgba(16,185,129,0.1)] bg-white dark:bg-zinc-950' : 'border-indigo-50/50 dark:border-zinc-900/50'}`}
                >
                  
                  {/* Course Header */}
                  <div className="flex items-center justify-between pb-3 border-b border-indigo-55/40 dark:border-zinc-900/50 mb-4 font-sans text-xs">
                    <span className="flex items-center gap-1.5 text-indigo-700 dark:text-emerald-400 font-extrabold">
                      <BookOpen size={14} />
                      course / {course.category?.toLowerCase() || 'general'}
                    </span>
                    <span className="text-[10px] text-indigo-600 dark:text-emerald-400 font-bold uppercase bg-indigo-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full">
                      {course.tag || 'Bestseller'}
                    </span>
                  </div>

                  {/* Course Details */}
                  <div className="flex-grow space-y-3">
                    <h3 className="text-xl font-black text-indigo-950 dark:text-emerald-50 leading-tight">
                      {course.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-350 font-semibold leading-relaxed">
                      Comprehensive syllabus focusing on {course.category || 'engineering'} modules, practical exercises, and projects.
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-[10px] font-sans font-bold text-slate-400">Language:</span>
                      <span className="text-[10px] font-sans font-bold bg-indigo-50 dark:bg-emerald-950/40 text-indigo-700 dark:text-emerald-400 border border-indigo-100/30 dark:border-emerald-900/20 px-2 py-0.5 rounded-full">
                        {course.lang || 'JS'}
                      </span>
                    </div>
                  </div>

                  {/* Course Stats */}
                  <div className="flex items-center justify-between mt-auto pt-4 border-t border-indigo-50/40 dark:border-zinc-900/50 text-xs font-sans font-bold text-slate-500 dark:text-slate-400">
                    <span className="flex items-center gap-1.5" title="Duration">
                      <Clock size={14} className="text-indigo-500 dark:text-emerald-500" /> 
                      {course.duration}
                    </span>
                    <span className="flex items-center gap-1.5" title="Rating">
                      <Star size={14} className="text-amber-500" fill="currentColor" /> 
                      {course.rating} Rating
                    </span>
                    <span className="flex items-center gap-1.5" title="Enrolled">
                      <Award size={14} className="text-indigo-400 dark:text-emerald-450" />
                      Expert Led
                    </span>
                  </div>

                </GlassCard>
              </motion.div>
            );
          })  
        )}
      </div>

      <div className="flex justify-center gap-2 mt-6 mb-8">
        {displayCourses.map((_, i) => (
          <button
            key={i}
            onClick={() => setActiveIndex(i)}
            className={`h-2 rounded-full transition-all duration-300 ${i === activeIndex ? 'w-8 bg-indigo-600 dark:bg-emerald-500' : 'w-2 bg-indigo-200 dark:bg-zinc-800'}`}
          />
        ))}
      </div>

      <div className="mt-8 flex justify-center relative z-20">
        <Link to="/courses">
          <PillButton variant="outline" className="px-8 py-3 bg-white dark:bg-zinc-950/40 dark:text-slate-200 dark:border-zinc-800 hover:border-indigo-300 dark:hover:border-emerald-800 hover:text-indigo-600 dark:hover:text-emerald-400 group font-bold">
            Explore All Courses <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform ml-2 text-indigo-600 dark:text-emerald-450" />
          </PillButton>
        </Link>
      </div>
    </section>
  );
};

export default Course;