import React, { useState, useEffect } from 'react';
import StudentLayout from '../components/layout/StudentLayout';
import GlassCard from '../components/ui/GlassCard';
import PillButton from '../components/ui/PillButton';
import { 
  Award, Plus, Search, Trash2, User, 
  ShieldCheck, Quote, Star, Clock
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import { fetchSuccessStories, addSuccessStory, deleteSuccessStory } from '../services/api';

const AdminSuccessStories = () => {
  const [stories, setStories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    studentName: '', company: '', role: '', package: '', story: '', studentImage: '', rating: 5
  });

  const token = localStorage.getItem('token');

  useEffect(() => {
    loadStories();
  }, []);

  const loadStories = async () => {
    try {
      const data = await fetchSuccessStories();
      setStories(data);
    } catch (err) {
      toast.error("Failed to load success stories");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const loading = toast.loading("Adding success story...");
    try {
      await addSuccessStory(formData, token);
      toast.success("Success story added!", { id: loading });
      setShowModal(false);
      setFormData({ studentName: '', company: '', role: '', package: '', story: '', studentImage: '', rating: 5 });
      loadStories();
    } catch (err) {
      toast.error(err.message || "Failed to add story", { id: loading });
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this success story?")) {
      const loading = toast.loading("Removing story...");
      try {
        await deleteSuccessStory(id, token);
        toast.success("Story removed", { id: loading });
        setStories(stories.filter(s => s._id !== id));
      } catch (err) {
        toast.error("Failed to remove", { id: loading });
      }
    }
  };

  const filteredStories = stories.filter(s => 
    s.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.company.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <StudentLayout>
      <Toaster position="top-right" />
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-text-main flex items-center gap-3">
              <Award className="text-accent-blue" size={32} />
              Manage Success Stories
            </h1>
            <p className="text-text-muted font-medium mt-1">Publish student placement records and student quotes.</p>
          </div>
          <PillButton variant="primary" onClick={() => setShowModal(true)}>
            <Plus size={18} /> New Story
          </PillButton>
        </div>

        {/* Search */}
        <GlassCard className="p-4 bg-white border-gray-100 shadow-soft">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search stories by student or company..."
              className="w-full pl-10 pr-4 py-3 bg-gray-50 border-none rounded-2xl text-sm focus:ring-2 focus:ring-accent-blue outline-none transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </GlassCard>

        {/* Stories Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading ? (
            [1,2,3].map(i => <div key={i} className="h-64 bg-gray-50 animate-pulse rounded-3xl"></div>)
          ) : filteredStories.length > 0 ? (
            filteredStories.map((story) => (
              <GlassCard key={story._id} className="p-6 bg-white border-gray-100 shadow-soft group flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      {story.studentImage ? (
                        <img src={story.studentImage} alt={story.studentName} className="w-12 h-12 rounded-xl object-cover" />
                      ) : (
                        <div className="w-12 h-12 bg-accent-blue/10 rounded-xl flex items-center justify-center text-accent-blue">
                          <User size={20} />
                        </div>
                      )}
                      <div>
                        <h3 className="text-base font-bold text-text-main leading-tight">{story.studentName}</h3>
                        <p className="text-[10px] text-text-muted font-bold uppercase mt-0.5">{story.role} at {story.company}</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => handleDelete(story._id)} 
                      className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-all opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  
                  <div className="flex items-center justify-between mb-4 select-none">
                    <span className="bg-green-50 text-green-600 border border-green-100 px-3 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider block w-fit">
                      💰 {story.package}
                    </span>
                    <div className="flex gap-0.5 text-amber-400">
                      {Array.from({ length: story.rating || 5 }).map((_, i) => (
                        <Star key={i} size={12} fill="currentColor" />
                      ))}
                    </div>
                  </div>

                  <p className="text-xs text-text-muted font-medium italic leading-relaxed line-clamp-4">
                    "{story.story}"
                  </p>
                </div>
              </GlassCard>
            ))
          ) : (
            <div className="col-span-full py-16 text-center bg-gray-50/50 border border-gray-100 rounded-3xl">
              <p className="text-text-muted font-bold text-sm">No success stories found. Add one above!</p>
            </div>
          )}
        </div>

        {/* Add Modal */}
        {showModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-white/80 backdrop-blur-sm" onClick={() => setShowModal(false)}></div>
            <GlassCard className="relative w-full max-w-lg bg-white p-8 rounded-[2rem] shadow-2xl border border-gray-100 animate-in fade-in zoom-in duration-300">
              <h3 className="text-2xl font-black text-text-main mb-6">Add Placement Story</h3>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-text-muted ml-1">Student Name</label>
                    <input 
                      type="text" required
                      className="w-full px-4 py-3 bg-gray-50 rounded-xl focus:ring-2 focus:ring-accent-blue outline-none transition-all text-sm font-bold"
                      value={formData.studentName}
                      onChange={(e) => setFormData({...formData, studentName: e.target.value})}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-text-muted ml-1">Company</label>
                    <input 
                      type="text" required
                      className="w-full px-4 py-3 bg-gray-50 rounded-xl focus:ring-2 focus:ring-accent-blue outline-none transition-all text-sm font-bold"
                      value={formData.company}
                      onChange={(e) => setFormData({...formData, company: e.target.value})}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-text-muted ml-1">Role / Job Title</label>
                    <input 
                      type="text" required placeholder="e.g. Software Engineer"
                      className="w-full px-4 py-3 bg-gray-50 rounded-xl focus:ring-2 focus:ring-accent-blue outline-none transition-all text-sm font-bold"
                      value={formData.role}
                      onChange={(e) => setFormData({...formData, role: e.target.value})}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-text-muted ml-1">Package Offered</label>
                    <input 
                      type="text" required placeholder="e.g. 12 LPA"
                      className="w-full px-4 py-3 bg-gray-50 rounded-xl focus:ring-2 focus:ring-accent-blue outline-none transition-all text-sm font-bold"
                      value={formData.package}
                      onChange={(e) => setFormData({...formData, package: e.target.value})}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="col-span-2 space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-text-muted ml-1">Student Image URL (Optional)</label>
                    <input 
                      type="text" placeholder="https://..."
                      className="w-full px-4 py-3 bg-gray-50 rounded-xl focus:ring-2 focus:ring-accent-blue outline-none transition-all text-sm font-bold"
                      value={formData.studentImage}
                      onChange={(e) => setFormData({...formData, studentImage: e.target.value})}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-text-muted ml-1">Rating (1-5)</label>
                    <select
                      className="w-full px-4 py-3 bg-gray-50 rounded-xl focus:ring-2 focus:ring-accent-blue outline-none transition-all text-sm font-bold cursor-pointer"
                      value={formData.rating}
                      onChange={(e) => setFormData({...formData, rating: parseInt(e.target.value)})}
                    >
                      <option value="5">5 Stars</option>
                      <option value="4">4 Stars</option>
                      <option value="3">3 Stars</option>
                      <option value="2">2 Stars</option>
                      <option value="1">1 Star</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-widest text-text-muted ml-1">Story / Quote</label>
                  <textarea 
                    required rows="3"
                    className="w-full px-4 py-3 bg-gray-50 rounded-xl focus:ring-2 focus:ring-accent-blue outline-none transition-all text-sm font-medium resize-none"
                    placeholder="Describe their journey or quote..."
                    value={formData.story}
                    onChange={(e) => setFormData({...formData, story: e.target.value})}
                  ></textarea>
                </div>
                <div className="flex gap-4 pt-4">
                  <PillButton variant="outline" className="flex-1 text-text-main justify-center" onClick={() => setShowModal(false)}>Cancel</PillButton>
                  <PillButton variant="primary" type="submit" className="flex-1 justify-center">Add Story</PillButton>
                </div>
              </form>
            </GlassCard>
          </div>
        )}

      </div>
    </StudentLayout>
  );
};

export default AdminSuccessStories;
