'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Outfit } from 'next/font/google';

const outfit = Outfit({ subsets: ['latin'] });

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis } from 'recharts';

const COLORS = ['#7e22ce', '#0ea5e9', '#f43f5e', '#10b981', '#f59e0b'];

export default function AdminPanel() {
  const [activeTab, setActiveTab] = useState<'analytics' | 'bookings' | 'users'>('analytics');
  const [globalBookings, setGlobalBookings] = useState<any[]>([]);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchAdminData = async () => {
    const token = localStorage.getItem('userToken');
    setLoading(true);
    try {
      // 1. Fetch Analytics
      const analRes = await fetch('http://localhost:5000/api/events/analytics/summary', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const analData = await analRes.json();
      if (analData.success) setAnalytics(analData.data);

      // 2. Fetch All Registrations
      const regRes = await fetch('http://localhost:5000/api/register', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const regData = await regRes.json();
      if (regData.success) setGlobalBookings(regData.data);

      // 3. Fetch All Users
      const userRes = await fetch('http://localhost:5000/api/auth/users', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const userData = await userRes.json();
      if (userData.success) setAllUsers(userData.data);
      
    } catch (err) {
      console.error('Failed to sync administrative data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleRoleUpdate = async (userId: string, newRole: string) => {
    try {
      const res = await fetch(`http://localhost:5000/api/auth/users/${userId}/role`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('userToken')}` 
        },
        body: JSON.stringify({ role: newRole })
      });
      const data = await res.json();
      if (data.success) {
        alert('User role updated successfully');
        fetchAdminData();
      }
    } catch (err) {
      alert('Error updating role');
    }
  };

  const totalRevenue = analytics?.totalRevenue || 0;

  return (
    <div className="w-full animate-fade-in pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className={`text-3xl font-bold tracking-tight ${outfit.className}`}>Admin Control Panel</h1>
            <span className="bg-brand-primary/20 text-brand-primary text-[10px] font-bold px-2 py-0.5 rounded-full border border-brand-primary/30 uppercase tracking-widest">Master Control</span>
          </div>
          <p className="text-gray-400">Universal oversight of all users, events, and registrations.</p>
        </div>
        <div className="flex gap-3">
          <Link href="/dashboard/organizer/scanner" className="btn-primary flex items-center gap-2">
            📷 Open Scanner
          </Link>
          <Link href="/events" className="btn-secondary">
            Monitor Events
          </Link>
        </div>
      </div>

      {/* Admin Tabs */}
      <div className="flex gap-4 mb-8 border-b border-white/5 pb-px">
        {['analytics', 'bookings', 'users'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab as any)}
            className={`pb-4 text-sm font-bold uppercase tracking-widest transition-all relative ${activeTab === tab ? 'text-brand-primary' : 'text-gray-500 hover:text-white'}`}
          >
            {tab === 'analytics' ? '📈 Stats' : tab === 'bookings' ? '🎫 Registrations' : '👥 User Manager'}
            {activeTab === tab && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-primary animate-scale-x" />
            )}
          </button>
        ))}
      </div>

      {activeTab === 'analytics' && (
        <div className="animate-fade-in">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
            <div className="glass-panel p-6 border-l-4 border-emerald-400 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-400/10 blur-2xl rounded-full translate-x-1/2 -translate-y-1/2"></div>
              <h3 className="text-gray-400 text-sm font-medium mb-1">Total Revenue</h3>
              <p className="text-4xl font-bold text-white">₹{totalRevenue.toLocaleString()}</p>
            </div>
            <div className="glass-panel p-6 border-l-4 border-brand-secondary relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-brand-secondary/10 blur-2xl rounded-full translate-x-1/2 -translate-y-1/2"></div>
              <h3 className="text-gray-400 text-sm font-medium mb-1">Total Registrations</h3>
              <p className="text-4xl font-bold text-white">{analytics?.totalRegistrations || 0}</p>
            </div>
            <div className="glass-panel p-6">
              <h3 className="text-gray-400 text-sm font-medium mb-1">Platform Users</h3>
              <p className="text-4xl font-bold text-gray-300">{allUsers.length}</p>
            </div>
            <div className="glass-panel p-6">
              <h3 className="text-gray-400 text-sm font-medium mb-1">Active Events</h3>
              <p className="text-4xl font-bold text-gray-300">{analytics?.activeEvents || 0}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
            <div className="glass-panel p-8">
              <h3 className="text-xl font-bold mb-6 text-white border-b border-white/5 pb-2">Category Distribution</h3>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={analytics?.categoryDistribution || []}
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {(analytics?.categoryDistribution || []).map((entry: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-wrap justify-center gap-4 mt-4">
                 {(analytics?.categoryDistribution || []).map((entry: any, index: number) => (
                   <div key={index} className="flex items-center gap-2">
                     <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                     <span className="text-xs text-gray-400 uppercase tracking-widest">{entry.name}</span>
                   </div>
                 ))}
              </div>
            </div>

            <div className="glass-panel p-8">
              <h3 className="text-xl font-bold mb-6 text-white border-b border-white/5 pb-2">Registration Trends</h3>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics?.categoryDistribution || []}>
                    <XAxis dataKey="name" stroke="#64748b" fontSize={10} />
                    <YAxis stroke="#64748b" fontSize={10} />
                    <Tooltip 
                       contentStyle={{ backgroundColor: '#0f172a', border: '1px solid rgba(255,255,255,0.1)' }}
                    />
                    <Bar dataKey="value" fill="#7e22ce" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'bookings' && (
        <div className="animate-fade-in">
          <h2 className={`text-2xl font-bold mb-4 border-b border-white/10 pb-2 ${outfit.className}`}>Global Master Ledger</h2>
          {globalBookings.length === 0 ? (
            <div className="glass-panel p-10 text-center">
              <p className="text-gray-400">No registrations found on the platform.</p>
            </div>
          ) : (
            <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden shadow-2xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-brand-dark/50 text-gray-400 text-sm uppercase tracking-wider">
                      <th className="p-4 border-b border-white/10">Attendee / Team Member</th>
                      <th className="p-4 border-b border-white/10">Event</th>
                      <th className="p-4 border-b border-white/10">Primary Register</th>
                      <th className="p-4 border-b border-white/10">Payment</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {globalBookings.map((reg, i) => (
                      <tr key={reg._id} className="hover:bg-white/5 transition-colors">
                        <td className="p-4">
                          <p className="font-bold text-white">{reg.attendeeName || reg.userId?.name}</p>
                          <p className="text-[10px] text-brand-secondary font-black uppercase tracking-tighter">Verified Ticket</p>
                        </td>
                        <td className="p-4">
                          <p className="text-gray-300 font-medium">{reg.eventId?.title || reg.eventTitle || 'Event Registration'}</p>
                          <p className="text-[10px] text-gray-500 uppercase">{reg.eventId?.date ? new Date(reg.eventId.date).toLocaleDateString() : 'Active Ledger'}</p>
                        </td>
                        <td className="p-4">
                          <p className="text-xs text-brand-primary font-bold">{reg.userId?.name}</p>
                          <p className="text-[10px] text-gray-500">{reg.userId?.email}</p>
                        </td>
                        <td className="p-4">
                           <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${reg.paymentStatus === 'paid' ? 'border-emerald-500/30 text-emerald-400 bg-emerald-500/5' : 'border-gray-500/30 text-gray-400 bg-white/5'}`}>
                             {reg.paymentStatus?.toUpperCase() || 'FREE'}
                           </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'users' && (
        <div className="animate-fade-in">
          <h2 className={`text-2xl font-bold mb-4 border-b border-white/10 pb-2 ${outfit.className}`}>Administrative User Management</h2>
          <div className="bg-white/5 border border-white/10 rounded-xl overflow-hidden shadow-2xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-brand-dark/50 text-gray-400 text-sm uppercase tracking-wider">
                    <th className="p-4 border-b border-white/10">User</th>
                    <th className="p-4 border-b border-white/10">Current Role</th>
                    <th className="p-4 border-b border-white/10">Change Permissions</th>
                    <th className="p-4 border-b border-white/10">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {allUsers.map((user) => (
                    <tr key={user._id} className="hover:bg-white/5 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-brand-primary/20 flex items-center justify-center font-bold text-brand-primary">
                            {user.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-bold text-white text-sm">{user.name}</p>
                            <p className="text-xs text-gray-500">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                         <span className={`px-3 py-1 rounded-full text-[10px] font-bold border uppercase tracking-widest ${user.role === 'admin' ? 'border-brand-primary text-brand-primary' : user.role === 'organizer' ? 'border-emerald-400 text-emerald-400' : 'border-gray-500 text-gray-500'}`}>
                           {user.role}
                         </span>
                      </td>
                      <td className="p-4">
                        <select 
                          className="bg-black/40 border border-white/10 rounded p-1 text-xs text-gray-300 focus:border-brand-primary outline-none"
                          value={user.role}
                          onChange={(e) => handleRoleUpdate(user._id, e.target.value)}
                        >
                          <option value="student">Student</option>
                          <option value="organizer">Organizer</option>
                          <option value="admin">Administrator</option>
                        </select>
                      </td>
                      <td className="p-4 text-xs text-gray-400">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
