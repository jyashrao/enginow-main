import React, { useState, useEffect } from 'react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import GlassCard from '../components/ui/GlassCard';
import StudentLayout from '../components/layout/StudentLayout';
import { Link } from 'react-router-dom';
import { MapPin, ArrowLeft, Terminal, Cpu, CheckCircle, Search, HelpCircle } from 'lucide-react';
import { fetchInternships } from '../services/api';
import { CelestialBackground } from '../components/ui/CelestialBackground';
import toast, { Toaster } from 'react-hot-toast';

const Internships = () => {
  const [internships, setInternships] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const token = localStorage.getItem('token');

  useEffect(() => {
    loadInternships();
  }, []);

  const loadInternships = async () => {
    try {
      const data = await fetchInternships();
      // Filter out Job opportunities to show only internships
      const filtered = data.filter(item => 
        item.type === '2 Months' || item.type === '3 Months' || item.type === '6 Months'
      );
      setInternships(filtered);
    } catch (err) {
      toast.error("Failed to load internship opportunities");
    } finally {
      setIsLoading(false);
    }
  };

  const categories = ['All', 'Web Development', 'AI', 'DSA', 'Core Engineering'];

  const filteredInternships = internships.filter(role => {
    const matchesCategory = selectedCategory === 'All' || role.category === selectedCategory;
    const matchesSearch = role.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          role.company.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const content = (
    <div className="max-w-7xl mx-auto space-y-10">
      {/* Back Button - Only for public visitors */}
      {!token && (
        <div className="flex justify-start">
          <Link 
            to="/" 
            className="flex items-center gap-2 px-4 py-2 bg-white/60 hover:bg-white border border-indigo-50/50 rounded-xl text-xs font-bold font-sans text-slate-600 hover:text-indigo-600 transition-all duration-300 shadow-sm"
          >
            <ArrowLeft size={14} /> Go Back to Home
          </Link>
        </div>
      )}

      {/* Header */}
      <div className="text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-50 border border-indigo-100/40 text-indigo-600 text-xs font-sans font-bold tracking-wider">
          <Cpu className="text-indigo-600 animate-spin" size={14} style={{ animationDuration: '3s' }} />
          <span>Placement & Internships</span>
        </div>
        <h1 className="text-4xl md:text-6xl font-black text-indigo-950 tracking-tight leading-tight">
          Explore <span className="bg-gradient-to-r from-indigo-600 via-purple-650 to-indigo-500 bg-clip-text text-transparent">Internships</span>
        </h1>
        <p className="text-slate-600 text-lg max-w-2xl mx-auto font-medium">
          Apply for verified industry internships and work on real-world industry tasks.
        </p>
      </div>

      {/* Search and Category Filter Panels */}
      <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-4">
        <GlassCard hoverEffect={false} className="md:col-span-2 p-3 bg-white/80 border-indigo-50/50 shadow-md rounded-2xl">
          <div className="relative flex items-center">
            <Search className="text-indigo-600 ml-2 mr-2" size={16} />
            <input 
              type="text" 
              placeholder="Search internships..."
              className="w-full bg-transparent border-none text-indigo-950 text-sm font-sans focus:outline-none placeholder-slate-400"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </GlassCard>

        <GlassCard hoverEffect={false} className="p-3 bg-white/80 border-indigo-50/50 shadow-md rounded-2xl flex items-center justify-between text-xs font-sans text-slate-500">
          <span>Available Positions:</span>
          <span className="text-indigo-600 font-bold">{filteredInternships.length} Positions Available</span>
        </GlassCard>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap items-center justify-center gap-2 py-2 max-w-4xl mx-auto">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-5 py-2.5 rounded-full text-sm font-sans font-bold border transition-all cursor-pointer ${
              selectedCategory === cat 
                ? 'bg-indigo-600 border-indigo-500 text-white shadow-md' 
                : 'bg-white/60 border-indigo-100 text-slate-600 hover:text-indigo-600 hover:border-indigo-300'
            }`}
          >
            <span>{cat}</span>
          </button>
        ))}
      </div>

      {/* Internships List */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2].map(i => (
            <div key={i} className="h-[220px] bg-white/50 border border-indigo-50/40 animate-pulse rounded-[2rem]"></div>
          ))}
        </div>
      ) : filteredInternships.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredInternships.map(role => (
            <GlassCard 
              key={role._id} 
              className="group flex flex-col justify-between bg-white/75 border-indigo-50/60 text-slate-700 shadow-lg hover:shadow-xl hover:border-indigo-400/40 transition-all duration-500 p-0 overflow-hidden"
            >
              {/* Internship Status Header */}
              <div className="bg-indigo-50/20 px-5 py-2.5 border-b border-indigo-100/30 flex items-center justify-between font-sans text-xs text-slate-500 select-none">
                <span className="flex items-center gap-1.5 font-semibold text-indigo-700">
                  <Cpu size={12} /> Internship Opportunity
                </span>
                <span className="flex items-center gap-1.5 text-emerald-600 font-bold text-[10px]">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                  Applications Open
                </span>
              </div>

              <div className="p-6 md:p-8 flex flex-col justify-between flex-grow space-y-6">
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <span className="bg-indigo-50 border border-indigo-100/35 text-indigo-700 text-[10px] font-sans font-bold px-2.5 py-0.5 rounded-full uppercase block w-fit mb-2">
                        {role.category}
                      </span>
                      <h3 className="text-xl md:text-2xl font-bold text-indigo-950 group-hover:text-indigo-650 transition-colors">
                        {role.title}
                      </h3>
                      <p className="text-slate-505 text-sm font-sans mt-1 font-semibold">Company: {role.company}</p>
                    </div>
                    <span className="bg-white text-indigo-650 border border-indigo-100/55 px-3 py-1 rounded-full text-xs font-sans font-bold shadow-sm">
                      {role.type}
                    </span>
                  </div>
                  
                  {/* Job Description Box */}
                  <div className="bg-slate-50 border border-slate-100/80 rounded-2xl p-4 font-sans text-xs text-slate-600 leading-relaxed">
                    <p className="text-indigo-600 font-bold mb-1">Job Description:</p>
                    <p className="line-clamp-3">
                      {role.description || "Apply your skills to solve real-world industry challenges and contribute to engineering projects."}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-indigo-50/50 flex flex-wrap items-center justify-between gap-4 text-xs font-sans font-bold text-slate-500">
                  <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1">
                      <MapPin size={14} className="text-indigo-500" /> Location: {role.location}
                    </span>
                    <span className="flex items-center gap-1 text-emerald-600">
                      💰 Stipend: {role.stipend}
                    </span>
                  </div>
                  <Link 
                    to={token ? "/dashboard" : "/login"} 
                    className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-sans text-xs uppercase tracking-wider transition-all hover:shadow-md flex items-center gap-2"
                  >
                    Apply Now
                  </Link>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      ) : (
        <div className="max-w-md mx-auto text-center py-16 px-6 bg-white border border-indigo-50/55 rounded-3xl shadow-soft flex flex-col items-center">
          <HelpCircle className="text-indigo-500 mb-4 animate-bounce" size={48} />
          <h3 className="text-xl font-bold text-indigo-950 mb-2">🌸 No Internships Found</h3>
          <p className="text-slate-500 text-sm font-sans">
            No active internships match your search query.
          </p>
        </div>
      )}
    </div>
  );

  if (token) {
    return (
      <StudentLayout>
        <Toaster position="top-right" />
        {content}
      </StudentLayout>
    );
  }

  return (
    <div className="relative min-h-screen selection:bg-accent-blue selection:text-white">
      <CelestialBackground />

      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar />
        <main className="flex-grow pt-32 pb-20 px-6">
          <Toaster position="top-right" />
          {content}
        </main>
        <Footer />
      </div>
    </div>
  );
};

export default Internships;
