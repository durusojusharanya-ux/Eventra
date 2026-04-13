'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Outfit } from 'next/font/google';

const outfit = Outfit({ subsets: ['latin'] });

export default function AdminPanel() {
  const [globalBookings, setGlobalBookings] = useState<any[]>([]);

  useEffect(() => {
    // Access the pseudo-database ledger
    const bookings = JSON.parse(localStorage.getItem('global_admin_bookings') || '[]');
    setGlobalBookings(bookings);
  }, []);

  const totalRevenue = globalBookings.reduce((sum, b) => sum + (Number(b.price) || 0), 0);

  return (
    <div className="w-full animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className={`text-3xl font-bold tracking-tight mb-2 ${outfit.className}`}>Admin Control Panel</h1>
          <p className="text-gray-400">Master view of platform events, user registrations, and gross revenue.</p>
        </div>
        <Link href="/events" className="btn-secondary">
          Monitor Public Events
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
        <div className="glass-panel p-6 border-l-4 border-emerald-400 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-400/10 blur-2xl rounded-full translate-x-1/2 -translate-y-1/2"></div>
          <h3 className="text-gray-400 text-sm font-medium mb-1">Total Revenue</h3>
          <p className="text-4xl font-bold text-white">₹{totalRevenue.toLocaleString()}</p>
        </div>
        <div className="glass-panel p-6 border-l-4 border-brand-secondary relative overflow-hidden">
        <div className="absolute top-0 right-0 w-24 h-24 bg-brand-secondary/10 blur-2xl rounded-full translate-x-1/2 -translate-y-1/2"></div>
          <h3 className="text-gray-400 text-sm font-medium mb-1">Global Bookings</h3>
          <p className="text-4xl font-bold text-white">{globalBookings.length}</p>
        </div>
        <div className="glass-panel p-6">
          <h3 className="text-gray-400 text-sm font-medium mb-1">Active Events</h3>
          <p className="text-4xl font-bold text-gray-300">6</p>
        </div>
        <div className="glass-panel p-6">
          <h3 className="text-gray-400 text-sm font-medium mb-1">Page Views</h3>
          <p className="text-4xl font-bold text-gray-300">12.4k</p>
        </div>
      </div>

      <h2 className={`text-2xl font-bold mb-4 border-b border-white/10 pb-2 ${outfit.className}`}>Live User Booking Ledger</h2>
      
      {globalBookings.length === 0 ? (
        <div className="glass-panel p-10 text-center flex flex-col items-center justify-center">
          <p className="text-gray-400 mb-4">No users have booked tickets on the platform yet.</p>
        </div>
      ) : (
        <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-brand-dark/50 text-gray-400 text-sm uppercase tracking-wider">
                  <th className="p-4 border-b border-white/10">User Identity</th>
                  <th className="p-4 border-b border-white/10">Event Name</th>
                  <th className="p-4 border-b border-white/10">Transaction Type</th>
                  <th className="p-4 border-b border-white/10">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {globalBookings.map((booking, i) => (
                  <tr key={i} className="hover:bg-white/5 transition-colors animate-slide-up" style={{ animationDelay: `${i * 0.05}s` }}>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-brand-primary/20 flex items-center justify-center font-bold text-brand-primary">
                          {booking.userEmail.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-medium text-white">{booking.userEmail}</span>
                      </div>
                    </td>
                    <td className="p-4 font-bold text-gray-300">{booking.title}</td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold border ${booking.price > 0 ? 'border-purple-500/30 text-purple-400 bg-purple-500/10' : 'border-emerald-500/30 text-emerald-400 bg-emerald-500/10'}`}>
                        {booking.price > 0 ? `Paid (₹${booking.price})` : 'Free Tier'}
                      </span>
                    </td>
                    <td className="p-4 text-sm text-gray-400">{booking.timestamp}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
