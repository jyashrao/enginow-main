import React from 'react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { CelestialBackground } from '../components/ui/CelestialBackground';
import { HelpCircle, AlertTriangle, CheckCircle, Mail, MapPin, Calendar, Clock, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Refunds = () => {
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
              Refund Policy
            </h1>
            <p className="text-slate-500 font-medium text-base md:text-lg">
              We strive for a fair and transparent refund process. Please review our rules and eligibility criteria.
            </p>
          </div>

          {/* Content Document */}
          <div className="bg-white/60 backdrop-blur-xl border border-white/60 rounded-[2rem] shadow-soft p-8 md:p-12 space-y-10 text-slate-700 leading-relaxed font-medium">
            
            {/* Warning Callout Box for Key Rule */}
            <section className="bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 rounded-2xl p-6 md:p-8 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-amber-200/20 rounded-full blur-2xl" />
              <div className="flex items-start gap-4 relative z-10">
                <div className="p-3 bg-amber-500 text-white rounded-xl shrink-0">
                  <AlertTriangle size={24} />
                </div>
                <div>
                  <h3 className="font-extrabold text-amber-900 text-lg md:text-xl mb-2">CRITICAL KEY RULE</h3>
                  <p className="text-amber-800 text-sm md:text-base leading-relaxed">
                    No refunds will be issued unless the refundable amount requested is strictly greater than <strong>₹10,000 (INR)</strong>. Purchases under this limit are non-refundable.
                  </p>
                </div>
              </div>
            </section>

            {/* General Policy */}
            <section className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                  <HelpCircle size={20} />
                </div>
                <h2 className="text-2xl font-bold text-indigo-950">Refund Policy Overview</h2>
              </div>
              <p className="pl-11">
                We strive for a fair and transparent refund process. Read this policy carefully — refunds are issued only under the conditions described below.
              </p>
            </section>

            {/* Eligibility */}
            <section className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                  <CheckCircle size={20} />
                </div>
                <h2 className="text-2xl font-bold text-indigo-950">Eligibility Criteria</h2>
              </div>
              <p className="pl-11">
                Refunds may be considered only when all of the following conditions apply:
              </p>
              <ul className="list-disc pl-16 space-y-2.5">
                <li>The refundable amount requested is greater than ₹10,000 (INR).</li>
                <li>The request is made by the original purchaser and supported by proof of purchase (order number, transaction receipt).</li>
                <li>Any product returns or service cancellations comply with the specific terms associated with that purchase.</li>
              </ul>
            </section>

            {/* How to Request */}
            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-indigo-950 pl-11">How to Request a Refund</h2>
              <p className="pl-11">
                To request a refund, please follow these steps:
              </p>
              <ol className="list-decimal pl-16 space-y-3">
                <li>
                  Email <strong>care@enginow.in</strong> with your order number, purchase date, payment method, amount, and a clear reason for the request.
                </li>
                <li>
                  Attach supporting documentation (screenshots, receipts, correspondence).
                </li>
                <li>
                  We will acknowledge receipt of your request within 5 business days and begin our review.
                </li>
              </ol>
            </section>

            {/* Review & Processing */}
            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-indigo-950 pl-11">Review &amp; Processing</h2>
              <p className="pl-11">
                All refund requests are reviewed on a case-by-case basis in accordance with this policy. If approved, refunds will be issued to the original payment method. Processing may take 7–14 business days depending on the payment provider. Partial refunds may be issued where appropriate (for example, prorated subscription refunds).
              </p>
              
              {/* Timeline Table */}
              <div className="pl-11 mt-6">
                <div className="overflow-hidden border border-indigo-100 rounded-xl">
                  <table className="w-full text-left border-collapse bg-white/40">
                    <thead>
                      <tr className="bg-indigo-50/50">
                        <th className="p-4 border-b border-indigo-100 font-bold text-indigo-950">Stage</th>
                        <th className="p-4 border-b border-indigo-100 font-bold text-indigo-950">Typical Timeframe</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="p-4 border-b border-indigo-50/50">Acknowledgement of request</td>
                        <td className="p-4 border-b border-indigo-50/50">Within 5 business days</td>
                      </tr>
                      <tr>
                        <td className="p-4 border-b border-indigo-50/50">Review</td>
                        <td className="p-4 border-b border-indigo-50/50">Up to 10 business days</td>
                      </tr>
                      <tr>
                        <td className="p-4">Refund processing</td>
                        <td className="p-4">7–14 business days after approval</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </section>

            {/* Exceptions */}
            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-indigo-950 pl-11">Exceptions &amp; Non-Refundable Items</h2>
              <ul className="list-disc pl-16 space-y-2.5">
                <li>Purchases with a refundable amount equal to or less than ₹10,000 (INR) are not eligible under this policy.</li>
                <li>Certain digital products, subscriptions, or services may have additional non-refundable terms — these will be disclosed at purchase.</li>
                <li>Refund eligibility may be affected by third-party vendor policies or payment processor limitations.</li>
              </ul>
            </section>

            {/* Changes to Refund Policy */}
            <section className="space-y-4">
              <h2 className="text-2xl font-bold text-indigo-950 pl-11">Changes to This Policy</h2>
              <p className="pl-11">
                We may update this Refund Policy from time to time. Any changes will be posted on this page with an updated "Last Updated" date.
              </p>
            </section>

            {/* Contact Card */}
            <section className="bg-indigo-50/50 border border-indigo-100 rounded-2xl p-6 md:p-8 space-y-4">
              <h2 className="text-2xl font-bold text-indigo-950">Contact Us</h2>
              <p>
                For refund inquiries and request submissions, contact:
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-3">
                  <Mail className="text-indigo-600 shrink-0" size={18} />
                  <div>
                    <strong className="text-indigo-950 block">Email</strong>
                    <a href="mailto:refund@enginow.in" className="text-indigo-600 hover:underline">refund@enginow.in</a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="text-indigo-600 shrink-0 mt-0.5" size={18} />
                  <div>
                    <strong className="text-indigo-950 block">Address</strong>
                    <span className="text-slate-600">Tech Park, Sector 62, Noida, Uttar Pradesh 201301</span>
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

export default Refunds;
