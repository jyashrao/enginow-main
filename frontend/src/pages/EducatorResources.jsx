import React, { useState, useEffect } from 'react';
import StudentLayout from '../components/layout/StudentLayout';
import GlassCard from '../components/ui/GlassCard';
import PillButton from '../components/ui/PillButton';
import { 
  FolderOpen, Plus, Search, Trash2, ExternalLink, 
  FileText, Link as LinkIcon, Video, AlertCircle 
} from 'lucide-react';
import { fetchEducatorCourses, updateCourseContent } from '../services/api';
import toast, { Toaster } from 'react-hot-toast';

const EducatorResources = () => {
  const [courses, setCourses] = useState([]);
  const [resources, setResources] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCourseId, setFilterCourseId] = useState('');
  const [showModal, setShowModal] = useState(false);
  
  const [formData, setFormData] = useState({
    courseId: '',
    name: '',
    type: 'Link',
    url: ''
  });

  const token = localStorage.getItem('token');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const data = await fetchEducatorCourses(token);
      setCourses(data);
      
      const extracted = [];
      data.forEach(course => {
        if (course.resources && course.resources.length > 0) {
          course.resources.forEach(res => {
            extracted.push({
              ...res,
              courseId: course._id,
              courseTitle: course.title,
              courseCategory: course.category
            });
          });
        }
      });
      setResources(extracted);
    } catch (err) {
      toast.error("Failed to load resources and courses");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddResource = async (e) => {
    e.preventDefault();
    if (!formData.courseId || !formData.name || !formData.url) {
      return toast.error("Please fill in all fields");
    }

    const selectedCourse = courses.find(c => c._id === formData.courseId);
    if (!selectedCourse) return toast.error("Invalid course selected");

    const newResource = {
      name: formData.name,
      type: formData.type,
      url: formData.url
    };

    const updatedResources = [...(selectedCourse.resources || []), newResource];
    const loading = toast.loading("Adding resource to course...");

    try {
      await updateCourseContent(formData.courseId, { resources: updatedResources }, token);
      toast.success("Resource successfully added!", { id: loading });
      setShowModal(false);
      setFormData({ courseId: '', name: '', type: 'Link', url: '' });
      loadData();
    } catch (err) {
      toast.error(err.message || "Failed to add resource", { id: loading });
    }
  };

  const handleDeleteResource = async (courseId, resourceName, resourceUrl) => {
    if (window.confirm("Are you sure you want to delete this resource?")) {
      const selectedCourse = courses.find(c => c._id === courseId);
      if (!selectedCourse) return toast.error("Course not found");

      const updatedResources = selectedCourse.resources.filter(
        res => !(res.name === resourceName && res.url === resourceUrl)
      );

      const loading = toast.loading("Removing resource...");

      try {
        await updateCourseContent(courseId, { resources: updatedResources }, token);
        toast.success("Resource removed!", { id: loading });
        loadData();
      } catch (err) {
        toast.error("Failed to remove resource", { id: loading });
      }
    }
  };

  const filteredResources = resources.filter(res => {
    const matchesSearch = res.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          res.courseTitle.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCourse = filterCourseId === '' || res.courseId === filterCourseId;
    return matchesSearch && matchesCourse;
  });

  return (
    <StudentLayout>
      <Toaster position="top-right" />
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-text-main flex items-center gap-3">
              <FolderOpen className="text-accent-blue" size={32} />
              Manage Resources
            </h1>
            <p className="text-text-muted font-medium mt-1">
              Add and manage PDFs, Word Docx, Videos, and links across your courses.
            </p>
          </div>
          {courses.length > 0 && (
            <PillButton variant="primary" onClick={() => setShowModal(true)}>
              <Plus size={18} /> New Resource
            </PillButton>
          )}
        </div>

        {/* Search and Filter */}
        <div className="flex flex-col md:flex-row gap-4">
          <GlassCard className="p-4 bg-white border-gray-100 shadow-soft flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input 
                type="text" 
                placeholder="Search resources by title or course name..."
                className="w-full pl-10 pr-4 py-3 bg-gray-50 border-none rounded-2xl text-sm focus:ring-2 focus:ring-accent-blue outline-none transition-all"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </GlassCard>
          <GlassCard className="p-4 bg-white border-gray-100 shadow-soft w-full md:w-64 flex-shrink-0">
            <select
              className="w-full h-full px-4 py-3 bg-gray-50 border-none rounded-2xl text-sm focus:ring-2 focus:ring-accent-blue outline-none transition-all font-semibold text-text-main appearance-none"
              value={filterCourseId}
              onChange={(e) => setFilterCourseId(e.target.value)}
            >
              <option value="">All My Courses</option>
              {courses.map(course => (
                <option key={course._id} value={course._id}>{course.title}</option>
              ))}
            </select>
          </GlassCard>
        </div>

        {/* Resources Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading ? (
            [1, 2, 3].map(i => <div key={i} className="h-44 bg-gray-50 animate-pulse rounded-3xl"></div>)
          ) : filteredResources.length > 0 ? (
            filteredResources.map((res, idx) => (
              <GlassCard key={idx} className="p-6 bg-white border-gray-100 shadow-soft group flex flex-col justify-between hover:border-accent-blue/20 transition-all duration-300">
                <div>
                  <div className="flex justify-between items-start gap-3 mb-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 bg-accent-blue/10 rounded-xl flex items-center justify-center text-accent-blue shrink-0">
                        {res.type === 'Video' ? <Video size={20}/> : res.type === 'Link' ? <LinkIcon size={20}/> : <FileText size={20}/>}
                      </div>
                      <div className="min-w-0">
                        <span className="bg-gray-100 text-text-muted text-[8px] font-black px-2 py-0.5 rounded uppercase tracking-wider block w-fit">
                          {res.type || 'Syllabus'}
                        </span>
                        <h3 className="text-sm font-bold text-text-main mt-1 truncate" title={res.name}>{res.name}</h3>
                      </div>
                    </div>
                    <button 
                      onClick={() => handleDeleteResource(res.courseId, res.name, res.url)}
                      className="p-1.5 bg-red-50 text-red-500 rounded-lg hover:bg-red-100 opacity-0 group-hover:opacity-100 transition-all shrink-0"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>

                  <div className="space-y-1 mb-4 text-xs">
                    <p className="text-text-muted font-semibold truncate">
                      Course: <span className="text-text-main">{res.courseTitle}</span>
                    </p>
                    <p className="text-[10px] text-text-muted truncate">
                      URL: <span className="font-mono">{res.url}</span>
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-gray-50 flex items-center justify-between">
                  <span className="text-[9px] font-black uppercase text-accent-blue bg-accent-blue/5 px-2.5 py-1 rounded-md">
                    {res.courseCategory}
                  </span>
                  <a 
                    href={res.url} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="text-xs font-black text-accent-blue hover:text-text-main flex items-center gap-1.5 transition-colors"
                  >
                    Open Link <ExternalLink size={12} />
                  </a>
                </div>
              </GlassCard>
            ))
          ) : (
            <div className="col-span-full py-16 text-center bg-gray-50/50 border border-gray-100 rounded-3xl">
              <AlertCircle className="text-accent-blue mx-auto mb-3 animate-pulse" size={40} />
              <p className="text-text-muted font-bold text-sm">
                {resources.length === 0 
                  ? "You haven't uploaded any resources yet. Click 'New Resource' above!" 
                  : "No resources matched your search."}
              </p>
            </div>
          )}
        </div>

        {/* Add Resource Modal */}
        {showModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-white/80 backdrop-blur-sm" onClick={() => setShowModal(false)}></div>
            <GlassCard className="relative w-full max-w-lg bg-white p-8 rounded-[2rem] shadow-2xl border border-gray-100 animate-in fade-in zoom-in duration-300">
              <h3 className="text-2xl font-black text-text-main mb-6">Add New Resource</h3>
              <form onSubmit={handleAddResource} className="space-y-4">
                
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-widest text-text-muted ml-1">Select Course</label>
                  <select 
                    required
                    className="w-full px-4 py-3 bg-gray-50 border border-transparent rounded-xl focus:ring-2 focus:ring-accent-blue outline-none text-sm font-bold"
                    value={formData.courseId}
                    onChange={(e) => setFormData({...formData, courseId: e.target.value})}
                  >
                    <option value="">Choose Course</option>
                    {courses.map(course => (
                      <option key={course._id} value={course._id}>{course.title}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-text-muted ml-1">Resource Name</label>
                    <input 
                      type="text" required placeholder="e.g. Lecture 1 Handout"
                      className="w-full px-4 py-3 bg-gray-50 border border-transparent rounded-xl focus:ring-2 focus:ring-accent-blue outline-none text-sm font-bold"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-text-muted ml-1">Format</label>
                    <select 
                      className="w-full px-4 py-3 bg-gray-50 border border-transparent rounded-xl focus:ring-2 focus:ring-accent-blue outline-none text-sm font-bold"
                      value={formData.type}
                      onChange={(e) => setFormData({...formData, type: e.target.value})}
                    >
                      <option value="Link">Site Link</option>
                      <option value="PDF">PDF File (.pdf)</option>
                      <option value="Word">Word Docx (.docx, .doc)</option>
                      <option value="Video">Video Link (YouTube, Drive, etc.)</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-widest text-text-muted ml-1">URL / Link Address</label>
                  <input 
                    type="url" required placeholder="https://..."
                    className="w-full px-4 py-3 bg-gray-50 border border-transparent rounded-xl focus:ring-2 focus:ring-accent-blue outline-none text-sm font-bold"
                    value={formData.url}
                    onChange={(e) => setFormData({...formData, url: e.target.value})}
                  />
                </div>

                <div className="flex gap-4 pt-4">
                  <PillButton variant="outline" className="flex-1 text-text-main justify-center" onClick={() => setShowModal(false)}>Cancel</PillButton>
                  <PillButton variant="primary" type="submit" className="flex-1 justify-center">Add Resource</PillButton>
                </div>
              </form>
            </GlassCard>
          </div>
        )}

      </div>
    </StudentLayout>
  );
};

export default EducatorResources;
