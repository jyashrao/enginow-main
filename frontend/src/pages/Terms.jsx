import React from 'react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { CelestialBackground } from '../components/ui/CelestialBackground';
import { FileText, ShieldAlert, Key, HelpCircle, Mail, Clock, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Terms = () => {
  const navigate = useNavigate();

  return (
    <div className="relative min-h-screen selection:bg-accent-blue selection:text-white">
      <CelestialBackground />

      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar />

        <main className="flex-grow pt-32 pb-24 px-4 md:px-6 max-w-4xl mx-auto w-full">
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

          {/* Header */}
          <div className="mb-12">
            <div className="flex items-center gap-2 text-indigo-600 font-semibold text-sm mb-4">
              <Clock size={16} />
              <span>Last Updated: June 23, 2026</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-black text-indigo-950 tracking-tight mb-4">
              Terms of Service
            </h1>
            <p className="text-slate-500 font-medium text-base md:text-lg">
              Please read these terms carefully before using the Enginow platform and services.
            </p>
          </div>

          {/* Content Document */}
          <div className="bg-white/60 backdrop-blur-xl border border-white/60 rounded-[2rem] shadow-soft p-8 md:p-12 space-y-10 text-slate-700 leading-relaxed font-medium">
            
            {/* 1. Introduction */}
            <section className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                  <FileText size={20} />
                </div>
                <h2 className="text-2xl font-bold text-indigo-950">1. Introduction</h2>
              </div>
              <p>
                Welcome to Enginow. These Terms of Service ("Terms") govern your access to and use of our website, products, and services. By accessing or using our services, you agree to be bound by these Terms and our Privacy Policy.
              </p>
            </section>

            {/* 2. Definitions */}
            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-indigo-950 pl-11">2. Definitions</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-11">
                <div className="p-4 bg-indigo-50/40 rounded-xl border border-indigo-100/30">
                  <strong className="text-indigo-950 block mb-1">Enginow</strong>
                  Refers to our company, website, and educational services.
                </div>
                <div className="p-4 bg-indigo-50/40 rounded-xl border border-indigo-100/30">
                  <strong className="text-indigo-950 block mb-1">Services</strong>
                  Refers to our website, courses, learning materials, and related offerings.
                </div>
                <div className="p-4 bg-indigo-50/40 rounded-xl border border-indigo-100/30">
                  <strong className="text-indigo-950 block mb-1">User</strong>
                  Refers to any individual who accesses or uses our platform.
                </div>
                <div className="p-4 bg-indigo-50/40 rounded-xl border border-indigo-100/30">
                  <strong className="text-indigo-950 block mb-1">Content</strong>
                  Refers to all source code, design systems, texts, images, and videos.
                </div>
              </div>
            </section>

            {/* 3. Account Registration */}
            <section className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                  <Key size={20} />
                </div>
                <h2 className="text-2xl font-bold text-indigo-950">3. Account Registration</h2>
              </div>
              <p className="pl-11">
                To access certain features of our Services, you may need to register for an account. You agree to provide accurate, current, and complete information during the registration process and to update such information to keep it accurate, current, and complete.
              </p>
              <p className="pl-11">
                You are responsible for safeguarding your password and for all activities that occur under your account. You agree to notify us immediately of any unauthorized use of your account.
              </p>
            </section>

            {/* 4. User Conduct */}
            <section className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-rose-50 text-rose-600 rounded-lg">
                  <ShieldAlert size={20} />
                </div>
                <h2 className="text-2xl font-bold text-indigo-950">4. User Conduct</h2>
              </div>
              <p className="pl-11">You agree not to:</p>
              <ul className="list-disc pl-16 space-y-2.5">
                <li>Use our Services in any way that violates any applicable law or regulation.</li>
                <li>Impersonate any person or entity or falsely state or misrepresent your affiliation.</li>
                <li>Engage in any conduct that restricts or inhibits anyone's use or enjoyment of our Services.</li>
                <li>Attempt to gain unauthorized access to any portion of our Services or systems.</li>
                <li>Use our Services for any purpose that is unlawful or prohibited by these Terms.</li>
                <li>Use our Services to solicit others to perform or participate in any unlawful acts.</li>
                <li>Harvest or collect email addresses or other contact information of other users.</li>
              </ul>
            </section>

            {/* 5. Intellectual Property */}
            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-indigo-950 pl-11">5. Intellectual Property</h2>
              <p className="pl-11">
                Our Services and their entire contents, features, and functionality (including but not limited to all information, software, text, displays, images, video, and audio, and the design, selection, and arrangement thereof) are owned by Enginow, its licensors, or other providers of such material and are protected by copyright, trademark, patent, trade secret, and other intellectual property or proprietary rights laws.
              </p>
              <div className="pl-11 py-3 px-4 bg-indigo-50/50 border-l-4 border-indigo-500 rounded-r-xl">
                <p className="text-indigo-950 font-semibold text-sm mb-2">Notice of Permitted Use</p>
                <p className="text-slate-600 text-sm">
                  These Terms permit you to use our Services for your personal, non-commercial use only. You must not reproduce, distribute, modify, create derivative works of, or republish any material, except as cached by your browser or printed for your personal non-commercial reference.
                </p>
              </div>
            </section>

            {/* 6. Payment Terms */}
            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-indigo-950 pl-11">6. Payment Terms</h2>
              <p className="pl-11">
                Certain aspects of our Services may require payment. All payments are processed securely through our payment processors. By providing payment information, you represent and warrant that you are authorized to use the payment method provided.
              </p>
              <p className="pl-11">
                Prices for our Services are subject to change without notice. We reserve the right to modify or discontinue any Service without notice at any time.
              </p>
            </section>

            {/* 7. Refund Policy */}
            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-indigo-950 pl-11">7. Refund Policy</h2>
              <p className="pl-11">
                Our refund policy varies depending on the specific product or service purchased. Please refer to the specific terms provided at the time of purchase for applicable refund terms, or visit our dedicated Refund Policy.
              </p>
            </section>

            {/* 8. Limitation of Liability */}
            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-indigo-950 pl-11">8. Limitation of Liability</h2>
              <p className="pl-11">
                To the fullest extent permitted by applicable law, Enginow shall not be liable for any indirect, incidental, special, consequential, or punitive damages, including but not limited to, damages for loss of profits, goodwill, use, data, or other intangible losses, resulting from your access to or inability to use the services.
              </p>
            </section>

            {/* 9. Changes to Terms */}
            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-indigo-950 pl-11">9. Changes to Terms</h2>
              <p className="pl-11">
                We reserve the right to modify these Terms at any time. We will provide notice of any material changes by posting the new Terms on our website and updating the "Last Updated" date. Your continued use of our Services after such modifications will constitute your acknowledgment and agreement.
              </p>
            </section>

            {/* 10. Updates & Revision History */}
            <section className="space-y-4 border-t border-indigo-50/50 pt-8">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                  <Clock size={20} />
                </div>
                <h2 className="text-2xl font-bold text-indigo-950">10. Updates &amp; Revision History</h2>
              </div>
              <ul className="list-disc pl-16 space-y-2 text-sm text-slate-600">
                <li>
                  <strong className="text-indigo-950">June 23, 2026:</strong> Updated formatting and clarified refund and payment terms.
                </li>
                <li>
                  <strong className="text-indigo-950">Previous:</strong> Terms originally published. (Refer to site archive for details.)
                </li>
              </ul>
            </section>

            {/* 11. Contact Information */}
            <section className="space-y-4 border-t border-indigo-50/50 pt-8">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                  <Mail size={20} />
                </div>
                <h2 className="text-2xl font-bold text-indigo-950">11. Contact Information</h2>
              </div>
              <p className="pl-11">
                Questions about the Terms of Service should be sent to us at:
              </p>
              <div className="pl-11">
                <a 
                  href="mailto:terms@enginow.in" 
                  className="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-800 font-bold transition-colors"
                >
                  terms@enginow.in
                </a>
              </div>
            </section>

          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
};

export default Terms;
