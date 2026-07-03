import React from 'react';
import StudentLayout from '../components/layout/StudentLayout';
import { AITestGenerator } from '../components/ai-test/AITestGenerator';
import GlassCard from '../components/ui/GlassCard';
import { BrainCircuit } from 'lucide-react';
import { Toaster } from 'react-hot-toast';

const Tests = () => {
  return (
    <StudentLayout>
      <Toaster position="top-right" />
      <div className="max-w-4xl mx-auto space-y-8 pb-12">
        <div>
          <h1 className="text-3xl font-black text-indigo-950 flex items-center gap-3">
            <BrainCircuit className="text-indigo-600 animate-pulse" size={32} />
            AI Adaptive Test Generator
          </h1>
          <p className="text-slate-500 font-semibold mt-1">Adaptive difficulty testing portal powered by GPT-4o-mini.</p>
        </div>

        <GlassCard className="bg-white/70 border-indigo-50/50 p-6 md:p-8 shadow-sm">
          <AITestGenerator topic="programming" />
        </GlassCard>
      </div>
    </StudentLayout>
  );
};

export default Tests;
