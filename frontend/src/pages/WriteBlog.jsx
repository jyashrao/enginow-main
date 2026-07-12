import React, { useState } from 'react';
import StudentLayout from '../components/layout/StudentLayout';
import GlassCard from '../components/ui/GlassCard';
import PillButton from '../components/ui/PillButton';
import { 
  Edit3, Image as ImageIcon, Send, X, 
  Plus, CheckCircle, Info 
} from 'lucide-react';
import { createBlog } from '../services/api';
import toast, { Toaster } from 'react-hot-toast';

const WriteBlog = () => {
  const [formData, setFormData] = useState({ title: '', content: '', images: [] });
  const [newImageUrl, setNewImageUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const token = localStorage.getItem('token');
  const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');

  const addImage = () => {
    if (!newImageUrl) return;
    if (formData.images.length >= 5) return toast.error("Max 5 images allowed");
    setFormData({ ...formData, images: [...formData.images, newImageUrl] });
    setNewImageUrl('');
  };

  const removeImage = (index) => {
    setFormData({ ...formData, images: formData.images.filter((_, i) => i !== index) });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.content.length < 100) return toast.error("Content too short! Write at least 100 chars.");
    
    setIsLoading(true);
    const loading = toast.loading("Publishing blog...");
    
    try {
      await createBlog(formData, token);
      const successMsg = ['Educator', 'Admin'].includes(userInfo.role) ? "Published instantly!" : "Submitted for admin review.";
      toast.success(`Success! ${successMsg}`, { id: loading });
      setFormData({ title: '', content: '', images: [] });
    } catch (err) {
      toast.error("Failed to post blog", { id: loading });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <StudentLayout>
      <Toaster position="top-right" />
      <div className="max-w-4xl mx-auto space-y-8 pb-20">
        
        {/* Header */}
        <div className="flex items-center justify-between">
           <div>
              <h1 className="text-3xl font-black text-text-main flex items-center gap-3">
                 <Edit3 className="text-accent-blue" size={32} />
                 Write a Blog
              </h1>
              <p className="text-text-muted font-medium mt-1">Share your knowledge with the community.</p>
           </div>
           {['Educator', 'Admin'].includes(userInfo.role) && (
             <div className="flex items-center gap-2 bg-green-50 text-green-700 px-4 py-2 rounded-2xl text-xs font-black border border-green-100">
                <CheckCircle size={16} /> Direct Publishing Active
             </div>
           )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
           <GlassCard className="p-8 bg-white border-gray-100 shadow-soft">
              <div className="space-y-6">
                 {/* Title */}
                 <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-text-muted ml-1">Blog Title</label>
                    <input 
                      type="text" required
                      placeholder="Enter a catchy title..."
                      className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-accent-blue/20 outline-none text-xl font-extrabold text-text-main placeholder:text-gray-300"
                      value={formData.title}
                      onChange={(e) => setFormData({...formData, title: e.target.value})}
                    />
                 </div>

                 {/* Content */}
                 <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-text-muted ml-1">Article Content</label>
                    <textarea 
                      required
                      placeholder="Start writing your masterpiece..."
                      className="w-full px-6 py-6 bg-gray-50 border-none rounded-[2rem] focus:ring-2 focus:ring-accent-blue/20 outline-none text-base font-medium text-text-main min-h-[400px] resize-none leading-relaxed"
                      value={formData.content}
                      onChange={(e) => setFormData({...formData, content: e.target.value})}
                    ></textarea>
                 </div>
              </div>
           </GlassCard>

           {/* Image Gallery Manager */}
           <GlassCard className="p-8 bg-white border-gray-100 shadow-soft">
              <div className="flex items-center justify-between mb-6">
                 <h2 className="text-lg font-black text-text-main flex items-center gap-2">
                    <ImageIcon className="text-accent-blue" size={20}/>
                    Image Gallery
                 </h2>
                 <span className="text-[10px] font-black text-text-muted uppercase tracking-tighter">{formData.images.length}/5 Images</span>
              </div>

              <div className="flex gap-4 mb-6">
                 <input 
                   type="text" 
                   placeholder="Paste image URL here..."
                   className="flex-1 px-4 py-3 bg-gray-50 border-none rounded-xl text-sm font-bold focus:ring-2 focus:ring-accent-blue/20 outline-none"
                   value={newImageUrl}
                   onChange={(e) => setNewImageUrl(e.target.value)}
                 />
                 <button 
                   type="button"
                   onClick={addImage}
                   className="px-6 bg-accent-blue text-white rounded-xl font-black text-xs hover:scale-105 transition-transform"
                 >
                    Add
                 </button>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                 {formData.images.map((url, idx) => (
                   <div key={idx} className="aspect-square bg-gray-100 rounded-2xl relative group overflow-hidden">
                      <img src={url} className="w-full h-full object-cover" />
                      <button 
                        type="button"
                        onClick={() => removeImage(idx)}
                        className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                         <X size={14} />
                      </button>
                   </div>
                 ))}
                 {formData.images.length === 0 && (
                   <div className="col-span-full py-8 text-center border-2 border-dashed border-gray-100 rounded-3xl">
                      <Info className="mx-auto text-gray-200 mb-2" size={24}/>
                      <p className="text-xs text-text-muted font-medium">Add up to 5 images to make your blog stand out.</p>
                   </div>
                 )}
              </div>
           </GlassCard>

           <div className="flex justify-end pt-4">
              <PillButton variant="primary" type="submit" disabled={isLoading} className="px-10 py-4 shadow-glow">
                 Publish Article <Send size={18} />
              </PillButton>
           </div>
        </form>

      </div>
    </StudentLayout>
  );
};

export default WriteBlog;
