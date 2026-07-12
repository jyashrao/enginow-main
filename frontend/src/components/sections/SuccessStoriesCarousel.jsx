import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Award, Quote, CheckCircle, Sparkles } from 'lucide-react';
import GlassCard from '../ui/GlassCard';
import { fetchSuccessStories } from '../../services/api';

const MOCK_STORIES = [
  {
    _id: "mock-1",
    studentName: "Amit Patel",
    company: "Google",
    role: "Software Engineer",
    package: "32 LPA",
    story: "Enginow provided me with the exact structured learning path I needed to crack Google. The DS & Algo milestones were highly relevant, and tracking my progress daily kept me disciplined.",
    studentImage: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face"
  },
  {
    _id: "mock-2",
    studentName: "Priya Sharma",
    company: "Microsoft",
    role: "Associate Product Manager",
    package: "28 LPA",
    story: "The web development stack section helped me build a great portfolio, and the mock interview sessions prepared me to face real technical interview loops with confidence.",
    studentImage: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop&crop=face"
  },
  {
    _id: "mock-3",
    studentName: "Rohan Das",
    company: "Amazon",
    role: "Backend Developer",
    package: "24 LPA",
    story: "Learning about system architecture and database index tuning at Enginow was the key highlight that set me apart during my Amazon interview. The modules are extremely comprehensive.",
    studentImage: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face"
  }
];

