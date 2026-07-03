import React, { useRef, useEffect, useState } from 'react';
import { motion, useInView, useSpring, useTransform, useMotionValue } from 'framer-motion';
import GlassCard from '../ui/GlassCard';
import { fetchStudentCount } from '../../services/api';

const STATS = [
  { value: 52000, suffix: '+', label: '👨‍🎓 Active Students', status: 'COMMUNITY', desc: 'Thriving learner community' },
  { value: 120,   suffix: '+', label: '📚 Expert Courses',  status: 'CURRICULUM', desc: 'High-quality expert-led courses' },
  { value: 95,    suffix: '%', label: '🏆 Completion Rate', status: 'CAREER', desc: 'Achieved learning objectives' },
  { value: 4.8,   suffix: '',  label: '⭐ Average Rating',  status: 'QUALITY', desc: 'Highly rated student reviews', decimals: 1 },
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
    const getCount = async () => {
      try {
        const data = await fetchStudentCount();
        setStats(prev => prev.map(s => {
          if (s.label === '👨‍🎓 Active Students') {
            return { ...s, value: data.count };
          }
          return s;
        }));
      } catch (err) {
        console.error("Error fetching live student count:", err);
      }
    };
    getCount();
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
            <GlassCard hoverEffect={true} className="flex flex-col items-start p-6 text-left border border-indigo-50/50 relative overflow-hidden group bg-slate-900/5 hover:bg-white transition-all">
              
              {/* Status Indicator */}
              <div className="flex items-center justify-between w-full mb-3">
                <span className="text-[9px] font-sans font-bold tracking-widest text-indigo-700 bg-indigo-50 border border-indigo-100/50 px-2 py-0.5 rounded">
                  {stat.status}
                </span>
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-pulse" />
              </div>

              {/* Number */}
              <span className="text-3xl md:text-4xl font-sans font-black text-indigo-950 my-1 tracking-tight">
                {inView
                  ? <AnimatedNumber target={stat.value} prefix={stat.prefix} suffix={stat.suffix} decimals={stat.decimals ?? 0} />
                  : `${stat.prefix}0${stat.suffix}`}
              </span>

              {/* Label */}
              <span className="text-xs font-bold text-slate-800 tracking-wide uppercase mt-1">{stat.label}</span>
              
              {/* Details */}
              <span className="text-[10px] font-sans text-slate-400 font-semibold mt-2 pt-2 border-t border-indigo-50/40 w-full block">
                {stat.desc}
              </span>
            </GlassCard>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

