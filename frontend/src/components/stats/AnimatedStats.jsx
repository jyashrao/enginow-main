import React, { useRef, useEffect, useState } from 'react';
import { motion, useInView, useSpring, useTransform, useMotionValue } from 'framer-motion';
import GlassCard from '../ui/GlassCard';
import { fetchLiveCounters } from '../../services/api';

const STATS = [
  { value: 0, suffix: '+', label: '👨‍🎓 Active Students', status: 'COMMUNITY', desc: 'Thriving learner community' },
  { value: 0,   suffix: '+', label: '📚 Expert Courses',  status: 'CURRICULUM', desc: 'High-quality expert-led courses' },
  { value: 0,    suffix: '+', label: '💼 Active Placements', status: 'CAREER', desc: 'Verified career opportunities' },
  { value: 0,   suffix: '',  label: '⭐ Average Rating',  status: 'QUALITY', desc: 'Highly rated student reviews', decimals: 1 },
];

function AnimatedNumber({ target, prefix = '', suffix = '', decimals = 0 }) {
  const motionVal = useMotionValue(0);
  const springVal = useSpring(motionVal, { damping: 28, stiffness: 80, mass: 1 });
  const displayed = useTransform(springVal, v => {
    const n = decimals > 0 ? v.toFixed(decimals) : Math.round(v).toLocaleString();
    return `${prefix}${n}${suffix}`;
  });

  const ref     = useRef(null);
  const inView  = useInView(ref, { once: true, margin: '-60px' });

  useEffect(() => {
    if (inView) motionVal.set(target);
  }, [inView, target, motionVal]);

  return (
    <span ref={ref}>
      <motion.span>{displayed}</motion.span>
    </span>
  );
}

export function AnimatedStats() {
  const containerRef = useRef(null);
  const inView       = useInView(containerRef, { once: true, margin: '-85px' });
  const [stats, setStats] = useState(STATS);

  useEffect(() => {
    const getCounters = async () => {
      try {
        const data = await fetchLiveCounters();
        setStats([
          { value: data.activeStudents, suffix: '+', label: '👨‍🎓 Active Students', status: 'COMMUNITY', desc: 'Thriving learner community' },
          { value: data.totalCourses,   suffix: '+', label: '📚 Expert Courses',  status: 'CURRICULUM', desc: 'High-quality expert-led courses' },
          { value: data.activeInternships, suffix: '+', label: '💼 Active Placements', status: 'CAREER', desc: 'Verified career opportunities' },
          { value: data.averageRating,   suffix: '',  label: '⭐ Average Rating',  status: 'QUALITY', desc: 'Highly rated student reviews', decimals: 1 }
        ]);
      } catch (err) {
        console.error("Error fetching live counters:", err);
      }
    };
    getCounters();
  }, []);

  return (
    <section className="w-full max-w-7xl mx-auto py-12 px-4" ref={containerRef}>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 30 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ type: 'spring', damping: 22, stiffness: 200, delay: i * 0.08 }}
          >
            <GlassCard hoverEffect={true} className="flex flex-col items-start p-6 text-left border border-indigo-50/50 dark:border-emerald-900/20 relative overflow-hidden group bg-slate-900/5 dark:bg-emerald-950/10 hover:bg-white dark:hover:bg-[#111612] transition-all">
              
              {/* Status Indicator */}
              <div className="flex items-center justify-between w-full mb-3">
                <span className="text-[9px] font-sans font-bold tracking-widest text-indigo-700 dark:text-emerald-400 bg-indigo-50 dark:bg-emerald-950/40 border border-indigo-100/50 dark:border-emerald-900/25 px-2 py-0.5 rounded">
                  {stat.status}
                </span>
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 dark:bg-emerald-500 animate-pulse" />
              </div>

              {/* Number */}
              <span className="text-3xl md:text-4xl font-sans font-black text-indigo-950 dark:text-emerald-50 my-1 tracking-tight">
                {inView
                  ? <AnimatedNumber target={stat.value} prefix={stat.prefix} suffix={stat.suffix} decimals={stat.decimals ?? 0} />
                  : `${stat.prefix}0${stat.suffix}`}
              </span>

              {/* Label */}
              <span className="text-xs font-bold text-slate-800 dark:text-emerald-100 tracking-wide uppercase mt-1">{stat.label}</span>
              
              {/* Details */}
              <span className="text-[10px] font-sans text-slate-400 dark:text-slate-450 font-semibold mt-2 pt-2 border-t border-indigo-50/40 dark:border-emerald-900/20 w-full block">
                {stat.desc}
              </span>
            </GlassCard>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
