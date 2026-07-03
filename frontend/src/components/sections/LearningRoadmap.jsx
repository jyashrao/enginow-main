import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import GlassCard from '../ui/GlassCard';
import { ArrowRight, BookOpen, Code, Layers, Database, Globe, Rocket } from 'lucide-react';
import { motion, useInView } from 'framer-motion';

const steps = [
  { id: 1, title: 'Programming Basics', icon: <BookOpen className="text-blue-500" />, time: '2-4 Weeks', desc: 'Logic building, basic syntax, and algorithmic execution.' },
  { id: 2, title: 'Data Structures & Algorithms', icon: <Code className="text-purple-500" />, time: '6-8 Weeks', desc: 'Master complexity metrics, trees, graphs, and search strategies.' },
  { id: 3, title: 'Systems & Operating Systems', icon: <Layers className="text-orange-500" />, time: '3-4 Weeks', desc: 'Process lifecycle, memory management, and multi-threading.' },
  { id: 4, title: 'Database Systems', icon: <Database className="text-green-500" />, time: '2-3 Weeks', desc: 'Manage SQL queries, normalization, indexing, and transactions.' },
  { id: 5, title: 'Web Development Stack', icon: <Globe className="text-indigo-500" />, time: '8-10 Weeks', desc: 'Develop responsive frontends, backend APIs, and deployment.' },
  { id: 6, title: 'Career Prep & Projects', icon: <Rocket className="text-red-500" />, time: 'Continuous', desc: 'Build real-world projects, work on internships, and prepare for jobs.' },
];

const LearningRoadmap = ({ isDashboard = false, showQuiz = false, onFindPathClick = () => {} }) => {
  const containerRef = useRef(null);
  const inView = useInView(containerRef, { once: true, margin: '-100px' });

  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.1,
      }
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 30, scale: 0.95 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { type: 'spring', damping: 20, stiffness: 100 }
    }
  };

  return (
    <section className={`${isDashboard ? 'py-6 px-2' : 'py-24 px-6'} max-w-7xl mx-auto overflow-hidden`} ref={containerRef}>
      {!isDashboard ? (
        <div className="text-center mb-16">
          <div className="inline-block bg-indigo-50 border border-indigo-100 text-indigo-700 font-bold px-4 py-1.5 rounded-full text-xs mb-4 uppercase tracking-widest font-sans">
            Structured Learning Roadmap
          </div>
          <h2 className="text-4xl md:text-5xl font-black text-indigo-950 mb-4 font-sans">
            Master Engineering, <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">Step-by-Step.</span>
          </h2>
          <p className="text-slate-600 text-lg max-w-2xl mx-auto font-medium font-sans">
            Build your knowledge structure. Follow our structured roadmap built for career readiness.
          </p>
        </div>
      ) : (
        <div className="mb-8 font-sans">
          <h2 className="text-xl md:text-2xl font-bold text-indigo-950 mb-1">Make Your Roadmap</h2>
          <p className="text-slate-500 text-xs md:text-sm font-semibold">Follow your structured learning progress timeline.</p>
        </div>
      )}

      <div className="relative">
        
        {/* Pulsing Git Branch Line (Desktop) */}
        {!isDashboard && (
          <div className="hidden lg:block absolute top-[68px] left-[5%] right-[5%] h-1 z-0 overflow-visible">
            <svg className="w-full h-full overflow-visible" fill="none">
              <line 
                x1="0%" 
                y1="50%" 
                x2="100%" 
                y2="50%" 
                stroke="#e0e7ff" 
                strokeWidth="3" 
              />
              <motion.line 
                x1="0%" 
                y1="50%" 
                x2="100%" 
                y2="50%" 
                stroke="url(#pulse-gradient)" 
                strokeWidth="4"
                strokeDasharray="40 180"
                animate={{ strokeDashoffset: [-220, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
              />
              <defs>
                <linearGradient id="pulse-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#818cf8" stopOpacity="0" />
                  <stop offset="50%" stopColor="#4f46e5" stopOpacity="1" />
                  <stop offset="100%" stopColor="#c084fc" stopOpacity="0" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        )}

        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate={inView ? "visible" : "hidden"}
          className={`grid ${isDashboard ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-6'} gap-4 md:gap-6 relative z-10`}
        >
          {steps.map((step, index) => (
            <motion.div 
              key={step.id} 
              variants={cardVariants}
              className="group flex flex-col items-center"
            >
              <GlassCard 
                hoverEffect={true} 
                className={`w-full ${isDashboard ? 'p-3 md:p-6' : 'p-6'} flex flex-col items-center text-center bg-white/70 border border-indigo-50/50 min-h-[160px] md:min-h-[240px] justify-between`}
              >
                
                {/* Milestone Header */}
                <div className="w-full flex items-center justify-between font-sans text-[10px] text-indigo-500 font-bold pb-2 border-b border-indigo-50/50 mb-3 shrink-0 uppercase tracking-wider">
                  <span>Milestone</span>
                  <span>Phase {step.id}</span>
                </div>

                {/* Step Icon */}
                <div className="w-12 h-12 rounded-2xl bg-indigo-50/80 shadow-[0_4px_15px_rgba(99,102,241,0.05)] flex items-center justify-center mb-3 group-hover:scale-110 group-hover:bg-indigo-100 transition-all duration-300 relative shrink-0">
                  <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-indigo-600 text-white text-[9px] font-black flex items-center justify-center shadow-md border border-white">
                    {step.id}
                  </span>
                  {React.cloneElement(step.icon, { size: 22 })}
                </div>
                
                <div className="flex-grow flex flex-col justify-center font-sans">
                  <h3 className="text-sm font-bold text-indigo-950 mb-1 leading-tight line-clamp-2">
                    {step.title}
                  </h3>
                  <p className="text-[10px] font-extrabold text-indigo-600 uppercase tracking-wider mb-2">
                    {step.time}
                  </p>
                </div>
                
                {!isDashboard && <p className="text-[11px] text-slate-500 font-semibold line-clamp-2 mt-1">{step.desc}</p>}
                {isDashboard && <p className="text-[9px] text-slate-500 font-semibold line-clamp-1 hidden sm:block mt-1">{step.desc}</p>}
              </GlassCard>
              
              {!isDashboard && index < steps.length - 1 && (
                <div className="lg:hidden my-4 text-indigo-200">
                   <ArrowRight className="rotate-90 sm:hidden" />
                   <ArrowRight className="hidden sm:block lg:hidden" />
                </div>
              )}
            </motion.div>
          ))}
        </motion.div>
      </div>
      
      {!isDashboard && (
        <div className="mt-16 text-center">
          <button 
            onClick={onFindPathClick}
            className="px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full font-bold shadow-lg transition-all flex items-center gap-3 mx-auto cursor-pointer font-sans hover-interactive focus-ring-animate btn-glow"
          >
            🗺️ {showQuiz ? "Hide Diagnostic Quiz" : "Find Your Learning Path"}
            <motion.span
              animate={{ rotate: showQuiz ? 90 : 0 }}
              transition={{ duration: 0.3 }}
              className="inline-flex animate-[pulse_2s_infinite]"
            >
              <ArrowRight size={18} />
            </motion.span>
          </button>
        </div>
      )}
    </section>
  );
};

export default LearningRoadmap;