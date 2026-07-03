import React from 'react';
import { Link } from 'react-router-dom';
import PillButton from '../ui/PillButton';
import { MapPin, Phone, Mail, ArrowRight, Settings } from 'lucide-react';
import { motion } from 'framer-motion';

const Footer = () => {
  return (
    <footer className="w-full max-w-7xl mx-auto px-4 md:px-6 pb-6 mt-32 relative z-10">
      {/* Floating Glassmorphism Container */}
      <div className="bg-white/60 backdrop-blur-xl border border-white/60 rounded-[2.5rem] md:rounded-[3rem] shadow-[0_12px_40px_rgba(0,0,0,0.03)] overflow-hidden relative p-8 md:p-12 lg:p-16">
        
        {/* Subtle inner glow for the glass effect */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-400/5 rounded-full blur-[80px] pointer-events-none -translate-y-1/2 translate-x-1/3" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-400/5 rounded-full blur-[80px] pointer-events-none translate-y-1/2 -translate-x-1/3" />

        {/* Top Section: Integrated Newsletter CTA */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 pb-12 border-b border-indigo-50/50 relative z-10">
          <div className="max-w-lg">
            <h3 className="text-3xl md:text-4xl font-black text-indigo-950 mb-3 tracking-tight">
              Ready to accelerate <br/> your career?
            </h3>
            <p className="text-slate-600 text-base md:text-lg">
              Join our newsletter for exclusive resources, bootcamp invites, and placement updates.
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row w-full lg:w-auto gap-3">
            <input 
              type="email" 
              placeholder="Enter your email address..." 
              className="px-6 py-4 rounded-full bg-white/80 border border-indigo-100/50 focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100/50 transition-all w-full sm:w-80 shadow-sm text-indigo-950 placeholder:text-slate-400 font-medium"
            />
            <PillButton variant="primary" className="shrink-0 py-4 px-8 justify-center">
              Subscribe <ArrowRight size={18} />
            </PillButton>
          </div>
        </div>

        {/* Middle Section: Links Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 py-12 relative z-10">
          
          {/* Brand Column */}
          <div className="lg:col-span-6 pr-0 lg:pr-12">
            <div className="flex items-center gap-2 font-black text-2xl tracking-tight mb-4 text-indigo-950">
              <Settings className="text-indigo-600" size={24} />
              <span>Enginow</span>
            </div>
            <p className="text-slate-600 font-medium mb-8 leading-relaxed">
              The smarter, more connected way for CS & IT students to learn, track progress, and thrive in the tech industry.
            </p>
            
            <div className="space-y-4 text-sm font-semibold text-indigo-950">
              <div className="flex items-start gap-3 hover:text-indigo-600 transition-colors cursor-pointer group">
                <MapPin size={18} className="text-indigo-500 group-hover:scale-110 transition-transform shrink-0" />
                <span>Noida, Uttar Pradesh 201301</span>
              </div>
              <div className="flex items-center gap-3 hover:text-indigo-600 transition-colors cursor-pointer group">
                <Phone size={18} className="text-indigo-500 group-hover:scale-110 transition-transform shrink-0" />
                <span>+91 89350 69570</span>
              </div>
              <div className="flex items-center gap-3 hover:text-indigo-600 transition-colors cursor-pointer group">
                <Mail size={18} className="text-indigo-500 group-hover:scale-110 transition-transform shrink-0" />
                <span>contact@enginow.in</span>
              </div>
            </div>
          </div>

          {/* Platform Links */}
          <div className="lg:col-span-3">
            <h4 className="font-bold text-indigo-950 mb-6 text-lg">Platform</h4>
            <ul className="space-y-4 text-sm font-semibold text-slate-500">
              <li><Link to="/courses" className="hover:text-indigo-600 transition-colors">All Courses</Link></li>
              <li><Link to="/careers" className="hover:text-indigo-600 transition-colors">Careers</Link></li>
              <li><Link to="/blogs" className="hover:text-indigo-600 transition-colors">Engineering Blog</Link></li>
              <li><Link to="/success-stories" className="hover:text-indigo-600 transition-colors">Success Stories</Link></li>
            </ul>
          </div>

          {/* Company Links */}
          <div className="lg:col-span-3">
            <h4 className="font-bold text-indigo-950 mb-6 text-lg">Company</h4>
            <ul className="space-y-4 text-sm font-semibold text-slate-500">
              <li><Link to="/about" className="hover:text-indigo-600 transition-colors">About Us</Link></li>
              <li><Link to="/support" className="hover:text-indigo-600 transition-colors">Contact Support</Link></li>
              <li><Link to="/privacy" className="hover:text-indigo-600 transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-indigo-600 transition-colors">Terms of Service</Link></li>
              <li><Link to="/refunds" className="hover:text-indigo-600 transition-colors">Refund Policy</Link></li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar: Copyright & Socials */}
        <div className="pt-8 border-t border-indigo-50/50 flex flex-col md:flex-row items-center justify-between gap-4 relative z-10">
          <p className="text-sm font-semibold text-slate-500">© 2026 Enginow. All rights reserved.</p>
          
          <div className="flex items-center gap-6 text-sm font-bold text-slate-500">
            <a href="#" className="hover:text-indigo-600 transition-colors">LinkedIn</a>
            <a href="#" className="hover:text-indigo-600 transition-colors">Instagram</a>
            <a href="#" className="hover:text-indigo-600 transition-colors">YouTube</a>
          </div>
        </div>

      </div>
    </footer>
  );
};

export default Footer;