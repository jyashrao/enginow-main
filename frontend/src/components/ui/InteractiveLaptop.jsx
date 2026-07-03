import React from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Settings } from 'lucide-react';

const InteractiveLaptop = () => {
  // Track the global window scroll progress
  const { scrollYProgress } = useScroll();

  // Screen lid rotation: starts 10% open (-10deg) and opens fully to slightly past vertical (-95deg)
  const rotateX = useTransform(scrollYProgress, [0, 0.35], [-10, -95]);
  
  // Screen display wake-up glow and logo scaling
  const screenOpacity = useTransform(scrollYProgress, [0, 0.3], [0.35, 1]);
  const logoScale = useTransform(scrollYProgress, [0, 0.35], [0.85, 1]);

  return (
    <div 
      className="fixed top-[20vh] left-[20vw] w-[60vw] h-[60vh] flex justify-center items-center pointer-events-none select-none z-0 overflow-visible"
    >
      {/* 3D Viewport container */}
      <div 
        className="w-full h-full flex justify-center items-center relative"
        style={{ perspective: '1600px' }}
      >
        
        {/* Shadow underneath the laptop base */}
        <motion.div 
          className="absolute w-[80%] h-[30px] bg-black/35 rounded-full blur-2xl translate-y-[20%] pointer-events-none"
          style={{
            scaleX: useTransform(scrollYProgress, [0, 0.35], [0.95, 1.05]),
            opacity: useTransform(scrollYProgress, [0, 0.35], [0.7, 0.9])
          }}
        />

        {/* Laptop Container (Tilted to view keyboard & trackpad) */}
        <div 
          className="w-[85%] max-w-[650px] aspect-[16/10] relative"
          style={{
            transform: 'rotateX(58deg) rotateY(0deg) rotateZ(0deg)',
            transformStyle: 'preserve-3d',
          }}
        >
          
          {/* ==========================================
              1. LAPTOP BASE (Keyboard & Trackpad plate)
              ========================================== */}
          
          {/* Top cover of the base */}
          <div 
            className="absolute inset-0 rounded-b-2xl border-t border-white/50 bg-gradient-to-b from-[#e2e8f0] via-[#cbd5e1] to-[#94a3b8] shadow-[inset_0_2px_4px_rgba(255,255,255,0.7),inset_0_-4px_10px_rgba(0,0,0,0.15)] flex flex-col justify-between p-[3%]"
            style={{ 
              transform: 'translateZ(0px)', 
              transformStyle: 'preserve-3d' 
            }}
          >
            {/* Keyboard Area - Sleek indented tray */}
            <div className="w-[94%] mx-auto h-[48%] mt-[2%] rounded bg-[#0f172a] shadow-[inset_0_4px_12px_rgba(0,0,0,0.8),0_1px_1px_rgba(255,255,255,0.4)] p-[1.5%] grid grid-cols-14 gap-0.5 relative">
              {/* Backlight glow */}
              <div className="absolute inset-0 bg-indigo-500/5 rounded blur-md pointer-events-none" />
              
              {/* Keyboard keys mockup layout */}
              {Array.from({ length: 70 }).map((_, idx) => (
                <div 
                  key={idx} 
                  className={`bg-[#1e293b] rounded-[1px] border-b border-[#0f172a] shadow-[0_1px_0_rgba(255,255,255,0.08)] ${
                    idx === 0 || idx === 13 ? 'col-span-2' : 
                    idx === 14 ? 'col-span-2' : 
                    idx === 28 ? 'col-span-2' : 
                    idx === 41 ? 'col-span-2' : 
                    idx === 59 ? 'col-span-6 bg-[#334155]' : // Spacebar
                    'col-span-1'
                  }`}
                />
              ))}
            </div>

            {/* Trackpad Area */}
            <div className="w-[28%] h-[24%] mx-auto mb-[2%] rounded-lg bg-gradient-to-b from-[#cbd5e1] to-[#cbd5e1]/40 border border-slate-400/40 shadow-[inset_0_1px_3px_rgba(0,0,0,0.15)] relative">
              <div className="absolute top-0 inset-x-0 h-px bg-white/40" />
            </div>
            
            {/* Front Lip Notches */}
            <div className="absolute -bottom-px left-1/2 -translate-x-1/2 w-[15%] h-[4%] bg-[#475569] rounded-t-sm" />
          </div>

          {/* Depth sides of the base (thickness of aluminum body) */}
          <div 
            className="absolute left-0 right-0 h-2 bg-[#94a3b8]" 
            style={{ 
              transform: 'rotateX(-90deg) translateZ(100%)',
              transformOrigin: 'bottom',
              height: '6px'
            }}
          />
          <div 
            className="absolute top-0 bottom-0 w-2 bg-[#cbd5e1]" 
            style={{ 
              transform: 'rotateY(90deg) translateZ(100%)',
              transformOrigin: 'right',
              width: '6px'
            }}
          />
          <div 
            className="absolute top-0 bottom-0 w-2 bg-[#94a3b8]" 
            style={{ 
              transform: 'rotateY(-90deg) translateZ(0px)',
              transformOrigin: 'left',
              width: '6px'
            }}
          />
          
          {/* Bottom panel of the laptop base */}
          <div 
            className="absolute inset-0 rounded-b-2xl bg-[#64748b] shadow-2xl" 
            style={{ transform: 'translateZ(-6px)' }}
          />


          {/* ==========================================
              2. LAPTOP LID / SCREEN (Rotates on hinge)
              ========================================== */}
          
          <motion.div 
            className="absolute inset-0 origin-bottom flex flex-col justify-end bg-[#0f172a] rounded-t-2xl border-2 border-[#334155] shadow-inner"
            style={{ 
              rotateX: rotateX,
              transformStyle: 'preserve-3d',
              height: '98.5%', // Slightly shorter than base for visual accuracy
              bottom: '100%', // Anchor to the hinge line
              top: 'auto'
            }}
          >
            {/* Bezel boundary */}
            <div className="absolute inset-0 border border-black/40 rounded-t-2xl pointer-events-none" />

            {/* Webcam Lens */}
            <div className="absolute top-[2.5%] left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-black rounded-full flex items-center justify-center border border-slate-700/60 z-20">
              <div className="w-0.5 h-0.5 bg-blue-500/40 rounded-full" />
            </div>

            {/* SCREEN GLASS DISPLAY */}
            <motion.div 
              className="w-[96%] h-[91%] mx-auto mb-[2.5%] rounded-lg bg-[#070b19] flex flex-col items-center justify-center relative overflow-hidden shadow-inner border border-slate-800"
              style={{ 
                opacity: screenOpacity,
                transform: 'translateZ(1px)' // prevents clipping
              }}
            >
              {/* Screen wallpaper gradient mesh */}
              <div className="absolute inset-0 bg-gradient-to-tr from-indigo-950/80 via-[#1e1b4b] to-purple-950/70 z-0" />
              <div className="absolute top-10 right-10 w-24 h-24 bg-violet-600/10 rounded-full blur-2xl z-0" />
              <div className="absolute bottom-10 left-10 w-32 h-32 bg-blue-600/10 rounded-full blur-2xl z-0" />

              {/* Code snippet background mockup */}
              <div className="absolute inset-x-4 top-4 opacity-5 font-mono text-[6px] text-indigo-200 select-none pointer-events-none text-left z-0 leading-normal">
                {`const enginow = new Platform({ courses: 'DSA & Dev', internships: true });`} <br />
                {`enginow.on('scroll', (lid) => { lid.open(); logo.glow(); });`} <br />
                {`console.log("Ready to build the future of engineering education");`}
              </div>

              {/* Screen Glass Reflection Layer */}
              <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-transparent pointer-events-none z-20" />

              {/* Enginow Logo/Content */}
              <motion.div 
                className="flex flex-col items-center gap-4 z-10"
                style={{ scale: logoScale }}
              >
                {/* Glowing Icon Wrapper */}
                <div className="relative">
                  <div className="absolute inset-0 bg-indigo-500/20 rounded-full blur-xl animate-pulse" />
                  <motion.div 
                    className="w-14 h-14 md:w-16 md:h-16 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center text-indigo-400 shadow-glow relative z-10 backdrop-blur-md"
                    animate={{ rotate: 360 }} 
                    transition={{ repeat: Infinity, duration: 15, ease: "linear" }}
                  >
                    <Settings size={32} />
                  </motion.div>
                </div>
                
                {/* Brand Text */}
                <div className="text-center">
                  <h2 className="text-2xl md:text-3xl font-black tracking-tight text-white drop-shadow-[0_2px_8px_rgba(99,102,241,0.5)]">
                    Enginow
                  </h2>
                  <p className="text-[8px] md:text-[9px] uppercase tracking-[0.25em] font-extrabold text-indigo-300 mt-1 opacity-80">
                    Concept to Internship
                  </p>
                </div>
              </motion.div>

              {/* Screen bottom brand label */}
              <div className="absolute bottom-1 left-1/2 -translate-x-1/2 text-[6px] font-black text-slate-500 tracking-wider">
                ENGINOW
              </div>

            </motion.div>

            {/* Backside of the lid */}
            <div 
              className="absolute inset-0 bg-gradient-to-b from-[#cbd5e1] via-[#94a3b8] to-[#64748b] rounded-t-2xl shadow-2xl"
              style={{ transform: 'translateZ(-2px)' }}
            />

          </motion.div>

        </div>
      </div>
    </div>
  );
};

export default InteractiveLaptop;
