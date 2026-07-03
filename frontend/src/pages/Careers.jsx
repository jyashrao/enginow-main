import React, { useState, useEffect } from 'react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import GlassCard from '../components/ui/GlassCard';
import StudentLayout from '../components/layout/StudentLayout';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin, ArrowLeft, Cpu, Search, HelpCircle, X, FileText, Briefcase, Calendar, Info } from 'lucide-react';
import { fetchInternships, fetchMyApplications, applyForInternship, fetchTrainings } from '../services/api';
import { CelestialBackground } from '../components/ui/CelestialBackground';
import { motion, AnimatePresence } from 'framer-motion';
import toast, { Toaster } from 'react-hot-toast';

const Careers = () => {
  const navigate = useNavigate();
  const [opportunities, setOpportunities] = useState([]);
  const [appliedIds, setAppliedIds] = useState(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('All'); // All | Internships | Jobs
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Drawer States
  const [selectedRole, setSelectedRole] = useState(null);
  const [isApplying, setIsApplying] = useState(false);
  const [portfolioLink, setPortfolioLink] = useState('');

  const token = localStorage.getItem('token');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [internshipsData, trainingsData] = await Promise.all([
        fetchInternships().catch(() => []),
        fetchTrainings().catch(() => [])
      ]);

      const formattedTrainings = trainingsData.map(t => ({
        ...t,
        isTraining: true,
        company: 'Enginow Academy',
        location: 'Online',
        type: 'Training Program',
        stipend: t.duration
      }));

      const combined = [...internshipsData, ...formattedTrainings];
      setOpportunities(combined);

      if (token) {
        const apps = await fetchMyApplications(token).catch(() => []);
        const ids = new Set(apps.filter(app => app && app.appliedFor).map(app => app.appliedFor._id || app.appliedFor));
        setAppliedIds(ids);
      }

      // Auto-select job if id query param exists
      const queryParams = new URLSearchParams(window.location.search);
      const jobId = queryParams.get('id');
      if (jobId) {
        const found = combined.find(item => item._id === jobId);
        if (found) {
          setSelectedRole(found);
        }
      }
    } catch (err) {
      toast.error("Failed to load career opportunities");
    } finally {
      setIsLoading(false);
    }
  };

  const categories = ['All', 'Web Development', 'AI', 'DSA', 'Core Engineering'];

  const filteredOpportunities = opportunities.filter(role => {
    // Filter by type (Internships vs Jobs vs Training)
    const isInternship = ['2 Months', '3 Months', '6 Months'].includes(role.type);
    const isJob = ['Full-time', 'Pre-Placement Offer'].includes(role.type);
    const isTraining = !!role.isTraining;
    
    const matchesTab = activeTab === 'All' || 
                       (activeTab === 'Internships' && isInternship) || 
                       (activeTab === 'Jobs' && isJob) ||
                       (activeTab === 'Training Programs' && isTraining);

    // Filter by Category
    const matchesCategory = selectedCategory === 'All' || role.category === selectedCategory;

    // Filter by Search Query
    const matchesSearch = role.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          role.company.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesTab && matchesCategory && matchesSearch;
  });

  const handleApplyClick = () => {
    if (!token) {
      toast.error("Please login to apply for this opportunity.");
      setTimeout(() => navigate('/login'), 1500);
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
      
      // Update applied IDs state
      setAppliedIds(prev => new Set([...prev, selectedRole._id]));
      setIsApplying(false);
      setPortfolioLink('');
    } catch (err) {
      toast.error(err.message || "Failed to submit application", { id: toastId });
    }
  };

  const mainContent = (
    <div className="max-w-7xl mx-auto space-y-10">
      {/* Back Button - For public view */}
      {!token && (
        <div className="flex justify-start">
          <Link 
            to="/" 
            className="flex items-center gap-2 px-4 py-2 bg-white/60 hover:bg-white border border-indigo-50/50 rounded-xl text-xs font-bold font-sans text-slate-600 hover:text-indigo-650 transition-all duration-300 shadow-sm"
          >
            <ArrowLeft size={14} /> Go Back to Home
          </Link>
        </div>
      )}

      {/* Header */}
      <div className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-50 border border-indigo-100/40 text-indigo-600 text-xs font-sans font-bold tracking-wider">
          <Cpu className="text-indigo-600 animate-spin" size={14} style={{ animationDuration: '4s' }} />
          <span>Careers & Placements</span>
        </div>
        <h1 className="text-4xl md:text-6xl font-black text-indigo-950 tracking-tight leading-tight">
          Explore <span className="bg-gradient-to-r from-indigo-600 via-purple-650 to-indigo-500 bg-clip-text text-transparent">Careers & Openings</span>
        </h1>
        <p className="text-slate-600 text-lg max-w-2xl mx-auto font-medium">
          Discover verified full-time job positions and internship training programs with our hiring partners.
        </p>
      </div>

      {/* Filters Hub */}
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Search & Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <GlassCard hoverEffect={false} className="md:col-span-2 p-3 bg-white/80 border-indigo-50/50 shadow-md rounded-2xl">
            <div className="relative flex items-center">
              <Search className="text-indigo-600 ml-2 mr-2" size={16} />
              <input 
                type="text" 
                placeholder="Search positions, technologies, or companies..."
                className="w-full bg-transparent border-none text-indigo-950 text-sm font-sans focus:outline-none placeholder-slate-400"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </GlassCard>

          <GlassCard hoverEffect={false} className="p-3 bg-white/80 border-indigo-50/50 shadow-md rounded-2xl flex items-center justify-between text-xs font-sans text-slate-500">
            <span>Available Positions:</span>
            <span className="text-indigo-600 font-bold">{filteredOpportunities.length} Verified Roles</span>
          </GlassCard>
        </div>

        {/* Tab Selection (All | Internships | Jobs) */}
        <div className="flex bg-slate-100 p-1.5 rounded-full max-w-lg mx-auto border border-indigo-50/50">
          {['All', 'Internships', 'Jobs', 'Training Programs'].map(tab => (
            <button
              key={tab}
              onClick={() => {
                setActiveTab(tab);
                setSelectedCategory('All');
              }}
              className={`flex-1 py-2.5 rounded-full text-xs font-bold transition-all cursor-pointer ${activeTab === tab ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:text-indigo-950'}`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Category Filter Badges */}
        <div className="flex flex-wrap items-center justify-center gap-2 py-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-5 py-2.5 rounded-full text-xs font-sans font-bold border transition-all cursor-pointer ${
                selectedCategory === cat 
                  ? 'bg-white border-indigo-500 text-indigo-600 shadow-sm' 
                  : 'bg-white/60 border-indigo-50/30 text-slate-500 hover:text-indigo-600 hover:border-indigo-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grid List */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-[220px] bg-white/50 border border-indigo-50/40 animate-pulse rounded-[2.5rem]"></div>
          ))}
        </div>
      ) : filteredOpportunities.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredOpportunities.map(role => {
            const hasApplied = appliedIds.has(role._id);
            return (
              <GlassCard 
                key={role._id} 
                className="group flex flex-col justify-between bg-white/75 border-indigo-50/60 text-slate-700 shadow-lg hover:shadow-xl hover:border-indigo-400/40 transition-all duration-500 p-0 overflow-hidden"
              >
                {/* Header status bar */}
                <div className="bg-indigo-50/20 px-5 py-2.5 border-b border-indigo-100/30 flex items-center justify-between font-sans text-xs text-slate-500 select-none">
                  <span className="flex items-center gap-1.5 font-semibold text-indigo-700">
                    <Briefcase size={12} /> {role.isTraining ? 'Training Program' : ['2 Months', '3 Months', '6 Months'].includes(role.type) ? 'Internship' : 'Job Opening'}
                  </span>
                  {!role.isOpen ? (
                    <span className="bg-rose-50 text-rose-600 border border-rose-100/40 px-2 py-0.5 rounded-full text-[9px] font-bold">EXPIRED</span>
                  ) : hasApplied ? (
                    <span className="bg-indigo-50 text-indigo-700 border border-indigo-100/40 px-2 py-0.5 rounded-full text-[9px] font-bold">APPLIED</span>
                  ) : (
                    <span className="flex items-center gap-1 text-emerald-600 font-bold text-[10px]">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" /> Active
                    </span>
                  )}
                </div>

                <div className="p-6 md:p-8 flex flex-col justify-between flex-grow space-y-6">
                  <div>
                    <span className="bg-indigo-50 border border-indigo-100/35 text-indigo-700 text-[10px] font-sans font-bold px-2.5 py-0.5 rounded-full uppercase block w-fit mb-2">
                      {role.category}
                    </span>
                    <h3 className="text-xl font-bold text-indigo-950 group-hover:text-indigo-650 transition-colors leading-tight">
                      {role.title}
                    </h3>
                    <p className="text-slate-500 text-xs font-sans mt-1 font-semibold">
                      {role.isTraining ? `Instructor: ${role.instructor?.name || role.instructor || 'Lead Mentor'} • Enginow Academy` : `${role.company} • ${role.location}`}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-indigo-50/50 flex items-center justify-between gap-4 text-xs font-sans font-bold text-slate-500">
                    <div className="flex items-center gap-4">
                      <span>💰 {role.isTraining ? 'Duration' : ['2 Months', '3 Months', '6 Months'].includes(role.type) ? 'Stipend' : 'Salary'}: {role.stipend}</span>
                      <span className="bg-white border border-indigo-100/50 px-2 py-0.5 rounded-lg text-slate-500">{role.isTraining ? 'Vocational' : role.type}</span>
                    </div>
                    
                    <button 
                      onClick={() => {
                        setSelectedRole(role);
                        setIsApplying(false);
                      }}
                      className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-sans text-xs uppercase tracking-wider transition-all hover:shadow-md cursor-pointer"
                    >
                      View Details
                    </button>
                  </div>
                </div>
              </GlassCard>
            );
          })}
        </div>
      ) : (
        <div className="max-w-md mx-auto text-center py-16 px-6 bg-white border border-indigo-50/55 rounded-3xl shadow-soft flex flex-col items-center">
          <HelpCircle className="text-indigo-500 mb-4 animate-bounce" size={48} />
          <h3 className="text-xl font-bold text-indigo-950 mb-2">🌸 No Opportunities Found</h3>
          <p className="text-slate-500 text-sm font-sans">
            No active positions match your criteria.
          </p>
        </div>
      )}
    </div>
  );

  return (
    <>
      <Toaster position="top-right" />
      {token ? (
        <StudentLayout>{mainContent}</StudentLayout>
      ) : (
        <div className="relative min-h-screen selection:bg-accent-blue selection:text-white">
          <CelestialBackground />
          <div className="relative z-10 flex flex-col min-h-screen">
            <Navbar />
            <main className="flex-grow pt-32 pb-20 px-6">{mainContent}</main>
            <Footer />
          </div>
        </div>
      )}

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
              className="fixed right-0 top-0 bottom-0 w-full sm:w-[500px] bg-white shadow-2xl border-l border-indigo-50/50 z-[90] flex flex-col justify-between overflow-hidden"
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
                        className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider shadow-md cursor-pointer text-center"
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
    </>
  );
};

export default Careers;
