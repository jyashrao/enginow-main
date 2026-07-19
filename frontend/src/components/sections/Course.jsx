import React, { useState, useEffect } from 'react';
import GlassCard from '../ui/GlassCard';
import PillButton from '../ui/PillButton';
import { Clock, Star, ChevronLeft, ChevronRight, ArrowRight, Laptop, Award, Brain, Terminal, Database, Code, GitFork, BookOpen } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { CourseCardSkeleton } from '../ui/Skeleton';

const fallbackCourses = [
  { id: 'dummy-1', title: 'Data Structures & Algorithms', instructor: 'Rahul M.', duration: '40 Hrs', rating: 4.8, tag: 'Bestseller', category: 'DSA', lang: 'C++', youtubeUrl: 'https://www.youtube.com/watch?v=V6mKVRU1evU' },
  { id: 'dummy-2', title: 'Full Stack MERN Bootcamp', instructor: 'Priya K.', duration: '60 Hrs', rating: 4.9, tag: 'New', category: 'Web Dev', lang: 'JavaScript', youtubeUrl: 'https://www.youtube.com/watch?v=Ke90Tje7VS0' },
  { id: 'dummy-3', title: 'Operating Systems Mastery', instructor: 'Amit S.', duration: '25 Hrs', rating: 4.7, tag: null, category: 'Systems', lang: 'C', youtubeUrl: 'https://www.youtube.com/watch?v=14d0o_Zz11A' },
  { id: 'dummy-4', title: 'Gen AI & LLM Engineering', instructor: 'Amit S.', duration: '30 Hrs', rating: 4.8, tag: 'Bestseller', category: 'AI', lang: 'Python' },
  { id: 'dummy-5', title: 'MLOps Production Pipeline', instructor: 'Rahul M.', duration: '40 Hrs', rating: 4.7, tag: null, category: 'MLOps', lang: 'Python' },
  { id: 'dummy-6', title: 'System Design for Scale', instructor: 'Priya K.', duration: '35 Hrs', rating: 4.9, tag: 'New', category: 'Architecture', lang: 'NoSQL' },
];

