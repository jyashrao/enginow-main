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
import { ArrowRight, X, MapPin, Info } from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchCourses, fetchInternships, fetchTrainings, fetchMyApplications, applyForInternship } from '../services/api';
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
    { _id: '1', title: 'Data Structures & Algorithms', instructor: 'Rahul M.', duration: '40 Hrs', rating: 4.8, tag: 'Bestseller', category: 'DSA', image: '/thumbnail/DSA.png', youtubeUrl: 'https://www.youtube.com/watch?v=V6mKVRU1evU' },
    { _id: '2', title: 'Full Stack MERN Bootcamp', instructor: 'Priya K.', duration: '60 Hrs', rating: 4.9, tag: 'New', category: 'Web Development', image: '/thumbnail/Full_Stack.png', youtubeUrl: 'https://www.youtube.com/watch?v=Ke90Tje7VS0' },
    { _id: '3', title: 'Operating Systems Mastery', instructor: 'Amit S.', duration: '25 Hrs', rating: 4.7, tag: null, category: 'Core Engineering', image: '/thumbnail/OS_Mastery.png', youtubeUrl: 'https://www.youtube.com/watch?v=14d0o_Zz11A' },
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

  // Apply logic states
  const [opportunities, setOpportunities] = useState([]);
  const [selectedRole, setSelectedRole] = useState(null);
  const [isApplying, setIsApplying] = useState(false);
  const [portfolioLink, setPortfolioLink] = useState('');
  const [appliedIds, setAppliedIds] = useState(new Set());
  const token = localStorage.getItem('token');

  // Load user applications on token change
  useEffect(() => {
    if (token) {
      fetchMyApplications(token)
        .then(apps => {
          const ids = new Set(apps.filter(app => app && app.appliedFor).map(app => app.appliedFor._id || app.appliedFor));
          setAppliedIds(ids);
        })
        .catch(err => console.error("Error fetching applications:", err));
    }
  }, [token]);

  // Fetch all courses, internships, and trainings to build opportunities list
  useEffect(() => {
    const getData = async () => {
      setLoading(true);
      try {
        const [coursesData, internshipsData, trainingsData] = await Promise.all([
          fetchCourses({ sort: 'bestseller', limit: 6 }).catch(() => []),
          fetchInternships().catch(() => []),
          fetchTrainings().catch(() => [])
        ]);

        if (coursesData?.length) setCourses(coursesData);
        if (internshipsData?.length) setInternships(internshipsData);

        // Format and combine for details drawer
        const fromInternships = internshipsData
          .filter(i => i.type === 'Training' && i.isOpen)
          .map(i => ({
            ...i,
            _id: i._id,
            title: i.title,
            description: i.description || 'Professional training program to master engineering concepts.',
            duration: i.stipend || '8 Weeks',
            instructor: i.company || 'Enginow Academy',
            company: i.company || 'Enginow Academy',
            location: i.location || 'Remote',
            stipend: i.stipend || '8 Weeks',
            type: i.type,
            category: i.category,
            isOpen: i.isOpen,
            isCareerPosting: true
          }));

        const fromTrainings = trainingsData
          .filter(t => t.isOpen)
          .map(t => ({
            ...t,
            _id: t._id,
            title: t.title,
            description: t.description,
            duration: t.duration || '8 Weeks',
            instructor: typeof t.instructor === 'object' && t.instructor ? t.instructor.name : t.instructor || 'Lead Mentor',
            company: 'Enginow Academy',
            location: 'Online',
            stipend: t.duration || '8 Weeks',
            type: 'Training Program',
            category: t.category,
            isOpen: t.isOpen,
            isCareerPosting: false,
            isTraining: true
          }));

        const regularInternships = internshipsData.map(i => ({
          ...i,
          isTraining: false,
          isCareerPosting: false
        }));

        const combined = [...regularInternships, ...fromInternships, ...fromTrainings];
        setOpportunities(combined);

        // Check query params if an ID is present (e.g. after login redirect)
        const queryParams = new URLSearchParams(window.location.search);
        const jobId = queryParams.get('id');
        if (jobId) {
          const found = combined.find(item => item._id === jobId);
          if (found) {
            setSelectedRole(found);
          }
        }
      } catch (err) {
        console.error("Landing Page fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    getData();
  }, []);

  const handleApply = (jobId) => {
    const found = opportunities.find(item => item._id === jobId);
    if (found) {
      setSelectedRole(found);
      setIsApplying(false);
    }
  };

  const handleApplyClick = () => {
    if (!token) {
      toast.error("Please login to apply for this opportunity.");
      setTimeout(() => navigate(`/login?redirect=${encodeURIComponent(`/?id=${selectedRole._id}`)}`), 1500);
      return;
    }
    setIsApplying(true);
  };

  const handleSubmitApplication = async (e) => {
    e.preventDefault();
    const toastId = toast.loading("Submitting application...");
    try {
      await applyForInternship(selectedRole._id, portfolioLink || '', token);
      toast.success("Application submitted successfully!", { id: toastId });
      
      setAppliedIds(prev => new Set([...prev, selectedRole._id]));
      setIsApplying(false);
      setPortfolioLink('');
      setSelectedRole(null);
    } catch (err) {
      toast.error(err.message || "Failed to submit application", { id: toastId });
    }
  };
 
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
          
          <TrainingSection onApply={handleApply} />
          <InternshipBoard dbInternships={internships} isLoading={loading} onApply={handleApply} />
          
          <SuccessStoriesCarousel />

          {/* Free Resources Section */}
          <section className="py-20 px-6 max-w-7xl mx-auto text-center relative z-10">
            <GlassCard className="bg-white/60 border border-white/60 p-8 md:p-16 rounded-[2.5rem] shadow-[0_12px_40px_rgba(0,0,0,0.03)] relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8 max-w-5xl mx-auto text-left">
              <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
              <div className="max-w-lg space-y-4">
                <div className="inline-block bg-indigo-50 border border-indigo-100 text-indigo-700 font-bold px-4 py-1.5 rounded-full text-xs uppercase tracking-widest font-sans">
                  Free Learning Resources
                </div>
                <h2 className="text-3xl md:text-4xl font-black text-indigo-950 leading-tight">
                  Accelerate your learning with free syllabus resources.
                </h2>
                <p className="text-slate-600 font-semibold text-sm">
                  Get instant access to cheat sheets, templates, question banks, and course guides curated by experts.
                </p>
              </div>
              <button 
                onClick={handleBrowseResources}
                className="shrink-0 px-8 py-4 bg-indigo-600 hover:bg-indigo-750 text-white rounded-full font-bold shadow-lg transition-all flex items-center gap-3 cursor-pointer font-sans"
              >
                Browse Free Resources <ArrowRight size={18} />
              </button>
            </GlassCard>
          </section>
        </main>

        <Footer />
        
      </div>

      {/* JD Overlay Drawer */}
      <AnimatePresence>
        {selectedRole && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setSelectedRole(null);
                setIsApplying(false);
                setPortfolioLink('');
              }}
              className="fixed inset-0 bg-indigo-950/20 backdrop-blur-md z-[80]"
            />

            {/* Slider Drawer */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 bottom-0 w-full sm:w-[500px] bg-white shadow-2xl border-l border-indigo-50/50 z-[90] flex flex-col justify-between overflow-hidden text-left"
            >
              {/* Header */}
              <div className="p-6 md:p-8 border-b border-indigo-50/50 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">{selectedRole.company}</span>
                  <h3 className="text-xl md:text-2xl font-black text-indigo-950 leading-tight mt-1">{selectedRole.title}</h3>
                </div>
                <button 
                  onClick={() => {
                    setSelectedRole(null);
                    setIsApplying(false);
                    setPortfolioLink('');
                  }} 
                  className="p-2 text-slate-400 hover:text-indigo-950 transition-colors cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Drawer Content */}
              <div className="flex-grow overflow-y-auto p-6 md:p-8 space-y-6">
                {!isApplying ? (
                  <>
                    {/* Metadata summary */}
                    <div className="grid grid-cols-2 gap-3 bg-indigo-50/30 border border-indigo-100/30 rounded-2xl p-4 text-xs font-semibold text-slate-500">
                      <span className="flex items-center gap-1.5">💰 {selectedRole.isTraining ? 'Duration' : 'Stipend/CTC'}: {selectedRole.stipend}</span>
                      <span className="flex items-center gap-1.5"><MapPin size={12}/> Location: {selectedRole.location}</span>
                      <span className="flex items-center gap-1.5">⏱️ Type: {selectedRole.isTraining ? 'Vocational Training' : selectedRole.type}</span>
                      <span className="flex items-center gap-1.5">🏷️ Category: {selectedRole.category}</span>
                    </div>

                    {/* Job description */}
                    <div className="space-y-2">
                      <h4 className="text-xs font-black text-indigo-950 uppercase tracking-wider">Description</h4>
                      <p className="text-xs md:text-sm text-slate-600 leading-relaxed font-medium">
                        {selectedRole.description || "We are looking for a dedicated engineer to join our team, contribute to core codebases, and participate in technical solution designs."}
                      </p>
                    </div>

                    {/* Requirements */}
                    {selectedRole.requirements && selectedRole.requirements.length > 0 && (
                      <div className="space-y-3">
                        <h4 className="text-xs font-black text-indigo-950 uppercase tracking-wider">Key Requirements</h4>
                        <ul className="space-y-2">
                          {selectedRole.requirements.map((req, idx) => (
                            <li key={idx} className="flex items-start gap-2 text-xs md:text-sm text-slate-600 font-medium">
                              <span className="w-1.5 h-1.5 bg-indigo-650 rounded-full mt-1.5 shrink-0" />
                              <span>{req}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </>
                ) : (
                  <form onSubmit={handleSubmitApplication} className="space-y-4">
                    <div className="bg-indigo-50/40 p-4 border border-indigo-100/30 rounded-2xl flex items-start gap-3">
                      <Info className="text-indigo-600 shrink-0 mt-0.5" size={16} />
                      <div className="text-[11px] text-slate-500 font-medium leading-relaxed">
                        To submit your application, please provide your **Portfolio or Resume link** (Google Drive, Github page, or hosted URL). Your submissions will immediately display on your personal student dashboard tracker.
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Portfolio / Resume Link</label>
                      <input 
                        type="url"
                        value={portfolioLink}
                        onChange={(e) => setPortfolioLink(e.target.value)}
                        placeholder="e.g. https://myportfolio.com or https://drive.google.com/... (Optional)"
                        className="w-full px-4 py-3 border border-indigo-100 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm font-semibold text-indigo-950"
                      />
                    </div>

                    <div className="flex gap-2">
                      <button 
                        type="submit"
                        className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-750 text-white rounded-xl text-xs font-bold uppercase tracking-wider shadow-md cursor-pointer text-center"
                      >
                        Submit Application
                      </button>
                      <button 
                        type="button"
                        onClick={() => setIsApplying(false)}
                        className="px-5 py-3 border border-indigo-100 hover:bg-indigo-50 text-slate-550 rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer"
                      >
                        Back
                      </button>
                    </div>
                  </form>
                )}
              </div>

              {/* Action Footer */}
              {!isApplying && (
                <div className="p-6 md:p-8 border-t border-indigo-50/50 bg-indigo-50/10 flex items-center justify-between gap-4 select-none">
                  {!selectedRole.isOpen ? (
                    <div className="w-full text-center py-3 bg-slate-100 text-slate-400 border border-slate-200 rounded-xl text-xs font-black uppercase tracking-widest">
                      Opportunity Expired
                    </div>
                  ) : appliedIds.has(selectedRole._id) ? (
                    <div className="w-full text-center py-3 bg-indigo-50 text-indigo-700 border border-indigo-150/40 rounded-xl text-xs font-black uppercase tracking-widest">
                      Already Applied
                    </div>
                  ) : (
                    <button
                      onClick={handleApplyClick}
                      className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold uppercase tracking-widest text-xs shadow-lg transition-all text-center cursor-pointer"
                    >
                      Apply Now
                    </button>
                  )}
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default LandingPage;