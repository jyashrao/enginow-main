import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import GlassCard from '../ui/GlassCard';
import { Terminal, CheckCircle, Code } from 'lucide-react';

const STEPS = [
  {
    id: 'goal',
    question: "What is your primary goal?",
    emoji: '🎯',
    options: [
      { value: 'job',      label: "Get a job in tech",      emoji: '💼' },
      { value: 'projects', label: "Build personal projects", emoji: '🛠️' },
      { value: 'skills',   label: "Improve my engineering skills",  emoji: '📈' },
      { value: 'explore',  label: "Explore learning paths",          emoji: '🔭' },
    ],
  },
  {
    id: 'experience',
    question: "What is your experience level?",
    emoji: '📊',
    options: [
      { value: 'beginner',     label: "Beginner — just starting out",     emoji: '🌱' },
      { value: 'intermediate', label: "Intermediate — some programming knowledge",   emoji: '⚡' },
      { value: 'advanced',     label: "Advanced — looking to level up",   emoji: '🚀' },
    ],
  },
  {
    id: 'time',
    question: 'How much time can you dedicate per day?',
    emoji: '⏱️',
    options: [
      { value: 'low',    label: "1–2 hours daily",  emoji: '🌙' },
      { value: 'medium', label: "3–4 hours daily",  emoji: '☀️' },
      { value: 'high',   label: "5+ hours daily",   emoji: '🔥' },
    ],
  },
  {
    id: 'area',
    question: 'Which specialization area excites you most?',
    emoji: '💡',
    options: [
      { value: 'frontend',    label: "Frontend & UI Engineering",     emoji: '🎨' },
      { value: 'backend',     label: "Backend & Systems Engineering",    emoji: '⚙️' },
      { value: 'datascience', label: "Data Science & Artificial Intelligence", emoji: '🧠' },
      { value: 'devops',      label: "DevOps & Cloud Infrastructure",    emoji: '☁️' },
    ],
  },
];

const ROADMAP_MATRIX = {
  frontend: {
    beginner:     { title: 'React for Beginners',     href: '/courses',  badge: 'Best Match' },
    intermediate: { title: 'Advanced React Patterns',  href: '/courses',   badge: 'Recommended' },
    advanced:     { title: 'Next.js 14 Full Stack',    href: '/courses', badge: 'Challenge yourself' },
  },
  backend: {
    beginner:     { title: 'Node.js & Express API',   href: '/courses',   badge: 'Best Match' },
    intermediate: { title: 'System Design Fundamentals', href: '/courses', badge: 'Recommended' },
    advanced:     { title: 'GraphQL API Development', href: '/courses',       badge: 'Deep Dive' },
  },
  datascience: {
    beginner:     { title: 'Python Crash Course',          href: '/courses',    badge: 'Start Here' },
    intermediate: { title: 'Data Science with Python',     href: '/courses', badge: 'Best Match' },
    advanced:     { title: 'Machine Learning with Python', href: '/courses',        badge: 'Deep Dive' },
  },
  devops: {
    beginner:     { title: 'DevOps with Docker & K8s',    href: '/courses', badge: 'Best Match' },
    intermediate: { title: 'System Design Fundamentals',  href: '/courses',     badge: 'Recommended' },
    advanced:     { title: 'AWS Cloud Practitioner',      href: '/courses',          badge: 'Level Up' },
  },
};

function getRecommendation(answers) {
  const area = answers.area || 'frontend';
  const exp  = answers.experience || 'beginner';
  return ROADMAP_MATRIX[area]?.[exp] ?? ROADMAP_MATRIX.frontend.beginner;
}

const slideVariants = {
  enter: (dir) => ({ x: dir > 0 ? 80 : -80, opacity: 0 }),
  center: { x: 0, opacity: 1, transition: { type: 'spring', damping: 24, stiffness: 260 } },
  exit:  (dir) => ({ x: dir > 0 ? -80 : 80, opacity: 0, transition: { duration: 0.18 } }),
};

const resultVariants = {
  initial: { opacity: 0, scale: 0.94, y: 20 },
  animate: { opacity: 1, scale: 1, y: 0, transition: { type: 'spring', damping: 20, stiffness: 240 } },
};

