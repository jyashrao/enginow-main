import React, { useState, useEffect } from 'react';
import StudentLayout from '../components/layout/StudentLayout';
import GlassCard from '../components/ui/GlassCard';
import { FolderOpen, Search, ExternalLink, FileText, BookOpen, AlertCircle } from 'lucide-react';
import { fetchCourses } from '../services/api';
import toast, { Toaster } from 'react-hot-toast';

const AdminResources = () => {
  const [resources, setResources] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadResources();
  }, []);

  const loadResources = async () => {
    try {
      const courses = await fetchCourses();
      const extractedResources = [];
      
      courses.forEach(course => {
        if (course.resources && course.resources.length > 0) {
          course.resources.forEach(res => {
            extractedResources.push({
              ...res,
              courseId: course._id,
              courseTitle: course.title,
              courseCategory: course.category
            });
          });
        }
      });
      
      setResources(extractedResources);
    } catch (err) {
      toast.error("Failed to load resources");
    } finally {
      setIsLoading(false);
    }
  };

  const filteredResources = resources.filter(res => 
    res.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    res.courseTitle.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <StudentLayout>
      <Toaster position="top-right" />
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div>
          <h1 className="text-3xl font-black text-text-main flex items-center gap-3">
            <FolderOpen className="text-accent-blue" size={32} />
            All Course Resources
          </h1>
          <p className="text-text-muted font-medium mt-1">
            Read-only overview of all uploaded syllabus materials across the platform.
          </p>
        </div>

        {/* Search */}
        <GlassCard className="p-4 bg-white border-gray-100 shadow-soft">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search resources by name or course..."
              className="w-full pl-10 pr-4 py-3 bg-gray-50 border-none rounded-2xl text-sm focus:ring-2 focus:ring-accent-blue outline-none transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </GlassCard>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading ? (
            [1, 2, 3].map(i => <div key={i} className="h-44 bg-gray-50 animate-pulse rounded-3xl"></div>)
          ) : filteredResources.length > 0 ? (
            filteredResources.map((res, idx) => (
              <GlassCard key={idx} className="p-6 bg-white border-gray-100 shadow-soft hover:shadow-md transition-all duration-300 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-accent-blue/10 rounded-xl flex items-center justify-center text-accent-blue">
                        <FileText size={20} />
                      </div>
                      <div>
                        <span className="text-[9px] font-black uppercase bg-gray-100 text-text-muted px-2 py-0.5 rounded">
                          {res.type || 'Syllabus'}
                        </span>
                        <h3 className="text-sm font-bold text-text-main mt-1 line-clamp-1">{res.name}</h3>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5 mb-4">
                    <p className="text-xs text-text-muted font-bold truncate">
                      Course: <span className="text-text-main">{res.courseTitle}</span>
                    </p>
                    <p className="text-[10px] text-text-muted truncate">
                      URL: <span className="font-mono">{res.url}</span>
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-gray-50 flex items-center justify-between">
                  <span className="text-[9px] font-black uppercase text-accent-blue bg-accent-blue/5 px-2 py-1 rounded">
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
              <AlertCircle className="text-accent-blue mx-auto mb-3" size={36} />
              <p className="text-text-muted font-bold text-sm">No course resources found matching your query.</p>
            </div>
          )}
        </div>

      </div>
    </StudentLayout>
  );
};

export default AdminResources;
