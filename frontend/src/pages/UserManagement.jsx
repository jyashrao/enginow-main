import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import StudentLayout from '../components/layout/StudentLayout';
import GlassCard from '../components/ui/GlassCard';
import PillButton from '../components/ui/PillButton';
import { 
  Users, Search, Trash2, Edit, Plus, 
  Mail, Phone, MapPin, UserCheck 
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import { fetchAllUsers, deleteUser, createEducator } from '../services/api';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showEducatorModal, setShowEducatorModal] = useState(false);
  const [educatorForm, setEducatorForm] = useState({
    name: '', email: '', password: '', contactNumber: '', address: ''
  });

  const token = localStorage.getItem('token');
  const location = useLocation();

  useEffect(() => {
    loadUsers();
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('onboard') === 'true') {
      setShowEducatorModal(true);
    }
  }, [location.search]);

  const loadUsers = async () => {
    try {
      const data = await fetchAllUsers(token);
      setUsers(data);
    } catch (err) {
      toast.error("Failed to load users");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to remove this user?")) {
      const loading = toast.loading("Removing user...");
      try {
        await deleteUser(id, token);
        toast.success("User removed", { id: loading });
        setUsers(users.filter(u => u._id !== id));
      } catch (err) {
        toast.error("Failed to delete", { id: loading });
      }
    }
  };

  const handleCreateEducator = async (e) => {
    e.preventDefault();
    const loading = toast.loading("Creating account...");
    try {
      const newUser = await createEducator(educatorForm, token);
      toast.success(`Educator account created! ID: ${newUser.teacherId}`, { id: loading });
      setShowEducatorModal(false);
      setEducatorForm({ name: '', email: '', password: '', contactNumber: '', address: '' });
      loadUsers();
    } catch (err) {
      toast.error(err.message || "Failed to create account", { id: loading });
    }
  };

  const currentUser = JSON.parse(localStorage.getItem('userInfo') || '{}');

  const filteredUsers = users.filter(u => {
    if (u._id === currentUser._id) return false;
    return u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
           u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
           (u.teacherId && u.teacherId.toLowerCase().includes(searchTerm.toLowerCase()));
  });

  return (
    <StudentLayout>
      <Toaster position="top-right" />
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-text-main flex items-center gap-3">
              <Users className="text-accent-blue" size={32} />
              User Management
            </h1>
            <p className="text-text-muted font-medium mt-1">Manage Students, Educators, and Recruiters.</p>
          </div>
          <PillButton variant="primary" onClick={() => setShowEducatorModal(true)}>
            <Plus size={18} /> Onboard Educator
          </PillButton>
        </div>

        {/* Filters */}
        <GlassCard className="p-4 bg-white border-gray-100 shadow-soft">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search by name, email, or Teacher ID..."
              className="w-full pl-10 pr-4 py-3 bg-gray-50 border-none rounded-2xl text-sm focus:ring-2 focus:ring-accent-blue outline-none transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </GlassCard>

        {/* User Table */}
        <GlassCard className="bg-white border-gray-100 shadow-soft overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 text-text-muted text-[10px] font-black uppercase tracking-widest border-b border-gray-100">
                  <th className="px-6 py-4">User Details</th>
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4">Contact Info</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {isLoading ? (
                  [1,2,3].map(i => (
                    <tr key={i} className="animate-pulse">
                      <td colSpan="4" className="px-6 py-8"><div className="h-4 bg-gray-100 rounded w-full"></div></td>
                    </tr>
                  ))
                ) : filteredUsers.map((user) => (
                  <tr key={user._id} className="hover:bg-gray-50/50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-accent-blue/10 flex items-center justify-center text-accent-blue font-bold">
                          {user.name.charAt(0)}
                        </div>
                        <div className="flex flex-col">
                          <span className="text-sm font-bold text-text-main">{user.name}</span>
                          <span className="text-xs text-text-muted">{user.email}</span>
                          {user.teacherId && <span className="text-[9px] font-black text-accent-blue mt-0.5">ID: {user.teacherId}</span>}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-[10px] font-black px-2.5 py-1 rounded-full ${
                        user.role === 'Admin' ? 'bg-indigo-100 text-indigo-700' :
                        user.role === 'Educator' ? 'bg-purple-100 text-purple-700' :
                        user.role === 'Recruiter' ? 'bg-orange-100 text-orange-700' :
                        'bg-blue-100 text-blue-700'
                      }`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1 text-[11px] font-medium text-text-muted">
                        <span className="flex items-center gap-1.5"><Phone size={12} className="text-accent-blue" /> {user.contactNumber || 'N/A'}</span>
                        <span className="flex items-center gap-1.5"><MapPin size={12} className="text-accent-blue" /> {user.address || 'N/A'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button className="p-2 text-gray-400 hover:text-accent-blue hover:bg-blue-50 rounded-xl transition-all">
                          <Edit size={18} />
                        </button>
                        <button 
                          onClick={() => handleDelete(user._id)}
                          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!isLoading && filteredUsers.length === 0 && (
            <div className="py-20 text-center">
              <p className="text-text-muted font-bold">No users found matching your search.</p>
            </div>
          )}
        </GlassCard>

        {/* Onboard Educator Modal */}
        {showEducatorModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-white/80 backdrop-blur-sm" onClick={() => setShowEducatorModal(false)}></div>
            <GlassCard className="relative w-full max-w-xl bg-white p-8 rounded-[2rem] shadow-2xl border border-gray-100 animate-in fade-in zoom-in duration-300">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 bg-accent-blue/10 rounded-2xl flex items-center justify-center text-accent-blue">
                  <UserCheck size={24} />
                </div>
                <div>
                  <h3 className="text-2xl font-black text-text-main">Onboard New Educator</h3>
                  <p className="text-text-muted text-sm font-medium">Create a teacher account with manual credentials.</p>
                </div>
              </div>

              <form onSubmit={handleCreateEducator} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-text-muted ml-1">Full Name</label>
                    <input 
                      type="text" required
                      className="w-full px-4 py-3 bg-gray-50 rounded-xl focus:ring-2 focus:ring-accent-blue outline-none transition-all text-sm font-bold"
                      value={educatorForm.name}
                      onChange={(e) => setEducatorForm({...educatorForm, name: e.target.value})}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-text-muted ml-1">Email Address</label>
                    <input 
                      type="email" required
                      className="w-full px-4 py-3 bg-gray-50 rounded-xl focus:ring-2 focus:ring-accent-blue outline-none transition-all text-sm font-bold"
                      value={educatorForm.email}
                      onChange={(e) => setEducatorForm({...educatorForm, email: e.target.value})}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-text-muted ml-1">Password</label>
                    <input 
                      type="password" required
                      placeholder="Min. 6 characters"
                      className="w-full px-4 py-3 bg-gray-50 rounded-xl focus:ring-2 focus:ring-accent-blue outline-none transition-all text-sm font-bold"
                      value={educatorForm.password}
                      onChange={(e) => setEducatorForm({...educatorForm, password: e.target.value})}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-text-muted ml-1">Contact Number</label>
                    <input 
                      type="text" required
                      className="w-full px-4 py-3 bg-gray-50 rounded-xl focus:ring-2 focus:ring-accent-blue outline-none transition-all text-sm font-bold"
                      value={educatorForm.contactNumber}
                      onChange={(e) => setEducatorForm({...educatorForm, contactNumber: e.target.value})}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-widest text-text-muted ml-1">Home/Office Address</label>
                  <textarea 
                    className="w-full px-4 py-3 bg-gray-50 rounded-xl focus:ring-2 focus:ring-accent-blue outline-none transition-all text-sm font-bold resize-none"
                    rows="2"
                    value={educatorForm.address}
                    onChange={(e) => setEducatorForm({...educatorForm, address: e.target.value})}
                  ></textarea>
                </div>

                <div className="flex gap-4 pt-4">
                  <PillButton variant="outline" className="flex-1 text-text-main justify-center" onClick={() => setShowEducatorModal(false)}>Cancel</PillButton>
                  <PillButton variant="primary" type="submit" className="flex-1 justify-center">Create Account</PillButton>
                </div>
              </form>
            </GlassCard>
          </div>
        )}

      </div>
    </StudentLayout>
  );
};

export default UserManagement;
