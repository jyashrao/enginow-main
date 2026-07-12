import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import StudentLayout from '../components/layout/StudentLayout';
import GlassCard from '../components/ui/GlassCard';
import PillButton from '../components/ui/PillButton';
import { 
  ArrowLeft, Plus, Trash2, Link as LinkIcon, 
  FileText, Video, Save, MessageSquare, Clock, BookOpen
} from 'lucide-react';
import { fetchCourses, updateCourseContent } from '../services/api';
import toast, { Toaster } from 'react-hot-toast';

const CourseEditor = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('Resources'); // Resources | Announcements
  
  const [resourceForm, setResourceForm] = useState({ name: '', type: 'Link', url: '', category: 'Notes' });
  const [editingIndex, setEditingIndex] = useState(null);
  const [newAnnouncement, setNewAnnouncement] = useState('');

  const token = localStorage.getItem('token');

  useEffect(() => {
    loadCourse();
  }, [id]);

  const loadCourse = async () => {
    try {
      const allCourses = await fetchCourses();
      const found = allCourses.find(c => c._id === id);
      setCourse(found);
    } catch (err) {
      toast.error("Failed to load course details");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddResource = async () => {
    if (!resourceForm.name || !resourceForm.url) return toast.error("Please fill all fields");
    
    let updatedResources = [...(course.resources || [])];
    if (editingIndex !== null) {
      updatedResources[editingIndex] = resourceForm;
    } else {
      updatedResources.push(resourceForm);
    }
    
    const loading = toast.loading(editingIndex !== null ? "Updating resource..." : "Adding resource...");
    
    try {
      const updated = await updateCourseContent(id, { resources: updatedResources }, token);
      setCourse(updated);
      setResourceForm({ name: '', type: 'Link', url: '', category: 'Notes' });
      setEditingIndex(null);
      toast.success(editingIndex !== null ? "Resource updated!" : "Resource added!", { id: loading });
    } catch (err) {
      toast.error(editingIndex !== null ? "Failed to update resource" : "Failed to add resource", { id: loading });
    }
  };

  const handleEditInit = (idx) => {
    setResourceForm(course.resources[idx]);
    setEditingIndex(idx);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setResourceForm({ name: '', type: 'Link', url: '', category: 'Notes' });
    setEditingIndex(null);
  };

  const handleDeleteResource = async (index) => {
    const updatedResources = course.resources.filter((_, i) => i !== index);
    const loading = toast.loading("Removing resource...");
    
    try {
      const updated = await updateCourseContent(id, { resources: updatedResources }, token);
      setCourse(updated);
      toast.success("Resource removed", { id: loading });
    } catch (err) {
      toast.error("Failed to remove resource", { id: loading });
    }
  };

  const handlePostAnnouncement = async () => {
    if (!newAnnouncement) return;
    const loading = toast.loading("Posting announcement...");
    
    try {
      const updated = await updateCourseContent(id, { announcement: newAnnouncement }, token);
      setCourse(updated);
      setNewAnnouncement('');
      toast.success("Announcement posted!", { id: loading });
    } catch (err) {
      toast.error("Failed to post", { id: loading });
    }
  };

  if (isLoading) return <StudentLayout><div className="p-20 text-center font-bold text-text-muted">Loading Editor...</div></StudentLayout>;

  return (
    <StudentLayout>
      <Toaster position="top-right" />
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Navigation & Title */}
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/educator/courses')} className="p-3 bg-white border border-gray-100 rounded-2xl text-text-muted hover:text-accent-blue transition-all shadow-sm">
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-2xl md:text-3xl font-black text-text-main">{course?.title}</h1>
            <p className="text-text-muted font-medium text-sm">Course Management & Syllabus Editor</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Resource & Announcement Manager */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Tabs */}
            <div className="flex bg-gray-100 p-1 rounded-2xl w-fit">
              {['Resources', 'Announcements'].map(tab => (
                <button 
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-8 py-2.5 rounded-xl text-xs font-black transition-all ${activeTab === tab ? 'bg-white text-accent-blue shadow-sm' : 'text-text-muted hover:text-text-main'}`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {activeTab === 'Resources' ? (
              <GlassCard className="p-8 bg-white border-gray-100 shadow-soft">
                <div className="flex items-center justify-between mb-8">
                   <h2 className="text-xl font-black text-text-main">Syllabus Resources</h2>
                   <span className="text-[10px] font-black text-accent-blue bg-accent-blue/10 px-2 py-1 rounded-full uppercase tracking-tighter">{course?.resources?.length || 0} Total</span>
                </div>

                {/* Add Resource Form */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-10 p-6 bg-gray-50/50 rounded-[2rem] border border-gray-100">
                   <div className="md:col-span-4 space-y-1.5">
                      <label className="text-[9px] font-black uppercase text-text-muted ml-1">Resource Name</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Week 1 Notes"
                        className="w-full px-4 py-2.5 bg-white border border-gray-100 rounded-xl focus:ring-2 focus:ring-accent-blue outline-none text-sm font-bold"
                        value={resourceForm.name}
                        onChange={(e) => setResourceForm({...resourceForm, name: e.target.value})}
                      />
                   </div>
                   <div className="md:col-span-3 space-y-1.5">
                      <label className="text-[9px] font-black uppercase text-text-muted ml-1">Type</label>
                      <select 
                        className="w-full px-4 py-2.5 bg-white border border-gray-100 rounded-xl focus:ring-2 focus:ring-accent-blue outline-none text-sm font-bold"
                        value={resourceForm.type}
                        onChange={(e) => setResourceForm({...resourceForm, type: e.target.value})}
                      >
                        <option value="Link">Site Link</option>
                        <option value="PDF">PDF Document (.pdf)</option>
                        <option value="Word">Word Docx (.docx, .doc)</option>
                        <option value="Video">Video URL (YouTube, etc.)</option>
                        <option value="Notes">Notes / Text</option>
                      </select>
                   </div>
                   <div className="md:col-span-4 space-y-1.5">
                      <label className="text-[9px] font-black uppercase text-text-muted ml-1">URL / Link</label>
                      <input 
                        type="text" 
                        placeholder="https://..."
                        className="w-full px-4 py-2.5 bg-white border border-gray-100 rounded-xl focus:ring-2 focus:ring-accent-blue outline-none text-sm font-bold"
                        value={resourceForm.url}
                        onChange={(e) => setResourceForm({...resourceForm, url: e.target.value})}
                      />
                   </div>
                   <div className="md:col-span-1 flex items-end gap-2">
                      <button 
                        onClick={handleAddResource}
                        className="w-full h-11 bg-accent-blue text-white rounded-xl flex items-center justify-center hover:scale-105 transition-transform"
                      >
                        {editingIndex !== null ? <Save size={20} /> : <Plus size={20} />}
                      </button>
                      {editingIndex !== null && (
                        <button 
                          onClick={handleCancelEdit}
                          className="w-full h-11 bg-gray-200 text-text-main rounded-xl flex items-center justify-center hover:scale-105 transition-transform"
                        >
                          X
                        </button>
                      )}
                   </div>
                </div>

                {/* Resource List */}
                <div className="space-y-3">
                   {course?.resources?.length > 0 ? course.resources.map((res, idx) => (
                     <div key={idx} className="flex items-center justify-between p-4 bg-white border border-gray-50 rounded-2xl hover:border-accent-blue/20 transition-all group">
                        <div className="flex items-center gap-4">
                           <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-accent-blue">
                              {res.type === 'Video' ? <Video size={18}/> : res.type === 'Link' ? <LinkIcon size={18}/> : <FileText size={18}/>}
                           </div>
                           <div>
                              <p className="text-sm font-bold text-text-main">{res.name}</p>
                              <p className="text-[10px] text-text-muted truncate max-w-[200px]">{res.url}</p>
                           </div>
                        </div>
                        <div className="flex items-center gap-2">
                           <button 
                             onClick={() => handleEditInit(idx)}
                             className="p-2 text-gray-300 hover:text-accent-blue opacity-0 group-hover:opacity-100 transition-all"
                           >
                             <FileText size={16} />
                           </button>
                           <button 
                             onClick={() => handleDeleteResource(idx)}
                             className="p-2 text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                           >
                             <Trash2 size={16} />
                           </button>
                        </div>
                     </div>
                   )) : (
                     <div className="text-center py-10 text-text-muted italic text-sm">No resources added yet.</div>
                   )}
                </div>
              </GlassCard>
            ) : (
              <div className="space-y-6">
                <GlassCard className="p-8 bg-white border-gray-100 shadow-soft">
                  <h2 className="text-xl font-black text-text-main mb-6">Post New Announcement</h2>
                  <textarea 
                    className="w-full p-6 bg-gray-50 rounded-[2rem] border-none focus:ring-2 focus:ring-accent-blue/20 outline-none text-sm font-medium resize-none mb-4"
                    rows="4"
                    placeholder="Write a message to your students..."
                    value={newAnnouncement}
                    onChange={(e) => setNewAnnouncement(e.target.value)}
                  ></textarea>
                  <div className="flex justify-end">
                    <PillButton variant="primary" onClick={handlePostAnnouncement}>
                      Post Message <Save size={18} />
                    </PillButton>
                  </div>
                </GlassCard>

                <div className="space-y-4">
                  {course?.announcements?.map((msg, idx) => (
                    <GlassCard key={idx} className="p-6 bg-white border-gray-100 shadow-soft border-l-4 border-l-accent-blue">
                       <div className="flex items-center gap-2 text-[10px] font-black text-accent-blue uppercase tracking-widest mb-2">
                          <Clock size={12}/> {new Date(msg.createdAt).toLocaleDateString()}
                       </div>
                       <p className="text-sm text-text-main font-medium leading-relaxed">{msg.message}</p>
                    </GlassCard>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Course Summary */}
          <div className="lg:col-span-4 space-y-6">
             <GlassCard className="p-8 bg-white border-gray-100 shadow-soft sticky top-24">
                <div className="w-full aspect-video bg-accent-blue/10 rounded-3xl flex items-center justify-center text-accent-blue mb-6">
                   <BookOpen size={48} />
                </div>
                <h3 className="text-xl font-black text-text-main mb-4">Course Info</h3>
                <div className="space-y-4">
                   <div className="flex justify-between items-center py-3 border-b border-gray-50">
                      <span className="text-xs font-bold text-text-muted">Category</span>
                      <span className="text-xs font-black text-text-main">{course?.category}</span>
                   </div>
                   <div className="flex justify-between items-center py-3 border-b border-gray-50">
                      <span className="text-xs font-bold text-text-muted">Duration</span>
                      <span className="text-xs font-black text-text-main">{course?.duration}</span>
                   </div>
                   <div className="flex justify-between items-center py-3">
                      <span className="text-xs font-bold text-text-muted">Enrollments</span>
                      <div className="flex items-center gap-1.5">
                         <Users size={14} className="text-accent-blue"/>
                         <span className="text-xs font-black text-text-main">{course?.enrollments}</span>
                      </div>
                   </div>
                </div>

                <div className="mt-8 p-4 bg-orange-50 rounded-2xl border border-orange-100">
                   <p className="text-[10px] font-black text-orange-700 uppercase tracking-tighter leading-tight">Note: Course title and major structure can only be modified by Admins.</p>
                </div>
             </GlassCard>
          </div>

        </div>

      </div>
    </StudentLayout>
  );
};

export default CourseEditor;