export default function SuccessStoriesCarousel() {
  const [stories, setStories] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(0); // -1 for left, 1 for right
  const [isPaused, setIsPaused] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const loadStories = async () => {
      try {
        const data = await fetchSuccessStories();
        if (data && data.length > 0) {
          setStories(data);
        } else {
          setStories(MOCK_STORIES);
        }
      } catch (err) {
        console.error("Failed to load success stories in landing carousel, using fallback:", err);
        setStories(MOCK_STORIES);
      }
    };
    loadStories();
  }, []);

  // JS-based high precision progress bar loader
  useEffect(() => {
    if (stories.length === 0 || isPaused) return;

    const intervalTime = 30; // update progress every 30ms
    const totalDuration = 6000; // 6 seconds auto-play interval
    const steps = totalDuration / intervalTime;

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          handleNext();
          return 0;
        }
        return prev + (100 / steps);
      });
    }, intervalTime);

    return () => clearInterval(timer);
  }, [stories, isPaused, currentIndex]);

  const handleNext = () => {
    setDirection(1);
    setProgress(0);
    setCurrentIndex((prevIndex) => (prevIndex + 1) % stories.length);
  };

  const handlePrev = () => {
    setDirection(-1);
    setProgress(0);
    setCurrentIndex((prevIndex) => (prevIndex - 1 + stories.length) % stories.length);
  };

  if (stories.length === 0) return null;

  const currentStory = stories[currentIndex];

  // Advanced 3D Flip & Zoom Motion variants
  const slideVariants = {
    enter: (dir) => ({
      x: dir > 0 ? 80 : -80,
      rotateY: dir > 0 ? 15 : -15,
      opacity: 0,
      scale: 0.95
    }),
    center: {
      x: 0,
      rotateY: 0,
      opacity: 1,
      scale: 1,
      transition: {
        x: { type: 'spring', stiffness: 260, damping: 26 },
        rotateY: { type: 'spring', stiffness: 200, damping: 20 },
        opacity: { duration: 0.4 },
        scale: { duration: 0.4 }
      }
    },
    exit: (dir) => ({
      x: dir < 0 ? 80 : -80,
      rotateY: dir < 0 ? 15 : -15,
      opacity: 0,
      scale: 0.95,
      transition: {
        x: { type: 'spring', stiffness: 260, damping: 26 },
        rotateY: { type: 'spring', stiffness: 200, damping: 20 },
        opacity: { duration: 0.3 },
        scale: { duration: 0.3 }
      }
    })
  };

  return (
    <section 
      className="py-24 max-w-5xl mx-auto px-6 overflow-hidden select-none relative"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      
      {/* Decorative Ambient Radial Glow Backdrops */}
      <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-[350px] h-[350px] bg-indigo-500/10 dark:bg-emerald-500/5 rounded-full blur-[80px] pointer-events-none -z-10 animate-pulse" />
      <div className="absolute top-1/2 right-1/4 -translate-y-1/2 w-[350px] h-[350px] bg-purple-500/10 dark:bg-teal-500/5 rounded-full blur-[80px] pointer-events-none -z-10 animate-pulse delay-1000" />

      {/* Title */}
      <div className="text-center mb-16 relative z-10">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-100/50 dark:border-emerald-900/20 text-emerald-700 dark:text-emerald-400 text-xs font-sans font-bold tracking-wider shadow-sm">
          <Sparkles size={14} className="text-emerald-600 dark:text-emerald-400 animate-bounce" />
          <span>Proven Career Transformations</span>
        </div>
        <h2 className="text-3xl md:text-5xl font-black text-indigo-950 dark:text-emerald-50 mt-4 leading-tight">
          Succefromss Stories  <br className="sm:hidden" />
          <span className="bg-gradient-to-r from-indigo-600 via-indigo-550 to-purple-600 dark:from-emerald-400 dark:via-teal-400 dark:to-emerald-500 bg-clip-text text-transparent">Our Graduates</span>
        </h2>
      </div>

      <div className="relative flex items-center justify-center min-h-[380px] sm:min-h-[300px]">
        {/* Navigation Arrow Left */}
        <button 
          onClick={handlePrev}
          className="absolute left-0 sm:-left-4 z-20 w-12 h-12 bg-white/90 dark:bg-zinc-950/90 hover:bg-white dark:hover:bg-zinc-950 border border-indigo-50/50 dark:border-emerald-900/20 rounded-full flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-lg cursor-pointer hover:border-indigo-300 dark:hover:border-emerald-500"
        >
          <ChevronLeft className="text-indigo-950 dark:text-emerald-50" size={24} />
        </button>

        {/* Carousel Viewport */}
        <div className="w-full max-w-4xl relative px-4 [perspective:1000px]">
          <AnimatePresence initial={false} custom={direction} mode="wait">
            <motion.div
              key={currentIndex}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="w-full"
            >
              <GlassCard className="w-full bg-white/80 dark:bg-[#111612]/75 border border-white/70 dark:border-emerald-900/20 p-8 md:p-12 shadow-[0_20px_50px_rgba(99,102,241,0.05)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.4)] relative overflow-hidden rounded-[2.5rem]">
                
                {/* Large Background Quote Symbol for aesthetics */}
                <Quote className="absolute top-2 left-4 text-indigo-100/20 dark:text-emerald-900/10 w-32 h-32 pointer-events-none select-none" />

                <div className="flex flex-col md:flex-row items-center gap-8 relative z-10">
                  {/* Student Image with custom styled ring */}
                  <div className="shrink-0 relative">
                    <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500 to-purple-500 dark:from-emerald-500 dark:to-teal-500 rounded-[2rem] blur-[6px] opacity-40 group-hover:opacity-60 transition-opacity animate-pulse" />
                    {currentStory.studentImage ? (
                      <img 
                        src={currentStory.studentImage} 
                        alt={currentStory.studentName} 
                        className="w-24 h-24 md:w-28 md:h-28 rounded-[2rem] object-cover border border-white dark:border-emerald-900/30 shadow-md ring-4 ring-indigo-5/40 dark:ring-emerald-950/40 relative z-10"
                      />
                    ) : (
                      <div className="w-24 h-24 md:w-28 md:h-28 rounded-[2rem] bg-indigo-50 dark:bg-emerald-950/20 border border-indigo-100/40 dark:border-emerald-900/20 flex items-center justify-center text-indigo-600 dark:text-emerald-400 font-sans font-black text-3xl shadow-md ring-4 ring-indigo-5/40 dark:ring-emerald-950/40 relative z-10">
                        {currentStory.studentName?.charAt(0) || 'U'}
                      </div>
                    )}
                    <span className="absolute -bottom-1 -right-1 bg-emerald-500 text-white p-1 rounded-full shadow-lg border-2 border-white dark:border-zinc-950 z-20">
                      <CheckCircle size={14} fill="currentColor" className="text-emerald-500 bg-white rounded-full" />
                    </span>
                  </div>

                  {/* Testimonial & Career Metrics */}
                  <div className="flex-grow space-y-5 text-center md:text-left">
                    <p className="text-base md:text-lg font-sans font-semibold text-slate-600 dark:text-slate-200 italic leading-relaxed">
                      "{currentStory.story}"
                    </p>
                    
                    <div className="pt-5 border-t border-indigo-50/50 dark:border-emerald-900/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div>
                        <h4 className="text-lg font-black text-indigo-950 dark:text-emerald-50">{currentStory.studentName}</h4>
                        <p className="text-xs text-indigo-600 dark:text-emerald-400 font-extrabold uppercase tracking-wider mt-0.5">
                          {currentStory.role} at {currentStory.company}
                        </p>
                      </div>

                      <span className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100/60 dark:border-emerald-900/25 text-emerald-600 dark:text-emerald-400 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider w-fit mx-auto sm:mx-0 flex items-center gap-1.5 shadow-sm">
                        <Award size={14} /> Placed: {currentStory.package}
                      </span>
                    </div>
                  </div>
                </div>



              </GlassCard>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Navigation Arrow Right */}
        <button 
          onClick={handleNext}
          className="absolute right-0 sm:-right-4 z-20 w-12 h-12 bg-white/90 dark:bg-zinc-950/90 hover:bg-white dark:hover:bg-zinc-950 border border-indigo-50/50 dark:border-emerald-900/20 rounded-full flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-lg cursor-pointer hover:border-indigo-300 dark:hover:border-emerald-500"
        >
          <ChevronRight className="text-indigo-950 dark:text-emerald-50" size={24} />
        </button>
      </div>

      {/* Dots Indicator */}
      <div className="flex justify-center gap-2.5 mt-8">
        {stories.map((_, idx) => (
          <button
            key={idx}
            onClick={() => {
              setDirection(idx > currentIndex ? 1 : -1);
              setProgress(0);
              setCurrentIndex(idx);
            }}
            className={`h-2 rounded-full transition-all duration-300 ${idx === currentIndex ? 'w-8 bg-indigo-600 dark:bg-emerald-500' : 'w-2 bg-indigo-200 dark:bg-emerald-950 hover:bg-indigo-300 dark:hover:bg-emerald-900'}`}
          />
        ))}
      </div>
    </section>
  );
}
