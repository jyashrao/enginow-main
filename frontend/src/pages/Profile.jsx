import React, { useState, useEffect } from 'react';
import StudentLayout from '../components/layout/StudentLayout';
import GlassCard from '../components/ui/GlassCard';
import PillButton from '../components/ui/PillButton';
import { 
  ShieldCheck, AlertCircle, User, Mail, Lock, Camera, 
  Trash2, Save, Loader2
} from 'lucide-react';
import { updateProfile } from '../services/api';
import toast, { Toaster } from 'react-hot-toast';

const Profile = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    picture: ''
  });

  const token = localStorage.getItem('token');
  const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');

  useEffect(() => {
    if (userInfo) {
      setFormData({
        ...formData,
        name: userInfo.name || '',
        email: userInfo.email || '',
        picture: userInfo.picture || ''
      });
    }
  }, []);

  const handleUpdate = async (e) => {
    e.preventDefault();
    
    if (formData.password && formData.password !== formData.confirmPassword) {
      return toast.error("Passwords do not match");
    }

    setIsLoading(true);
    const loadingToast = toast.loading('Updating your profile...');

    try {
      const updatedData = {
        name: formData.name,
        email: formData.email,
        picture: formData.picture
      };

      if (formData.password) updatedData.password = formData.password;

      const result = await updateProfile(updatedData, token);
      
      // Update local storage to keep UI in sync
      const newUserInfo = { ...userInfo, ...result };
      localStorage.setItem('userInfo', JSON.stringify(newUserInfo));

      toast.success('Profile updated successfully!', { id: loadingToast });
      setFormData({ ...formData, password: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.message || "Failed to update profile", { id: loadingToast });
    } finally {
      setIsLoading(false);
    }
  };

  const removePicture = () => {
    setFormData({ ...formData, picture: '' });
    toast.success("Picture removed. Save to persist changes.");
  };

  return (
    <StudentLayout>
      <Toaster position="top-right" />
      <div className="max-w-4xl mx-auto space-y-8 pb-20">
        
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-black text-text-main flex items-center gap-3">
              <User className="text-accent-blue" size={32} />
              Personal Info
            </h1>
            <p className="text-text-muted font-medium mt-1">Manage your account details and security settings.</p>
          </div>
        </div>

        <form onSubmit={handleUpdate} className="space-y-8">
          
          {/* Profile Picture Section */}
          <GlassCard className="p-8 bg-white border-gray-100 shadow-soft flex flex-col md:flex-row items-center gap-8">
            <div className="relative group">
              <div className="w-32 h-32 rounded-[2.5rem] bg-accent-blue/10 flex items-center justify-center text-accent-blue overflow-hidden border-4 border-white shadow-lg transition-transform group-hover:scale-105">
                {formData.picture ? (
                  <img src={formData.picture} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-5xl font-black">{formData.name?.charAt(0) || 'U'}</span>
                )}
              </div>
              <button 
                type="button"
                onClick={() => {
                  const url = prompt("Enter Image URL:");
                  if (url) setFormData({ ...formData, picture: url });
                }}
                className="absolute -bottom-2 -right-2 p-3 bg-white rounded-2xl shadow-xl border border-gray-50 text-accent-blue hover:text-white hover:bg-accent-blue transition-all"
              >
                <Camera size={20} />
              </button>
            </div>

            <div className="flex-1 text-center md:text-left">
               <h2 className="text-xl font-black text-text-main mb-2">Profile Photo</h2>
               <p className="text-sm text-text-muted mb-4 font-medium">Update your photo for course certificates and dashboard display.</p>
               <div className="flex flex-wrap justify-center md:justify-start gap-3">
                  <PillButton 
                    type="button" 
                    variant="outline" 
                    className="text-xs py-2 px-4 text-text-main"
                    onClick={() => {
                      const url = prompt("Enter Image URL:");
                      if (url) setFormData({ ...formData, picture: url });
                    }}
                  >
                    Change URL
                  </PillButton>
                  <button 
                    type="button" 
                    onClick={removePicture}
                    className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-red-500 hover:bg-red-50 rounded-full transition-all"
                  >
                    <Trash2 size={14} /> Remove Photo
                  </button>
               </div>
            </div>
          </GlassCard>

          {/* Basic Details */}
          <GlassCard className="p-8 bg-white border-gray-100 shadow-soft">
            <h2 className="text-xl font-black text-text-main mb-6 flex items-center gap-2">
              <ShieldCheck className="text-accent-blue" size={20} />
              Account Details
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-widest text-text-muted ml-1">Full Name</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input 
                    type="text" required
                    className="w-full pl-12 pr-4 py-3.5 bg-gray-50/50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-accent-blue/20 outline-none text-sm font-bold transition-all"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-widest text-text-muted ml-1">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input 
                    type="email" required
                    className="w-full pl-12 pr-4 py-3.5 bg-gray-50/50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-accent-blue/20 outline-none text-sm font-bold transition-all"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                  />
                </div>
              </div>
            </div>
          </GlassCard>

          {/* Security / Password Section */}
          <GlassCard className="p-8 bg-white border-gray-100 shadow-soft">
            <div className="flex items-center justify-between mb-6">
               <h2 className="text-xl font-black text-text-main flex items-center gap-2">
                 <Lock className="text-accent-blue" size={20} />
                 Security
               </h2>
               <div className="flex items-center gap-1.5 text-[10px] font-black text-orange-600 bg-orange-50 px-2 py-1 rounded-md uppercase tracking-tighter">
                  <AlertCircle size={12}/>  PASSWORD_REQUIRED
               </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-widest text-text-muted ml-1">New Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input 
                    type="password"
                    placeholder="••••••••"
                    className="w-full pl-12 pr-4 py-3.5 bg-gray-50/50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-accent-blue/20 outline-none text-sm font-bold transition-all"
                    value={formData.password}
                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-widest text-text-muted ml-1">Confirm Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input 
                    type="password"
                    placeholder="••••••••"
                    className="w-full pl-12 pr-4 py-3.5 bg-gray-50/50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-accent-blue/20 outline-none text-sm font-bold transition-all"
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
                  />
                </div>
              </div>
            </div>
          </GlassCard>

          {/* Submit Action */}
          <div className="flex justify-end pt-4">
            <PillButton 
              type="submit" 
              variant="primary" 
              disabled={isLoading}
              className="px-10 py-4 shadow-glow group"
            >
              {isLoading ? <Loader2 className="animate-spin" size={18} /> : (
                <>Update Profile <Save size={18} className="group-hover:scale-110 transition-transform" /></>
              )}
            </PillButton>
          </div>

        </form>
      </div>
    </StudentLayout>
  );
};

export default Profile;
