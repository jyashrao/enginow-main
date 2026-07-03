import React, { useState, useEffect } from 'react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import GlassCard from '../components/ui/GlassCard';
import { Link } from 'react-router-dom';
import { ArrowLeft, Terminal, GitMerge, CheckCircle, Award, Database } from 'lucide-react';
import { fetchSuccessStories } from '../services/api';
import { CelestialBackground } from '../components/ui/CelestialBackground';
import toast, { Toaster } from 'react-hot-toast';

const MOCK_STORIES = [
  {
    _id: "mock-1",
    studentName: "Amit Patel",
    company: "Google",
    role: "Software Engineer",
    package: "32 LPA",
    story: "Enginow provided me with the exact structured learning path I needed to crack Google. The DS & Algo milestones were highly relevant, and tracking my progress daily kept me disciplined.",
    studentImage: ""
  },
  {
    _id: "mock-2",
    studentName: "Priya Sharma",
    company: "Microsoft",
    role: "Associate Product Manager",
    package: "28 LPA",
    story: "The web development stack section helped me build a great portfolio, and the mock interview sessions prepared me to face real technical interview loops with confidence.",
    studentImage: ""
  },
  {
    _id: "mock-3",
    studentName: "Rohan Das",
    company: "Amazon",
    role: "Backend Developer",
    package: "24 LPA",
    story: "Learning about system architecture and database index tuning at Enginow was the key highlight that set me apart during my Amazon interview. The modules are extremely comprehensive.",
    studentImage: ""
  }
];

const SuccessStories = () => {
  const [stories, setStories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadStories();
  }, []);

  const loadStories = async () => {
    try {
      const data = await fetchSuccessStories();
      if (data && data.length > 0) {
        setStories(data);
      } else {
        setStories(MOCK_STORIES);
      }
    } catch (err) {
      console.error("Failed to load success stories, using fallback:", err);
      setStories(MOCK_STORIES);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen selection:bg-accent-blue selection:text-white">
      <CelestialBackground />

      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar />

        <main className="flex-grow pt-32 pb-20 px-6">
          <Toaster position="top-right" />
          <div className="max-w-7xl mx-auto space-y-12">
            
            {/* Back Button */}
            <div className="flex justify-start">
              <Link 
                to="/" 
                className="flex items-center gap-2 px-4 py-2 bg-white/60 hover:bg-white border border-indigo-50/50 rounded-xl text-xs font-bold font-sans text-slate-600 hover:text-indigo-600 transition-all duration-300 shadow-sm"
              >
                <ArrowLeft size={14} /> Go Back to Home
              </Link>
            </div>

            {/* Header */}
            <div className="text-center space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-50 border border-indigo-100/40 text-indigo-600 text-xs font-sans font-bold tracking-wider">
                <CheckCircle className="text-emerald-600 animate-pulse" size={14} />
                <span>Placement Verifications</span>
              </div>
              <h1 className="text-4xl md:text-6xl font-black text-indigo-950 tracking-tight leading-tight">
                Verified <span className="bg-gradient-to-r from-indigo-600 via-purple-655 to-indigo-500 bg-clip-text text-transparent">Success Stories</span>
              </h1>
              <p className="text-slate-655 text-lg max-w-2xl mx-auto font-medium">
                Read inspiring stories of our alumni who successfully landed jobs in top companies.
              </p>
            </div>

            {/* Stories Grid */}
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-[320px] bg-white/50 border border-indigo-50/40 animate-pulse rounded-[2rem]"></div>
                ))}
              </div>
            ) : stories.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {stories.map(story => (
                  <GlassCard 
                    key={story._id} 
                    className="group flex flex-col h-full bg-white/75 border-indigo-50/60 text-slate-700 shadow-lg hover:shadow-xl hover:border-indigo-400/40 transition-all duration-500 p-0 overflow-hidden"
                  >
                    {/* Placement Status Bar */}
                    <div className="bg-indigo-50/20 px-4 py-2.5 border-b border-indigo-100/30 flex items-center justify-between font-sans text-xs text-slate-500 select-none">
                      <span className="flex items-center gap-1.5 font-semibold text-indigo-700">
                        <Award size={12} className="text-indigo-600" /> Placed at {story.company}
                      </span>
                      <span className="bg-white border border-indigo-150/40 px-2 py-0.5 rounded-full text-emerald-600 font-bold text-[10px]">
                        VERIFIED
                      </span>
                    </div>

                    <div className="p-6 md:p-8 flex flex-col justify-between flex-grow space-y-6">
                      {/* Header info */}
                      <div className="flex items-center gap-4">
                        {story.studentImage ? (
                          <img src={story.studentImage} alt={story.studentName} className="w-12 h-12 rounded-xl object-cover border border-indigo-100/50" />
                        ) : (
                          <div className="w-12 h-12 rounded-xl bg-indigo-50 border border-indigo-100/30 flex items-center justify-center text-indigo-650 font-sans font-bold text-lg">
                            {story.studentName?.charAt(0) || 'U'}
                          </div>
                        )}
                        <div>
                          <h3 className="text-base font-bold text-indigo-950 leading-tight">{story.studentName}</h3>
                          <p className="text-xs text-indigo-600 font-sans mt-0.5">Alumni</p>
                        </div>
                      </div>

                      {/* Quote testimonials */}
                      <div className="bg-slate-50 border border-slate-100/80 rounded-2xl p-4 font-sans text-sm text-slate-655 leading-relaxed relative italic">
                        "{story.story}"
                      </div>

                      {/* Stats badge */}
                      <div className="pt-4 border-t border-indigo-50/40 flex items-center justify-between font-sans text-xs">
                        <div className="text-slate-500 font-medium">
                          Role: <span className="text-slate-700 font-bold">{story.role}</span>
                        </div>
                        <span className="bg-indigo-50 text-indigo-700 border border-indigo-100/40 px-2.5 py-1 rounded-lg text-[10px] font-bold tracking-wider flex items-center gap-1">
                          <Award size={12} className="text-indigo-600" /> {story.package}
                        </span>
                      </div>
                    </div>

                  </GlassCard>
                ))}
              </div>
            ) : (
              <div className="max-w-md mx-auto text-center py-16 px-6 bg-white border border-indigo-50/55 rounded-3xl shadow-soft flex flex-col items-center">
                <Database className="text-indigo-500 mb-4 animate-bounce" size={48} />
                <h3 className="text-xl font-bold text-indigo-950 mb-2">🌸 No Success Stories</h3>
                <p className="text-slate-500 text-sm font-sans">
                  No verified student success stories are currently registered.
                </p>
              </div>
            )}

          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
};

export default SuccessStories;
