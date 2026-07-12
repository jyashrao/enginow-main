// src/pages/LandingPage.jsx
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import HeroIntro from '../components/sections/HeroIntro';
import Course from '../components/sections/Course';
import TrainingSection from '../components/sections/TrainingSection';
import InternshipBoard from '../components/sections/InternshipBoard';
import LearningRoadmap from '../components/sections/LearningRoadmap';
import { AnimatedStats } from '../components/stats/AnimatedStats';
import { DiagnosticQuiz } from '../components/quiz/DiagnosticQuiz';
import SuccessStoriesCarousel from '../components/sections/SuccessStoriesCarousel';
import GlassCard from '../components/ui/GlassCard';
import { ArrowRight } from 'lucide-react';

import { fetchCourses, fetchInternships } from '../services/api';
import { LandingBackground } from '../components/ui/LandingBackground';
import { motion, AnimatePresence } from 'framer-motion';
 
const LandingPage = () => {
  const navigate = useNavigate();

  const handleBrowseResources = () => {
    const token = localStorage.getItem('token');
    if (token) {
      navigate('/resources');
    } else {
      navigate(`/login?redirect=${encodeURIComponent('/resources')}`);
    }
  };

  const [courses, setCourses] = useState([
    { _id: '1', title: 'Data Structures & Algorithms', instructor: 'Rahul M.', duration: '40 Hrs', rating: 4.8, tag: 'Bestseller', category: 'DSA', image: '/thumbnail/DSA.png' },
    { _id: '2', title: 'Full Stack MERN Bootcamp', instructor: 'Priya K.', duration: '60 Hrs', rating: 4.9, tag: 'New', category: 'Web Development', image: '/thumbnail/Full_Stack.png' },
    { _id: '3', title: 'Operating Systems Mastery', instructor: 'Amit S.', duration: '25 Hrs', rating: 4.7, tag: null, category: 'Core Engineering', image: '/thumbnail/OS_Mastery.png' },
    { _id: '4', title: 'Gen AI with JS', instructor: 'Jeet B.', duration: '30 Hrs', rating: 4.8, tag: 'Bestseller', category: 'AI', image: '/thumbnail/GenAI_JS.png' },
    { _id: '5', title: 'MLOps Engineering', instructor: 'Rahul M.', duration: '40 Hrs', rating: 4.7, tag: null, category: 'AI', image: '/thumbnail/MLOps.png' },
    { _id: '6', title: 'System Design', instructor: 'Amit S.', duration: '35 Hrs', rating: 4.9, tag: 'New', category: 'Core Engineering', image: '/thumbnail/System_Design.png' },
    { _id: '7', title: 'DBMS & SQL Mastery', instructor: 'Priya K.', duration: '30 Hrs', rating: 4.6, tag: 'Bestseller', category: 'Web Development', image: '/thumbnail/Full_Stack.png' },
    { _id: '8', title: 'Python for Data Science', instructor: 'Rahul M.', duration: '45 Hrs', rating: 4.8, tag: null, category: 'Data Science', image: '/thumbnail/DSA.png' }
  ]);
  const [internships, setInternships] = useState([
    { _id: '1', title: 'Frontend Developer Intern', company: 'Enginow Tech', location: 'Remote', stipend: '₹10k - 15k / mo', type: 'Pre-Placement Offer', category: 'Web Development' },
    { _id: '2', title: 'AI & Data Science Intern', company: 'NextGen Solutions', location: 'Hybrid', stipend: '₹12k / mo', type: '2 Months', category: 'AI' },
    { _id: '3', title: 'Backend Engineering Intern', company: 'CloudScale', location: 'Remote', stipend: '₹15k / mo', type: '3 Months', category: 'Web Development' },
    { _id: '4', title: 'Full Stack Developer', company: 'Innovate Corp', location: 'Remote', stipend: '₹20k / mo', type: '6 Months', category: 'Web Development' },
    { _id: '5', title: 'Machine Learning Intern', company: 'DataMind', location: 'Hybrid', stipend: '₹18k / mo', type: '3 Months', category: 'AI' },
    { _id: '6', title: 'Software Engineer Intern', company: 'TechFlow', location: 'Remote', stipend: '₹12k / mo', type: '2 Months', category: 'DSA' }
  ]);
  const [loading, setLoading] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);
// 3. Fetch data on mount
useEffect(() => {
  const getData = async () => {
    try {
      const [coursesData, internshipsData] = await Promise.all([
        fetchCourses({ sort: 'bestseller', limit: 6 }),
        fetchInternships()
      ]);
      setCourses(coursesData);
      setInternships(internshipsData);
      } catch (err) {
        console.error("Landing Page fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    getData();
  }, []);
 
  return (
    <div className="relative min-h-screen selection:bg-accent-blue selection:text-white">
      
      <LandingBackground />
 
      {/* Main Foreground Content */}
      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar />

        <main className="flex-grow">
          <div className="pt-24">
            <HeroIntro />
          </div>
          
          <AnimatedStats />
          
          <Course dbCourses={courses} isLoading={loading} />

          <LearningRoadmap 
            showQuiz={showQuiz}
            onFindPathClick={() => setShowQuiz(!showQuiz)}
          />

          {/* Diagnostic Quiz Section with accordion toggle animation */}
          <AnimatePresence>
            {showQuiz && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="overflow-hidden"
              >
                <section className="py-20 bg-indigo-50/10 backdrop-blur-[2px] border-t border-b border-indigo-100/30" id="diagnostic-quiz">
                  <DiagnosticQuiz />
                </section>
              </motion.div>
            )}
          </AnimatePresence>
          
          <TrainingSection />
          <InternshipBoard dbInternships={internships} isLoading={loading} />
          
          <SuccessStoriesCarousel />

          {/* Free Resources Section */}
          <section className="py-20 px-6 max-w-7xl mx-auto text-center relative z-10">
            <GlassCard className="bg-white/60 dark:bg-[#111612]/60 border border-white/60 dark:border-emerald-900/20 p-8 md:p-16 rounded-[2.5rem] shadow-[0_12px_40px_rgba(0,0,0,0.03)] dark:shadow-[0_12px_40px_rgba(0,0,0,0.4)] relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8 max-w-5xl mx-auto text-left">
              <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 dark:bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
              <div className="max-w-lg space-y-4">
                <div className="inline-block bg-indigo-50 dark:bg-emerald-950/40 border border-indigo-100 dark:border-emerald-900/30 text-indigo-700 dark:text-emerald-400 font-bold px-4 py-1.5 rounded-full text-xs uppercase tracking-widest font-sans">
                  Free Learning Resources
                </div>
                <h2 className="text-3xl md:text-4xl font-black text-indigo-950 dark:text-emerald-50 leading-tight">
                  Accelerate your learning with free syllabus resources.
                </h2>
                <p className="text-slate-600 dark:text-slate-300 font-semibold text-sm">
                  Get instant access to cheat sheets, templates, question banks, and course guides curated by experts.
                </p>
              </div>
              <button 
                onClick={handleBrowseResources}
                className="shrink-0 px-8 py-4 bg-indigo-600 hover:bg-indigo-750 dark:bg-emerald-600 dark:hover:bg-emerald-700 text-white rounded-full font-bold shadow-lg transition-all flex items-center gap-3 cursor-pointer font-sans"
              >
                Browse Free Resources <ArrowRight size={18} />
              </button>
            </GlassCard>
          </section>
        </main>

        <Footer />
        
      </div>
    </div>
  );
};

export default LandingPage;