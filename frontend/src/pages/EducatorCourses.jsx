import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import StudentLayout from '../components/layout/StudentLayout';
import GlassCard from '../components/ui/GlassCard';
import PillButton from '../components/ui/PillButton';
import { 
  BookOpen, ChevronRight, Users, Settings, 
  Clock, Star, Layers 
} from 'lucide-react';
import { fetchEducatorCourses } from '../services/api';
import toast, { Toaster } from 'react-hot-toast';

const EducatorCourses = () => {
  const [courses, setCourses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    try {
      const data = await fetchEducatorCourses(token);
      setCourses(data);
    } catch (err) {
      toast.error("Failed to load courses");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <StudentLayout>
      <Toaster position="top-right" />
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div>
          <h1 className="text-3xl font-black text-text-main">My Courses</h1>
          <p className="text-text-muted font-medium mt-1">Manage content, resources, and announcements for your assigned courses.</p>
        </div>

        {/* Courses List */}
        <div className="grid grid-cols-1 gap-6">
          {isLoading ? (
            [1,2].map(i => <div key={i} className="h-40 bg-gray-50 animate-pulse rounded-[2rem]"></div>)
          ) : courses.length > 0 ? (
            courses.map(course => (
              <GlassCard key={course._id} className="p-8 bg-white border-gray-100 shadow-soft hover:border-accent-blue/30 transition-all group">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                  <div className="flex items-center gap-6">
                    <div className="w-16 h-16 bg-accent-blue/10 rounded-2xl flex items-center justify-center text-accent-blue shrink-0 group-hover:scale-110 transition-transform">
                      <BookOpen size={32} />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-text-main mb-1">{course.title}</h3>
                      <div className="flex flex-wrap items-center gap-4 text-xs font-bold text-text-muted">
                        <span className="flex items-center gap-1.5"><Layers size={14} className="text-accent-blue"/> {course.category}</span>
                        <span className="flex items-center gap-1.5"><Clock size={14} className="text-accent-blue"/> {course.duration}</span>
                        <span className="flex items-center gap-1.5 text-yellow-500"><Star size={14} fill="currentColor"/> {course.rating}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 pt-6 lg:pt-0 border-t lg:border-t-0 border-gray-50">
                    <div className="px-6 border-r border-gray-100 hidden sm:block">
                       <p className="text-[10px] font-black text-text-muted uppercase tracking-widest mb-1">Enrolled</p>
                       <div className="flex items-center gap-2">
                          <Users size={16} className="text-accent-blue"/>
                          <span className="text-lg font-black text-text-main">{course.enrollments || 0}</span>
                       </div>
                    </div>
                    <PillButton 
                      variant="primary" 
                      onClick={() => navigate(`/educator/courses/${course._id}`)}
                      className="px-8"
                    >
                      Manage Course <Settings size={18} />
                    </PillButton>
                  </div>
                </div>
              </GlassCard>
            ))
          ) : (
            <div className="py-20 text-center bg-gray-50 rounded-[3rem] border-2 border-dashed border-gray-100">
               <p className="text-text-muted font-bold">You are not assigned to any courses yet.</p>
            </div>
          )}
        </div>

      </div>
    </StudentLayout>
  );
};

export default EducatorCourses;
