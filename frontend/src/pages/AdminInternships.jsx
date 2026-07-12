import React, { useState, useEffect } from 'react';
import StudentLayout from '../components/layout/StudentLayout';
import GlassCard from '../components/ui/GlassCard';
import PillButton from '../components/ui/PillButton';
import { 
  Briefcase, Plus, Search, Edit, Trash2, 
  MapPin, Clock, Filter, CheckCircle, XCircle, 
  ChevronRight, User, X, FileText
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import { fetchInternships, fetchApplications, updateApplicationStatus, createInternship, updateInternship, deleteInternship } from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';

const AdminInternships = () => {
  const [internships, setInternships] = useState([]);
  const [applications, setApplications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('Postings'); // Postings | Applications
  const [appFilter, setAppFilter] = useState('Pending'); // Pending | Accepted | Rejected
  
  // CRUD & Modal States
  const [showModal, setShowModal] = useState(false);
  const [editingOpportunity, setEditingOpportunity] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);

  const [formFields, setFormFields] = useState({
    title: '',
    company: '',
    location: 'Remote',
    stipend: '',
    type: '3 Months',
    category: 'Web Development',
    description: '',
    requirements: '',
    isOpen: true
  });

  const token = localStorage.getItem('token');

  useEffect(() => {
    loadData();
  }, [appFilter, activeTab]);

  const loadData = async () => {
    setIsLoading(true);
    try {
      if (activeTab === 'Postings') {
        const data = await fetchInternships();
        setInternships(data);
      } else {
        const data = await fetchApplications({ status: appFilter, type: 'Internship' }, token);
        setApplications(data);
      }
    } catch (err) {
      toast.error("Failed to load data");
    } finally {
      setIsLoading(false);
    }
  };

  const openCreateModal = () => {
    setEditingOpportunity(null);
    setFormFields({
      title: '',
      company: '',
      location: 'Remote',
      stipend: '',
      type: '3 Months',
      category: 'Web Development',
      description: '',
      requirements: '',
      isOpen: true
    });
    setShowModal(true);
  };

  const openEditModal = (opp) => {
    setEditingOpportunity(opp);
    setFormFields({
      title: opp.title || '',
      company: opp.company || '',
      location: opp.location || 'Remote',
      stipend: opp.stipend || '',
      type: opp.type || '3 Months',
      category: opp.category || 'Web Development',
      description: opp.description || '',
      requirements: opp.requirements ? opp.requirements.join(', ') : '',
      isOpen: opp.isOpen !== undefined ? opp.isOpen : true
    });
    setShowModal(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...formFields,
      requirements: formFields.requirements ? formFields.requirements.split(',').map(r => r.trim()).filter(Boolean) : []
    };

    const toastId = toast.loading(editingOpportunity ? "Updating posting..." : "Creating posting...");
    try {
      if (editingOpportunity) {
        await updateInternship(editingOpportunity._id, payload, token);
        toast.success("Opportunity updated successfully!", { id: toastId });
      } else {
        await createInternship(payload, token);
        toast.success("Opportunity created successfully!", { id: toastId });
      }
      setShowModal(false);
      loadData();
    } catch (err) {
      toast.error(err.message || "Operation failed", { id: toastId });
    }
  };

  const handleDeleteConfirm = async () => {
    if (!showDeleteConfirm) return;
    const toastId = toast.loading("Deleting posting...");
    try {
      await deleteInternship(showDeleteConfirm, token);
      toast.success("Opportunity deleted successfully!", { id: toastId });
      setShowDeleteConfirm(null);
      loadData();
    } catch (err) {
      toast.error(err.message || "Failed to delete opportunity", { id: toastId });
    }
  };

  const handleStatusUpdate = async (id, newStatus) => {
    const loading = toast.loading(`Moving to ${newStatus}...`);
    try {
      await updateApplicationStatus(id, newStatus, token);
      toast.success(`Updated to ${newStatus}`, { id: loading });
      setApplications(applications.filter(a => a._id !== id));
    } catch (err) {
      toast.error("Failed to update status", { id: loading });
    }
  };

  const filteredApplications = applications.filter(app => app && app.appliedFor && app.user);

  return (
    <StudentLayout>
      <Toaster position="top-right" />
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-text-main flex items-center gap-3">
              <Briefcase className="text-accent-blue" size={32} />
              Internship Board
            </h1>
            <p className="text-text-muted font-medium mt-1">Manage opportunities and track applicant progress.</p>
          </div>
          <div className="flex bg-gray-100 p-1 rounded-2xl">
            <button 
              onClick={() => setActiveTab('Postings')}
              className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${activeTab === 'Postings' ? 'bg-white text-accent-blue shadow-sm' : 'text-text-muted hover:text-text-main'}`}
            >
              Postings
            </button>
            <button 
              onClick={() => setActiveTab('Applications')}
              className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${activeTab === 'Applications' ? 'bg-white text-accent-blue shadow-sm' : 'text-text-muted hover:text-text-main'}`}
            >
              Applications
            </button>
          </div>
        </div>

        {activeTab === 'Postings' ? (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
               <h2 className="text-xl font-bold text-text-main">Active Postings</h2>
               <PillButton variant="primary" onClick={openCreateModal} className="cursor-pointer"><Plus size={18}/> New Opportunity</PillButton>
            </div>
            <div className="grid grid-cols-1 gap-4">
               {isLoading ? [1,2].map(i => <div key={i} className="h-24 bg-gray-50 animate-pulse rounded-2xl"></div>) : 
                internships.map(job => (
                  <GlassCard key={job._id} className="p-6 bg-white border-gray-100 shadow-soft flex flex-col md:flex-row items-center justify-between group">
                    <div className="flex items-center gap-6">
                      <div className="w-12 h-12 bg-accent-blue/10 rounded-xl flex items-center justify-center text-accent-blue"><Briefcase size={24}/></div>
                      <div>
                        <h3 className="font-bold text-text-main text-lg">{job.title}</h3>
                        <p className="text-sm text-text-muted font-medium">{job.company} • {job.location}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 mt-4 md:mt-0">
                       <span className="text-xs font-black text-accent-blue bg-accent-blue/10 px-3 py-1.5 rounded-full">{job.type}</span>
                       <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                         <button onClick={() => openEditModal(job)} className="p-2 text-gray-400 hover:text-accent-blue transition-all cursor-pointer"><Edit size={18}/></button>
                         <button onClick={() => setShowDeleteConfirm(job._id)} className="p-2 text-gray-400 hover:text-red-600 transition-all cursor-pointer"><Trash2 size={18}/></button>
                       </div>
                    </div>
                  </GlassCard>
                ))
              }
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Application Filters */}
            <div className="flex flex-wrap items-center justify-between gap-4">
               <div className="flex gap-2 bg-gray-50 p-1 rounded-xl border border-gray-100">
                 {['Pending', 'Accepted', 'Rejected'].map(status => (
                   <button 
                     key={status}
                     onClick={() => setAppFilter(status)}
                     className={`px-4 py-1.5 rounded-lg text-xs font-black transition-all ${appFilter === status ? 'bg-white text-accent-blue shadow-sm' : 'text-text-muted'}`}
                   >
                     {status}
                   </button>
                 ))}
               </div>
               <div className="text-xs font-bold text-text-muted">Total Found: {filteredApplications.length}</div>
            </div>

            {/* Application List */}
            <div className="space-y-4">
               {isLoading ? [1,2,3].map(i => <div key={i} className="h-28 bg-gray-50 animate-pulse rounded-3xl"></div>) : 
                 filteredApplications.map(app => (
                   <GlassCard key={app._id} className="p-6 bg-white border-gray-100 shadow-soft group hover:border-accent-blue/30 transition-all text-left">
                     <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        <div className="flex items-start gap-4">
                           <div className="w-12 h-12 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 shrink-0"><User size={24}/></div>
                           <div>
                              <h4 className="font-bold text-text-main text-lg">{app.user?.name}</h4>
                              <p className="text-sm text-text-muted font-medium mb-1">{app.user?.email} • {app.user?.contactNumber || 'No Phone'}</p>
                              <div className="flex items-center gap-2 text-[10px] font-black text-accent-blue uppercase tracking-tighter">
                                Applied for: <span className="bg-accent-blue/10 px-2 py-0.5 rounded">{app.appliedFor?.title || 'Unknown Position'}</span>
                              </div>
                              {app.resumeUrl ? (
                                <a 
                                  href={app.resumeUrl} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 mt-2 text-xs font-bold text-indigo-650 hover:text-indigo-850 hover:underline bg-indigo-50 border border-indigo-100/50 px-3 py-1 rounded-lg"
                                >
                                  <FileText size={14} /> View Resume
                                </a>
                              ) : (
                                <span className="text-xs text-slate-400 italic mt-2 block">No resume submitted</span>
                              )}
                           </div>
                        </div>

                        <div className="flex items-center gap-3">
                           {appFilter === 'Pending' && (
                             <>
                               <button onClick={() => handleStatusUpdate(app._id, 'Accepted')} className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-xl text-xs font-black hover:bg-green-600 transition-all"><CheckCircle size={14}/> Accept</button>
                               <button onClick={() => handleStatusUpdate(app._id, 'Rejected')} className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-xl text-xs font-black hover:bg-red-100 transition-all"><XCircle size={14}/> Reject</button>
                             </>
                           )}
                           {appFilter !== 'Pending' && (
                             <button onClick={() => handleStatusUpdate(app._id, 'Pending')} className="px-4 py-2 bg-gray-50 text-text-muted rounded-xl text-xs font-black hover:bg-gray-100 transition-all">Move to Pending</button>
                           )}
                           <button className="p-2 text-gray-400 hover:text-accent-blue transition-all"><ChevronRight size={20}/></button>
                        </div>
                     </div>
                  </GlassCard>
                 ))
               }
               {!isLoading && filteredApplications.length === 0 && (
                 <div className="py-20 text-center bg-gray-50 rounded-[2.5rem] border-2 border-dashed border-gray-100">
                    <p className="text-text-muted font-bold">No {appFilter.toLowerCase()} applications found.</p>
                 </div>
               )}
            </div>
          </div>
        )}

      </div>

      {/* Create / Edit Modal */}
      <AnimatePresence>
        {showModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowModal(false)}
              className="fixed inset-0 bg-indigo-950/20 backdrop-blur-md z-[80]"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] max-w-xl max-h-[90vh] bg-white border border-indigo-100/50 rounded-[2rem] p-6 shadow-2xl z-[90] flex flex-col justify-between overflow-hidden font-sans text-slate-700"
            >
              <div className="flex justify-between items-center border-b border-indigo-50/50 pb-4 mb-4 shrink-0">
                <h3 className="text-lg font-black text-indigo-950">
                  {editingOpportunity ? "Edit Career Opportunity" : "Create New Opportunity"}
                </h3>
                <button onClick={() => setShowModal(false)} className="p-1 text-slate-400 hover:text-indigo-950 cursor-pointer">
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleFormSubmit} className="flex-grow overflow-y-auto space-y-4 pr-1 text-xs md:text-sm">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Role Title</label>
                    <input 
                      type="text" required
                      placeholder="e.g. Frontend Engineer"
                      className="w-full px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-accent-blue/20 font-semibold"
                      value={formFields.title}
                      onChange={(e) => setFormFields({...formFields, title: e.target.value})}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Company</label>
                    <input 
                      type="text" required
                      placeholder="e.g. Google"
                      className="w-full px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-accent-blue/20 font-semibold"
                      value={formFields.company}
                      onChange={(e) => setFormFields({...formFields, company: e.target.value})}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Location</label>
                    <input 
                      type="text" required
                      placeholder="e.g. Remote / Noida"
                      className="w-full px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-accent-blue/20 font-semibold"
                      value={formFields.location}
                      onChange={(e) => setFormFields({...formFields, location: e.target.value})}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Stipend / CTC</label>
                    <input 
                      type="text" required
                      placeholder="e.g. ₹15k / mo or 12 LPA"
                      className="w-full px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-accent-blue/20 font-semibold"
                      value={formFields.stipend}
                      onChange={(e) => setFormFields({...formFields, stipend: e.target.value})}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Type</label>
                    <select
                      className="w-full px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-accent-blue/20 font-semibold cursor-pointer"
                      value={formFields.type}
                      onChange={(e) => setFormFields({...formFields, type: e.target.value})}
                    >
                      <option value="2 Months">2 Months Internship</option>
                      <option value="3 Months">3 Months Internship</option>
                      <option value="6 Months">6 Months Internship</option>
                      <option value="Pre-Placement Offer">Pre-Placement Offer</option>
                      <option value="Full-time">Full-time Job</option>
                      <option value="Training">Training Program</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Category</label>
                    <select
                      className="w-full px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-accent-blue/20 font-semibold"
                      value={formFields.category}
                      onChange={(e) => setFormFields({...formFields, category: e.target.value})}
                    >
                      <option value="Web Development">Web Development</option>
                      <option value="AI">AI</option>
                      <option value="DSA">DSA</option>
                      <option value="Core Engineering">Core Engineering</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Job Description (JD)</label>
                  <textarea required
                    placeholder="Describe role responsibilities..."
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-accent-blue/20 font-semibold min-h-[80px]"
                    value={formFields.description}
                    onChange={(e) => setFormFields({...formFields, description: e.target.value})}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Key Requirements (comma-separated)</label>
                  <input 
                    type="text"
                    placeholder="e.g. ReactJS, NodeJS, Git, REST APIs"
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-accent-blue/20 font-semibold"
                    value={formFields.requirements}
                    onChange={(e) => setFormFields({...formFields, requirements: e.target.value})}
                  />
                </div>

                <div className="flex items-center gap-2 pt-2 select-none">
                  <input 
                    type="checkbox" 
                    id="isOpen"
                    checked={formFields.isOpen}
                    onChange={(e) => setFormFields({...formFields, isOpen: e.target.checked})}
                    className="rounded text-indigo-600 focus:ring-indigo-500"
                  />
                  <label htmlFor="isOpen" className="text-xs font-bold text-indigo-950 uppercase tracking-wider cursor-pointer">Active opportunity (Applications Open)</label>
                </div>

                <div className="flex gap-2 pt-4">
                  <button 
                    type="submit"
                    className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider shadow-md cursor-pointer text-center"
                  >
                    {editingOpportunity ? "Save Changes" : "Create Posting"}
                  </button>
                  <button 
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-5 py-3 border border-indigo-100 hover:bg-indigo-50 text-slate-550 rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {showDeleteConfirm && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowDeleteConfirm(null)}
              className="fixed inset-0 bg-indigo-950/20 backdrop-blur-md z-[80]"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] max-w-sm bg-white border border-indigo-100/50 rounded-[2rem] p-6 shadow-2xl z-[90] flex flex-col gap-4 font-sans text-slate-700 text-center"
            >
              <h3 className="text-lg font-black text-indigo-950">Confirm Deletion</h3>
              <p className="text-xs md:text-sm text-slate-500 font-semibold leading-relaxed">
                Are you sure you want to permanently delete this opportunity? This action cannot be undone.
              </p>
              <div className="flex gap-2 pt-2 select-none">
                <button 
                  onClick={handleDeleteConfirm}
                  className="flex-1 py-3 bg-red-650 hover:bg-red-750 text-white rounded-xl text-xs font-bold uppercase tracking-wider shadow-md cursor-pointer"
                >
                  Delete
                </button>
                <button 
                  onClick={() => setShowDeleteConfirm(null)}
                  className="flex-1 py-3 border border-indigo-100 hover:bg-indigo-50 text-slate-550 rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </StudentLayout>
  );
};

export default AdminInternships;
