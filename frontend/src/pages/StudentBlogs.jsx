import React, { useState, useEffect } from 'react';
import StudentLayout from '../components/layout/StudentLayout';
import GlassCard from '../components/ui/GlassCard';
import { fetchBlogs, createBlog } from '../services/api';
import { 
  Edit3, BookOpen, Send, X, Plus, Calendar, 
  ArrowRight, CheckCircle, Info, MessageSquare, Search
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast, { Toaster } from 'react-hot-toast';

const StudentBlogs = () => {
  const [activeTab, setActiveTab] = useState('Browse'); // Browse | Write
  const [blogs, setBlogs] = useState([]);
  const [selectedBlog, setSelectedBlog] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Write Blog Form State
  const [formData, setFormData] = useState({ title: '', content: '', images: [] });
  const [newImageUrl, setNewImageUrl] = useState('');
  const [isSubmitLoading, setIsSubmitLoading] = useState(false);

  const token = localStorage.getItem('token');
  const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');

  useEffect(() => {
    if (activeTab === 'Browse') {
      loadBlogs();
    }
  }, [activeTab]);

  const loadBlogs = async () => {
    setIsLoading(true);
    try {
      const data = await fetchBlogs();
      setBlogs(data);
    } catch (err) {
      toast.error("Failed to load articles");
    } finally {
      setIsLoading(false);
    }
  };

  const addImage = () => {
    if (!newImageUrl) return;
    if (formData.images.length >= 5) return toast.error("Max 5 images allowed");
    setFormData({ ...formData, images: [...formData.images, newImageUrl] });
    setNewImageUrl('');
  };

  const removeImage = (index) => {
    setFormData({ ...formData, images: formData.images.filter((_, i) => i !== index) });
  };

  const handleBlogSubmit = async (e) => {
    e.preventDefault();
    if (formData.content.length < 100) return toast.error("Content too short! Write at least 100 characters.");
    
    setIsSubmitLoading(true);
    const loadingToast = toast.loading("Submitting blog...");
    
    try {
      await createBlog(formData, token);
      const successMsg = userInfo.role === 'Educator' || userInfo.role === 'Admin' 
        ? "Published instantly!" 
        : "Submitted for admin moderation review.";
      
      toast.success(`Success! ${successMsg}`, { id: loadingToast });
      setFormData({ title: '', content: '', images: [] });
      setActiveTab('Browse');
    } catch (err) {
      toast.error("Failed to submit blog", { id: loadingToast });
    } finally {
      setIsSubmitLoading(false);
    }
  };

  const filteredBlogs = blogs.filter(blog => 
    blog.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    blog.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <StudentLayout>
      <Toaster position="top-right" />
      <div className="max-w-7xl mx-auto space-y-8 pb-20">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-text-main flex items-center gap-3">
              <Edit3 className="text-indigo-600" size={32} />
              Blogs Hub
            </h1>
            <p className="text-text-muted font-medium mt-1">Read publications or share your own knowledge with our community.</p>
          </div>

          {/* Tabs */}
          <div className="flex bg-slate-100 p-1 rounded-2xl shrink-0 select-none">
            <button 
              onClick={() => setActiveTab('Browse')}
              className={`px-6 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${activeTab === 'Browse' ? 'bg-white text-indigo-650 shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
            >
              Browse Articles
            </button>
            <button 
              onClick={() => setActiveTab('Write')}
              className={`px-6 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${activeTab === 'Write' ? 'bg-white text-indigo-650 shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
            >
              Write Article
            </button>
          </div>
        </div>

        {activeTab === 'Browse' ? (
          <div className="space-y-6">
            {/* Search Bar */}
            <div className="max-w-md">
              <GlassCard hoverEffect={false} className="p-3 bg-white border-slate-100 shadow-soft">
                <div className="relative flex items-center">
                  <Search className="text-indigo-600 ml-1 mr-2" size={16} />
                  <input 
                    type="text" 
                    placeholder="Search articles by title or keyword..."
                    className="w-full bg-transparent border-none text-slate-800 text-sm font-sans focus:outline-none placeholder-slate-400"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </GlassCard>
            </div>

            {/* Articles Grid */}
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-[280px] bg-slate-50 animate-pulse rounded-[2.5rem]"></div>
                ))}
              </div>
            ) : filteredBlogs.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredBlogs.map(blog => (
                  <GlassCard key={blog._id} className="group flex flex-col justify-between bg-white border-slate-100 shadow-soft hover:shadow-md transition-all p-6 rounded-[2.5rem]">
                    <div className="space-y-4">
                      {/* Meta info */}
                      <div className="flex items-center gap-2 text-[10px] font-black text-indigo-600 uppercase tracking-widest">
                        <span>Article</span>
                        <span>•</span>
                        <span className="flex items-center gap-1"><Calendar size={12}/> {new Date(blog.createdAt).toLocaleDateString()}</span>
                      </div>
                      
                      <h3 className="text-lg font-black text-indigo-950 leading-tight group-hover:text-indigo-650 transition-colors line-clamp-2">
                        {blog.title}
                      </h3>
                      
                      <p className="text-xs text-slate-500 font-medium line-clamp-3 leading-relaxed">
                        {blog.content}
                      </p>
                    </div>

                    <div className="pt-4 mt-6 border-t border-slate-50 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {blog.author?.picture ? (
                          <img src={blog.author.picture} alt={blog.author.name} className="w-8 h-8 rounded-full object-cover border border-indigo-100" />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-indigo-50 border border-indigo-100/30 flex items-center justify-center text-indigo-650 font-sans font-bold text-xs">
                            {blog.author?.name?.charAt(0) || 'U'}
                          </div>
                        )}
                        <div className="flex flex-col text-left">
                          <span className="text-xs text-slate-500 font-bold leading-tight truncate max-w-[120px]">{blog.author?.name || 'Anonymous'}</span>
                          {blog.author?.email && (
                            <span className="text-[9px] text-slate-400 font-semibold mt-0.5 truncate max-w-[120px]">{blog.author.email}</span>
                          )}
                        </div>
                      </div>
                      
                      <button 
                        onClick={() => setSelectedBlog(blog)}
                        className="flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-white bg-indigo-600 hover:bg-indigo-700 px-3.5 py-2 rounded-xl transition-all shadow-sm cursor-pointer"
                      >
                        Read <ArrowRight size={12} />
                      </button>
                    </div>
                  </GlassCard>
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-slate-50 rounded-[2.5rem] border-2 border-dashed border-slate-100 max-w-lg mx-auto">
                <BookOpen className="text-slate-400 mx-auto mb-4" size={48} />
                <h3 className="font-bold text-indigo-950">No Publications Found</h3>
                <p className="text-slate-500 text-xs mt-1">No articles match your search parameters.</p>
              </div>
            )}
          </div>
        ) : (
          /* Write Blog Form */
          <form onSubmit={handleBlogSubmit} className="space-y-6 max-w-4xl">
            <GlassCard className="p-8 bg-white border-slate-100 shadow-soft">
              <div className="space-y-6">
                <div className="bg-indigo-50/40 p-4 border border-indigo-100/20 rounded-2xl flex items-start gap-3 select-none">
                  <Info className="text-indigo-600 shrink-0 mt-0.5" size={16} />
                  <div className="text-xs text-slate-600 font-medium leading-relaxed">
                    <strong>Note:</strong> Articles posted by students are saved under <strong>Pending status</strong>. Once an administrator validates the submission, it will immediately go live on the public feed.
                  </div>
                </div>

                {/* Title */}
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Blog Title</label>
                  <input 
                    type="text" required
                    placeholder="Enter a catchy title..."
                    className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none text-lg font-extrabold text-slate-900 placeholder:text-slate-300"
                    value={formData.title}
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                  />
                </div>

                {/* Content */}
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Article Content</label>
                  <textarea 
                    required
                    placeholder="Start writing your knowledge article (minimum 100 characters)..."
                    className="w-full px-5 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none text-sm font-medium text-slate-800 min-h-[300px] resize-none leading-relaxed"
                    value={formData.content}
                    onChange={(e) => setFormData({...formData, content: e.target.value})}
                  />
                </div>

                {/* Images */}
                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Supporting Images (optional)</label>
                    <div className="flex gap-2 mt-2">
                      <input 
                        type="url"
                        placeholder="Paste image link URL here..."
                        className="w-full px-4 py-2 bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-xs font-semibold"
                        value={newImageUrl}
                        onChange={(e) => setNewImageUrl(e.target.value)}
                      />
                      <button 
                        type="button" 
                        onClick={addImage}
                        className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 cursor-pointer shrink-0"
                      >
                        Add
                      </button>
                    </div>
                  </div>

                  {formData.images.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {formData.images.map((img, idx) => (
                        <div key={idx} className="relative w-20 h-20 rounded-xl overflow-hidden border border-slate-150 group">
                          <img src={img} alt="attached" className="w-full h-full object-cover" />
                          <button 
                            type="button"
                            onClick={() => removeImage(idx)}
                            className="absolute top-1 right-1 bg-rose-500 text-white p-1 rounded-full hover:bg-rose-600 transition-all cursor-pointer"
                          >
                            <X size={10} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Buttons */}
                <div className="flex gap-2 pt-4">
                  <button 
                    type="submit"
                    disabled={isSubmitLoading}
                    className="px-8 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold uppercase tracking-wider shadow-md cursor-pointer flex items-center gap-2"
                  >
                    <Send size={14} /> Submit Article
                  </button>
                </div>

              </div>
            </GlassCard>
          </form>
        )}

      </div>

      {/* Blog Details Modal */}
      <AnimatePresence>
        {selectedBlog && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedBlog(null)}
              className="fixed inset-0 bg-indigo-950/20 backdrop-blur-md z-[80]"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] max-w-3xl max-h-[85vh] bg-white border border-indigo-100/50 rounded-[2rem] p-6 md:p-8 shadow-2xl z-[90] flex flex-col justify-between overflow-hidden font-sans"
            >
              {/* Header */}
              <div className="flex justify-between items-start border-b border-indigo-50/50 pb-4 mb-6 shrink-0">
                <div className="space-y-1 pr-6">
                  <div className="flex items-center gap-2 text-[10px] font-black text-indigo-600 uppercase tracking-widest">
                    <span>Guide</span>
                    <span>•</span>
                    <span className="flex items-center gap-1"><Calendar size={12} /> {new Date(selectedBlog.createdAt).toLocaleDateString()}</span>
                  </div>
                  <h3 className="text-xl md:text-2xl font-black text-indigo-955 leading-tight mt-1">
                    {selectedBlog.title}
                  </h3>
                </div>
                <button 
                  onClick={() => setSelectedBlog(null)} 
                  className="p-1.5 text-slate-400 hover:text-indigo-950 transition-colors cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Scrollable Content */}
              <div className="flex-grow overflow-y-auto pr-2 space-y-6">
                {selectedBlog.images && selectedBlog.images.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-2xl overflow-hidden mb-6">
                    {selectedBlog.images.map((img, idx) => (
                      <img key={idx} src={img} alt={`Blog Image ${idx}`} className="w-full h-48 object-cover rounded-xl border border-indigo-50/55" />
                    ))}
                  </div>
                )}
                <div className="text-xs md:text-sm text-slate-700 leading-relaxed whitespace-pre-line font-medium">
                  {selectedBlog.content}
                </div>
              </div>

              {/* Footer / Author info */}
              <div className="border-t border-indigo-50/50 pt-4 mt-6 flex items-center justify-between shrink-0 select-none">
                <div className="flex items-center gap-3">
                  {selectedBlog.author?.picture ? (
                    <img src={selectedBlog.author.picture} alt={selectedBlog.author.name} className="w-10 h-10 rounded-full object-cover border border-indigo-100" />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-indigo-50 border border-indigo-100/30 flex items-center justify-center text-indigo-650 font-sans font-bold text-sm">
                      {selectedBlog.author?.name?.charAt(0) || 'U'}
                    </div>
                  )}
                  <div>
                    <div className="text-xs font-bold text-indigo-950">{selectedBlog.author?.name || 'Anonymous'}</div>
                    <div className="text-[10px] text-slate-450 font-semibold mt-0.5">{selectedBlog.author?.email || 'No email provided'}</div>
                  </div>
                </div>
                <button 
                  onClick={() => setSelectedBlog(null)}
                  className="px-6 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-750 rounded-xl text-xs font-bold transition-all cursor-pointer"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </StudentLayout>
  );
};

export default StudentBlogs;
