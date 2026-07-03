import React, { useState, useEffect } from 'react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import GlassCard from '../components/ui/GlassCard';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowLeft, Terminal, GitBranch, Calendar, User, Search, BookOpen, X } from 'lucide-react';
import { fetchBlogs } from '../services/api';
import { CelestialBackground } from '../components/ui/CelestialBackground';
import toast, { Toaster } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

const Blogs = () => {
  const [blogs, setBlogs] = useState([]);
  const [selectedBlog, setSelectedBlog] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadBlogs();
  }, []);

  const loadBlogs = async () => {
    try {
      const data = await fetchBlogs();
      setBlogs(data);
    } catch (err) {
      toast.error("Failed to load articles");
    } finally {
      setIsLoading(false);
    }
  };

  const filteredBlogs = blogs.filter(blog => 
    blog.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    (blog.content && blog.content.toLowerCase().includes(searchQuery.toLowerCase()))
  );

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
                <Terminal size={14} className="animate-pulse" />
                <span>Community Articles & Guides</span>
              </div>
              <h1 className="text-4xl md:text-6xl font-black text-indigo-950 tracking-tight leading-tight">
                Community <span className="bg-gradient-to-r from-indigo-600 via-purple-650 to-indigo-500 bg-clip-text text-transparent">Articles & Devlogs</span>
              </h1>
              <p className="text-slate-655 text-lg max-w-2xl mx-auto font-medium">
                Educational guides, engineering walkthroughs, and learning tips published by our contributors.
              </p>
            </div>

            {/* Search Bar */}
            <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-4">
              <GlassCard hoverEffect={false} className="md:col-span-2 p-3 bg-white/80 border-indigo-50/50 shadow-md rounded-2xl">
                <div className="relative flex items-center">
                  <Search className="text-indigo-600 ml-2 mr-2" size={16} />
                  <input 
                    type="text" 
                    placeholder="Search articles by keyword..."
                    className="w-full bg-transparent border-none text-indigo-950 text-sm font-sans focus:outline-none placeholder-slate-400"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </GlassCard>

              <GlassCard hoverEffect={false} className="p-3 bg-white/80 border-indigo-50/50 shadow-md rounded-2xl flex items-center justify-between text-xs font-sans text-slate-500">
                <span>Articles Published:</span>
                <span className="text-indigo-600 font-bold">{filteredBlogs.length} Articles Found</span>
              </GlassCard>
            </div>

            {/* Blog Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {isLoading ? (
                [1, 2, 3].map(i => (
                  <div key={i} className="h-[450px] bg-white/50 border border-indigo-50/40 animate-pulse rounded-[2.5rem]"></div>
                ))
              ) : filteredBlogs.length > 0 ? (
                filteredBlogs.map(blog => {
                  const readTime = Math.max(2, Math.round(blog.content?.length / 600 || 3));
                  return (
                    <GlassCard 
                      key={blog._id} 
                      className="group flex flex-col h-full bg-white/75 border-indigo-50/60 text-slate-700 shadow-lg hover:shadow-xl hover:border-indigo-400/40 transition-all duration-500 overflow-hidden p-0"
                    >
                      {/* Top status bar */}
                      <div className="bg-indigo-50/20 px-4 py-2.5 border-b border-indigo-100/30 flex items-center justify-between font-sans text-xs text-slate-500 select-none">
                        <span className="flex items-center gap-1.5 font-semibold text-indigo-600">
                          <BookOpen size={12} /> Blog Post
                        </span>
                        <span className="text-indigo-600 font-semibold bg-indigo-50/50 border border-indigo-100/30 px-2 py-0.5 rounded-full text-[10px]">
                          {readTime} min read
                        </span>
                      </div>

                      <div className="p-6 md:p-8 flex flex-col flex-1 space-y-4 font-sans">
                        <div className="flex items-center gap-3 text-[10px] font-sans font-bold text-indigo-650 uppercase tracking-widest">
                          <span className="bg-indigo-50 border border-indigo-100/35 px-2 py-0.5 rounded-full">Guide</span>
                          <span>•</span>
                          <span className="flex items-center gap-1"><Calendar size={12} /> {new Date(blog.createdAt).toLocaleDateString()}</span>
                        </div>
                        
                        <h3 className="text-xl font-bold text-indigo-950 group-hover:text-indigo-600 transition-colors line-clamp-2 leading-tight">
                          {blog.title}
                        </h3>
                        
                        <p className="text-slate-600 text-xs line-clamp-3 leading-relaxed flex-grow">
                          {blog.content}
                        </p>
                        
                        <div className="mt-auto flex items-center justify-between pt-4 border-t border-indigo-50/50">
                          <div className="flex items-center gap-2">
                            {blog.author?.picture ? (
                              <img src={blog.author.picture} alt={blog.author.name} className="w-8 h-8 rounded-full object-cover border border-indigo-100" />
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-indigo-50 border border-indigo-100/30 flex items-center justify-center text-indigo-650 font-sans font-bold text-xs">
                                {blog.author?.name?.charAt(0) || 'U'}
                              </div>
                            )}
                            <div className="flex flex-col text-left">
                              <span className="text-xs text-slate-500 font-bold leading-tight">Author: {blog.author?.name || 'Anonymous'}</span>
                              {blog.author?.email && (
                                <span className="text-[10px] text-slate-400 font-semibold mt-0.5 truncate max-w-[150px]">{blog.author.email}</span>
                              )}
                            </div>
                          </div>
                          
                          <button 
                            onClick={() => setSelectedBlog(blog)}
                            className="flex items-center gap-1 text-xs font-sans font-bold text-white group/btn bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-xl transition-all shadow-md cursor-pointer"
                          >
                            Read More <ArrowRight size={14} className="transition-transform group-hover/btn:translate-x-1" />
                          </button>
                        </div>
                      </div>
                    </GlassCard>
                  );
                })
              ) : (
                <div className="col-span-full py-20 text-center bg-white border border-indigo-50/55 rounded-[3rem]">
                  <BookOpen className="text-indigo-500 mx-auto mb-4" size={48} />
                  <p className="text-slate-550 font-sans text-sm">No active articles match your search query.</p>
                </div>
              )}
            </div>

          </div>
        </main>

        <Footer />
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
                  <h3 className="text-xl md:text-2xl font-black text-indigo-950 leading-tight mt-1">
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
    </div>
  );
};

export default Blogs;
