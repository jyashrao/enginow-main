// src/pages/Resources.jsx
import React, { useState, useEffect } from 'react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import GlassCard from '../components/ui/GlassCard';
import StudentLayout from '../components/layout/StudentLayout';
import { Link } from 'react-router-dom';
import { FileText, Download, Search, HelpCircle, ArrowLeft, Upload, Trash2 } from 'lucide-react';
import { fetchResources, uploadResource, deleteResource } from '../services/api';
import { CelestialBackground } from '../components/ui/CelestialBackground';
import toast, { Toaster } from 'react-hot-toast';

const Resources = () => {
  const [resources, setResources] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Upload form state
  const [uploadName, setUploadName] = useState('');
  const [pdfBase64, setPdfBase64] = useState('');
  const [pdfFileName, setPdfFileName] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const token = localStorage.getItem('token');
  const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
  const canModify = userInfo.role === 'Admin' || userInfo.role === 'Educator';

  useEffect(() => {
    loadResourcesList();
  }, []);

  const loadResourcesList = async () => {
    setIsLoading(true);
    try {
      const data = await fetchResources(token);
      setResources(data);
    } catch (err) {
      toast.error("Failed to load resources");
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.type !== 'application/pdf') {
      toast.error("Please upload a PDF file only");
      return;
    }
    
    // Check file size (max 5MB to avoid database size limit issues on Mongoose)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("File is too large! Maximum allowed size is 5MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setPdfBase64(reader.result);
      setPdfFileName(file.name);
      if (!uploadName) {
        // Pre-fill resource name with file name (without extension)
        setUploadName(file.name.replace(/\.[^/.]+$/, ""));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!uploadName || !pdfBase64) {
      toast.error("Please provide a resource name and select a PDF file");
      return;
    }

    setIsUploading(true);
    const toastId = toast.loading("Uploading resource...");
    try {
      const newResource = await uploadResource({ name: uploadName, url: pdfBase64, type: 'PDF' }, token);
      toast.success("Resource uploaded successfully!", { id: toastId });
      
      // Reset form
      setUploadName('');
      setPdfBase64('');
      setPdfFileName('');
      
      // Refresh list
      setResources([newResource, ...resources]);
    } catch (err) {
      toast.error(err.message || "Failed to upload resource", { id: toastId });
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteResource = async (id) => {
    if (!window.confirm("Are you sure you want to delete this resource?")) return;
    
    const toastId = toast.loading("Deleting resource...");
    try {
      await deleteResource(id, token);
      toast.success("Resource deleted successfully!", { id: toastId });
      setResources(resources.filter(res => res._id !== id));
    } catch (err) {
      toast.error("Failed to delete resource", { id: toastId });
    }
  };

  const filteredResources = resources.filter(res => 
    res.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (res.uploadedBy?.name && res.uploadedBy.name.toLowerCase().includes(searchTerm.toLowerCase()))
  );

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
          <FileText className="text-indigo-600 animate-pulse" size={14} />
          <span>Course Resources</span>
        </div>
        <h1 className="text-4xl md:text-6xl font-black text-indigo-950 tracking-tight leading-tight">
          Resource <span className="bg-gradient-to-r from-indigo-600 via-purple-650 to-indigo-500 bg-clip-text text-transparent">Library</span>
        </h1>
        <p className="text-slate-600 text-lg max-w-2xl mx-auto font-medium">
          View, open, and manage course PDF resources and developer documents.
        </p>
      </div>

      {/* Upload Form - Admin & Educator only */}
      {canModify && (
        <GlassCard className="max-w-4xl mx-auto p-6 md:p-8 bg-white border border-indigo-50/50 shadow-md rounded-[2.5rem]">
          <h2 className="text-lg md:text-xl font-black text-indigo-950 mb-4 flex items-center gap-2">
            <Upload className="text-indigo-600" size={20} />
            <span>Upload New PDF Resource</span>
          </h2>
          <form onSubmit={handleUploadSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
            <div className="space-y-2 md:col-span-1 text-left">
              <label className="block text-xs font-bold text-indigo-950 uppercase tracking-wider mb-2">Resource Title</label>
              <input 
                type="text" 
                placeholder="e.g. DSA Cheat Sheet"
                value={uploadName}
                onChange={(e) => setUploadName(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-indigo-50/50 focus:outline-none focus:border-indigo-500 text-sm font-semibold text-indigo-950"
              />
            </div>
            
            <div className="space-y-2 md:col-span-1 text-left">
              <label className="block text-xs font-bold text-indigo-950 uppercase tracking-wider mb-2">PDF File</label>
              <div className="relative w-full h-[46px] rounded-xl bg-slate-50 border border-indigo-50/50 focus-within:border-indigo-500 flex items-center justify-between px-3 cursor-pointer">
                <span className="text-xs font-semibold text-slate-500 truncate pr-2">
                  {pdfFileName || "Select PDF file..."}
                </span>
                <span className="bg-indigo-550 text-indigo-750 text-[10px] font-black px-2.5 py-1 rounded-lg uppercase tracking-wider shrink-0 select-none bg-indigo-50 text-indigo-700">
                  Browse
                </span>
                <input 
                  type="file" 
                  accept="application/pdf"
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
              </div>
            </div>

            <div className="md:col-span-1">
              <button 
                type="submit" 
                disabled={isUploading}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white rounded-xl text-xs font-black shadow-md transition-all cursor-pointer flex items-center justify-center gap-2 uppercase tracking-widest"
              >
                Upload Resource
              </button>
            </div>
          </form>
        </GlassCard>
      )}

      {/* Search Bar */}
      <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-4">
        <GlassCard hoverEffect={false} className="md:col-span-2 p-3 bg-white border-indigo-50/50 shadow-md rounded-2xl">
          <div className="relative flex items-center">
            <Search className="text-indigo-600 ml-2 mr-2" size={16} />
            <input 
              type="text" 
              placeholder="Search resources by keyword..."
              className="w-full bg-transparent border-none text-indigo-950 text-sm font-sans focus:outline-none placeholder-slate-400"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </GlassCard>

        <GlassCard hoverEffect={false} className="p-3 bg-white border-indigo-50/50 shadow-md rounded-2xl flex items-center justify-between text-xs font-sans text-slate-500">
          <span>Resources Available:</span>
          <span className="text-indigo-600 font-bold">{filteredResources.length} Documents</span>
        </GlassCard>
      </div>

      {/* Resources List */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-[140px] bg-white/50 border border-indigo-50/40 animate-pulse rounded-[2rem]"></div>
          ))}
        </div>
      ) : filteredResources.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredResources.map((res) => {
            const fileExt = res.type?.toLowerCase() || 'pdf';
            return (
              <GlassCard 
                key={res._id} 
                className="group flex flex-col justify-between bg-white border border-indigo-50/40 text-slate-700 shadow-md hover:shadow-lg hover:border-indigo-400/40 transition-all duration-500 p-0 overflow-hidden rounded-[2.5rem]"
              >
                {/* File Tab Header */}
                <div className="bg-indigo-50/20 px-4 py-2.5 border-b border-indigo-100/30 flex items-center justify-between font-sans text-xs text-slate-500 select-none">
                  <span className="flex items-center gap-1.5 font-semibold text-indigo-700">
                    <FileText size={12} /> Resource Document
                  </span>
                  <span className="text-indigo-650 font-bold uppercase text-[10px]">
                    {fileExt.toUpperCase()}
                  </span>
                </div>

                <div className="p-6 flex flex-col justify-between flex-grow space-y-4">
                  <div className="space-y-2 text-left">
                    <span className="bg-indigo-50 border border-indigo-100/35 text-indigo-700 text-[10px] font-sans font-bold px-2.5 py-0.5 rounded-full uppercase block w-fit">
                      {res.type || 'Syllabus'}
                    </span>
                    <h3 className="text-base font-bold text-indigo-950 group-hover:text-indigo-600 transition-colors truncate">
                      {res.name}
                    </h3>
                    <p className="text-slate-500 text-xs font-sans truncate font-medium">
                      Uploaded by: {res.uploadedBy?.name || 'Admin'}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-indigo-50/50 flex items-center justify-between font-sans text-xs">
                    <span className="text-[10px] font-bold text-indigo-650 uppercase bg-indigo-50 border border-indigo-100/40 px-2.5 py-0.5 rounded-md">
                      {res.uploadedBy?.role || 'Staff'}
                    </span>
                    
                    <div className="flex items-center gap-2">
                      <a 
                        href={res.url} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="text-xs font-bold text-white hover:text-white bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-xl flex items-center gap-1.5 transition-all shadow-md font-sans cursor-pointer"
                      >
                        Open <Download size={12} />
                      </a>
                      
                      {canModify && (
                        <button 
                          onClick={() => handleDeleteResource(res._id)}
                          className="p-2 text-rose-500 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-100 rounded-xl transition-all cursor-pointer"
                          title="Delete Resource"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </GlassCard>
            );
          })}
        </div>
      ) : (
        <div className="max-w-md mx-auto text-center py-16 px-6 bg-white border border-indigo-50/55 rounded-3xl shadow-soft flex flex-col items-center">
          <HelpCircle className="text-indigo-500 mb-4 animate-bounce" size={48} />
          <h3 className="text-xl font-bold text-indigo-950 mb-2">🌸 No Resources Found</h3>
          <p className="text-slate-500 text-sm font-sans">
            No resources match your search query.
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

export default Resources;
