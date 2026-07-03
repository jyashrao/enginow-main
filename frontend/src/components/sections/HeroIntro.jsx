import React from 'react';
import { Link } from 'react-router-dom';
import PillButton from '../ui/PillButton';
import { ArrowRight, PlayCircle } from 'lucide-react';

const HeroIntro = () => {
  return (
    <section className="pt-48 pb-24 px-6 max-w-6xl mx-auto text-center relative z-10">
      <h1 className="text-indigo-950 text-5xl md:text-7xl font-extrabold tracking-tight mb-6 leading-tight">
        Master Engineering <br />
        <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">
          Concepts Faster.
        </span>
      </h1>
      <p className="text-lg md:text-xl text-slate-600 max-w-2xl mx-auto mb-10 leading-relaxed font-semibold">
        Join thousands of CS & IT students upgrading their skills with expert-led courses and guaranteed internship opportunities.
      </p>
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
        <Link to="/register">
          <PillButton variant="primary" className="px-8 py-4 text-base">
            Start Learning Today <ArrowRight size={18} />
          </PillButton>
        </Link>
        <Link to="/login">
          <PillButton variant="outline" className="px-8 py-4 text-indigo-950 bg-white/40">
            <PlayCircle size={18} className="text-indigo-600" /> Watch Demo
          </PillButton>
        </Link>
      </div>
    </section>
  );
};

export default HeroIntro;