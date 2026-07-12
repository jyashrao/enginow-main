import React, { useState, useEffect } from 'react';
import StudentLayout from '../components/layout/StudentLayout';
import GlassCard from '../components/ui/GlassCard';
import PillButton from '../components/ui/PillButton';
import { 
  Edit3, CheckCircle, XCircle, Search, 
  ExternalLink, User, Calendar, X, Eye, Plus
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import { moderateBlog, fetchAdminBlogs } from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const AdminBlogs = () => {
  const navigate = useNavigate();
  const [blogs, setBlogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState('Pending'); // Pending | Approved
  const [selectedBlog, setSelectedBlog] = useState(null);

  const token = localStorage.getItem('token');

  useEffect(() => {
    loadBlogs();
  }, [filter]);

  const loadBlogs = async () => {
    setIsLoading(true);
    try {
      const data = await fetchAdminBlogs(filter, token);
      setBlogs(data);
    } catch (err) {
      toast.error("Failed to load blogs");
    } finally {
      setIsLoading(false);
    }
  };

  const handleModeration = async (id, approve) => {
    const loading = toast.loading(approve ? "Approving..." : "Rejecting...");
    try {
      await moderateBlog(id, approve, token);
      toast.success(approve ? "Blog Approved!" : "Blog Rejected", { id: loading });
      setBlogs(blogs.filter(b => b._id !== id));
      if (selectedBlog && selectedBlog._id === id) {
        setSelectedBlog(null);
      }
    } catch (err) {
      toast.error("Moderation failed", { id: loading });
    }
  };

  const handleBypassAll = async () => {
    if (blogs.length === 0) return;
    if (window.confirm("Are you sure you want to bypass moderation and approve all pending blogs?")) {
      const loading = toast.loading("Bypassing moderation for all pending blogs...");
      try {
        await Promise.all(blogs.map(blog => moderateBlog(blog._id, true, token)));
        toast.success("All blogs approved via bypass!", { id: loading });
        setBlogs([]);
      } catch (err) {
        toast.error("Bypass failed, some blogs could not be approved", { id: loading });
        loadBlogs();
      }
    }
  };

  return (
    <StudentLayout>
      <Toaster position="top-right" />
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-indigo-950 flex items-center gap-3">
              <Edit3 className="text-indigo-600" size={32} />
              Blog Moderation
            </h1>
            <p className="text-slate-500 font-semibold mt-1">Review and approve student-contributed articles.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <PillButton 
              variant="primary" 
              onClick={() => navigate('/admin/write-blog')} 
              className="cursor-pointer"
            >
              <Plus size={18}/> Write Blog
            </PillButton>
            {filter === 'Pending' && blogs.length > 0 && (
              <button 
                onClick={handleBypassAll}
                className="px-4 py-2 bg-indigo-50 border border-indigo-100 text-indigo-950 rounded-xl text-xs font-black hover:bg-indigo-100/70 transition-all cursor-pointer"
              >
                ⚡ Bypass & Approve All
              </button>
            )}
            <div className="flex bg-gray-100 p-1 rounded-xl">
               {['Pending', 'Approved'].map(f => (
                 <button 
                   key={f}
                   onClick={() => setFilter(f)}
                   className={`px-6 py-2 rounded-lg text-xs font-black transition-all cursor-pointer ${filter === f ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'}`}
                 >
                   {f}
                 </button>
               ))}
            </div>
          </div>
        </div>

        {/* Blog List */}
        <div className="grid grid-cols-1 gap-6">
          {isLoading ? [1,2].map(i => <div key={i} className="h-40 bg-gray-50 animate-pulse rounded-3xl"></div>) : 
            blogs.map(blog => (
              <GlassCard key={blog._id} className="p-6 bg-white border-indigo-50/50 shadow-sm hover:border-indigo-400/30 transition-all flex flex-col md:flex-row gap-6">
                <div className="w-full md:w-48 h-32 bg-gray-100 rounded-2xl shrink-0 overflow-hidden flex items-center justify-center">
                   {blog.images && blog.images.length > 0 && blog.images[0] ? (
                     <img src={blog.images[0]} className="w-full h-full object-cover" />
                   ) : (
                     <Edit3 className="text-gray-300" size={32} />
                   )}
                </div>
                <div className="flex-1 flex flex-col">
                   <div className="flex justify-between items-start mb-2">
                      <h3 
                        onClick={() => setSelectedBlog(blog)}
                        className="text-xl font-bold text-indigo-950 hover:text-indigo-600 cursor-pointer transition-colors"
                      >
                        {blog.title}
                      </h3>
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => setSelectedBlog(blog)}
                          className="p-2 text-slate-400 hover:text-indigo-600 transition-all cursor-pointer"
                          title="View Full Content"
                        >
                          <Eye size={18}/>
                        </button>
                      </div>
                   </div>
                   <p className="text-sm text-slate-500 line-clamp-2 mb-4">{blog.content}</p>
                   
                   <div className="mt-auto flex flex-col md:flex-row md:items-center justify-between gap-4 pt-4 border-t border-indigo-50/50">
                      <div className="flex items-center gap-4 text-xs font-bold text-slate-500">
                         <span className="flex items-center gap-1.5"><User size={14} className="text-indigo-600"/> {blog.author?.name || 'Anonymous'}</span>
                         <span className="flex items-center gap-1.5"><Calendar size={14} className="text-indigo-600"/> {new Date(blog.createdAt).toLocaleDateString()}</span>
                      </div>
                      
                      <div className="flex items-center gap-2">
                         {filter === 'Pending' ? (
                           <>
                             <button onClick={() => handleModeration(blog._id, true)} className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-black hover:bg-emerald-700 transition-all cursor-pointer"><CheckCircle size={14}/> Approve</button>
                             <button onClick={() => handleModeration(blog._id, false)} className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-xl text-xs font-black hover:bg-red-100 transition-all cursor-pointer"><XCircle size={14}/> Reject</button>
                           </>
                         ) : (
                           <button onClick={() => handleModeration(blog._id, false)} className="px-4 py-2 bg-gray-50 text-slate-500 rounded-xl text-xs font-black hover:bg-gray-100 transition-all cursor-pointer">Move to Draft</button>
                         )}
                      </div>
                   </div>
                </div>
              </GlassCard>
            ))
          }
          {!isLoading && blogs.length === 0 && (
            <div className="py-20 text-center bg-gray-50 rounded-[2.5rem] border-2 border-dashed border-gray-100">
               <p className="text-slate-500 font-bold">No {filter.toLowerCase()} blogs found.</p>
            </div>
          )}
        </div>

        {/* View Blog Modal */}
        <AnimatePresence>
          {selectedBlog && (
            <>
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-indigo-950/20 backdrop-blur-md z-[80]"
                onClick={() => setSelectedBlog(null)}
              />
              <motion.div 
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] max-w-3xl max-h-[85vh] bg-white/95 backdrop-blur-xl border border-indigo-100/50 rounded-[2rem] p-8 shadow-2xl z-[90] flex flex-col gap-6 overflow-y-auto"
              >
                <div className="flex justify-between items-start border-b border-indigo-50/50 pb-4">
                  <div>
                    <h3 className="text-2xl font-black text-indigo-950">{selectedBlog.title}</h3>
                    <div className="flex items-center gap-4 text-xs font-bold text-slate-500 mt-2">
                       <span className="flex items-center gap-1.5"><User size={14} className="text-indigo-600"/> {selectedBlog.author?.name || 'Anonymous'} ({selectedBlog.author?.email || 'No email'})</span>
                       <span className="flex items-center gap-1.5"><Calendar size={14} className="text-indigo-600"/> {new Date(selectedBlog.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <button onClick={() => setSelectedBlog(null)} className="p-1 text-slate-400 hover:text-indigo-950 cursor-pointer">
                    <X size={20} />
                  </button>
                </div>

                {selectedBlog.images && selectedBlog.images.length > 0 && selectedBlog.images[0] && (
                  <div className="w-full h-64 bg-slate-100 rounded-2xl overflow-hidden shrink-0">
                    <img src={selectedBlog.images[0]} className="w-full h-full object-cover" />
                  </div>
                )}

                <div className="text-slate-600 text-sm leading-relaxed whitespace-pre-line font-medium">
                  {selectedBlog.content}
                </div>

                <div className="flex justify-end gap-3 border-t border-indigo-50/50 pt-6 mt-4">
                  {filter === 'Pending' ? (
                    <>
                      <button 
                        onClick={() => handleModeration(selectedBlog._id, true)} 
                        className="flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-full text-xs font-black hover:bg-emerald-700 transition-all cursor-pointer"
                      >
                        <CheckCircle size={14}/> Approve Blog
                      </button>
                      <button 
                        onClick={() => handleModeration(selectedBlog._id, false)} 
                        className="flex items-center gap-2 px-6 py-3 bg-red-50 text-red-600 rounded-full text-xs font-black hover:bg-red-100 transition-all cursor-pointer"
                      >
                        <XCircle size={14}/> Reject Blog
                      </button>
                    </>
                  ) : (
                    <button 
                      onClick={() => handleModeration(selectedBlog._id, false)} 
                      className="px-6 py-3 bg-gray-50 text-slate-500 rounded-full text-xs font-black hover:bg-gray-100 transition-all cursor-pointer"
                    >
                      Move to Draft
                    </button>
                  )}
                  <button 
                    onClick={() => setSelectedBlog(null)} 
                    className="px-6 py-3 border border-indigo-100 hover:bg-indigo-50/30 text-indigo-950 font-bold rounded-full text-xs cursor-pointer bg-white"
                  >
                    Close
                  </button>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

      </div>
    </StudentLayout>
  );
};

export default AdminBlogs;
