import React from 'react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { CelestialBackground } from '../components/ui/CelestialBackground';
import { ShieldCheck, UserCheck, Activity, EyeOff, Lock, Mail, MapPin, Clock, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Privacy = () => {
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
              Privacy Policy
            </h1>
            <p className="text-slate-500 font-medium text-base md:text-lg">
              We care about your privacy. Learn how we handle and protect your personal information.
            </p>
          </div>

          {/* Content Document */}
          <div className="bg-white/60 backdrop-blur-xl border border-white/60 rounded-[2rem] shadow-soft p-8 md:p-12 space-y-10 text-slate-700 leading-relaxed font-medium">
            
            {/* Introduction */}
            <section className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                  <ShieldCheck size={20} />
                </div>
                <h2 className="text-2xl font-bold text-indigo-950">Introduction</h2>
              </div>
              <p className="pl-11">
                Welcome to Enginow ("we," "our," or "us"). We are committed to protecting your privacy and handling your personal information with care. This Privacy Policy explains what information we collect, why we collect it, how we use it, and the choices you have regarding your information when you visit our website or use our services.
              </p>
            </section>

            {/* Information We Collect */}
            <section className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                  <UserCheck size={20} />
                </div>
                <h2 className="text-2xl font-bold text-indigo-950">Information We Collect</h2>
              </div>
              <p className="pl-11 mb-6">
                We collect information to provide and improve our educational services. The types of information we may collect include:
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-11">
                <div className="p-5 bg-white/40 border border-white/60 rounded-2xl shadow-sm">
                  <h3 className="font-bold text-indigo-950 mb-2 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-blue-500" />
                    Personal Information
                  </h3>
                  <p className="text-slate-600 text-sm">
                    Name, email address, phone number, and other contact details you provide when you register, subscribe, or contact us.
                  </p>
                </div>
                
                <div className="p-5 bg-white/40 border border-white/60 rounded-2xl shadow-sm">
                  <h3 className="font-bold text-indigo-950 mb-2 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-purple-500" />
                    Educational Information
                  </h3>
                  <p className="text-slate-600 text-sm">
                    Course progress, assessment results, quiz performance, and learning preferences to customize your pathway.
                  </p>
                </div>

                <div className="p-5 bg-white/40 border border-white/60 rounded-2xl shadow-sm">
                  <h3 className="font-bold text-indigo-950 mb-2 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-pink-500" />
                    Technical &amp; Usage Data
                  </h3>
                  <p className="text-slate-600 text-sm">
                    IP address, browser and device information, pages visited, time spent, and other analytics data collected automatically.
                  </p>
                </div>

                <div className="p-5 bg-white/40 border border-white/60 rounded-2xl shadow-sm">
                  <h3 className="font-bold text-indigo-950 mb-2 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-amber-500" />
                    Payment Information
                  </h3>
                  <p className="text-slate-600 text-sm">
                    Secured details processed by our third-party payment gateways when you enroll in paid bootcamps or training.
                  </p>
                </div>
              </div>
            </section>

            {/* How We Use Your Information */}
            <section className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                  <Activity size={20} />
                </div>
                <h2 className="text-2xl font-bold text-indigo-950">How We Use Your Information</h2>
              </div>
              <p className="pl-11">
                We use the information we collect for purposes that support our services and improve your experience, including:
              </p>
              <ul className="list-disc pl-16 space-y-2.5">
                <li>Providing, maintaining, and improving educational content and platform features.</li>
                <li>Processing orders, payments, and related communications.</li>
                <li>Responding to inquiries, feedback, and support requests.</li>
                <li>Sending important account, product, and security-related notices.</li>
                <li>Personalizing content, recommendations, and marketing (where permitted).</li>
                <li>Analyzing usage patterns and trends to enhance performance and user experience.</li>
              </ul>
            </section>

            {/* Sharing and Disclosure */}
            <section className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-rose-50 text-rose-600 rounded-lg">
                  <EyeOff size={20} />
                </div>
                <h2 className="text-2xl font-bold text-indigo-950">Sharing and Disclosure</h2>
              </div>
              <p className="pl-11">
                We do not sell your personal information. We may share information in limited circumstances:
              </p>
              <ul className="list-disc pl-16 space-y-2.5">
                <li>With trusted service providers who perform services on our behalf (e.g., hosting, payments, analytics).</li>
                <li>With partners for co-branded or joint offerings when you opt in.</li>
                <li>In connection with a corporate transaction such as a merger, acquisition, or sale of assets.</li>
                <li>When required by law, legal process, or to protect rights, property, or safety.</li>
              </ul>
            </section>

            {/* Your Rights and Choices */}
            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-indigo-950 pl-11">Your Rights and Choices</h2>
              <p className="pl-11">
                Depending on your jurisdiction, you may have rights regarding your personal information. Common rights include:
              </p>
              <ul className="list-disc pl-16 space-y-2.5">
                <li>Accessing or obtaining a copy of your personal data.</li>
                <li>Correcting inaccurate or incomplete information.</li>
                <li>Requesting deletion or restriction of processing.</li>
                <li>Withdrawing consent where processing is based on consent.</li>
                <li>Exercising data portability where applicable.</li>
              </ul>
            </section>

            {/* Cookies */}
            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-indigo-950 pl-11">Cookies and Tracking Technologies</h2>
              <p className="pl-11">
                We and our partners use cookies and similar technologies to operate the site, analyze usage, and deliver relevant content. You can manage cookie preferences via your browser or device settings; note that disabling certain cookies may affect functionality.
              </p>
            </section>

            {/* Security */}
            <section className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                  <Lock size={20} />
                </div>
                <h2 className="text-2xl font-bold text-indigo-950">Security and Data Retention</h2>
              </div>
              <p className="pl-11">
                We implement administrative, technical, and physical safeguards to protect your information. While we strive to use commercially reasonable measures, no security system is impenetrable. We retain personal data only as long as necessary to fulfill the purposes described in this policy or as required by law.
              </p>
            </section>

            {/* Children's Privacy */}
            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-indigo-950 pl-11">Children's Privacy</h2>
              <p className="pl-11">
                Our services are not intended for children under 13 (or under the minimum age in your jurisdiction). We do not knowingly collect personal information from children without verifiable parental consent. If you believe we have collected such data, contact us to request deletion.
              </p>
            </section>

            {/* Changes to Privacy */}
            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-indigo-950 pl-11">Changes to This Privacy Policy</h2>
              <p className="pl-11">
                We may update this policy periodically. When we make material changes, we will update the "Last Updated" date and, where appropriate, provide additional notice. Continued use of our services after changes indicates acceptance of the updated policy.
              </p>
            </section>

            {/* Contact Us Card */}
            <section className="bg-indigo-50/50 border border-indigo-100 rounded-2xl p-6 md:p-8 space-y-4">
              <h2 className="text-2xl font-bold text-indigo-950">Contact Us</h2>
              <p>
                If you have questions, requests, or concerns about this Privacy Policy or our practices, please contact us at:
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-3">
                  <Mail className="text-indigo-600 shrink-0" size={18} />
                  <div>
                    <strong className="text-indigo-950 block">Email</strong>
                    <a href="mailto:privacy@enginow.in" className="text-indigo-600 hover:underline">privacy@enginow.in</a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="text-indigo-600 shrink-0 mt-0.5" size={18} />
                  <div>
                    <strong className="text-indigo-950 block">Address</strong>
                    <span className="text-slate-600">Tech Park, Sector 62, Noida, Uttar Pradesh 201301, India</span>
                  </div>
                </div>
              </div>
            </section>

          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
};

export default Privacy;
