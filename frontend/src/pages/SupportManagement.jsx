import React, { useState, useEffect } from 'react';
import StudentLayout from '../components/layout/StudentLayout';
import GlassCard from '../components/ui/GlassCard';
import { 
  LifeBuoy, MessageSquare, Clock, CheckCircle, 
  ChevronRight, User, AlertCircle, Loader2,
  Filter, CheckSquare
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import { fetchSharedTickets, updateSharedTicketStatus } from '../services/supportService';

const SupportManagement = () => {
  const [tickets, setTickets] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState('Open'); 

  const token = localStorage.getItem('token');
  const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');

  const statusStyles = {
    'Open': 'bg-blue-100 text-blue-700 border-blue-200',
    'In-Progress': 'bg-amber-100 text-amber-700 border-amber-200',
    'Resolved': 'bg-emerald-100 text-emerald-700 border-emerald-200',
    'Closed': 'bg-slate-100 text-slate-700 border-slate-200',
    'Approved': 'bg-emerald-100 text-emerald-700 border-emerald-200',
    'Rejected': 'bg-red-100 text-red-700 border-red-200'
  };

  useEffect(() => {
    loadTickets();
  }, []);

  const loadTickets = async () => {
    try {
      const data = await fetchSharedTickets(token);
      setTickets(data);
    } catch (err) {
      toast.error("Could not load global tickets");
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    const loading = toast.loading(`Marking as ${newStatus}...`);
    try {
      await updateSharedTicketStatus(id, newStatus, token);
      toast.success(`Ticket ${newStatus}!`, { id: loading });
      
      // Update UI state locally
      setTickets(tickets.map(t => t._id === id ? { ...t, status: newStatus } : t));
    } catch (err) {
      toast.error("Status update failed", { id: loading });
    }
  };

  const filteredTickets = tickets.filter(t => filter === 'All' || t.status === filter);

  return (
    <StudentLayout>
      <Toaster position="top-right" />
      <div className="max-w-6xl mx-auto space-y-8 pb-20">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-black text-text-main flex items-center gap-3">
              <LifeBuoy className="text-accent-blue" size={36} />
              Support Management
            </h1>
            <p className="text-text-muted font-medium mt-1">Review and resolve tickets from the student community.</p>
          </div>
          
          <div className="flex bg-gray-100 p-1.5 rounded-2xl border border-gray-100">
            {['All', 'Open', 'In-Progress', 'Resolved'].map(f => (
              <button 
                key={f}
                onClick={() => setFilter(f)}
                className={`px-6 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${filter === f ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-indigo-950'}`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Global Ticket Feed */}
        <div className="space-y-4">
           {isLoading ? (
             [1,2,3].map(i => <div key={i} className="h-32 bg-gray-50 animate-pulse rounded-[2rem]"></div>)
           ) : filteredTickets.length > 0 ? (
             filteredTickets.map(ticket => (
               <GlassCard key={ticket._id} className="p-8 bg-white border-gray-100 shadow-soft hover:border-accent-blue/30 transition-all group">
                 <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                    
                    <div className="flex items-start gap-6">
                       <div className="w-14 h-14 rounded-2xl bg-accent-blue/5 flex items-center justify-center text-accent-blue shrink-0">
                          {ticket.status === 'Resolved' ? <CheckCircle size={28}/> : <MessageSquare size={28}/>}
                       </div>
                       <div>
                          <div className="flex flex-wrap items-center gap-3 mb-2">
                             <span className="text-[10px] font-black text-accent-blue uppercase tracking-widest">{ticket.ticketId}</span>
                             <span className={`text-[10px] font-bold px-3 py-0.5 rounded-full border ${statusStyles[ticket.status]}`}>
                               {ticket.status}
                             </span>
                             <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-md ${ticket.priority === 'High' || ticket.priority === 'Urgent' ? 'bg-red-50 text-red-600' : 'bg-gray-50 text-text-muted'}`}>
                                {ticket.priority} Priority
                             </span>
                          </div>
                          <h3 className="text-xl font-bold text-text-main mb-1">{ticket.subject}</h3>
                          <div className="flex items-center gap-3 text-xs font-bold text-text-muted">
                             <span className="flex items-center gap-1.5"><User size={14} className="text-accent-blue"/> {ticket.user?.name}</span>
                             <span>•</span>
                             <span className="flex items-center gap-1.5"><Clock size={14} className="text-accent-blue"/> {new Date(ticket.createdAt).toLocaleDateString()}</span>
                          </div>
                       </div>
                    </div>

                     <div className="flex flex-col sm:flex-row items-center gap-3 pt-6 lg:pt-0 border-t lg:border-t-0 border-indigo-50/50">
                       {ticket.status === 'Open' && (
                         <>
                           <button 
                             onClick={() => handleStatusChange(ticket._id, 'In-Progress')}
                             className="w-full sm:w-auto px-6 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-black shadow-md transition-all flex items-center justify-center cursor-pointer"
                           >
                              In-Progress
                           </button>
                           <button 
                             onClick={() => handleStatusChange(ticket._id, 'Resolved')}
                             className="w-full sm:w-auto px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow-md transition-all flex items-center justify-center cursor-pointer"
                           >
                              Resolve
                           </button>
                         </>
                       )}
                       {ticket.status === 'In-Progress' && (
                         <button 
                           onClick={() => handleStatusChange(ticket._id, 'Resolved')}
                           className="w-full sm:w-auto px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow-md transition-all flex items-center justify-center cursor-pointer"
                         >
                            Resolve
                         </button>
                       )}
                       {ticket.status !== 'Open' && ticket.status !== 'In-Progress' && (
                         <button 
                           onClick={() => handleStatusChange(ticket._id, 'Open')}
                           className="w-full sm:w-auto px-6 py-2.5 bg-gray-50 text-slate-500 rounded-xl text-xs font-black hover:bg-gray-100 transition-all justify-center cursor-pointer"
                         >
                            Re-open Ticket
                         </button>
                       )}
                       <button className="p-3 text-gray-400 hover:text-indigo-600 transition-all hidden lg:block">
                          <ChevronRight size={24}/>
                       </button>
                     </div>

                 </div>
                 
                 {/* Message Content (Expandable style) */}
                 <div className="mt-6 p-6 bg-gray-50/50 rounded-2xl border border-gray-50 italic text-sm text-text-muted font-medium leading-relaxed">
                    "{ticket.message}"
                 </div>
               </GlassCard>
             ))
           ) : (
             <div className="py-24 text-center bg-gray-50 rounded-[3rem] border-2 border-dashed border-gray-100 flex flex-col items-center">
                <AlertCircle className="text-gray-200 mb-4" size={64} />
                <p className="text-text-muted font-bold text-lg">No tickets match your current filter.</p>
                <button onClick={() => setFilter('All')} className="text-accent-blue font-black text-sm mt-2 hover:underline">Show all tickets</button>
             </div>
           )}
        </div>

      </div>
    </StudentLayout>
  );
};

export default SupportManagement;
