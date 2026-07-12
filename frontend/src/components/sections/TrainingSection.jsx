import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import GlassCard from '../ui/GlassCard';
import PillButton from '../ui/PillButton';
import { Rocket, Clock, CheckCircle, ArrowRight, User } from 'lucide-react';
import { motion, useInView } from 'framer-motion';
import { fetchInternships, fetchTrainings } from '../../services/api';

const TrainingSection = () => {
  const [timeLeft, setTimeLeft] = useState({ days: 5, hours: 12, minutes: 30, seconds: 0 });
  const containerRef = useRef(null);
  const inView = useInView(containerRef, { once: true, margin: '-100px' });
  const [trainings, setTrainings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Simple countdown logic
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        let { days, hours, minutes, seconds } = prev;
        if (seconds > 0) seconds--;
        else {
          seconds = 59;
          if (minutes > 0) minutes--;
          else {
            minutes = 59;
            if (hours > 0) hours--;
            else {
              hours = 23;
              if (days > 0) days--;
            }
          }
        }
        return { days, hours, minutes, seconds };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Fetch dynamic trainings on mount
  useEffect(() => {
    const loadTrainings = async () => {
      try {
        const [internshipsData, trainingsData] = await Promise.all([
          fetchInternships().catch(() => []),
          fetchTrainings().catch(() => [])
        ]);

        const fromInternships = internshipsData
          .filter(i => i.type === 'Training' && i.isOpen)
          .map(i => ({
            _id: i._id,
            title: i.title,
            description: i.description || 'Professional training program to master engineering concepts.',
            duration: i.stipend || '8 Weeks',
            instructor: i.company || 'Enginow Academy',
            category: i.category,
            isCareerPosting: true
          }));

        const fromTrainings = trainingsData
          .filter(t => t.isOpen)
          .map(t => ({
            _id: t._id,
            title: t.title,
            description: t.description,
            duration: t.duration || '8 Weeks',
            instructor: typeof t.instructor === 'object' && t.instructor ? t.instructor.name : t.instructor || 'Lead Mentor',
            category: t.category,
            isCareerPosting: false
          }));

        setTrainings([...fromInternships, ...fromTrainings]);
      } catch (err) {
        console.error("Failed to load active trainings:", err);
      } finally {
        setIsLoading(false);
      }
    };
    loadTrainings();
  }, []);

  return (
    <section id="training" className="py-24 px-6 max-w-7xl mx-auto relative z-10" ref={containerRef}>
      <div className="flex flex-col lg:flex-row items-center gap-16">
        
        {/* Left Side: Text and Features */}
        <motion.div 
          initial={{ opacity: 0, x: -50 }}
          animate={inView ? { opacity: 1, x: 0 } : {}}
          transition={{ type: 'spring', damping: 20, stiffness: 80 }}
          className="flex-1 space-y-6 animate-in fade-in"
        >
          <div className="inline-block bg-indigo-50 border border-indigo-100 text-indigo-700 font-bold px-4 py-1.5 rounded-full text-xs uppercase tracking-widest font-mono select-none">
            Bootcamps
          </div>
          
          <h2 className="text-4xl md:text-5xl font-black leading-tight text-indigo-950">
            Job-Ready Bootcamps & <br/> Vocational Training.
          </h2>
          
          <p className="text-slate-600 text-lg leading-relaxed font-semibold">
            Go beyond standard lectures. Build production-grade codebases mimicking industrial sprint pipelines inside localized sandbox systems.
          </p>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8 select-none">
            <div className="flex items-center gap-3 font-bold text-indigo-950 text-sm">
              <CheckCircle className="text-indigo-600" size={18}/> 
              <span>Live Mentorship</span>
            </div>
            <div className="flex items-center gap-3 font-bold text-indigo-950 text-sm">
              <CheckCircle className="text-indigo-600" size={18}/> 
              <span>Industry Projects</span>
            </div>
            <div className="flex items-center gap-3 font-bold text-indigo-950 text-sm">
              <CheckCircle className="text-indigo-600" size={18}/> 
              <span>Career Guidance</span>
            </div>
            <div className="flex items-center gap-3 font-bold text-indigo-950 text-sm">
              <CheckCircle className="text-indigo-600" size={18}/> 
              <span>Certificate of Completion</span>
            </div>
          </div>
          
          <Link to="/careers">
            <PillButton variant="primary" className="px-8 py-4 shadow-lg cursor-pointer">
              Explore Training Programs <ArrowRight size={18} />
            </PillButton>
          </Link>
        </motion.div>

        {/* Right Side: Visual/Card Grid */}
        <motion.div 
          initial={{ opacity: 0, x: 50 }}
          animate={inView ? { opacity: 1, x: 0 } : {}}
          transition={{ type: 'spring', damping: 20, stiffness: 80, delay: 0.15 }}
          className="flex-1 w-full relative"
        >
          <div className="absolute inset-0 bg-gradient-to-tr from-indigo-300/20 to-purple-300/10 rounded-[2.5rem] blur-2xl transform -rotate-3 scale-105 pointer-events-none" />
          
          <div className="relative z-10 space-y-6 max-h-[550px] overflow-y-auto pr-1">
            {isLoading ? (
              <div className="h-64 bg-white/50 border border-indigo-50/40 animate-pulse rounded-[2.5rem]" />
            ) : trainings.length > 0 ? (
              trainings.map((t, idx) => (
                <GlassCard 
                  key={t._id} 
                  hoverEffect={true} 
                  className="border-indigo-50/50 dark:border-emerald-900/20 p-6 shadow-lg bg-white/85 dark:bg-[#111612]/75 backdrop-blur-xl rounded-[2rem]"
                >
                  <div className="flex justify-between items-start gap-4 mb-4 select-none">
                    <span className="bg-indigo-50 dark:bg-emerald-950/40 border border-indigo-100/50 dark:border-emerald-900/20 text-indigo-700 dark:text-emerald-450 text-[10px] font-sans font-bold px-2.5 py-0.5 rounded-full uppercase">
                      {t.category}
                    </span>
                    <span className="flex items-center gap-1 text-[10px] font-bold text-slate-500 dark:text-slate-400 font-mono">
                      <Clock size={12} /> {t.duration}
                    </span>
                  </div>

                  <h3 className="text-xl font-black mb-2 text-indigo-950 dark:text-emerald-50 leading-snug">{t.title}</h3>
                  <p className="text-slate-600 dark:text-slate-350 font-semibold mb-4 text-xs leading-relaxed line-clamp-2">
                    {t.description}
                  </p>

                  <div className="flex items-center justify-between border-t border-indigo-50/50 dark:border-emerald-900/20 pt-4 mt-2">
                    <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1.5 select-none">
                      <User size={12} className="text-indigo-600 dark:text-emerald-500" /> {t.instructor}
                    </span>
                    <Link to={`/careers?id=${t._id}`}>
                      <button className="flex items-center gap-1 px-4 py-2 bg-indigo-50 dark:bg-emerald-950/45 hover:bg-indigo-100 dark:hover:bg-emerald-900/30 text-indigo-650 dark:text-emerald-400 rounded-xl text-xs font-black transition-all cursor-pointer">
                        Learn More & Apply <ArrowRight size={12} />
                      </button>
                    </Link>
                  </div>
                </GlassCard>
              ))
            ) : (
              /* Fallback static demo card */
              <GlassCard hoverEffect={true} className="border-indigo-50/50 dark:border-emerald-900/20 p-8 shadow-2xl bg-white/80 dark:bg-[#111612]/75 backdrop-blur-xl rounded-[2.5rem]">
                <div className="w-16 h-16 bg-gradient-to-br from-indigo-600 to-purple-650 dark:from-emerald-650 dark:to-teal-650 rounded-2xl flex items-center justify-center text-white mb-6 shadow-glow">
                  <Rocket size={32} />
                </div>
                <h3 className="text-2xl font-black mb-2 text-indigo-950 dark:text-emerald-50">MERN Stack Mastery</h3>
                <p className="text-slate-600 dark:text-slate-350 font-semibold mb-6 text-sm">
                  Build a complete restaurant management system (like QuickSEAT) from frontend to backend over 8 weeks.
                </p>
                
                {/* Batch Urgency UI */}
                <div className="bg-indigo-50/40 dark:bg-emerald-950/20 border border-indigo-100/30 dark:border-emerald-900/20 rounded-2xl p-4 mb-6">
                   <div className="flex items-center gap-2 text-indigo-600 dark:text-emerald-450 font-bold text-xs uppercase tracking-widest mb-3 font-mono">
                      <Clock size={14} /> Next Batch Starts In:
                   </div>
                   <div className="flex gap-4">
                      <div className="flex flex-col">
                         <span className="text-2xl font-black text-indigo-950 dark:text-emerald-50">{timeLeft.days}d</span>
                         <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-black tracking-wider">Days</span>
                      </div>
                      <div className="text-2xl font-black text-slate-350 dark:text-slate-650">:</div>
                      <div className="flex flex-col">
                         <span className="text-2xl font-black text-indigo-950 dark:text-emerald-50">{timeLeft.hours}h</span>
                         <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-black tracking-wider">Hrs</span>
                      </div>
                      <div className="text-2xl font-black text-slate-350 dark:text-slate-650">:</div>
                      <div className="flex flex-col">
                         <span className="text-2xl font-black text-indigo-950 dark:text-emerald-50">{timeLeft.minutes}m</span>
                         <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-black tracking-wider">Min</span>
                      </div>
                      <div className="text-2xl font-black text-slate-350 dark:text-slate-650">:</div>
                      <div className="flex flex-col">
                         <span className="text-2xl font-black text-indigo-950 dark:text-emerald-50">{timeLeft.seconds}s</span>
                         <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-black tracking-wider">Sec</span>
                      </div>
                   </div>
                </div>

                <div className="w-full bg-slate-100 dark:bg-emerald-950/40 rounded-full h-2.5 mb-2 overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={inView ? { width: '85%' } : {}}
                    transition={{ duration: 1.5, ease: 'easeOut' }}
                    className="bg-indigo-600 dark:bg-emerald-500 h-full rounded-full" 
                  />
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 text-right font-bold">85% of seats filled</p>
              </GlassCard>
            )}
          </div>
        </motion.div>

      </div>
    </section>
  );
};

export default TrainingSection;
