import React, { useState, useEffect } from 'react';
import StudentLayout from '../components/layout/StudentLayout';
import GlassCard from '../components/ui/GlassCard';
import PillButton from '../components/ui/PillButton';
import { 
  Edit3, CheckCircle, XCircle, Search, 
  ExternalLink, User, Calendar 
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import { moderateBlog, fetchAdminBlogs } from '../services/api';

const AdminBlogs = () => {
  const [blogs, setBlogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState('Pending'); // Pending | Approved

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
    } catch (err) {
      toast.error("Moderation failed", { id: loading });
    }
  };

  return (
    <StudentLayout>
      <Toaster position="top-right" />
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-text-main flex items-center gap-3">
              <Edit3 className="text-accent-blue" size={32} />
              Blog Moderation
            </h1>
            <p className="text-text-muted font-medium mt-1">Review and approve student-contributed articles.</p>
          </div>
          <div className="flex bg-gray-100 p-1 rounded-xl">
             {['Pending', 'Approved'].map(f => (
               <button 
                 key={f}
                 onClick={() => setFilter(f)}
                 className={`px-6 py-2 rounded-lg text-xs font-black transition-all ${filter === f ? 'bg-white text-accent-blue shadow-sm' : 'text-text-muted'}`}
               >
                 {f}
               </button>
             ))}
          </div>
        </div>

        {/* Blog List */}
        <div className="grid grid-cols-1 gap-6">
          {isLoading ? [1,2].map(i => <div key={i} className="h-40 bg-gray-50 animate-pulse rounded-3xl"></div>) : 
            blogs.map(blog => (
              <GlassCard key={blog._id} className="p-6 bg-white border-gray-100 shadow-soft hover:border-accent-blue/30 transition-all flex flex-col md:flex-row gap-6">
                <div className="w-full md:w-48 h-32 bg-gray-100 rounded-2xl shrink-0 overflow-hidden flex items-center justify-center">
                   {blog.image ? <img src={blog.image} className="w-full h-full object-cover" /> : <Edit3 className="text-gray-300" size={32} />}
                </div>
                <div className="flex-1 flex flex-col">
                   <div className="flex justify-between items-start mb-2">
                      <h3 className="text-xl font-bold text-text-main">{blog.title}</h3>
                      <div className="flex items-center gap-2">
                        <button className="p-2 text-gray-400 hover:text-accent-blue transition-all"><ExternalLink size={18}/></button>
                      </div>
                   </div>
                   <p className="text-sm text-text-muted line-clamp-2 mb-4">{blog.content}</p>
                   
                   <div className="mt-auto flex flex-col md:flex-row md:items-center justify-between gap-4 pt-4 border-t border-gray-50">
                      <div className="flex items-center gap-4 text-xs font-bold text-text-muted">
                         <span className="flex items-center gap-1.5"><User size={14} className="text-accent-blue"/> {blog.author?.name}</span>
                         <span className="flex items-center gap-1.5"><Calendar size={14} className="text-accent-blue"/> {new Date(blog.createdAt).toLocaleDateString()}</span>
                      </div>
                      
                      <div className="flex items-center gap-2">
                         {filter === 'Pending' ? (
                           <>
                             <button onClick={() => handleModeration(blog._id, true)} className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white rounded-xl text-xs font-black hover:bg-green-600 transition-all"><CheckCircle size={14}/> Approve</button>
                             <button onClick={() => handleModeration(blog._id, false)} className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-xl text-xs font-black hover:bg-red-100 transition-all"><XCircle size={14}/> Reject</button>
                           </>
                         ) : (
                           <button onClick={() => handleModeration(blog._id, false)} className="px-4 py-2 bg-gray-50 text-text-muted rounded-xl text-xs font-black hover:bg-gray-100 transition-all">Move to Draft</button>
                         )}
                      </div>
                   </div>
                </div>
              </GlassCard>
            ))
          }
          {!isLoading && blogs.length === 0 && (
            <div className="py-20 text-center bg-gray-50 rounded-[2.5rem] border-2 border-dashed border-gray-100">
               <p className="text-text-muted font-bold">No {filter.toLowerCase()} blogs found.</p>
            </div>
          )}
        </div>

      </div>
    </StudentLayout>
  );
};

export default AdminBlogs;
