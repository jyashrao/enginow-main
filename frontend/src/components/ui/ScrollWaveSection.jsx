import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useSpring, useVelocity } from 'framer-motion';

export const ScrollWaveSection = ({ children, className = '' }) => {
  const ref = useRef(null);

  // Track global scroll velocity for the liquid skew effect
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  
  // Spring settings to smooth out the velocity changes
  const skewSpring = useSpring(scrollVelocity, {
    stiffness: 90,
    damping: 25,
    restDelta: 0.001
  });
  
  // Map scroll velocity to a skew angle (max +/- 3.5 degrees)
  const skewY = useTransform(skewSpring, [-2500, 2500], [-3.5, 3.5]);

  // Track individual section progress in viewport
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"]
  });

  // Parallax translation: slide sections slightly up relative to scroll speed
  const y = useTransform(scrollYProgress, [0, 1], [60, -60]);
  const ySpring = useSpring(y, { stiffness: 90, damping: 22 });

  // Fade out slightly when leaving the center viewport
  const opacity = useTransform(scrollYProgress, [0, 0.18, 0.82, 1], [0.5, 1, 1, 0.5]);
  const opacitySpring = useSpring(opacity, { stiffness: 90, damping: 22 });

  // Organic scale warp at the entry/exit edges
  const scale = useTransform(scrollYProgress, [0, 0.18, 0.82, 1], [0.96, 1, 1, 0.96]);
  const scaleSpring = useSpring(scale, { stiffness: 90, damping: 22 });

  return (
    <motion.div
      ref={ref}
      style={{
        skewY,
        y: ySpring,
        opacity: opacitySpring,
        scale: scaleSpring
      }}
      className={`will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
};
export default ScrollWaveSection;
