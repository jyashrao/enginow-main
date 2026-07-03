import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

function getNextBatchDate() {
  const now = new Date();
  // Batch is always the 1st of the upcoming month at 9:00 AM IST
  const next = new Date(now.getFullYear(), now.getMonth() + 1, 1, 9, 0, 0, 0);
  return next;
}

function getTimeLeft(target) {
  const diff = Math.max(0, target - Date.now());
  return {
    days:    Math.floor(diff / 86400000),
    hours:   Math.floor((diff % 86400000) / 3600000),
    minutes: Math.floor((diff % 3600000) / 60000),
    seconds: Math.floor((diff % 60000) / 1000),
  };
}

function pad(n) { return String(n).padStart(2, '0'); }

function FlipDigit({ value, label }) {
  const prev = useRef(value);

  useEffect(() => {
    prev.current = value;
  });

  const digits = pad(value).split('');

  return (
    <div className="flex flex-col items-center">
      <div className="flex gap-1.5 md:gap-2">
        {digits.map((d, i) => (
          <div key={i} className="w-12 h-14 md:w-16 md:h-20 bg-gray-50 border border-gray-100 rounded-xl flex items-center justify-center shadow-soft relative overflow-hidden">
            <AnimatePresence mode="popLayout">
              <motion.span
                key={`${label}-${i}-${d}`}
                className="font-mono text-2xl md:text-4xl font-extrabold text-text-main absolute"
                initial={{ y: '-100%', opacity: 0 }}
                animate={{ y: '0%',    opacity: 1 }}
                exit={   { y:  '100%', opacity: 0 }}
                transition={{ type: 'spring', damping: 22, stiffness: 260, duration: 0.25 }}
                layout
              >
                {d}
              </motion.span>
            </AnimatePresence>
          </div>
        ))}
      </div>
      <span className="text-[10px] md:text-xs font-black text-accent-blue uppercase tracking-wider mt-2.5">{label}</span>
    </div>
  );
}

export function BatchCountdown() {
  const target   = useRef(getNextBatchDate()).current;
  const [tl, setTl] = useState(() => getTimeLeft(target));

  useEffect(() => {
    const id = setInterval(() => setTl(getTimeLeft(target)), 1000);
    return () => clearInterval(id);
  }, [target]);

  const batchLabel = target.toLocaleDateString('en-IN', {
    day: 'numeric', month: 'long', year: 'numeric',
  });

  return (
    <section className="w-full max-w-5xl mx-auto py-16 px-4" id="batch-countdown">
      <motion.div
        className="bg-white/90 backdrop-blur-xl border border-gray-100 rounded-3xl p-8 md:p-12 shadow-soft hover:shadow-glow transition-all flex flex-col items-center text-center max-w-3xl mx-auto"
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ type: 'spring', damping: 22, stiffness: 220 }}
      >
        <span className="bg-accent-blue/10 text-accent-blue text-xs font-extrabold px-4 py-1.5 rounded-full uppercase tracking-wider mb-4">
          🚀 Next Batch
        </span>
        <h2 className="text-2xl md:text-4xl font-black text-text-main mb-2">Enrollment Closing Soon</h2>
        <p className="text-text-muted text-sm md:text-base font-medium mb-8">
          Batch starts <strong>{batchLabel}</strong> · Limited seats available
        </p>

        <div className="flex items-center gap-2 md:gap-4 justify-center">
          <FlipDigit value={tl.days}    label="Days"    />
          <span className="text-xl md:text-3xl font-extrabold text-text-muted mb-6">:</span>
          <FlipDigit value={tl.hours}   label="Hours"   />
          <span className="text-xl md:text-3xl font-extrabold text-text-muted mb-6">:</span>
          <FlipDigit value={tl.minutes} label="Minutes" />
          <span className="text-xl md:text-3xl font-extrabold text-text-muted mb-6">:</span>
          <FlipDigit value={tl.seconds} label="Seconds" />
        </div>

        <a href="/register" className="mt-8 px-8 py-3.5 bg-accent-blue text-white rounded-full font-bold hover:shadow-glow transition-all text-sm md:text-base flex items-center gap-2">
          Reserve Your Seat →
        </a>
      </motion.div>
    </section>
  );
}
