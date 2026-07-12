import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import PillButton from '../ui/PillButton';
import { ArrowRight, PlayCircle, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { fetchSetting } from '../../services/api';

const HeroIntro = () => {
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [videoUrl, setVideoUrl] = useState('https://www.youtube.com/watch?v=dQw4w9WgXcQ');

  useEffect(() => {
    const getDemoVideoUrl = async () => {
      try {
        const data = await fetchSetting('demo_video_url');
        if (data && data.value) {
          setVideoUrl(data.value);
        }
      } catch (err) {
        console.error("Failed to load demo video url setting:", err);
      }
    };
    getDemoVideoUrl();
  }, []);

  const getEmbedUrl = (url) => {
    if (!url) return '';
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    const videoId = (match && match[2].length === 11) ? match[2] : null;
    return videoId ? `https://www.youtube.com/embed/${videoId}?autoplay=1` : url;
  };

  return (
    <section className="pt-48 pb-24 px-6 max-w-6xl mx-auto text-center relative z-10">
      <h1 className="text-indigo-950 dark:text-emerald-50 text-5xl md:text-7xl font-extrabold tracking-tight mb-6 leading-tight">
        Master Engineering <br />
        <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-emerald-400 dark:to-teal-350">
          Concepts Faster.
        </span>
      </h1>
      <p className="text-lg md:text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto mb-10 leading-relaxed font-semibold">
        Join thousands of CS & IT students upgrading their skills with expert-led courses and guaranteed internship opportunities.
      </p>
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
        <Link to="/register">
          <PillButton variant="primary" className="px-8 py-4 text-base dark:bg-emerald-600 dark:hover:bg-emerald-700 dark:text-white dark:border-transparent">
            Start Learning Today <ArrowRight size={18} />
          </PillButton>
        </Link>
        <PillButton 
          onClick={() => setShowVideoModal(true)}
          variant="outline" 
          className="px-8 py-4 text-indigo-950 dark:text-slate-200 bg-white/40 dark:bg-emerald-950/20 dark:border-emerald-800/40 cursor-pointer hover:bg-white/60 dark:hover:bg-emerald-950/40"
        >
          <PlayCircle size={18} className="text-indigo-600 dark:text-emerald-400" /> Watch Demo
        </PillButton>
      </div>

      {/* Pop-up Video Modal */}
      <AnimatePresence>
        {showVideoModal && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-[#070a08]/40 dark:bg-[#070a08]/75 backdrop-blur-md z-[100]"
              onClick={() => setShowVideoModal(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] max-w-4xl bg-white dark:bg-zinc-950 border border-indigo-100/50 dark:border-emerald-900/20 rounded-[2rem] p-4 shadow-2xl z-[110] flex flex-col gap-4 overflow-hidden"
            >
              <div className="flex justify-between items-center px-2 border-b border-indigo-50/50 dark:border-emerald-950/30 pb-2">
                <span className="font-black text-sm text-indigo-950 dark:text-emerald-50">Enginow Demo Presentation</span>
                <button 
                  onClick={() => setShowVideoModal(false)} 
                  className="p-1 text-slate-400 hover:text-indigo-950 dark:hover:text-emerald-400 cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>
              <div className="w-full aspect-video rounded-2xl overflow-hidden bg-black shadow-inner border border-indigo-50/10 dark:border-emerald-950/20">
                <iframe
                  className="w-full h-full"
                  src={getEmbedUrl(videoUrl)}
                  title="YouTube video player"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                ></iframe>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </section>
  );
};

export default HeroIntro;