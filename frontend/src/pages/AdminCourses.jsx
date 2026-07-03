import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import StudentLayout from '../components/layout/StudentLayout';
import GlassCard from '../components/ui/GlassCard';
import PillButton from '../components/ui/PillButton';
import { 
  PlayCircle, Plus, Search, Edit, Trash2, 
  Clock, Star, Tag, BookOpen, Layers
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import { fetchCourses, addCourse, updateCourse, fetchAllUsers } from '../services/api'; 

const AdminCourses = () => {
  const [courses, setCourses] = useState([]);
  const [educators, setEducators] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [showResourcesModal, setShowResourcesModal] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [formData, setFormData] = useState({
    title: '', instructor: '', duration: '', category: 'Web Development', tag: '', isComingSoon: false
  });

  const handleViewResources = (course) => {
    setSelectedCourse(course);
    setShowResourcesModal(true);
  };

  const token = localStorage.getItem('token');
  const location = useLocation();

  useEffect(() => {
    loadCourses();
    loadEducators();
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('new') === 'true') {
      setEditingCourse(null);
      setShowModal(true);
    }
  }, [location.search]);

  const loadCourses = async () => {
    try {
      const data = await fetchCourses();
      setCourses(data);
    } catch (err) {
      toast.error("Failed to load courses");
    } finally {
      setIsLoading(false);
    }
  };

  const loadEducators = async () => {
    try {
      const allUsers = await fetchAllUsers(token);
      const filtered = allUsers.filter(u => u.role === 'Educator' || u.role === 'Admin');
      setEducators(filtered);
    } catch (err) {
      console.error("Failed to load educators", err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.instructor) {
      return toast.error("Please select an instructor");
    }

    const loading = toast.loading(editingCourse ? "Updating course..." : "Adding course...");
    try {
      if (editingCourse) {
        await updateCourse(editingCourse._id, formData, token);
        toast.success("Course updated", { id: loading });
      } else {
        await addCourse(formData, token);
        toast.success("Course added successfully", { id: loading });
      }
      setShowModal(false);
      setEditingCourse(null);
      setFormData({ title: '', instructor: '', duration: '', category: 'Web Development', tag: '', isComingSoon: false });
      loadCourses();
    } catch (err) {
      toast.error(err.message || "Operation failed", { id: loading });
    }
  };

  const handleEdit = (course) => {
    setEditingCourse(course);
    setFormData({
      title: course.title,
      instructor: course.instructor?._id || course.instructor, // Handle populated or raw ID
      duration: course.duration,
      category: course.category,
      tag: course.tag || '',
      isComingSoon: course.isComingSoon || false
    });
    setShowModal(true);
  };

  // I need to add deleteCourse to api.js or implement here
  const handleDelete = async (id) => {
      if (window.confirm("Are you sure you want to delete this course?")) {
          const loading = toast.loading("Removing course...");
          try {
              const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/courses/${id}`, {
                  method: 'DELETE',
                  headers: { 'Authorization': `Bearer ${token}` }
              });
              if (!response.ok) throw new Error("Delete failed");
              toast.success("Course deleted", { id: loading });
              setCourses(courses.filter(c => c._id !== id));
          } catch (err) {
              toast.error("Failed to delete", { id: loading });
          }
      }
  };

  const filteredCourses = courses.filter(c => 
    c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.instructor.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <StudentLayout>
      <Toaster position="top-right" />
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-text-main flex items-center gap-3">
              <PlayCircle className="text-accent-blue" size={32} />
              Manage Courses
            </h1>
            <p className="text-text-muted font-medium mt-1">Add, update, or remove learning content.</p>
          </div>
          <PillButton variant="primary" onClick={() => { setEditingCourse(null); setShowModal(true); }}>
            <Plus size={18} /> New Course
          </PillButton>
        </div>

        {/* Search */}
        <GlassCard className="p-4 bg-white border-gray-100 shadow-soft">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search courses..."
              className="w-full pl-10 pr-4 py-3 bg-gray-50 border-none rounded-2xl text-sm focus:ring-2 focus:ring-accent-blue outline-none transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </GlassCard>

        {/* Courses Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading ? (
            [1,2,3].map(i => <div key={i} className="h-64 bg-gray-50 animate-pulse rounded-3xl"></div>)
          ) : filteredCourses.map((course) => (
            <GlassCard key={course._id} className="p-6 bg-white border-gray-100 shadow-soft group flex flex-col">
              <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 bg-accent-blue/10 rounded-xl flex items-center justify-center text-accent-blue font-bold">
                   <BookOpen size={24} />
                </div>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => handleEdit(course)} className="p-2 bg-blue-50 text-accent-blue rounded-lg hover:bg-blue-100 transition-all"><Edit size={16}/></button>
                  <button onClick={() => handleDelete(course._id)} className="p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-all"><Trash2 size={16}/></button>
                </div>
              </div>
              
              <h3 className="text-lg font-bold text-text-main mb-1 line-clamp-1">{course.title}</h3>
              <p className="text-xs text-text-muted font-medium mb-4">{course.instructor}</p>
              
              <div className="flex flex-wrap gap-2 mb-6">
                <span className="text-[9px] font-black uppercase px-2 py-1 bg-gray-100 text-text-muted rounded-md flex items-center gap-1"><Layers size={10}/> {course.category}</span>
                {course.tag && <span className="text-[9px] font-black uppercase px-2 py-1 bg-accent-blue/10 text-accent-blue rounded-md flex items-center gap-1"><Tag size={10}/> {course.tag}</span>}
              </div>

              <div className="mt-auto pt-4 border-t border-gray-50 flex justify-between items-center text-xs font-bold text-text-muted">
                <span className="flex items-center gap-1"><Clock size={14} className="text-accent-blue"/> {course.duration}</span>
                <span className="flex items-center gap-1 text-yellow-500"><Star size={14} fill="currentColor"/> {course.rating}</span>
              </div>
              <button 
                onClick={() => handleViewResources(course)}
                className="mt-4 w-full py-2 bg-gray-50 hover:bg-accent-blue/5 border border-gray-100 rounded-xl text-xs font-bold text-accent-blue transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <BookOpen size={12} /> View Resources
              </button>
            </GlassCard>
          ))}
        </div>

        {/* Add/Edit Modal */}
        {showModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-white/80 backdrop-blur-sm" onClick={() => setShowModal(false)}></div>
            <GlassCard className="relative w-full max-w-lg bg-white p-8 rounded-[2rem] shadow-2xl border border-gray-100 animate-in fade-in zoom-in duration-300">
              <h3 className="text-2xl font-black text-text-main mb-6">{editingCourse ? 'Edit Course' : 'Add New Course'}</h3>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-widest text-text-muted ml-1">Course Title</label>
                  <input 
                    type="text" required
                    className="w-full px-4 py-3 bg-gray-50 rounded-xl focus:ring-2 focus:ring-accent-blue outline-none transition-all text-sm font-bold"
                    value={formData.title}
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-text-muted ml-1">Instructor</label>
                    <select 
                      required
                      className="w-full px-4 py-3 bg-gray-50 rounded-xl focus:ring-2 focus:ring-accent-blue outline-none transition-all text-sm font-bold"
                      value={formData.instructor}
                      onChange={(e) => setFormData({...formData, instructor: e.target.value})}
                    >
                      <option value="">Select Educator</option>
                      {educators.map(edu => (
                        <option key={edu._id} value={edu._id}>{edu.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-text-muted ml-1">Duration</label>
                    <input 
                      type="text" required placeholder="e.g. 40 Hrs"
                      className="w-full px-4 py-3 bg-gray-50 rounded-xl focus:ring-2 focus:ring-accent-blue outline-none transition-all text-sm font-bold"
                      value={formData.duration}
                      onChange={(e) => setFormData({...formData, duration: e.target.value})}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-text-muted ml-1">Category</label>
                    <select 
                      className="w-full px-4 py-3 bg-gray-50 rounded-xl focus:ring-2 focus:ring-accent-blue outline-none transition-all text-sm font-bold"
                      value={formData.category}
                      onChange={(e) => setFormData({...formData, category: e.target.value})}
                    >
                      <option value="Web Development">Web Development</option>
                      <option value="Data Science">Data Science</option>
                      <option value="AI">AI</option>
                      <option value="DSA">DSA</option>
                      <option value="Core Engineering">Core Engineering</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-text-muted ml-1">Tag (Optional)</label>
                    <input 
                      type="text" placeholder="Bestseller, New, etc."
                      className="w-full px-4 py-3 bg-gray-50 rounded-xl focus:ring-2 focus:ring-accent-blue outline-none transition-all text-sm font-bold"
                      value={formData.tag}
                      onChange={(e) => setFormData({...formData, tag: e.target.value})}
                    />
                  </div>
                </div>
                <div className="flex gap-4 pt-4">
                  <PillButton variant="outline" className="flex-1 text-text-main justify-center" onClick={() => setShowModal(false)}>Cancel</PillButton>
                  <PillButton variant="primary" type="submit" className="flex-1 justify-center">{editingCourse ? 'Save Changes' : 'Create Course'}</PillButton>
                </div>
              </form>
            </GlassCard>
          </div>
        )}

        {/* Read-Only Resources Modal */}
        {showResourcesModal && selectedCourse && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-white/80 backdrop-blur-sm" onClick={() => setShowResourcesModal(false)}></div>
            <GlassCard className="relative w-full max-w-lg bg-white p-8 rounded-[2rem] shadow-2xl border border-gray-100 animate-in fade-in zoom-in duration-300">
              <h3 className="text-2xl font-black text-text-main mb-2">Course Syllabus Resources</h3>
              <p className="text-text-muted text-xs font-medium mb-6">Read-only view. Access to add, update, or remove resources is only available to Educators.</p>
              
              <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2">
                {selectedCourse.resources && selectedCourse.resources.length > 0 ? (
                  selectedCourse.resources.map((res, idx) => (
                    <div key={idx} className="flex items-center justify-between p-4 bg-gray-50 border border-gray-100 rounded-2xl">
                      <div className="flex items-center gap-3">
                        <span className="text-xl">📂</span>
                        <div>
                          <p className="text-sm font-bold text-text-main">{res.name}</p>
                          <p className="text-[10px] text-accent-blue font-bold uppercase tracking-widest">{res.type}</p>
                        </div>
                      </div>
                      <a href={res.url} target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-accent-blue hover:underline">
                        Open Link ↗
                      </a>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-10 text-text-muted italic text-sm">No resources uploaded yet.</div>
                )}
              </div>
              
              <div className="mt-8">
                <PillButton variant="outline" className="w-full text-text-main justify-center" onClick={() => setShowResourcesModal(false)}>
                  Close View
                </PillButton>
              </div>
            </GlassCard>
          </div>
        )}

      </div>
    </StudentLayout>
  );
};

export default AdminCourses;
