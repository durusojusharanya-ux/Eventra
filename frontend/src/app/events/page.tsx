'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Outfit } from 'next/font/google';

const outfit = Outfit({ subsets: ['latin'] });

export default function EventsPage() {
  const [events, setEvents] = useState<any[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentCategory, setCurrentCategory] = useState('all');
  const [userRole, setUserRole] = useState<string>('');

  const fetchEvents = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/events');
      const data = await res.json();
      if (data.success) {
        setEvents(data.data);
        setFilteredEvents(data.data);
      }
    } catch (err) {
      console.error('Failed to fetch events');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
    setUserRole(localStorage.getItem('userRole') || '');
  }, []);

  useEffect(() => {
    if (currentCategory === 'all') {
      setFilteredEvents(events);
    } else {
      setFilteredEvents(events.filter(e => e.category === currentCategory));
    }
  }, [currentCategory, events]);

  const handleDeleteEvent = async (id: string) => {
    if (!confirm('Are you sure you want to delete this event? This action cannot be undone.')) return;
    
    try {
      const res = await fetch(`http://localhost:5000/api/events/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('userToken')}`
        }
      });
      const data = await res.json();
      if (data.success) {
        alert('Event deleted by Admin.');
        fetchEvents();
      }
    } catch (err) {
      alert('Failed to delete event.');
    }
  };

  const categories = [
    { id: 'all', label: 'All Events' },
    { id: 'technical', label: 'Technical' },
    { id: 'cultural', label: 'Cultural' },
    { id: 'sports', label: 'Sports' },
    { id: 'workshop', label: 'Workshops' },
  ];

  if (loading) return <div className="p-20 text-center animate-pulse text-brand-primary font-bold">Initializing Event Feed...</div>;

  return (
    <div className="w-full relative">
      {/* Background Blobs for depth */}
      <div className="absolute top-0 right-0 mesh-blob bg-brand-primary/10 -z-10" />
      <div className="absolute bottom-0 left-0 mesh-blob bg-brand-secondary/10 -z-10 w-[300px] h-[300px]" />

      <div className="mb-12 p-8 glass-panel flex flex-col md:flex-row justify-between items-start md:items-center gap-6 animate-slide-up border-brand-primary/20">
        <div>
          <h1 className={`text-4xl font-black tracking-tighter mb-2 ${outfit.className}`}>Discover Events</h1>
          <p className="text-gray-400 font-medium">Find your next technical workshop or high-octane cultural fest.</p>
        </div>
        <div className="flex gap-3 w-full md:w-auto">
          <input 
            type="text" 
            placeholder="Search events..." 
            className="bg-white/5 border border-white/10 rounded-full px-6 py-3 text-sm focus:outline-none focus:border-brand-primary transition-all w-full md:w-72 focus:ring-4 focus:ring-brand-primary/10"
          />
          <button className="btn-primary py-3 px-8 text-xs uppercase tracking-widest font-bold">Search</button>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-4 mb-12">
        {categories.map((cat) => (
          <button 
            key={cat.id} 
            onClick={() => setCurrentCategory(cat.id)}
            className={`px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-widest transition-all border ${
              currentCategory === cat.id 
                ? 'bg-brand-primary text-white border-brand-primary shadow-[0_0_20px_rgba(126,34,206,0.4)]' 
                : 'bg-white/5 text-gray-500 hover:text-white border-white/5 hover:border-white/20'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-20">
        {filteredEvents.map((event: any, i: number) => (
          <div key={event._id} className="premium-card group hover:shadow-[0_0_40px_rgba(126,34,206,0.15)] animate-fade-in" style={{ animationDelay: `${0.1 * i}s` }}>
            <div className="h-56 bg-brand-muted/50 overflow-hidden relative">
              <div className="absolute inset-0 bg-gradient-to-t from-brand-dark/80 to-transparent z-10" />
              <div className="w-full h-full bg-gradient-to-br from-brand-primary/20 to-brand-secondary/20 flex items-center justify-center">
                <span className="text-white/5 font-black text-6xl tracking-tighter select-none">EVENTRA</span>
              </div>
              
              {/* Feature 1: Admin Overlay */}
              {userRole === 'admin' && (
                <div className="absolute top-4 left-4 z-20">
                  <button 
                    onClick={(e) => {
                      e.preventDefault();
                      handleDeleteEvent(event._id);
                    }}
                    className="px-3 py-1.5 bg-red-500/80 hover:bg-red-600 rounded-lg text-white font-black text-[9px] uppercase tracking-tighter shadow-xl transition-all hover:scale-110 border border-red-500"
                  >
                    🗑️ Admin Nucleate
                  </button>
                </div>
              )}

              <div className="absolute top-4 right-4 z-20 bg-brand-dark/60 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-black border border-white/20 uppercase tracking-widest text-brand-secondary shadow-lg">
                {event.category}
              </div>
            </div>
            
            <div className="p-6 flex flex-col flex-grow">
              <h3 className={`text-2xl font-bold group-hover:text-brand-primary transition-colors mb-3 line-clamp-1 ${outfit.className}`}>
                {event.title}
              </h3>
              <p className="text-sm text-gray-400 mb-6 line-clamp-2 leading-relaxed">
                {event.description}
              </p>
              <div className="mt-auto">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex flex-col">
                    <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-1">Date & Time</span>
                    <span className="text-xs font-bold text-white">{new Date(event.date).toLocaleDateString(undefined, { month: 'long', day: 'numeric' })}</span>
                  </div>
                  <div className="flex flex-col items-end text-right">
                    <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-1">Availability</span>
                    <span className="text-xs font-bold text-brand-secondary">{event.capacity} Slots</span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between pt-6 border-t border-white/5">
                  <span className={`text-xl font-black ${event.isPaid ? 'text-brand-accent' : 'text-emerald-400'}`}>
                    {event.isPaid ? `₹${event.price}` : 'FREE'}
                  </span>
                  <Link href={`/events/${event._id}`} className="btn-primary py-2 px-6 text-[10px] uppercase tracking-widest font-black shadow-none hover:shadow-lg">
                    Ticket details
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
