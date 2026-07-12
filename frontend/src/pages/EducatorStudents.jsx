import React, { useState, useEffect } from 'react';
import StudentLayout from '../components/layout/StudentLayout';
import GlassCard from '../components/ui/GlassCard';
import { 
  Users, Search, BookOpen, Clock, 
  CheckCircle, Mail, BarChart2 
} from 'lucide-react';
import { fetchEnrolledStudents, fetchEducatorCourses } from '../services/api';
import toast, { Toaster } from 'react-hot-toast';

const EducatorStudents = () => {
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCourse, setSelectedCourse] = useState('');

  const token = localStorage.getItem('token');

  useEffect(() => {
    fetchEducatorCourses(token).then(setCourses).catch(() => {});
  }, [token]);

  useEffect(() => {
    loadStudents();
  }, [selectedCourse]);

  const loadStudents = async () => {
    setIsLoading(true);
    try {
      const data = await fetchEnrolledStudents(token, selectedCourse);
      setStudents(data);
    } catch (err) {
      toast.error("Failed to load students");
    } finally {
      setIsLoading(false);
    }
  };

  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <StudentLayout>
      <Toaster position="top-right" />
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-text-main flex items-center gap-3">
              <Users className="text-accent-blue" size={32} />
              Student Tracking
            </h1>
            <p className="text-text-muted font-medium mt-1">Monitor progress and engagement across your courses.</p>
          </div>
        </div>

        {/* Search & Filter */}
        <div className="flex flex-col md:flex-row gap-4">
          <GlassCard className="p-4 bg-white border-gray-100 shadow-soft flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input 
                type="text" 
                placeholder="Search by student name or email..."
                className="w-full pl-10 pr-4 py-3 bg-gray-50 border-none rounded-2xl text-sm focus:ring-2 focus:ring-accent-blue outline-none transition-all"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </GlassCard>
          <GlassCard className="p-4 bg-white border-gray-100 shadow-soft w-full md:w-64 flex-shrink-0">
            <select
              className="w-full h-full px-4 py-3 bg-gray-50 border-none rounded-2xl text-sm focus:ring-2 focus:ring-accent-blue outline-none transition-all font-semibold text-text-main appearance-none"
              value={selectedCourse}
              onChange={(e) => setSelectedCourse(e.target.value)}
            >
              <option value="">All Courses (Aggregate)</option>
              {courses.map(course => (
                <option key={course._id} value={course._id}>{course.title}</option>
              ))}
            </select>
          </GlassCard>
        </div>

        {/* Students List */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
           {isLoading ? [1,2,3,4].map(i => <div key={i} className="h-48 bg-gray-50 animate-pulse rounded-[2rem]"></div>) : 
             filteredStudents.map(student => (
               <GlassCard key={student._id} className="p-6 bg-white border border-gray-100 shadow-sm hover:shadow-md hover:border-accent-blue/30 transition-all flex flex-col rounded-3xl">
                  <div className="flex items-center justify-between border-b border-gray-50 pb-4 mb-4">
                     <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 flex items-center justify-center text-accent-blue font-black text-xl shadow-inner">
                           {student.name.charAt(0)}
                        </div>
                        <div>
                           <h3 className="font-bold text-text-main text-lg">{student.name}</h3>
                           <p className="text-xs text-text-muted font-medium flex items-center gap-1 mt-0.5"><Mail size={10}/> {student.email}</p>
                        </div>
                     </div>
                     <div className="flex flex-col items-end">
                       <span className="text-[10px] font-black text-text-muted uppercase tracking-wider">Avg Score</span>
                       <span className="text-2xl font-black text-accent-blue">
                         {student.relevantProgress?.length ? Math.round(student.relevantProgress.reduce((a, b) => a + b.percentComplete, 0) / student.relevantProgress.length) : 0}%
                       </span>
                     </div>
                  </div>

                  <div className="space-y-3 flex-1 overflow-y-auto pr-2 custom-scrollbar max-h-[150px]">
                     {student.relevantProgress?.map((prog, idx) => (
                       <div key={idx} className="bg-gray-50 rounded-xl p-3 flex items-center justify-between border border-gray-100/50">
                          <div className="flex-1 mr-4">
                             <p className="text-xs font-bold text-text-main line-clamp-1 mb-1">{prog.course?.title || 'Course'}</p>
                             <div className="w-full bg-gray-200 h-1.5 rounded-full overflow-hidden">
                                <div className="bg-accent-blue h-full rounded-full transition-all duration-1000" style={{ width: `${prog.percentComplete}%` }}></div>
                             </div>
                          </div>
                          <div className="text-right flex-shrink-0">
                             <p className="text-sm font-black text-accent-blue">{prog.percentComplete}%</p>
                          </div>
                       </div>
                     ))}
                     {(!student.relevantProgress || student.relevantProgress.length === 0) && (
                       <p className="text-xs text-text-muted text-center py-4 font-medium">No course data available.</p>
                     )}
                  </div>

                  <div className="mt-4 pt-4 border-t border-gray-50 flex justify-between items-center">
                     <span className="text-[10px] font-bold text-text-muted bg-gray-100 px-2 py-1 rounded-md">{student.relevantProgress?.length || 0} Enrolled Courses</span>
                     <button className="text-[11px] font-black text-accent-blue uppercase tracking-widest hover:text-blue-700 transition-colors flex items-center gap-1">View Details <CheckCircle size={12}/></button>
                  </div>
               </GlassCard>
             ))
           }
           {!isLoading && filteredStudents.length === 0 && (
             <div className="col-span-full py-20 text-center bg-gray-50 rounded-[3rem] border-2 border-dashed border-gray-100">
                <p className="text-text-muted font-bold">No students found matching your search.</p>
             </div>
           )}
        </div>

      </div>
    </StudentLayout>
  );
};

export default EducatorStudents;
