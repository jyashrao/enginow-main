import React, { useState, useEffect } from 'react';
import StudentLayout from '../components/layout/StudentLayout';
import GlassCard from '../components/ui/GlassCard';
import { Mail, Search, AlertCircle, Calendar, ShieldCheck, CheckCircle } from 'lucide-react';
import { fetchAdminSubscriptions } from '../services/api';
import toast, { Toaster } from 'react-hot-toast';

const AdminSubscriptions = () => {
  const [subscriptions, setSubscriptions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const token = localStorage.getItem('token');

  useEffect(() => {
    loadSubscriptions();
  }, []);

  const loadSubscriptions = async () => {
    try {
      const data = await fetchAdminSubscriptions(token);
      setSubscriptions(data);
    } catch (err) {
      toast.error(err.message || "Failed to load email subscriptions");
    } finally {
      setIsLoading(false);
    }
  };

  const filteredSubscriptions = subscriptions.filter(sub => 
    sub.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    sub.courseId.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <StudentLayout>
      <Toaster position="top-right" />
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div>
          <h1 className="text-3xl font-black text-indigo-950 flex items-center gap-3">
            <Mail className="text-indigo-600" size={32} />
            Newsletter & Waitlist Subscriptions
          </h1>
          <p className="text-slate-500 font-semibold mt-1">
            Track student signups for newsletter waitlists and upcoming courses.
          </p>
        </div>

        {/* Search */}
        <GlassCard className="p-4 bg-white/70 border-indigo-50/50 shadow-sm rounded-3xl">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search by email or course key..."
              className="w-full pl-10 pr-4 py-3 bg-white border border-indigo-100/40 rounded-2xl text-sm focus:outline-none focus:border-indigo-500 text-indigo-950 font-semibold shadow-inner"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </GlassCard>

        {/* Subscriptions Table */}
        <GlassCard className="overflow-hidden bg-white/70 border-indigo-50/50 shadow-sm rounded-3xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-indigo-50 text-[10px] font-black text-slate-400 uppercase tracking-wider bg-indigo-50/20">
                  <th className="py-4 px-6">Email Address</th>
                  <th className="py-4 px-6">Target Course Key</th>
                  <th className="py-4 px-6">Date Registered</th>
                  <th className="py-4 px-6">Notification Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-indigo-50/50">
                {isLoading ? (
                  [1, 2, 3].map(i => (
                    <tr key={i} className="animate-pulse">
                      <td className="py-4 px-6"><div className="h-4 bg-slate-100 rounded w-48"></div></td>
                      <td className="py-4 px-6"><div className="h-4 bg-slate-100 rounded w-24"></div></td>
                      <td className="py-4 px-6"><div className="h-4 bg-slate-100 rounded w-32"></div></td>
                      <td className="py-4 px-6"><div className="h-4 bg-slate-100 rounded w-20"></div></td>
                    </tr>
                  ))
                ) : filteredSubscriptions.length > 0 ? (
                  filteredSubscriptions.map((sub, idx) => (
                    <tr key={sub._id || idx} className="hover:bg-indigo-50/10 transition-colors text-sm font-semibold text-indigo-950">
                      <td className="py-4 px-6 font-bold">{sub.email}</td>
                      <td className="py-4 px-6 font-mono text-xs">
                        <span className="bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-lg">
                          {sub.courseId}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-slate-500 font-medium text-xs flex items-center gap-1.5 py-5">
                        <Calendar size={14} className="text-slate-400" />
                        {new Date(sub.createdAt).toLocaleDateString(undefined, {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </td>
                      <td className="py-4 px-6">
                        {sub.notified ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase text-emerald-600 bg-emerald-50 px-2 py-1 rounded">
                            <CheckCircle size={10} /> Notified
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase text-indigo-600 bg-indigo-50 px-2 py-1 rounded">
                            Waiting
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="py-16 text-center text-slate-500 font-bold">
                      <AlertCircle className="text-indigo-600 mx-auto mb-3" size={36} />
                      No newsletter or waitlist subscription records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </GlassCard>

      </div>
    </StudentLayout>
  );
};

export default AdminSubscriptions;
