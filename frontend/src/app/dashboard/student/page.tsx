'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Outfit } from 'next/font/google';
import { QRCodeSVG } from 'qrcode.react';

const outfit = Outfit({ subsets: ['latin'] });

export default function StudentDashboard() {
  const [tickets, setTickets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState<any>(null);

  const fetchMyTickets = async () => {
    const token = localStorage.getItem('userToken');
    if (!token) {
      console.warn('Sync delayed: Token not found in local storage.');
      setLoading(false);
      return;
    }

    try {
      const res = await fetch('http://localhost:5000/api/register/my-events', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      const data = await res.json();
      if (data.success) {
        setTickets(data.data);
      }
    } catch (err) {
      console.error('Failed to sync tickets');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchMyTickets();
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  if (loading) return <div className="p-20 text-center animate-pulse text-brand-primary font-bold">Syncing your tickets...</div>;

  return (
    <div className="w-full animate-fade-in relative">
      {/* QR MODAL */}
      {selectedTicket && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={() => setSelectedTicket(null)}></div>
          <div className="glass-panel p-8 max-w-sm w-full relative z-[110] animate-scale-in border-brand-primary">
            <button 
              onClick={() => setSelectedTicket(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white text-2xl"
            >
              ×
            </button>
            <div className="text-center">
              <h3 className="text-2xl font-bold mb-1 text-white">{selectedTicket.eventId?.title || selectedTicket.eventTitle || 'Event Ticket'}</h3>
              <p className="text-brand-secondary font-bold text-sm mb-6 uppercase tracking-widest">Entry Pass</p>
              
              <div className="bg-white p-4 rounded-xl inline-block shadow-[0_0_30px_rgba(14,165,233,0.3)] mb-6">
                <QRCodeSVG value={selectedTicket.qrCode || 'NO_DATA'} size={200} level="H" />
              </div>
              
              <div className="text-left bg-white/5 p-4 rounded-lg border border-white/10 mb-6">
                <p className="text-[10px] text-gray-500 uppercase tracking-tighter mb-1">Attendee Name</p>
                <p className="text-white font-medium mb-3">{selectedTicket.attendeeName || 'Register User'}</p>
                <p className="text-[10px] text-gray-500 uppercase tracking-tighter mb-1">Pass ID</p>
                <p className="text-white font-mono text-xs">{selectedTicket.qrCode || 'N/A'}</p>
              </div>

              <button className="btn-primary w-full py-3" onClick={() => window.print()}>
                Download & Save
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className={`text-3xl font-bold tracking-tight mb-2 ${outfit.className}`}>Student Dashboard</h1>
          <p className="text-gray-400">Manage your event registrations, tickets, and profile.</p>
        </div>
        <Link href="/events" className="btn-primary">Browse New Events</Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <div className="glass-panel p-6 border-brand-primary/30 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-brand-primary/20 blur-2xl rounded-full translate-x-1/2 -translate-y-1/2"></div>
          <h3 className="text-gray-400 text-sm font-medium mb-1">Upcoming Events</h3>
          <p className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-brand-secondary to-brand-primary">
            {tickets.length}
          </p>
        </div>
        <div className="glass-panel p-6">
          <h3 className="text-gray-400 text-sm font-medium mb-1">Waitlisted</h3>
          <p className="text-4xl font-bold text-white">0</p>
        </div>
        <div className="glass-panel p-6">
          <h3 className="text-gray-400 text-sm font-medium mb-1">Completed Events</h3>
          <p className="text-4xl font-bold text-gray-400">0</p>
        </div>
      </div>

      <h2 className={`text-2xl font-bold mb-4 border-b border-white/10 pb-2 ${outfit.className}`}>Your Tickets</h2>
      
      {tickets.length === 0 ? (
        <div className="glass-panel p-10 text-center flex flex-col items-center justify-center">
          <p className="text-gray-400 mb-4">You have not registered for any events yet!</p>
          <Link href="/events" className="btn-secondary">Discover Events</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {tickets.map((reg, i) => (
            <div key={reg._id} className="glass-panel p-5 flex flex-col md:flex-row justify-between items-center gap-4 hover:shadow-[0_0_15px_rgba(126,34,206,0.3)] transition-all animate-slide-up" style={{ animationDelay: `${i * 0.1}s` }}>
              <div className="w-full md:w-auto text-left">
                <h3 className="text-xl font-bold mb-1 text-white">{reg.eventId?.title || reg.eventTitle || 'Event Registration'}</h3>
                <p className="text-sm text-gray-400 flex items-center gap-2">
                  <span>📅 {reg.eventId?.date ? new Date(reg.eventId.date).toLocaleDateString() : 'Confirmed'}</span> 
                  <span className="text-brand-secondary font-bold">• {reg.eventId?.isPaid ? 'PAID ★' : 'FREE'}</span>
                  <span className="text-gray-500 uppercase text-[10px] tracking-widest italic ml-2">For: {reg.attendeeName || 'Self'}</span>
                </p>
              </div>
              <div className="w-full md:w-auto flex items-center justify-between md:justify-end gap-6">
                <span className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border shadow-lg ${
                  reg.status === 'confirmed' ? 'border-green-500/50 text-green-400 bg-green-500/10 shadow-[0_0_10px_rgba(34,197,94,0.3)]' : 'border-yellow-500/30 text-yellow-400 bg-yellow-500/10'
                }`}>
                  {reg.status}
                </span>
                <button 
                  onClick={() => setSelectedTicket(reg)}
                  className="px-5 py-2 rounded-lg text-sm font-bold bg-gradient-to-r from-brand-primary to-brand-secondary text-white shadow-[0_0_15px_rgba(14,165,233,0.4)] transform hover:scale-105 transition-all"
                >
                  View QR 🎫
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
