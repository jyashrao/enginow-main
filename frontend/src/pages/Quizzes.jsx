import React from 'react';
import StudentLayout from '../components/layout/StudentLayout';
import { DiagnosticQuiz } from '../components/quiz/DiagnosticQuiz';
import GlassCard from '../components/ui/GlassCard';
import { Award } from 'lucide-react';
import { Toaster } from 'react-hot-toast';

const Quizzes = () => {
  return (
    <StudentLayout>
      <Toaster position="top-right" />
      <div className="max-w-4xl mx-auto space-y-8 pb-12">
        <div>
          <h1 className="text-3xl font-black text-indigo-950 flex items-center gap-3">
            <Award className="text-indigo-600" size={32} />
            Diagnostic Learning Quiz
          </h1>
          <p className="text-slate-500 font-semibold mt-1">Determine your customized educational pathway milestones.</p>
        </div>

        <GlassCard className="bg-white/70 border-indigo-50/50 p-6 md:p-8 shadow-sm">
          <DiagnosticQuiz />
        </GlassCard>
      </div>
    </StudentLayout>
  );
};

export default Quizzes;
