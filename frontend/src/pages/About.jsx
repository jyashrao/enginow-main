import React, { useState } from 'react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { CelestialBackground } from '../components/ui/CelestialBackground';
import { 
  BookOpen, 
  Target, 
  Eye, 
  Award, 
  HelpCircle, 
  ChevronDown, 
  Briefcase, 
  BookOpenCheck, 
  Code, 
  Users, 
  GraduationCap, 
  Sparkles,
  ArrowLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const About = () => {
  const navigate = useNavigate();
  const [openFaq, setOpenFaq] = useState(null);

  const toggleFaq = (index) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const whatWeDoList = [
    {
      title: "Practical Courses",
      description: "Hands-on courses designed around real-world tools, projects, and workflows.",
      icon: BookOpen,
      color: "from-blue-500/10 to-indigo-500/10",
      iconColor: "text-blue-600"
    },
    {
      title: "Concept Notes",
      description: "Concise, easy-to-understand notes tailored for exams and interviews.",
      icon: BookOpenCheck,
      color: "from-purple-500/10 to-indigo-500/10",
      iconColor: "text-purple-600"
    },
    {
      title: "Internships & Training",
      description: "Structured internship programs to help students gain industry exposure.",
      icon: Briefcase,
      color: "from-pink-500/10 to-rose-500/10",
      iconColor: "text-pink-600"
    },
    {
      title: "Coding Challenges",
      description: "Regular challenges to strengthen problem-solving and coding skills.",
      icon: Code,
      color: "from-amber-500/10 to-orange-500/10",
      iconColor: "text-amber-600"
    },
    {
      title: "Mentorship",
      description: "Guidance from experienced mentors to support learning and career planning.",
      icon: Users,
      color: "from-teal-500/10 to-emerald-500/10",
      iconColor: "text-teal-600"
    },
    {
      title: "Career Support",
      description: "Interview preparation, resume guidance, and job-readiness programs.",
      icon: GraduationCap,
      color: "from-cyan-500/10 to-blue-500/10",
      iconColor: "text-cyan-600"
    }
  ];

  const faqs = [
    {
      question: "What is Enginow?",
      answer: "Enginow is a modern educational platform founded in 2025 with the core mission of simplifying technical and non-technical engineering concepts. We provide structured learning paths, practical hands-on courses, concise exam-oriented study materials, and direct career support to bridge the gap between classroom theories and real-world technology demands."
    },
    {
      question: "What services do they offer?",
      answer: "We offer end-to-end support for engineering students, including: 1) Practical video courses focusing on MERN, DSA, SQL, MLOps and more. 2) Exam/interview preparation concept notes. 3) Hands-on internship training programs with real project deadlines. 4) Weekly/monthly coding challenges to sharpen analytical capabilities. 5) Live 1-on-1 industry mentorship and placement guidance."
    },
    {
      question: "How can I join the courses?",
      answer: "Joining Enginow is easy! Simply sign up for a free student account on our dashboard, navigate to our 'All Courses' section, choose the pathway or topic you want to master, and enroll instantly. You can track your completion status and gain certifications directly through your personalized dashboard."
    }
  ];

  return (
    <div className="relative min-h-screen selection:bg-accent-blue selection:text-white">
      <CelestialBackground />

      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar />

        <main className="flex-grow pt-32 pb-24 px-4 md:px-6 max-w-7xl mx-auto w-full">
          {/* Back Button */}
          <div className="mb-8 flex justify-start">
            <button 
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-bold text-slate-600 bg-white/70 backdrop-blur border border-slate-200/50 rounded-full hover:bg-white hover:text-indigo-600 hover:border-indigo-200 hover:-translate-x-0.5 transition-all shadow-sm focus:outline-none cursor-pointer group"
            >
              <ArrowLeft size={16} className="text-slate-400 group-hover:text-indigo-600 transition-colors" />
              <span>Back</span>
            </button>
          </div>

          {/* Header Hero Section */}
          <div className="text-center max-w-3xl mx-auto mb-16">
            <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-semibold uppercase tracking-wider mb-6 shadow-sm">
              <Sparkles size={14} className="animate-pulse" />
              Our Mission
            </div>
            <h1 className="text-4xl md:text-6xl font-black text-indigo-950 tracking-tight mb-6">
              About Us <span className="text-rose-500">❤️</span>
            </h1>
            <p className="text-lg md:text-xl text-slate-600 font-medium leading-relaxed">
              Our mission is to simplify technical education for engineering students and empower them to build high-impact tech careers.
            </p>
          </div>

          {/* Story Section */}
          <div className="bg-white/60 backdrop-blur-xl border border-white/60 rounded-[2.5rem] shadow-soft p-8 md:p-12 mb-16 hover:scale-[1.005] transition-transform duration-300">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl font-extrabold text-indigo-950 mb-6 tracking-tight">Our Story</h2>
                <div className="space-y-4 text-slate-600 font-medium leading-relaxed">
                  <p>
                    Enginow was founded in 2025 with a simple mission: to make complex technical and non-technical subjects accessible and easy to understand for all engineering students.
                  </p>
                  <p>
                    We noticed that many students struggle due to overly theoretical content, lack of structured guidance, and limited exposure to real-world applications. Enginow was created to bridge this gap.
                  </p>
                  <p>
                    Today, Enginow supports students across India with structured learning paths, practical resources, and career-oriented training, bringing a student-first approach to learning.
                  </p>
                </div>
              </div>
              <div className="flex justify-center">
                <div className="relative group">
                  <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-3xl blur opacity-25 group-hover:opacity-40 transition duration-1000 group-hover:duration-200"></div>
                  <img 
                    alt="About Enginow" 
                    className="relative rounded-2xl object-cover shadow-md w-full max-w-[500px] h-[320px] bg-slate-900 border border-white/20"
                    src="/Enginow White.png?height=400&width=500"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=500&h=400&q=80";
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Mission & Vision Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
            <div className="bg-white/60 backdrop-blur-xl border border-white/60 rounded-3xl shadow-soft p-8 md:p-10 flex flex-col justify-between hover:border-indigo-200 transition-colors">
              <div>
                <div className="p-3 bg-indigo-50 border border-indigo-100 rounded-2xl w-fit text-indigo-600 mb-6">
                  <Target size={24} />
                </div>
                <h3 className="text-2xl font-extrabold text-indigo-950 mb-4 tracking-tight">Our Mission</h3>
                <p className="text-slate-600 font-medium leading-relaxed">
                  Our mission is to simplify learning by providing practical, industry-relevant education that empowers students to build real skills, gain confidence, and grow professionally.
                </p>
              </div>
            </div>

            <div className="bg-white/60 backdrop-blur-xl border border-white/60 rounded-3xl shadow-soft p-8 md:p-10 flex flex-col justify-between hover:border-purple-200 transition-colors">
              <div>
                <div className="p-3 bg-purple-50 border border-purple-100 rounded-2xl w-fit text-purple-600 mb-6">
                  <Eye size={24} />
                </div>
                <h3 className="text-2xl font-extrabold text-indigo-950 mb-4 tracking-tight">Our Vision</h3>
                <p className="text-slate-600 font-medium leading-relaxed">
                  We envision a future where every student, regardless of background or college, has access to high-quality technical education and clear career opportunities in the tech industry.
                </p>
              </div>
            </div>
          </div>

          {/* What We Do Grid */}
          <div className="mb-20">
            <h2 className="text-3xl font-extrabold text-indigo-950 text-center mb-4 tracking-tight">What We Do</h2>
            <p className="text-center text-slate-500 font-medium max-w-xl mx-auto mb-12">
              We design specialized resources and custom tracks to help engineering students accelerate their technical expertise.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {whatWeDoList.map((item, idx) => {
                const IconComp = item.icon;
                return (
                  <div 
                    key={idx} 
                    className="bg-white/60 backdrop-blur-xl border border-white/60 rounded-2xl p-6 shadow-soft hover:shadow-md hover:border-indigo-100 hover:scale-[1.02] transition-all duration-300 flex flex-col items-start"
                  >
                    <div className={`p-3 rounded-xl bg-gradient-to-r ${item.color} ${item.iconColor} mb-4`}>
                      <IconComp size={22} />
                    </div>
                    <h3 className="font-bold text-lg text-indigo-950 mb-2">{item.title}</h3>
                    <p className="text-slate-600 text-sm font-medium leading-relaxed">{item.description}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Why Enginow Exists Callout */}
          <div className="bg-gradient-to-r from-indigo-950 to-indigo-900 border border-indigo-950 text-white rounded-[2.5rem] p-8 md:p-12 text-center max-w-4xl mx-auto mb-20 shadow-soft relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl" />
            
            <h2 className="text-2xl md:text-3xl font-bold mb-4 tracking-tight relative z-10">Why Enginow Exists</h2>
            <p className="text-indigo-100 text-base md:text-lg font-medium leading-relaxed max-w-2xl mx-auto relative z-10">
              Traditional education often focuses more on theory than practical application. Enginow exists to bridge this gap by providing structured, skill-based learning that aligns academic knowledge with industry expectations.
            </p>
          </div>

          {/* Our Impact Section */}
          <div className="mb-24">
            <h2 className="text-3xl font-extrabold text-indigo-950 text-center mb-12 tracking-tight">Our Impact</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { number: "500+", label: "Students Helped", bg: "bg-blue-50/50 text-blue-600 border-blue-100" },
                { number: "20+", label: "Learning Resources", bg: "bg-purple-50/50 text-purple-600 border-purple-100" },
                { number: "10+", label: "Workshops & Events", bg: "bg-pink-50/50 text-pink-600 border-pink-100" },
                { number: "100%", label: "Student-Centric Approach", bg: "bg-emerald-50/50 text-emerald-600 border-emerald-100" }
              ].map((stat, idx) => (
                <div 
                  key={idx} 
                  className={`bg-white/60 backdrop-blur-xl border border-white/60 p-6 md:p-8 rounded-2xl text-center shadow-soft hover:scale-105 transition-transform duration-300`}
                >
                  <h3 className="text-3xl md:text-4xl font-black mb-2 tracking-tight bg-gradient-to-r from-indigo-600 to-indigo-800 bg-clip-text text-transparent">{stat.number}</h3>
                  <p className="text-slate-500 text-sm font-semibold uppercase tracking-wider">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* FAQ Accordion Section */}
          <div className="max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-extrabold text-indigo-950 text-center mb-4 tracking-tight">Frequently Asked Questions</h2>
            <p className="text-center text-slate-500 font-medium mb-12">
              Here are some of the most common questions we receive from our community.
            </p>

            <div className="space-y-4">
              {faqs.map((faq, idx) => (
                <div 
                  key={idx} 
                  className="bg-white/60 backdrop-blur-xl border border-white/60 rounded-2xl overflow-hidden shadow-sm"
                >
                  <button 
                    onClick={() => toggleFaq(idx)}
                    className="w-full flex items-center justify-between p-6 text-left font-bold text-indigo-950 text-base md:text-lg hover:text-indigo-600 transition-colors focus:outline-none"
                  >
                    <span>{faq.question}</span>
                    <motion.div
                      animate={{ rotate: openFaq === idx ? 180 : 0 }}
                      transition={{ duration: 0.2 }}
                      className="text-slate-400 shrink-0 ml-4"
                    >
                      <ChevronDown size={20} />
                    </motion.div>
                  </button>

                  <AnimatePresence initial={false}>
                    {openFaq === idx && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: "easeInOut" }}
                      >
                        <div className="px-6 pb-6 text-slate-600 font-medium text-sm md:text-base leading-relaxed border-t border-indigo-50/50 pt-4">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
};

export default About;