const getYoutubeThumbnail = (course) => {
  if (!course) return null;
  let url = course.youtubeUrl;
  if (!url && course.modules && course.modules.length > 0) {
    for (const module of course.modules) {
      if (module.lectures && module.lectures.length > 0) {
        const firstVideoLecture = module.lectures.find(lec => lec.videoUrl);
        if (firstVideoLecture) {
          url = firstVideoLecture.videoUrl;
          break;
        }
      }
    }
  }
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=|shorts\/)([^#\&\?]*).*/;
  const match = url.match(regExp);
  if (match && match[2].length === 11) {
    const videoId = match[2];
    return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
  }
  return null;
};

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
      <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-96 h-96 bg-indigo-200/10 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 mb-16 text-center">
        <div className="inline-block bg-indigo-50 border border-indigo-100 text-indigo-700 font-bold px-4 py-1.5 rounded-full text-xs mb-4 uppercase tracking-widest">
          Syllabus Index
        </div>
        <h2 className="text-4xl md:text-5xl font-black mb-4 text-indigo-950">Explore Our Courses</h2>
        <p className="text-slate-600 text-lg max-w-2xl mx-auto font-medium">Learn software engineering principles directly through codebases structured for production readiness.</p>
      </div>

      <div 
        className="relative w-full max-w-7xl mx-auto h-[510px] flex justify-center items-center perspective-[1000px]"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <button 
          onClick={prevSlide} 
          className="absolute left-4 md:left-12 z-50 w-12 h-12 flex items-center justify-center rounded-full bg-white/80 backdrop-blur-md border border-indigo-100/40 shadow-md hover:bg-white hover:scale-110 transition-all text-indigo-950 cursor-pointer"
        >
          <ChevronLeft size={24} />
        </button>
 
        <button 
          onClick={nextSlide} 
          className="absolute right-4 md:right-12 z-50 w-12 h-12 flex items-center justify-center rounded-full bg-white/80 backdrop-blur-md border border-indigo-100/40 shadow-md hover:bg-white hover:scale-110 transition-all text-indigo-950 cursor-pointer"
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
                className="absolute w-[85%] md:w-[355px] h-[430px]"
              >
                <GlassCard 
                  hoverEffect={false} 
                  className={`flex flex-col h-full p-6 w-full shadow-[0_15px_35px_rgba(0,0,0,0.02)] border transition-all duration-550 bg-white/80 ${isCenter ? 'border-indigo-200 shadow-[0_20px_40px_rgba(99,102,241,0.06)] bg-white' : 'border-indigo-50/50'}`}
                >
                  
                  {/* Course Image / Youtube Thumbnail */}
                  <div className="w-full aspect-video bg-gradient-to-br from-indigo-50/50 to-purple-50/50 rounded-xl mb-4 flex items-center justify-center text-xl font-bold text-indigo-600/5 shrink-0 overflow-hidden relative border border-indigo-50/40">
                    {(() => {
                      const ytThumbnail = getYoutubeThumbnail(course);
                      if (ytThumbnail) {
                        return <img src={ytThumbnail} alt={course.title} className="w-full h-full object-cover" />;
                      } else if (course.image) {
                        return <img src={course.image} alt={course.title} className="w-full h-full object-cover" />;
                      } else {
                        return <span className="text-indigo-700 text-sm font-black uppercase tracking-wider">{course.category}</span>;
                      }
                    })()}
                  </div>

                  {/* Course Header */}
                  <div className="flex items-center justify-between pb-3 border-b border-indigo-55/40 mb-4 font-sans text-xs">
                    <span className="flex items-center gap-1.5 text-indigo-700 font-extrabold">
                      <BookOpen size={14} />
                      course / {course.category?.toLowerCase() || 'general'}
                    </span>
                    <span className="text-[10px] text-indigo-600 font-bold uppercase bg-indigo-50 px-2 py-0.5 rounded-full">
                      {course.tag || 'Bestseller'}
                    </span>
                  </div>

                  {/* Course Details */}
                  <div className="flex-grow space-y-3">
                    <h3 className="text-xl font-black text-indigo-950 leading-tight">
                      {course.title}
                    </h3>
                    <p className="text-xs text-slate-500 font-semibold leading-relaxed line-clamp-2">
                      Comprehensive syllabus focusing on {course.category || 'engineering'} modules, practical exercises, and projects.
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-[10px] font-sans font-bold text-slate-400">Language:</span>
                      <span className="text-[10px] font-sans font-bold bg-indigo-50 text-indigo-700 border border-indigo-100/30 px-2 py-0.5 rounded-full">
                        {course.lang || 'JS'}
                      </span>
                    </div>
                  </div>

                  {/* Course Stats */}
                  <div className="flex items-center justify-between mt-auto pt-4 border-t border-indigo-50/40 text-xs font-sans font-bold text-slate-500">
                    <span className="flex items-center gap-1.5" title="Duration">
                      <Clock size={14} className="text-indigo-500" /> 
                      {course.duration}
                    </span>
                    <span className="flex items-center gap-1.5" title="Rating">
                      <Star size={14} className="text-amber-500" fill="currentColor" /> 
                      {course.rating} Rating
                    </span>
                    <span className="flex items-center gap-1.5" title="Enrolled">
                      <Award size={14} className="text-indigo-400" />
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
            className={`h-2 rounded-full transition-all duration-300 ${i === activeIndex ? 'w-8 bg-indigo-600' : 'w-2 bg-indigo-200'}`}
          />
        ))}
      </div>

      <div className="mt-8 flex justify-center relative z-20">
        <Link to="/courses">
          <PillButton variant="outline" className="px-8 py-3 bg-white hover:border-indigo-300 hover:text-indigo-600 group font-bold">
            Explore All Courses <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform ml-2 text-indigo-600" />
          </PillButton>
        </Link>
      </div>
    </section>
  );
};

export default Course;