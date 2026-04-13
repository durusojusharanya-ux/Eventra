'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Outfit } from 'next/font/google';

const outfit = Outfit({ subsets: ['latin'] });

export default function StudentDashboard() {
  const [tickets, setTickets] = useState<any[]>([]);

  useEffect(() => {
    // Unify state by pulling directly from the Master Ledger to prevent local array desyncs
    const userEmail = localStorage.getItem('currentUserEmail');
    const allBookings = JSON.parse(localStorage.getItem('global_admin_bookings') || '[]');
    
    // Filter down to ONLY showcase tickets owned by this specific student session
    const myTickets = allBookings.filter((ticket: any) => ticket.userEmail === userEmail);
    
    setTickets(myTickets);
  }, []);

  return (
    <div className="w-full animate-fade-in">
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
            {tickets.length > 0 ? tickets.length : '0'}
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
          {tickets.map((event, i) => (
            <div key={i} className="glass-panel p-5 flex flex-col md:flex-row justify-between items-center gap-4 hover:shadow-[0_0_15px_rgba(126,34,206,0.3)] transition-all animate-slide-up" style={{ animationDelay: `${i * 0.1}s` }}>
              <div className="w-full md:w-auto text-left">
                <h3 className="text-xl font-bold mb-1 text-white">{event.title}</h3>
                <p className="text-sm text-gray-400 flex items-center gap-2">
                  <span>📅 {event.date}</span> 
                  <span className="text-brand-secondary font-bold">• {event.type}</span>
                </p>
              </div>
              <div className="w-full md:w-auto flex items-center justify-between md:justify-end gap-6">
                <span className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border shadow-lg ${
                  event.status === 'Confirmed' ? 'border-green-500/50 text-green-400 bg-green-500/10 shadow-[0_0_10px_rgba(34,197,94,0.3)]' : 'border-yellow-500/30 text-yellow-400 bg-yellow-500/10'
                }`}>
                  {event.status}
                </span>
                <button disabled={!event.qr} className={`px-5 py-2 rounded-lg text-sm font-bold transition-all transform hover:scale-105 ${
                  event.qr ? 'bg-gradient-to-r from-brand-primary to-brand-secondary text-white shadow-[0_0_15px_rgba(14,165,233,0.4)]' : 'bg-white/5 text-gray-500 cursor-not-allowed'
                }`}>
                  View QR Code
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
