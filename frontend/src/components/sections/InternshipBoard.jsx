import React, { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import GlassCard from '../ui/GlassCard';
import PillButton from '../ui/PillButton';
import { Briefcase, MapPin, ExternalLink, ArrowRight, DollarSign, Terminal, Database, Server } from 'lucide-react';
import { ListSkeleton } from '../ui/Skeleton';
import { motion, useInView } from 'framer-motion';

const InternshipBoard = ({ dbInternships, isLoading }) => {
  const internships = dbInternships || [];
  const containerRef = useRef(null);
  const inView = useInView(containerRef, { once: true, margin: '-80px' });
  const token = localStorage.getItem('token');
  const navigate = useNavigate();

  const handleApply = (jobId) => {
    if (token) {
      navigate(`/careers?id=${jobId}`);
    } else {
      navigate(`/login?redirect=${encodeURIComponent(`/careers?id=${jobId}`)}`);
    }
  };

  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.08,
      }
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { type: 'spring', damping: 22, stiffness: 150 }
    }
  };

  return (
    <section id="internships" className="py-24 px-6 max-w-7xl mx-auto" ref={containerRef}>
      <div className="text-center mb-16">
        <div className="inline-block bg-indigo-50 border border-indigo-100 text-indigo-700 font-bold px-4 py-1.5 rounded-full text-xs mb-4 uppercase tracking-widest font-mono">
          Placement DB
        </div>
        <h2 className="text-4xl md:text-5xl font-black mb-4 text-indigo-950">Active Placement Database</h2>
        <p className="text-slate-600 text-lg max-w-2xl mx-auto font-medium">
          Query and execute placement options. Access verified engineering roles matching your sandbox trajectory.
        </p>
      </div>

      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate={inView ? "visible" : "hidden"}
        className="flex flex-col gap-5"
      >
        {isLoading ? (
          <ListSkeleton />
        ) : internships.length > 0 ? (
          internships.map((job) => (
            <motion.div key={job.id || job._id} variants={cardVariants}>
              <GlassCard 
                hoverEffect={true} 
                className="flex flex-col md:flex-row items-start md:items-center justify-between p-6 md:p-8 hover:bg-white dark:hover:bg-[#111612] transition-colors group bg-white/70 dark:bg-[#111612]/70 border border-indigo-50/50 dark:border-emerald-900/20 shadow-[0_8px_30px_rgba(0,0,0,0.01)]"
              >
                
                {/* Details Section */}
                <div className="flex items-start gap-5 mb-4 md:mb-0">
                  <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-800 text-indigo-400 dark:text-emerald-400 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform duration-300">
                    <Database size={22} />
                  </div>
                  <div className="font-sans text-left">
                    <span className="text-[10px] text-slate-400 font-black uppercase tracking-wider block mb-1">
                      $ SELECT * FROM positions WHERE company = '{job.company}'
                    </span>
                    
                    <h3 className="text-lg md:text-xl font-bold text-indigo-950 dark:text-emerald-50 group-hover:text-indigo-600 dark:group-hover:text-emerald-450 transition-colors duration-200 leading-tight">
                      {job.role || job.title}
                    </h3>
                    
                    <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-slate-500 mt-3">
                      <span className="flex items-center gap-1"><MapPin size={14} className="text-indigo-500 dark:text-emerald-500" /> {job.location}</span>
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-200 dark:bg-emerald-950" />
                      <span className="px-2 py-0.5 bg-indigo-50 dark:bg-emerald-950/40 text-indigo-700 dark:text-emerald-400 rounded-md font-bold text-[9px] uppercase tracking-wider border border-transparent dark:border-emerald-900/20">{job.type}</span>
                    </div>
                  </div>
                </div>

                {/* Apply/Stipend Section */}
                <div className="flex flex-col md:items-end w-full md:w-auto mt-4 md:mt-0 pt-4 md:pt-0 border-t border-indigo-50/50 dark:border-emerald-900/20 md:border-none font-sans">
                  <div className="flex items-center gap-1.5 text-xs font-black text-indigo-950 dark:text-emerald-50 mb-3 md:mb-2 bg-indigo-50/40 dark:bg-emerald-950/20 border border-indigo-100/20 dark:border-emerald-900/20 px-3 py-1.5 rounded-xl w-fit">
                    <Server size={12} className="text-indigo-600 dark:text-emerald-500" />
                    <span>STIPEND="{job.stipend}"</span>
                  </div>
                  
                  <PillButton 
                    onClick={() => handleApply(job._id || job.id)}
                    variant="outline" 
                    className="w-full md:w-auto justify-center group-hover:bg-indigo-600 dark:group-hover:bg-emerald-600 group-hover:text-white group-hover:border-transparent hover:!bg-indigo-700 dark:hover:!bg-emerald-700 hover:!text-white hover:!border-transparent text-indigo-950 dark:text-emerald-550 dark:border-zinc-800/80 font-bold border border-indigo-100/50 dark:border-zinc-800 bg-white dark:bg-zinc-900/30"
                  >
                    Submit Application <ExternalLink size={16} />
                  </PillButton>
                </div>

              </GlassCard>
            </motion.div>
          ))
        ) : (
          <div className="py-16 text-center bg-white/50 border border-indigo-50/50 rounded-[2rem] font-sans">
            <Briefcase className="text-indigo-600 mx-auto mb-3 opacity-60" size={36} />
            <p className="text-slate-500 font-bold text-sm">No active placement opportunities found in sandbox database.</p>
          </div>
        )}
      </motion.div>
    </section>
  );
};

export default InternshipBoard;