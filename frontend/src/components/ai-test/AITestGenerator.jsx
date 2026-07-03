import React, { useReducer, useCallback, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { z } from 'zod';
import GlassCard from '../ui/GlassCard';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// ── Zod schema (client-side validation of API response) ──────────────────────
const QuestionSchema = z.object({
  question:    z.string().min(5),
  options:     z.array(z.string()).length(4),
  answer:      z.number().int().min(0).max(3),
  explanation: z.string(),
  difficulty:  z.enum(['easy', 'medium', 'hard']),
  topic:       z.string(),
});

// ── Adaptive state machine ────────────────────────────────────────────────────
const INITIAL = {
  difficulty:      'medium',   // 'easy' | 'medium' | 'hard'
  score:           0,
  total:           0,
  streak:          0,
  phase:           'idle',     // 'idle' | 'loading' | 'question' | 'feedback' | 'done'
  currentQuestion: null,
  lastResult:      null,       // 'correct' | 'wrong'
  selectedOption:  null,
  usedQuestions:   [],
  error:           null,
};

function nextDifficulty(current, correct, streak) {
  if (correct && streak >= 2) {
    return current === 'easy' ? 'medium' : 'hard';
  }
  if (!correct) {
    return current === 'hard' ? 'medium' : 'easy';
  }
  return current;
}

function reducer(state, action) {
  switch (action.type) {
    case 'START':
      return { ...INITIAL, phase: 'loading' };

    case 'LOADING':
      return { ...state, phase: 'loading', error: null };

    case 'QUESTION_LOADED':
      return {
        ...state,
        phase:           'question',
        currentQuestion: action.payload,
        selectedOption:  null,
        error:           null,
        usedQuestions:   [...state.usedQuestions, action.payload.question].slice(-5),
      };

    case 'ANSWER': {
      if (state.phase !== 'question' || state.selectedOption !== null) return state;
      const correct    = action.payload === state.currentQuestion.answer;
      const newStreak  = correct ? state.streak + 1 : 0;
      const newDiff    = nextDifficulty(state.difficulty, correct, newStreak);
      return {
        ...state,
        phase:           'feedback',
        score:           correct ? state.score + 1 : state.score,
        total:           state.total + 1,
        streak:          newStreak,
        difficulty:      newDiff,
        lastResult:      correct ? 'correct' : 'wrong',
        selectedOption:  action.payload,
      };
    }

    case 'NEXT':
      return { ...state, phase: 'loading', error: null };

    case 'DONE':
      return { ...state, phase: 'done' };

    case 'ERROR':
      return { ...state, phase: 'question', error: action.payload };

    case 'RESET':
      return { ...INITIAL };

    default:
      return state;
  }
}

// ── Constants ────────────────────────────────────────────────────────────────
const MAX_QUESTIONS = 7;
const DIFFICULTY_COLORS = { 
  easy: { bg: 'bg-emerald-50 border-emerald-100', text: 'text-emerald-700' }, 
  medium: { bg: 'bg-amber-50 border-amber-100', text: 'text-amber-700' }, 
  hard: { bg: 'bg-rose-50 border-rose-100', text: 'text-rose-700' } 
};
const DIFFICULTY_LABELS = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };

// ── Variants ─────────────────────────────────────────────────────────────────
const cardVariants = {
  initial: { opacity: 0, y: 16, scale: 0.97 },
  animate: { opacity: 1, y: 0,  scale: 1,    transition: { type: 'spring', damping: 22, stiffness: 260 } },
  exit:    { opacity: 0, y: -12, scale: 0.97, transition: { duration: 0.2 } },
};

function scoreMessage(score, total) {
  const pct = total ? score / total : 0;
  if (pct >= 0.85) return '🏆 Outstanding Mastery!';
  if (pct >= 0.65) return '🎯 Great Performance!';
  if (pct >= 0.45) return '📚 Keep Practising!';
  return '💪 Don\'t Give Up!';
}