export function DiagnosticQuiz() {
  const [step,      setStep]      = useState(0);       // current step index
  const [answers,   setAnswers]   = useState({});      // { goal, experience, time, area }
  const [direction, setDirection] = useState(1);       // 1=forward -1=back
  const [done,      setDone]      = useState(false);

  const currentStep = STEPS[step];

  const choose = (value) => {
    const newAnswers = { ...answers, [currentStep.id]: value };
    setAnswers(newAnswers);
    setDirection(1);
    if (step < STEPS.length - 1) {
      setStep(s => s + 1);
    } else {
      setDone(true);
    }
  };

  const back = () => {
    if (step === 0) return;
    setDirection(-1);
    setStep(s => s - 1);
  };

  const restart = () => {
    setStep(0);
    setAnswers({});
    setDirection(1);
    setDone(false);
  };

  const recommendation = done ? getRecommendation(answers) : null;

  return (
    <div className="w-full max-w-2xl mx-auto py-8 px-4" id="diagnostic-quiz">
      <div className="text-center mb-8">
        <div className="inline-block bg-indigo-50 border border-indigo-100 text-indigo-700 font-bold px-3 py-1 rounded-full text-[10px] mb-3 uppercase tracking-wider font-sans">
          Learning Path Finder
        </div>
        <h2 className="text-3xl font-black text-indigo-950 flex items-center justify-center gap-2">
          🗺️ Find Your Learning Path
        </h2>
        <p className="text-slate-500 text-sm mt-1.5 font-semibold">Answer 4 quick questions — we'll map your perfect curriculum</p>
      </div>

      {!done && (
        <div className="flex gap-2 justify-center mb-8">
          {STEPS.map((_, i) => (
            <motion.span
              key={i}
              className={`h-2 rounded-full transition-all duration-300 ${i === step ? 'w-8 bg-indigo-600' : i < step ? 'w-2.5 bg-indigo-600/40' : 'w-2.5 bg-indigo-100'}`}
              layout
            />
          ))}
        </div>
      )}

      <div className="relative overflow-visible min-h-[380px] flex flex-col justify-center">
        <AnimatePresence custom={direction} mode="wait">
          {!done ? (
            <motion.div
              key={step}
              className="w-full"
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
            >
              <GlassCard hoverEffect={false} className="flex flex-col items-center text-center p-6 md:p-8 bg-white/85 border border-indigo-50/60 shadow-md rounded-[2.5rem]">
                
                {/* Header */}
                <div className="w-full flex items-center gap-1.5 text-slate-400 font-sans text-xs pb-3 border-b border-indigo-100/30 mb-6 justify-between">
                  <span className="flex items-center gap-1 text-indigo-600 font-bold">Question {step + 1} of {STEPS.length}</span>
                  <span className="text-xs text-slate-400 font-medium">Find Your Path</span>
                </div>

                <h3 className="text-xl font-bold font-sans text-indigo-950 mb-6 tracking-tight">{currentStep.question}</h3>

                <div className="flex flex-col gap-3 w-full max-w-md">
                  {currentStep.options.map(opt => {
                    const isSelected = answers[currentStep.id] === opt.value;
                    return (
                      <motion.button
                        key={opt.value}
                        className={`w-full text-left px-5 py-3.5 rounded-xl border font-sans text-sm transition-all cursor-pointer flex items-center justify-between ${
                          isSelected 
                            ? 'border-indigo-600 border-2 bg-white text-indigo-600 font-bold shadow-sm' 
                            : 'border-slate-200 hover:border-indigo-400 bg-white text-slate-700 font-medium'
                        }`}
                        onClick={() => choose(opt.value)}
                        whileHover={{ scale: 1.01, x: 4 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <span className="flex items-center gap-2">
                          <span className="text-lg leading-none">{opt.emoji}</span>
                          <span>{opt.label}</span>
                        </span>
                        <span className={`text-indigo-600 transition-transform ${isSelected ? 'translate-x-1 font-bold' : ''}`}>→</span>
                      </motion.button>
                    );
                  })}
                </div>

                {step > 0 && (
                  <button className="mt-6 text-xs font-sans font-bold text-slate-500 hover:text-indigo-600 transition-colors flex items-center gap-1 cursor-pointer bg-transparent border-none" onClick={back}>
                    &lt;-- Go Back
                  </button>
                )}
              </GlassCard>
            </motion.div>
          ) : (
            <motion.div
              key="result"
              className="w-full"
              variants={resultVariants}
              initial="initial"
              animate="animate"
            >
              <GlassCard hoverEffect={true} className="text-center p-6 md:p-8 flex flex-col items-center bg-white/85 border border-indigo-50/60 shadow-xl rounded-[2.5rem]">
                <div className="text-4xl mb-4 animate-bounce">🗺️</div>
                <p className="text-indigo-600 font-sans text-sm mb-3 uppercase tracking-widest font-bold">Learning Path Recommendation</p>
                
                <div className="bg-indigo-50/35 border border-indigo-100/40 rounded-2xl p-6 w-full max-w-md mb-6 flex flex-col items-center shadow-inner">
                  <span className="bg-indigo-600 text-white text-[10px] font-sans font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-3">
                    {recommendation.badge}
                  </span>
                  
                  <h3 className="text-xl md:text-2xl font-sans font-black text-indigo-950 mb-5 leading-tight text-center">
                    {recommendation.title}
                  </h3>
                  
                  <div className="flex flex-wrap gap-2 justify-center mb-6">
                    {Object.entries(answers).map(([k, v]) => (
                      <span key={k} className="text-[10px] font-sans font-semibold bg-white text-indigo-900 border border-indigo-100 px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm">
                        {STEPS.find(s => s.id === k)?.emoji} {STEPS.find(s => s.id === k)?.options.find(o => o.value === v)?.label.split('—')[0].split('(')[0].trim()}
                      </span>
                    ))}
                  </div>
                  
                  <a href={recommendation.href} className="px-6 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full font-bold shadow-md hover:scale-105 transition-all text-sm">
                    Start Learning Now →
                  </a>
                </div>
                
                <button className="text-xs font-sans font-bold text-slate-500 hover:text-indigo-600 cursor-pointer bg-transparent border-none" onClick={restart}>
                  Retake Quiz
                </button>
              </GlassCard>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
