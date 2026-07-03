import React, { useState, useEffect } from 'react';
import StudentLayout from '../components/layout/StudentLayout';
import GlassCard from '../components/ui/GlassCard';
import { 
  Users, Search, BookOpen, Clock, 
  CheckCircle, Mail, BarChart2 
} from 'lucide-react';
import { fetchEnrolledStudents } from '../services/api';
import toast, { Toaster } from 'react-hot-toast';

const EducatorStudents = () => {
  const [students, setStudents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const token = localStorage.getItem('token');

  useEffect(() => {
    loadStudents();
  }, []);

  const loadStudents = async () => {
    try {
      const data = await fetchEnrolledStudents(token);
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

        {/* Search */}
        <GlassCard className="p-4 bg-white border-gray-100 shadow-soft">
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

        {/* Students List */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
           {isLoading ? [1,2,3,4].map(i => <div key={i} className="h-48 bg-gray-50 animate-pulse rounded-[2rem]"></div>) : 
             filteredStudents.map(student => (
               <GlassCard key={student._id} className="p-8 bg-white border-gray-100 shadow-soft hover:border-accent-blue/20 transition-all flex flex-col">
                  <div className="flex items-start justify-between mb-6">
                     <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-full bg-accent-blue/10 flex items-center justify-center text-accent-blue font-bold text-lg">
                           {student.name.charAt(0)}
                        </div>
                        <div>
                           <h3 className="font-bold text-text-main text-lg leading-tight">{student.name}</h3>
                           <p className="text-xs text-text-muted font-medium flex items-center gap-1 mt-1"><Mail size={12}/> {student.email}</p>
                        </div>
                     </div>
                     <BarChart2 className="text-accent-blue/20" size={24}/>
                  </div>

                  <div className="space-y-4 flex-1">
                     <p className="text-[10px] font-black text-text-muted uppercase tracking-widest border-b border-gray-50 pb-2">Course Progress</p>
                     {student.relevantProgress?.map((prog, idx) => (
                       <div key={idx} className="space-y-2">
                          <div className="flex justify-between text-xs font-bold">
                             <span className="text-text-main line-clamp-1 max-w-[70%]">{prog.course?.title || 'Course'}</span>
                             <span className="text-accent-blue">{prog.percentComplete}%</span>
                          </div>
                          <div className="w-full bg-gray-50 h-2 rounded-full overflow-hidden">
                             <div className="bg-accent-blue h-full rounded-full transition-all duration-1000" style={{ width: `${prog.percentComplete}%` }}></div>
                          </div>
                       </div>
                     ))}
                  </div>

                  <div className="mt-8 flex justify-end">
                     <button className="text-[10px] font-black text-accent-blue uppercase tracking-widest hover:underline transition-all">View Full Profile →</button>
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