export function AITestGenerator({ topic = 'programming' }) {
  const [state, dispatch] = useReducer(reducer, INITIAL);
  const abortRef          = useRef(null);

  // ── Fetch question ─────────────────────────────────────────────────────────
  const fetchQuestion = useCallback(async (difficulty, usedQuestions) => {
    if (abortRef.current) abortRef.current.abort();
    abortRef.current = new AbortController();

    try {
      const res = await fetch(`${API_URL}/ai-test/question`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ difficulty, topic, exclude: usedQuestions }),
        signal:  abortRef.current.signal,
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const parsed = QuestionSchema.safeParse(data.question);
      if (!parsed.success) throw new Error('Invalid question schema from API');
      dispatch({ type: 'QUESTION_LOADED', payload: parsed.data });
    } catch (err) {
      if (err.name === 'AbortError') return;
      dispatch({ type: 'ERROR', payload: err.message });
    }
  }, [topic]);

  // ── Attempt logger ─────────────────────────────────────────────────────────
  const logAttemptToDB = useCallback(async (questionObj, correctAns, isCorrect, sourceVal) => {
    try {
      await fetch(`${API_URL}/ai-test/attempt`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: 'anon-' + topic,
          topic: questionObj.topic,
          difficulty: questionObj.difficulty,
          correct: isCorrect,
          question: questionObj.question,
          source: sourceVal
        })
      });
    } catch (err) {
      // quiet fallback
    }
  }, [topic]);

  // ── Action helpers ─────────────────────────────────────────────────────────
  const start = () => {
    dispatch({ type: 'START' });
    fetchQuestion('medium', []);
  };

  const answer = (idx) => {
    dispatch({ type: 'ANSWER', payload: idx });
    const isCorrect = idx === state.currentQuestion.answer;
    logAttemptToDB(state.currentQuestion, state.currentQuestion.answer, isCorrect, 'ai');
  };

  const next = () => {
    if (state.total + 1 >= MAX_QUESTIONS) {
      dispatch({ type: 'DONE' });
      return;
    }
    dispatch({ type: 'NEXT' });
    fetchQuestion(state.difficulty, state.usedQuestions);
  };

  const reset = () => dispatch({ type: 'RESET' });

  // ── Render ─────────────────────────────────────────────────────────────────
  const { phase, score, total, streak, difficulty, currentQuestion, selectedOption, lastResult, error } = state;
  const progress = total / MAX_QUESTIONS;

  return (
    <div className="w-full max-w-3xl mx-auto py-8 px-4" id="ai-test">
      <div className="text-center mb-8">
        <div className="inline-block bg-indigo-50 border border-indigo-100 text-indigo-700 font-bold px-3 py-1 rounded-full text-[10px] mb-3 uppercase tracking-wider">
          AI Testing Portal
        </div>
        <h2 className="text-3xl font-black text-indigo-950 flex items-center justify-center gap-2">
          <span>🤖</span> AI Quiz Generator
        </h2>
        <p className="text-slate-500 text-sm mt-1.5 font-semibold">Adaptive difficulty · GPT-4o-mini powered</p>
      </div>

      {/* Progress bar */}
      {phase !== 'idle' && phase !== 'done' && (
        <div className="mb-6 bg-gradient-to-br from-indigo-50/20 to-purple-50/20 p-5 rounded-3xl border border-indigo-50/50 shadow-inner">
          <div className="w-full h-2 bg-indigo-100 rounded-full overflow-hidden mb-3">
            <motion.div
              className="h-full bg-gradient-to-r from-indigo-600 to-purple-600 rounded-full"
              animate={{ width: `${progress * 100}%` }}
              transition={{ type: 'spring', damping: 30 }}
            />
          </div>
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-indigo-950">Current Progress: {score}/{total}</span>
            <div className="flex items-center gap-2">
              <span
                className={`px-3 py-0.5 font-black uppercase rounded-full border ${DIFFICULTY_COLORS[difficulty].bg} ${DIFFICULTY_COLORS[difficulty].text}`}
              >
                {DIFFICULTY_LABELS[difficulty]}
              </span>
              {streak >= 2 && (
                <motion.span
                  className="text-orange-500 flex items-center gap-0.5 font-black uppercase tracking-wider"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 400 }}
                >
                  🔥 {streak} Streak
                </motion.span>
              )}
            </div>
          </div>
        </div>
      )}

      <AnimatePresence mode="wait">
        {/* ── Idle ── */}
        {phase === 'idle' && (
          <motion.div key="idle" variants={cardVariants} initial="initial" animate="animate" exit="exit">
            <GlassCard hoverEffect={true} className="text-center py-12 flex flex-col items-center bg-white/70 border border-indigo-50/50">
              <div className="text-5xl mb-4">🧠</div>
              <h3 className="text-xl font-bold text-indigo-950 mb-2">Test Your Knowledge</h3>
              <p className="text-slate-500 text-sm font-semibold max-w-md mb-6 leading-relaxed">
                Take a {MAX_QUESTIONS}-question dynamic quiz. The difficulty adjusts automatically based on your answers.
              </p>
              <motion.button
                className="px-8 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full font-bold shadow-[0_4px_15px_rgba(99,102,241,0.2)] cursor-pointer"
                onClick={start}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
              >
                Start Quiz
              </motion.button>
            </GlassCard>
          </motion.div>
        )}

        {/* ── Loading ── */}
        {phase === 'loading' && (
          <motion.div key="loading" variants={cardVariants} initial="initial" animate="animate" exit="exit">
            <GlassCard hoverEffect={false} className="text-center py-16 flex flex-col items-center justify-center bg-white/70 border border-indigo-50/50">
              <div className="flex gap-2 justify-center mb-4">
                {[0, 1, 2].map(i => (
                  <motion.span
                    key={i}
                    className="w-3.5 h-3.5 bg-indigo-600 rounded-full"
                    animate={{ y: [0, -10, 0] }}
                    transition={{ duration: 0.6, delay: i * 0.15, repeat: Infinity }}
                  />
                ))}
              </div>
              <p className="text-indigo-950 font-bold text-sm">Generating your AI question…</p>
            </GlassCard>
          </motion.div>
        )}

        {/* ── Question / Feedback ── */}
        {(phase === 'question' || phase === 'feedback') && currentQuestion && (
          <motion.div key={`q-${currentQuestion.question.slice(0,20)}`} variants={cardVariants} initial="initial" animate="animate" exit="exit">
            <GlassCard hoverEffect={false} className="flex flex-col bg-white/70 border border-indigo-50/50 p-6">
              <div className="flex justify-between items-center mb-4 pb-3 border-b border-indigo-50/40">
                <span className="text-xs font-bold text-indigo-700 bg-indigo-50 border border-indigo-100/50 px-3 py-1 rounded-full uppercase tracking-wider">{currentQuestion.topic}</span>
                <span className="text-xs font-bold text-slate-500">Question {total + 1} of {MAX_QUESTIONS}</span>
              </div>
              <p className="text-lg font-bold text-indigo-950 mb-6 leading-snug">{currentQuestion.question}</p>

              <div className="flex flex-col gap-3 mb-6">
                {currentQuestion.options.map((opt, idx) => {
                  let borderCls = 'border-indigo-100/50 hover:border-indigo-500 hover:bg-indigo-50/20';
                  let textCls = 'text-slate-700';
                  let bgCls = 'bg-white/60';

                  if (phase === 'feedback') {
                    if (idx === currentQuestion.answer) {
                      borderCls = 'border-emerald-500 bg-emerald-50/30';
                      textCls = 'text-emerald-900 font-bold';
                    } else if (idx === selectedOption) {
                      borderCls = 'border-rose-500 bg-rose-50/30';
                      textCls = 'text-rose-900 font-bold';
                    } else {
                      borderCls = 'border-indigo-50/30 opacity-60';
                    }
                  }

                  return (
                    <motion.button
                      key={idx}
                      className={`w-full text-left p-4 rounded-xl border transition-all flex items-center gap-3 cursor-pointer ${borderCls} ${textCls} ${bgCls}`}
                      onClick={() => phase === 'question' && answer(idx)}
                      disabled={phase === 'feedback'}
                      whileHover={phase === 'question' ? { x: 4 } : {}}
                      whileTap={phase === 'question' ? { scale: 0.98 } : {}}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.06 }}
                    >
                      <span className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${phase === 'feedback' && idx === currentQuestion.answer ? 'bg-emerald-500 text-white' : phase === 'feedback' && idx === selectedOption ? 'bg-rose-500 text-white' : 'bg-indigo-50 text-indigo-700 border border-indigo-100/30'}`}>
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="text-sm font-semibold">{opt}</span>
                    </motion.button>
                  );
                })}
              </div>

              {/* Explanation */}
              <AnimatePresence>
                {phase === 'feedback' && (
                  <motion.div
                    className={`p-4 rounded-2xl mb-6 flex gap-3 items-start border ${lastResult === 'correct' ? 'bg-emerald-50/40 border-emerald-200 text-emerald-800' : 'bg-rose-50/40 border-rose-200 text-rose-800'}`}
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <span className="text-xl shrink-0">{lastResult === 'correct' ? '✅' : '❌'}</span>
                    <div className="text-xs md:text-sm font-semibold leading-relaxed">
                      <strong className="block mb-1 font-bold">{lastResult === 'correct' ? 'Correct!' : 'Incorrect'}</strong>
                      {currentQuestion.explanation}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {error && <p className="text-rose-500 text-xs font-semibold mb-4">⚠️ {error}</p>}

              {phase === 'feedback' && (
                <motion.button
                  className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold hover:shadow-[0_4px_15px_rgba(99,102,241,0.2)] transition-all text-center flex items-center justify-center cursor-pointer"
                  onClick={next}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.35 }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {total >= MAX_QUESTIONS - 1 ? 'See Results' : 'Next Question →'}
                </motion.button>
              )}
            </GlassCard>
          </motion.div>
        )}

        {/* ── Done ── */}
        {phase === 'done' && (
          <motion.div key="done" variants={cardVariants} initial="initial" animate="animate" exit="exit">
            <GlassCard hoverEffect={true} className="text-center py-10 flex flex-col items-center bg-white/70 border border-indigo-50/50 shadow-xl">
              <motion.div
                className="w-24 h-24 rounded-full border-4 border-indigo-600/30 flex flex-col items-center justify-center mb-6 bg-indigo-50"
                initial={{ scale: 0, rotate: -30 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', damping: 14, stiffness: 200, delay: 0.1 }}
              >
                <span className="text-3xl font-black text-indigo-700">{score}</span>
                <span className="text-xs font-bold text-slate-500">/{total}</span>
              </motion.div>
              <h3 className="text-2xl font-black text-indigo-950 mb-2">{scoreMessage(score, total)}</h3>
              <p className="text-slate-500 text-sm font-semibold mb-8">
                You scored <strong>{score}</strong> out of <strong>{total}</strong> questions —{' '}
                <span className="text-indigo-600 font-extrabold">{Math.round((score / total) * 100)}%</span>
              </p>
              <div className="flex gap-4 w-full justify-center">
                <motion.button 
                  className="px-6 py-3.5 bg-indigo-600 text-white rounded-full font-bold hover:shadow-[0_4px_15px_rgba(99,102,241,0.2)] cursor-pointer" 
                  onClick={start} 
                  whileHover={{ scale: 1.04 }} 
                  whileTap={{ scale: 0.97 }}
                >
                  Try Again
                </motion.button>
                <motion.button 
                  className="px-6 py-3.5 border border-indigo-100 hover:border-indigo-300 text-slate-500 hover:text-indigo-950 rounded-full font-bold transition-all bg-white cursor-pointer" 
                  onClick={reset} 
                  whileHover={{ scale: 1.04 }} 
                  whileTap={{ scale: 0.97 }}
                >
                  Reset
                </motion.button>
              </div>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
