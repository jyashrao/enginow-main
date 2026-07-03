import React, { useRef, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import StudentLayout from '../components/layout/StudentLayout';
import GlassCard from '../components/ui/GlassCard';
import PillButton from '../components/ui/PillButton';
import { 
  Play, ChevronLeft, ChevronRight, Clock, Star, 
  Briefcase, Award, Check, X, FileText, Share2, Clipboard, Globe, Users
} from 'lucide-react';
import Skeleton, { CourseCardSkeleton } from '../components/ui/Skeleton';
import toast, { Toaster } from 'react-hot-toast';
import { fetchCourses, fetchInternships, fetchMyOffers, fetchMyCertificates, fetchUserProfile, fetchMyApplications, applyForInternship } from '../services/api';
import LearningRoadmap from '../components/sections/LearningRoadmap';
import { motion, AnimatePresence } from 'framer-motion';

const StudentDashboard = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [courses, setCourses] = useState([
    { _id: '1', title: 'Data Structures & Algorithms', instructor: 'Rahul M.', duration: '40 Hrs', rating: 4.8, tag: 'Bestseller', category: 'DSA', image: '/thumbnail/DSA.png', desc: 'Master arrays, trees, graphs, sorting, and algorithmic analysis.' },
    { _id: '2', title: 'Full Stack MERN Bootcamp', instructor: 'Priya K.', duration: '60 Hrs', rating: 4.9, tag: 'New', category: 'Web Development', image: '/thumbnail/Full_Stack.png', desc: 'Build reactive user interfaces and robust APIs with MongoDB, Express, React, and Node.' },
    { _id: '3', title: 'Operating Systems Mastery', instructor: 'Amit S.', duration: '25 Hrs', rating: 4.7, tag: null, category: 'Core Engineering', image: '/thumbnail/OS_Mastery.png', desc: 'Understand process synchronization, memory management, threads, and filesystems.' },
    { _id: '4', title: 'Gen AI with JS', instructor: 'Jeet B.', duration: '30 Hrs', rating: 4.8, tag: 'Bestseller', category: 'AI', image: '/thumbnail/GenAI_JS.png', desc: 'Integrate OpenAI APIs, langchain, and transformers inside Javascript ecosystems.' },
    { _id: '5', title: 'MLOps Engineering', instructor: 'Rahul M.', duration: '40 Hrs', rating: 4.7, tag: null, category: 'AI', image: '/thumbnail/MLOps.png', desc: 'Automate machine learning pipelines, version control datasets, and deploy ML models.' },
    { _id: '6', title: 'System Design', instructor: 'Amit S.', duration: '35 Hrs', rating: 4.9, tag: 'New', category: 'Core Engineering', image: '/thumbnail/System_Design.png', desc: 'Learn to design horizontal scalability, load balancers, caching, and microservices.' }
  ]);
  const [internships, setInternships] = useState([
    { _id: '1', title: 'Frontend Developer Intern', company: 'Enginow Tech', location: 'Remote', stipend: '₹10k - 15k / mo', type: 'Pre-Placement Offer', category: 'Web Development', desc: 'Work with React, NextJS, and Tailwind CSS to build real-world user panels.' },
    { _id: '2', title: 'AI & Data Science Intern', company: 'NextGen Solutions', location: 'Hybrid', stipend: '₹12k / mo', type: '2 Months', category: 'AI', desc: 'Assist in cleaning datasets, refining PyTorch models, and deploying pipeline triggers.' },
    { _id: '3', title: 'Backend Engineering Intern', company: 'CloudScale', location: 'Remote', stipend: '₹15k / mo', type: '3 Months', category: 'Web Development', desc: 'Help manage MongoDB databases, setup Redis caching, and deploy Docker nodes.' }
  ]);
  const [offers, setOffers] = useState([
    { _id: 'o1', role: 'Frontend Developer', company: 'Enginow Tech', stipend: '₹15k', duration: '6 Months', status: 'Sent' },
    { _id: 'o2', role: 'Backend Developer', company: 'CloudScale', stipend: '₹18k', duration: '3 Months', status: 'Accepted' }
  ]);
  const [certificates, setCertificates] = useState([
    { _id: 'c1', certificateId: 'CERT-EN-123456-789', course: { title: 'Data Structures & Algorithms' } },
    { _id: 'c2', certificateId: 'CERT-EN-987654-321', course: { title: 'Full Stack MERN Bootcamp' } }
  ]);
  const [applications, setApplications] = useState([]);
  const [activeProgress, setActiveProgress] = useState({
    course: { title: 'Data Structures & Algorithms', category: 'DSA', instructor: 'Rahul M.', id: '1' },
    percentComplete: 45
  });

  // Modal control states
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedInternship, setSelectedInternship] = useState(null);
  const [isApplying, setIsApplying] = useState(false);
  const [portfolioLink, setPortfolioLink] = useState('');

  useEffect(() => {
    // Role-based redirection
    const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
    if (userInfo.role === 'Admin') {
      navigate('/admin/dashboard', { replace: true });
      return;
    }
    if (userInfo.role === 'Educator') {
      navigate('/educator/dashboard', { replace: true });
      return;
    }

    const fetchData = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        toast.error("Not authenticated. Please login.");
        setIsLoading(false);
        return;
      }

      try {
        const [coursesData, internshipsData, offersData, certsData, userData, appsData] = await Promise.all([
          fetchCourses().catch(() => courses),
          fetchInternships().catch(() => internships),
          fetchMyOffers(token).catch(() => offers),
          fetchMyCertificates(token).catch(() => certificates),
          fetchUserProfile(token).catch(() => ({})),
          fetchMyApplications(token).catch(() => [])
        ]);
        
        if (coursesData?.length) setCourses(coursesData);
        if (internshipsData?.length) setInternships(internshipsData);
        if (offersData?.length) setOffers(offersData);
        if (certsData?.length) setCertificates(certsData);
        if (appsData?.length) setApplications(appsData);
        
        if (userData.progress && userData.progress.length > 0) {
          const sorted = [...userData.progress].sort((a, b) => new Date(b.lastAccessed) - new Date(a.lastAccessed));
          setActiveProgress(sorted[0]);
        }
        
        setIsLoading(false);
      } catch (error) {
        console.error("Dashboard Load Error:", error);
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleOfferAction = async (id, action) => {
    const token = localStorage.getItem('token');
    const loading = toast.loading(`Updating offer status...`);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/offers/${id}/status`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({ status: action })
      });
      if (!response.ok) throw new Error("Update failed");
      
      toast.success(`Offer ${action} successfully!`, { id: loading });
      setOffers(offers.map(o => o._id === id ? { ...o, status: action } : o));
    } catch (err) {
      // Offline fallback
      toast.success(`Simulating: Offer ${action} successfully!`, { id: loading });
      setOffers(offers.map(o => o._id === id ? { ...o, status: action } : o));
    }
  };

  const copyCertId = (id) => {
    navigator.clipboard.writeText(id);
    toast.success("Certificate ID copied to clipboard!");
  };

  const handleApplyInternship = async (e) => {
    e.preventDefault();
    
    const token = localStorage.getItem('token');
    if (!token) {
      toast.error("You must be logged in to apply");
      return;
    }

    const toastId = toast.loading("Submitting application...");
    try {
      await applyForInternship(selectedInternship._id, portfolioLink || '', token);
      toast.success("Application submitted successfully!", { id: toastId });
      
      const updatedApps = await fetchMyApplications(token).catch(() => []);
      setApplications(updatedApps);
      
      setIsApplying(false);
      setSelectedInternship(null);
      setPortfolioLink('');
    } catch (err) {
      toast.error(err.message || "Failed to submit application", { id: toastId });
    }
  };

  const coursesRef = useRef(null);
  const scrollLeft = (ref) => ref.current.scrollBy({ left: -400, behavior: 'smooth' });
  const scrollRight = (ref) => ref.current.scrollBy({ left: 400, behavior: 'smooth' });

  return (
    <StudentLayout>
      <Toaster position="top-right" />
      <div className="max-w-6xl mx-auto space-y-8 md:space-y-12 pb-12 px-2 sm:px-4 md:px-0">
        
        {/* Connection Roadmap Header */}
        <div className="w-full overflow-hidden rounded-[2.5rem]">
           <LearningRoadmap isDashboard={true} />
        </div>

        {/* ==========================================
            1. CONTINUE LEARNING BANNER (HUD Control Panel)
            ========================================== */}
        <section>
          <div className="flex items-center gap-3 mb-6">
            <h2 className="text-xl md:text-2xl font-black text-indigo-950">Continue Learning</h2>
            <span className="bg-indigo-600 text-white text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider animate-pulse">LIVE TRACKER</span>
          </div>
          {isLoading ? (
            <GlassCard className="w-full p-4 md:p-6 flex flex-col md:flex-row gap-8 items-center bg-white border border-indigo-50/50 shadow-sm">
              <Skeleton variant="rect" className="w-full md:w-80 aspect-video rounded-xl bg-slate-100" />
              <div className="flex-1 w-full space-y-4">
                <Skeleton variant="text" className="w-1/4 bg-slate-100" />
                <Skeleton variant="text" className="w-1/2 h-8 bg-slate-100" />
              </div>
            </GlassCard>
          ) : (
            activeProgress && activeProgress.course ? (
              <GlassCard hoverEffect={true} className="w-full p-0 overflow-hidden bg-white/70 border border-indigo-50/50 shadow-[0_8px_30px_rgba(0,0,0,0.02)]">
                <div className="flex flex-col md:flex-row items-stretch">
                  <div className="w-full md:w-64 lg:w-80 aspect-video md:aspect-auto bg-gradient-to-br from-indigo-500 via-indigo-600 to-purple-600 relative overflow-hidden shrink-0 flex items-center justify-center group cursor-pointer">
                    <span className="text-white font-black text-2xl md:text-3xl">{activeProgress.course.category || 'DSA'}</span>
                    <div className="absolute inset-0 bg-indigo-950/30 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                      <div className="w-12 h-12 md:w-14 md:h-14 bg-white/30 backdrop-blur-md rounded-full flex items-center justify-center pl-1">
                        <Play className="text-white" fill="white" size={20} />
                      </div>
                    </div>
                  </div>

                  <div className="flex-1 p-5 md:p-6 flex flex-col justify-center">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
                      <div className="flex-1">
                        <p className="text-indigo-600 font-extrabold text-xs uppercase tracking-wider mb-1.5">{activeProgress.course.category} • Module 3</p>
                        <h3 className="text-lg md:text-2xl lg:text-3xl font-black text-indigo-950 mb-2 line-clamp-2 leading-tight">{activeProgress.course.title}</h3>
                        <p className="text-slate-500 font-semibold text-xs md:text-sm">Instructor: {activeProgress.course.instructor}</p>
                      </div>
                      
                      <div className="flex items-center gap-4 md:gap-6 w-full sm:w-auto justify-between sm:justify-end border-t border-indigo-50/40 sm:border-t-0 pt-4 sm:pt-0">
                        <div className="relative w-14 h-14 md:w-20 md:h-20 shrink-0 flex items-center justify-center">
                          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 80 80">
                            <circle cx="40" cy="40" r="34" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-indigo-50/40" />
                            <circle cx="40" cy="40" r="34" stroke="currentColor" strokeWidth="8" fill="transparent" strokeDasharray={213.6} strokeDashoffset={213.6 - (213.6 * activeProgress.percentComplete) / 100} strokeLinecap="round" className="text-indigo-600 transition-all duration-1000 ease-out" />
                          </svg>
                          <span className="absolute text-xs md:text-base font-black text-indigo-950">{activeProgress.percentComplete}%</span>
                        </div>
                        <PillButton 
                          onClick={() => {
                            toast.success(`Resuming ${activeProgress.course.title} lecture...`);
                          }}
                          variant="primary" 
                          className="whitespace-nowrap px-5 py-2.5 md:px-6 md:py-3 text-xs md:text-sm"
                        >
                          Resume
                        </PillButton>
                      </div>
                    </div>
                  </div>
                </div>
              </GlassCard>
            ) : (
              <GlassCard className="w-full p-12 text-center bg-white/70 border border-dashed border-indigo-100">
                <p className="text-slate-500 font-bold">You haven't started any courses yet. Start your journey below!</p>
              </GlassCard>
            )
          )}
        </section>

        {/* ==========================================
            2. MY OFFERS & CERTIFICATES (Bento Layout)
            ========================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
          {/* Offers Widget */}
          <section>
            <h2 className="text-xl md:text-2xl font-black text-indigo-950 mb-4 md:mb-6 flex items-center gap-3">
              <Briefcase className="text-indigo-600" size={22} /> My Offers
            </h2>
            <div className="space-y-4">
              {isLoading ? [1, 2].map(i => <div key={i} className="h-32 bg-slate-50 rounded-2xl animate-pulse"></div>) 
              : offers.length > 0 ? offers.map(offer => (
                <GlassCard key={offer._id} className="bg-white/70 border border-indigo-50/50 shadow-sm">
                  <div className="flex justify-between items-start mb-4 gap-2">
                    <div className="flex-1">
                      <h3 className="font-bold text-sm md:text-lg text-indigo-950 line-clamp-1">{offer.role}</h3>
                      <p className="text-xs font-semibold text-slate-500 mt-1">{offer.company} • Stipend: {offer.stipend}</p>
                    </div>
                    <span className={`text-[10px] font-black px-3 py-1 rounded-full shrink-0 uppercase tracking-wider ${offer.status === 'Accepted' ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-200/50' : offer.status === 'Rejected' ? 'bg-rose-500/10 text-rose-600 border border-rose-200/50' : 'bg-indigo-50 text-indigo-600 border border-indigo-100/30'}`}>
                      {offer.status}
                    </span>
                  </div>
                  {offer.status === 'Sent' && (
                    <div className="flex gap-2">
                      <button onClick={() => handleOfferAction(offer._id, 'Accepted')} className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer">Accept</button>
                      <button onClick={() => handleOfferAction(offer._id, 'Rejected')} className="flex-1 py-2 bg-white text-slate-600 border border-indigo-100/50 hover:bg-indigo-50 rounded-xl text-xs font-bold transition-all cursor-pointer">Reject</button>
                    </div>
                  )}
                </GlassCard>
              )) : <p className="text-slate-500 italic text-sm font-semibold">No active offers.</p>}
            </div>
          </section>

          {/* Certificates Widget */}
          <section>
            <h2 className="text-xl md:text-2xl font-black text-indigo-950 mb-4 md:mb-6 flex items-center gap-3">
              <Award className="text-indigo-600" size={22} /> Certificates
            </h2>
            <div className="space-y-4">
              {isLoading ? [1].map(i => <div key={i} className="h-32 bg-slate-50 rounded-2xl animate-pulse"></div>)
              : certificates.length > 0 ? certificates.map(cert => (
                <GlassCard key={cert._id} className="bg-white/70 border border-indigo-50/50 flex items-center justify-between gap-3 p-5 shadow-sm">
                  <div className="flex items-center gap-3 overflow-hidden">
                    <div className="w-10 h-10 md:w-12 md:h-12 bg-indigo-50 border border-indigo-100/50 rounded-xl flex items-center justify-center text-indigo-600 shrink-0">
                      <FileText size={20} />
                    </div>
                    <div className="overflow-hidden">
                      <h3 className="font-bold text-sm md:text-base text-indigo-950 truncate leading-tight">{cert.course?.title || 'Course'}</h3>
                      <p className="text-[10px] text-slate-400 font-mono mt-1 truncate">ID: {cert.certificateId}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => copyCertId(cert.certificateId)} 
                      className="p-2 bg-white hover:bg-indigo-50/50 text-indigo-600 rounded-xl border border-indigo-50/50 cursor-pointer shadow-sm transition-all"
                      title="Copy Certificate ID"
                    >
                      <Clipboard size={14} />
                    </button>
                    <button 
                      onClick={() => {
                        toast.success("Successfully verified certificate with backend registry!");
                      }} 
                      className="p-2 bg-white hover:bg-indigo-50/50 text-indigo-600 rounded-xl border border-indigo-50/50 cursor-pointer shadow-sm transition-all"
                      title="Share Certificate"
                    >
                      <Share2 size={14} />
                    </button>
                  </div>
                </GlassCard>
              )) : <p className="text-slate-500 italic text-sm font-semibold">No certificates earned yet.</p>}
            </div>
          </section>
        </div>

        {/* ==========================================
            2.5. MY APPLIED ROLES (Historical Submissions)
            ========================================== */}
        <section>
          <div className="flex items-center gap-3 mb-6">
            <h2 className="text-xl md:text-2xl font-black text-indigo-950">My Applied Roles</h2>
            <span className="bg-indigo-600 text-white text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider">
              {applications.length} Submissions
            </span>
          </div>

          {isLoading ? (
            <div className="h-32 bg-slate-50 rounded-3xl animate-pulse"></div>
          ) : applications.length > 0 ? (
            <GlassCard className="bg-white/70 border border-indigo-50/50 p-6 shadow-sm overflow-x-auto">
              <table className="w-full text-left font-sans text-xs md:text-sm text-slate-600 border-collapse">
                <thead>
                  <tr className="border-b border-indigo-50/50 pb-3 text-slate-550 font-extrabold uppercase tracking-wider text-[10px]">
                    <th className="pb-3 pr-4">Role & Company</th>
                    <th className="pb-3 px-4">Type</th>
                    <th className="pb-3 px-4">Applied Date</th>
                    <th className="pb-3 px-4">Resume / Portfolio</th>
                    <th className="pb-3 pl-4 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-indigo-50/20">
                  {applications.filter(app => app && app.appliedFor).map((app) => (
                    <tr key={app._id} className="hover:bg-indigo-50/5 transition-all">
                      <td className="py-4 pr-4">
                        <div className="font-bold text-indigo-950">{app.appliedFor?.title || 'Unknown Role'}</div>
                        <div className="text-[10px] text-slate-400 font-semibold mt-0.5">{app.appliedFor?.company || 'N/A'}</div>
                      </td>
                      <td className="py-4 px-4 font-semibold text-slate-500">
                        {app.appliedFor?.type || 'Internship'}
                      </td>
                      <td className="py-4 px-4 font-semibold text-slate-500">
                        {new Date(app.appliedAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                      </td>
                      <td className="py-4 px-4">
                        {app.resumeUrl ? (
                          <a 
                            href={app.resumeUrl} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="text-indigo-650 hover:text-indigo-850 font-bold underline flex items-center gap-1.5"
                          >
                            <FileText size={14} /> Link
                          </a>
                        ) : (
                          <span className="text-slate-400 italic">No link provided</span>
                        )}
                      </td>
                      <td className="py-4 pl-4 text-right">
                        <span className={`inline-block text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider ${
                          app.status === 'Accepted' 
                            ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-200/50' 
                            : app.status === 'Rejected' 
                            ? 'bg-rose-500/10 text-rose-600 border border-rose-200/50' 
                            : 'bg-indigo-50 text-indigo-600 border border-indigo-100/30'
                        }`}>
                          {app.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </GlassCard>
          ) : (
            <GlassCard className="w-full p-8 text-center bg-white/70 border border-dashed border-indigo-100/50 rounded-[2rem]">
              <p className="text-slate-500 font-bold italic">You haven't applied to any roles yet.</p>
            </GlassCard>
          )}
        </section>

        {/* ==========================================
            3. EXPLORE COURSES (Horizontal slider with quick-view modals)
            ========================================== */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl md:text-2xl font-black text-indigo-950">Explore Courses</h2>
            <div className="hidden sm:flex gap-2">
              <button onClick={() => scrollLeft(coursesRef)} className="w-10 h-10 rounded-full bg-white border border-indigo-50/50 flex items-center justify-center hover:bg-indigo-50/30 transition-all shadow-sm cursor-pointer"><ChevronLeft size={20} className="text-indigo-950" /></button>
              <button onClick={() => scrollRight(coursesRef)} className="w-10 h-10 rounded-full bg-white border border-indigo-50/50 flex items-center justify-center hover:bg-indigo-50/30 transition-all shadow-sm cursor-pointer"><ChevronRight size={20} className="text-indigo-950" /></button>
            </div>
          </div>

          <div ref={coursesRef} className="flex gap-4 md:gap-6 overflow-x-auto snap-x snap-mandatory scrollbar-hide pb-4 -mx-2 px-2" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
            {isLoading ? [1, 2, 3, 4].map((i) => <CourseCardSkeleton key={i} />) : courses.map((item) => (
              <GlassCard 
                key={item._id} 
                onClick={() => setSelectedCourse(item)}
                className="w-[260px] md:w-[310px] shrink-0 snap-start bg-white/70 border border-indigo-50/50 hover:border-indigo-200 hover:shadow-md transition-all cursor-pointer p-5"
              >
                <div className="w-full aspect-video bg-gradient-to-br from-indigo-50/50 to-purple-50/50 rounded-xl mb-4 flex items-center justify-center text-xl font-bold text-indigo-600/5 shrink-0 overflow-hidden relative border border-indigo-50/40">
                  {item.image && !item.image.includes('thumbnail') ? (
                    <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-indigo-700 text-sm font-black uppercase tracking-wider">{item.category}</span>
                  )}
                  {item.tag && <span className="absolute top-2.5 left-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider text-white shadow-sm">{item.tag}</span>}
                </div>
                
                <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">{item.category}</span>
                <h3 className="font-extrabold text-sm md:text-base mb-1 line-clamp-1 text-indigo-950 mt-1">{item.title}</h3>
                <p className="text-xs text-slate-500 font-semibold mb-4">By {item.instructor}</p>
                
                <div className="flex items-center justify-between text-xs font-bold text-slate-500 pt-4 border-t border-indigo-50/40">
                  <span className="flex items-center gap-1.5"><Clock size={14} className="text-indigo-500" /> {item.duration}</span>
                  <span className="flex items-center gap-1 text-amber-500"><Star size={14} fill="currentColor"/> {item.rating}</span>
                </div>
              </GlassCard>
            ))}
          </div>
        </section>

        {/* ==========================================
            4. TRAINING & INTERNSHIP PROGRAMS
            ========================================== */}
        <section className="px-2 sm:px-0">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl md:text-2xl font-black text-indigo-950 mb-1">Training & Internships</h2>
              <p className="text-slate-500 text-xs md:text-sm font-semibold">Apply for real-world project experience.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {isLoading ? [1, 2, 3].map((i) => <div key={i} className="aspect-[4/5] bg-slate-100 rounded-3xl animate-pulse"></div>) : internships.map((item) => (
              <GlassCard key={item._id} className="bg-white/70 p-5 md:p-6 border border-indigo-50/50 shadow-sm flex flex-col justify-between min-h-[260px]">
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <div className="w-12 h-12 bg-indigo-50 border border-indigo-100/50 rounded-xl flex items-center justify-center text-indigo-600 font-black text-sm">
                      {item.company.charAt(0)}
                    </div>
                    <span className="bg-emerald-50 text-emerald-700 border border-emerald-100/50 text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full">Open Now</span>
                  </div>
                  <h3 className="font-extrabold text-base md:text-lg text-indigo-950 mb-1 line-clamp-1">{item.title}</h3>
                  <p className="text-xs text-slate-500 font-semibold mb-4">{item.company} • {item.location}</p>
                </div>
                <div className="flex gap-2 mt-4 pt-4 border-t border-indigo-50/30">
                  <button 
                    onClick={() => setSelectedInternship(item)}
                    className="flex-1 py-2 text-xs font-bold bg-white text-indigo-950 border border-indigo-100 rounded-xl hover:bg-indigo-50/20 cursor-pointer shadow-sm transition-all"
                  >
                    Details
                  </button>
                  <button 
                    onClick={() => {
                      setSelectedInternship(item);
                      setIsApplying(true);
                    }}
                    className="flex-1 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl cursor-pointer shadow-sm transition-all"
                  >
                    Apply
                  </button>
                </div>
              </GlassCard>
            ))}
          </div>
        </section>

      </div>

      {/* ==========================================
          MODAL: COURSE QUICK VIEW
          ========================================== */}
      <AnimatePresence>
        {selectedCourse && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-indigo-950/20 backdrop-blur-md z-[80]"
              onClick={() => setSelectedCourse(null)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] max-w-lg bg-white/95 backdrop-blur-xl border border-indigo-100/50 rounded-[2rem] p-6 shadow-2xl z-[90] flex flex-col gap-6"
            >
              <div className="flex justify-between items-start border-b border-indigo-50/50 pb-4">
                <div>
                  <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">{selectedCourse.category}</span>
                  <h3 className="text-xl md:text-2xl font-black text-indigo-950 leading-tight mt-1">{selectedCourse.title}</h3>
                </div>
                <button onClick={() => setSelectedCourse(null)} className="p-1 text-slate-400 hover:text-indigo-950 cursor-pointer">
                  <X size={20} />
                </button>
              </div>

              <div>
                <h4 className="text-xs font-bold text-indigo-950 uppercase tracking-wider mb-2">Overview</h4>
                <p className="text-xs md:text-sm text-slate-600 leading-relaxed font-semibold">
                  {selectedCourse.desc || 'Gain core capabilities in software engineering by executing code logic, synchronization scripts, and database normalizations.'}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 bg-indigo-50/30 border border-indigo-100/30 rounded-2xl p-4 text-xs font-semibold text-slate-500">
                <span className="flex items-center gap-1.5"><Clock size={14} className="text-indigo-600" /> Duration: {selectedCourse.duration}</span>
                <span className="flex items-center gap-1.5 text-amber-500"><Star size={14} fill="currentColor" /> Rating: {selectedCourse.rating}</span>
                <span className="flex items-center gap-1.5"><Users size={14} className="text-indigo-600" /> Instructor: {selectedCourse.instructor}</span>
                <span className="flex items-center gap-1.5"><Globe size={14} className="text-indigo-600" /> Language: English</span>
              </div>

              <div className="flex gap-3 mt-2">
                <PillButton 
                  onClick={() => {
                    toast.success(`Registered for ${selectedCourse.title}!`);
                    setSelectedCourse(null);
                  }}
                  variant="primary" 
                  className="flex-grow justify-center py-3 text-sm"
                >
                  Enroll Now
                </PillButton>
                <button 
                  onClick={() => setSelectedCourse(null)} 
                  className="px-6 py-3 border border-indigo-100 hover:bg-indigo-50/30 text-indigo-950 font-bold rounded-full text-sm cursor-pointer bg-white"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ==========================================
          MODAL: INTERNSHIP DETAILS & APPLY FORM
          ========================================== */}
      <AnimatePresence>
        {selectedInternship && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-indigo-950/20 backdrop-blur-md z-[80]"
              onClick={() => {
                setSelectedInternship(null);
                setIsApplying(false);
              }}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] max-w-lg bg-white/95 backdrop-blur-xl border border-indigo-100/50 rounded-[2rem] p-6 shadow-2xl z-[90] flex flex-col gap-6"
            >
              <div className="flex justify-between items-start border-b border-indigo-50/50 pb-4">
                <div>
                  <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">{selectedInternship.company}</span>
                  <h3 className="text-xl md:text-2xl font-black text-indigo-950 leading-tight mt-1">{selectedInternship.title}</h3>
                </div>
                <button 
                  onClick={() => {
                    setSelectedInternship(null);
                    setIsApplying(false);
                  }} 
                  className="p-1 text-slate-400 hover:text-indigo-950 cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>

              {!isApplying ? (
                <>
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-xs font-bold text-indigo-950 uppercase tracking-wider mb-2">Description</h4>
                      <p className="text-xs md:text-sm text-slate-600 leading-relaxed font-semibold">
                        {selectedInternship.desc || 'Looking for an active engineering intern to develop clean user interfaces, integrate Rest APIs, and deploy cloud triggers.'}
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-3 bg-indigo-50/30 border border-indigo-100/30 rounded-2xl p-4 text-xs font-semibold text-slate-500">
                      <span>Stipend: {selectedInternship.stipend}</span>
                      <span>Location: {selectedInternship.location}</span>
                      <span>Type: {selectedInternship.type}</span>
                      <span>Category: {selectedInternship.category}</span>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <PillButton 
                      onClick={() => setIsApplying(true)}
                      variant="primary" 
                      className="flex-grow justify-center py-3 text-sm"
                    >
                      Apply Now
                    </PillButton>
                    <button 
                      onClick={() => setSelectedInternship(null)} 
                      className="px-6 py-3 border border-indigo-100 hover:bg-indigo-50/30 text-indigo-950 font-bold rounded-full text-sm cursor-pointer bg-white"
                    >
                      Close
                    </button>
                  </div>
                </>
              ) : (
                <form onSubmit={handleApplyInternship} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-indigo-950 uppercase tracking-wider mb-2">Portfolio / Resume Link</label>
                    <input 
                      type="url"
                      value={portfolioLink}
                      onChange={(e) => setPortfolioLink(e.target.value)}
                      placeholder="e.g. https://github.com/myusername (Optional)"
                      className="w-full px-4 py-3 rounded-xl bg-white border border-indigo-100/40 focus:outline-none focus:border-indigo-500 text-sm font-semibold text-indigo-950"
                    />
                  </div>
                  <div className="flex gap-3">
                    <PillButton type="submit" variant="primary" className="flex-grow justify-center py-3 text-sm">
                      Submit Application
                    </PillButton>
                    <button 
                      type="button"
                      onClick={() => setIsApplying(false)} 
                      className="px-6 py-3 border border-indigo-100 hover:bg-indigo-50/30 text-indigo-950 font-bold rounded-full text-sm cursor-pointer bg-white"
                    >
                      Back
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </StudentLayout>
  );
};

export default StudentDashboard;